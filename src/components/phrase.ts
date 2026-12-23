import type { Field } from "./engine";
import {
  sansFamily,
  placeDust,
  sampleText,
  type Targets,
  toTargets,
} from "./sample";

let measure: CanvasRenderingContext2D | null = null;

export function widthAt(text: string, size: number, weight: number) {
  measure ??= document.createElement("canvas").getContext("2d");
  if (!measure) {
    return text.length * size * 0.5;
  }
  measure.font = `${weight} ${size}px ${sansFamily()}`;
  measure.letterSpacing = `${-0.005 * size}px`;
  return measure.measureText(text).width;
}

export interface PhraseOptions {
  centerY?: number;
  dust?: number;
  /** Largest type size as a share of viewport height. */
  maxSize?: number;
  weight?: number;
}

/**
 * Size type to the viewport: one line per block on wide screens; on phones,
 * wrap at a readable size instead of shrinking to nothing.
 */
export function phrase(
  field: Field,
  blocks: string[],
  options: PhraseOptions = {}
): Targets {
  const { w, h } = field;
  const weight = options.weight ?? 560;
  const longest = Math.max(...blocks.map((b) => widthAt(b, 100, weight)));
  const cap = Math.min(h * (options.maxSize ?? 0.2), 230);
  let size = Math.min(cap, (100 * w * 0.82) / longest);
  let maxWidth = w * 0.9;
  const floor = Math.min(w * 0.115, 64);
  if (size < floor) {
    size = floor;
    maxWidth = w * 0.86;
  }
  const sample = sampleText({
    blocks,
    w,
    h,
    size,
    weight,
    maxWidth,
    step: size > 90 ? 2 : 1,
    centerY: options.centerY,
  });
  return toTargets(sample, field.n, w, h, options.dust ?? 0.1);
}

export function dust(field: Field, brightness = 1): Targets {
  const t = toTargets(null, field.n, field.w, field.h);
  if (brightness !== 1) {
    for (let i = 0; i < t.alpha.length; i += 1) {
      t.alpha[i] *= brightness;
    }
  }
  return t;
}

export interface Beat {
  caption: string;
  /** Depth in px at rest; scrolling brings it to the focal plane. */
  depth: number;
  title: string;
  /** Horizontal offset as a share of viewport width. */
  x: number;
}

export const BEAT_SPACING = 1150;

/**
 * Home at rest: dust in depth plus each beat's title placed further and
 * further into the dark, waiting for the camera.
 */
export function journey(field: Field, beats: Beat[]): Targets {
  const { n, w, h } = field;
  const t = toTargets(null, n, w, h);
  const share = Math.floor((n * 0.55) / Math.max(beats.length, 1));
  let cursor = 0;
  for (const beat of beats) {
    const sample = sampleText({
      blocks: [beat.title],
      w,
      h,
      size: Math.min(w * (w < 768 ? 0.16 : 0.1), 150),
      step: 2,
      maxWidth: w * 0.9,
      weight: 560,
      centerY: h * 0.04,
    });
    const offset = beat.x * w;
    for (let k = 0; k < share && sample.count > 0; k += 1) {
      const i = cursor + k;
      const pick = Math.floor(Math.random() * sample.count);
      t.xy[i * 2] = sample.xy[pick * 2] + offset;
      t.xy[i * 2 + 1] = sample.xy[pick * 2 + 1];
      t.z[i] = -beat.depth + (Math.random() * 2 - 1) * 6;
      t.alpha[i] = sample.weight[pick] * 0.9;
      t.drift[i] = 0;
    }
    cursor += share;
  }
  for (let i = cursor; i < n; i += 1) {
    placeDust(t, i, w, h);
  }
  return t;
}

export const wait = (seconds: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const id = setTimeout(resolve, seconds * 1000);
    signal?.addEventListener("abort", () => {
      clearTimeout(id);
      reject(signal.reason);
    });
  });

/**
 * Hand everything to the wind: a gust, then a long decelerating drift while
 * the focus pulls toward the lens so the departing ash softens into bokeh.
 */
export function dissolve(field: Field, seconds = 1.6) {
  field.tween("focus", 240, seconds * 1.2, "out");
  return field.tween("scatter", 1, seconds, "linear");
}

/** Fly airborne particles to new targets, landing softly as focus racks in. */
export async function condense(
  field: Field,
  targets: Targets,
  seconds = 2.4,
  rest = 0
) {
  field.setTargets(targets);
  field.tween("morph", 1, seconds, "linear");
  field.uniforms.uFocus.value = Math.max(field.uniforms.uFocus.value, 160);
  field.tween("focus", 0, seconds * 1.05, "out");
  await field.tween("scatter", rest, seconds, "out");
}
