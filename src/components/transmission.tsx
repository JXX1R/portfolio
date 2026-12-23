"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { ABOUT, GATE_TITLE, INTRO, LINKS, PROJECTS, site } from "@/config";
import { ParticleCursor } from "./cursor";
import type { Field } from "./engine";
import { BEAT_SPACING, condense, dissolve, journey, phrase } from "./phrase";
import { sampleElement, toTargets } from "./sample";
import { useSequence } from "./sequence";
import { SignalText } from "./signal-text";
import "./transmission.css";

type Stage = "boot" | "gate" | "intro" | "live";

const BEATS = PROJECTS.map((p, i) => ({ ...p, depth: (i + 1) * BEAT_SPACING }));

export function Transmission() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const about = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLDivElement>(null);
  const [field, setField] = useState<Field | null>(null);
  const [stage, setStage] = useState<Stage>("boot");
  const [revealed, setRevealed] = useState(false);
  const [beat, setBeat] = useState(-1);
  const [layoutKey, setLayoutKey] = useState(0);
  const [touch, setTouch] = useState(false);
  const reduced = useReducedMotion() ?? false;

  // Build the particle field.
  useEffect(() => {
    let made: Field | null = null;
    let cancelled = false;
    setTouch(matchMedia("(pointer: coarse)").matches);
    import("./engine").then(({ Field }) => {
      if (cancelled || !canvas.current) {
        return;
      }
      made = new Field(canvas.current);
      setField(made);
      setStage("gate");
    });
    return () => {
      cancelled = true;
      made?.dispose();
    };
  }, []);

  // Resize and pointer.
  useEffect(() => {
    if (!field) {
      return;
    }
    let id = 0;
    let { w, h } = field;
    const resize = () => {
      clearTimeout(id);
      id = window.setTimeout(() => {
        field.resize();
        if (window.innerWidth === w && Math.abs(window.innerHeight - h) < 140) {
          return;
        }
        w = field.w;
        h = field.h;
        setLayoutKey((k) => k + 1);
      }, 250);
    };
    const move = (e: PointerEvent) => field.pointer(e.clientX, e.clientY);
    const out = () => field.pointer(null);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", move);
    document.documentElement.addEventListener("pointerleave", out);
    return () => {
      clearTimeout(id);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      document.documentElement.removeEventListener("pointerleave", out);
    };
  }, [field]);

  // First screen: the title in particles.
  useSequence(
    field && stage === "gate"
      ? async ({ step }) => {
          await step(document.fonts.ready);
          await step(
            condense(
              field,
              phrase(field, [GATE_TITLE], {
                maxSize: 0.16,
                centerY: field.h * 0.16,
              }),
              2.8,
              0.02
            )
          );
        }
      : null,
    [field, stage, layoutKey]
  );

  // Intro.
  useSequence(
    field && stage === "intro"
      ? async ({ step, pause }) => {
          await step(dissolve(field, 1.2));
          for (const line of INTRO) {
            await step(
              condense(field, phrase(field, [line], { maxSize: 0.18 }), 2.4, 0)
            );
            await pause(1.6);
            await step(dissolve(field, 2));
          }
          setStage("live");
        }
      : null,
    [field, stage]
  );

  // Home: the about text forms, then the projects wait in the distance.
  useSequence(
    field && stage === "live"
      ? async ({ step, pause, signal }) => {
          const el = about.current;
          if (!el) {
            return;
          }
          signal.addEventListener("abort", () => field.setDollyRange(0));
          const travel = BEAT_SPACING * BEATS.length;
          if (reduced) {
            field.setTargets(journey(field, BEATS), true);
            field.tween("scatter", 0, 0.1);
            setRevealed(true);
            field.setDollyRange(travel);
            return;
          }
          await step(dissolve(field, 1));
          await step(document.fonts.ready);
          const sample = sampleElement(el, field.w, field.h, 1);
          await step(
            condense(
              field,
              toTargets(sample, field.n, field.w, field.h, 0.08, 1.15),
              2,
              0
            )
          );
          await pause(0.3);
          setRevealed(true);
          await step(dissolve(field, 1.8));
          field.setDollyRange(travel);
          await step(condense(field, journey(field, BEATS), 3.2, 0));
        }
      : null,
    [field, stage, layoutKey, reduced]
  );

  // Scroll, arrow keys and drags move the camera.
  useEffect(() => {
    if (!field || stage !== "live") {
      return;
    }
    const onWheel = (e: WheelEvent) => field.travel(e.deltaY * 1.1);
    const onKey = (e: KeyboardEvent) => {
      const step = {
        ArrowDown: 380,
        ArrowUp: -380,
        PageDown: 900,
        PageUp: -900,
      }[e.key];
      if (step) {
        e.preventDefault();
        field.travel(step);
      }
    };
    let y0 = 0;
    const onStart = (e: TouchEvent) => {
      y0 = e.touches[0].clientY;
    };
    const onMove = (e: TouchEvent) => {
      const y = e.touches[0].clientY;
      field.travel((y0 - y) * 2.2);
      y0 = y;
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
    };
  }, [field, stage]);

  // Fade the about text as the camera passes, and pick the caption to show.
  useEffect(() => {
    if (!field) {
      return;
    }
    let raf = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const dolly = field.dolly;
      const el = lens.current;
      if (el) {
        const fade = Math.max(0, 1 - dolly / (field.depth * 0.45));
        const k = field.depth / Math.max(field.depth - dolly, 1);
        const blur = Math.min(24, dolly * 0.03);
        el.style.transform = dolly > 0.5 ? `scale(${k})` : "";
        el.style.filter = blur > 0.2 ? `blur(${blur}px)` : "";
        el.style.opacity = String(fade);
        el.style.visibility = fade <= 0 ? "hidden" : "";
      }
      setBeat(
        BEATS.findIndex((b) => Math.abs(b.depth - dolly) < BEAT_SPACING * 0.28)
      );
    };
    frame();
    return () => cancelAnimationFrame(raf);
  }, [field]);

  let word = 0;
  const words = (text: string) =>
    text.split(/(\s+)/u).map((part, i) => {
      if (!part.trim()) {
        return part;
      }
      word += 1;
      return (
        <span
          className="tx-word"
          key={i}
          style={{ "--i": word } as React.CSSProperties}
        >
          {part}
        </span>
      );
    });

  return (
    <main
      className="tx-root fixed inset-0 overflow-hidden select-none"
      data-cursor={touch || reduced ? undefined : "particle"}
    >
      {touch || reduced ? null : <ParticleCursor />}
      <canvas
        aria-hidden
        className="pointer-events-none fixed inset-0 h-full w-full"
        ref={canvas}
      />

      <div className="pointer-events-none fixed inset-0 origin-center" ref={lens}>
        <div
          className="pointer-events-none fixed inset-0 flex items-center justify-center px-6 data-[revealed=true]:pointer-events-auto"
          data-revealed={revealed && stage === "live"}
        >
          <div
            className="w-full max-w-[34rem] space-y-5 text-[1.1875rem] leading-[1.55] text-[oklch(0.68_0_0)] sm:text-[1.375rem]"
            ref={about}
          >
            {ABOUT.map((para, p) => (
              <p key={p}>
                {para.map((seg, s) =>
                  seg.href ? (
                    <a
                      className="tx-link"
                      href={seg.href}
                      key={s}
                      rel="noopener"
                      target="_blank"
                    >
                      {words(seg.text)}
                    </a>
                  ) : (
                    <span key={s}>{words(seg.text)}</span>
                  )
                )}
              </p>
            ))}
          </div>
        </div>
      </div>

      {stage === "live"
        ? BEATS.map((b, i) => (
            <p
              className="tx-fade pointer-events-none fixed inset-x-0 top-[calc(50%+min(9vw,96px))] px-8 text-center font-mono text-[12px] data-[on=true]:pointer-events-auto"
              data-on={beat === i}
              key={b.title}
              style={{ transform: `translateX(${b.x * 100}vw)` }}
            >
              {beat === i && b.href ? (
                <a className="tx-key" href={b.href} rel="noopener" target="_blank">
                  <SignalText text={b.caption} />
                </a>
              ) : null}
              {beat === i && !b.href ? <SignalText text={b.caption} /> : null}
            </p>
          ))
        : null}

      {stage === "gate" ? (
        <div className="fixed inset-0 flex items-center justify-center">
          <button
            className="tx-key px-5 py-2 text-[15px]"
            onClick={() => setStage(reduced ? "live" : "intro")}
            type="button"
          >
            Enter
          </button>
        </div>
      ) : null}

      {stage === "intro" ? (
        <button
          className="tx-key fixed right-5 bottom-5 font-mono text-[11px]"
          onClick={() => setStage("live")}
          type="button"
        >
          skip
        </button>
      ) : null}

      {stage === "live" ? (
        <>
          <header className="fixed top-5 left-5 font-mono text-[11px] sm:top-7 sm:left-8">
            <p className="text-[oklch(0.92_0_0)]">{site.name}</p>
            <p className="text-[oklch(0.62_0_0)]">{site.role}</p>
            <ul className="flex gap-3 py-1">
              {LINKS.map((l) => (
                <li key={l.label}>
                  <a className="tx-key" href={l.href} rel="noopener" target="_blank">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </header>
          <p className="pointer-events-none fixed inset-x-0 bottom-6 text-center font-mono text-[11px] text-[oklch(0.5_0_0)]">
            {touch ? "drag up to travel" : "scroll to travel"}
          </p>
        </>
      ) : null}
    </main>
  );
}
