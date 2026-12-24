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


const ICONS: Record<string, string> = {
  GitHub: "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
  LinkedIn: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452z",
};


const ROLES = site.role.split("|").map((r) => r.trim());

const GRADIENT = `
.role-gradient {
  background: linear-gradient(90deg, #8ab4ff, #c58bff, #ff8bc2, #8ab4ff);
  background-size: 200% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: role-shift 4s linear infinite;
}
.role-gradient .tx-signal[data-glitch="true"] {
  text-shadow: none;
  filter: drop-shadow(-2px 0 #ff3b5c) drop-shadow(2px 0 #2bd9ff);
}
.role-glow {
  animation: tv-glow 2.4s ease-in-out infinite;
}
@keyframes tv-glow {
  0%, 100% { filter: drop-shadow(-0.6px 0 rgba(255,60,110,0.8)) drop-shadow(0.6px 0 rgba(40,220,255,0.8)) drop-shadow(0 0 4px rgba(170,190,255,0.9)) drop-shadow(0 0 10px rgba(140,120,255,0.7)); }
  50% { filter: drop-shadow(-1px 0 rgba(255,60,110,0.8)) drop-shadow(1px 0 rgba(40,220,255,0.8)) drop-shadow(0 0 6px rgba(190,210,255,1)) drop-shadow(0 0 16px rgba(160,130,255,0.9)); }
}
@keyframes role-shift {
  to { background-position: -200% 0; }
}
@media (prefers-reduced-motion: reduce) {
  .role-gradient { animation: none; }
  .role-glow { animation: none; filter: drop-shadow(0 0 6px rgba(160,160,255,0.9)); }
}
`;

function Role() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const id = window.setInterval(
      () => setIndex((i) => (i + 1) % ROLES.length),
      4800
    );
    return () => clearInterval(id);
  }, []);
  return (
    <p className="role-glow">
      <style>{GRADIENT}</style>
      <span className="role-gradient inline-block">
        <SignalText text={ROLES[index]} />
      </span>
    </p>
  );
}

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
            <Role />
            <ul className="flex items-center gap-3 py-1">
              {LINKS.map((l) => (
                <li key={l.label}>
                  <a
                    aria-label={l.label}
                    className="tx-key block"
                    href={l.href}
                    rel="noopener"
                    target="_blank"
                  >
                    {ICONS[l.label] ? (
                      <svg aria-hidden fill="currentColor" height={14} viewBox="0 0 24 24" width={14}>
                        <path d={ICONS[l.label]} />
                      </svg>
                    ) : (
                      l.label
                    )}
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
