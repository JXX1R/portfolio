/**
 * EVERYTHING YOU NEED TO EDIT IS IN THIS FILE.
 * Replace the placeholders with your own details and commit.
 */

export const site = {
  name: "Your Name",
  role: "Your role or major",
  description: "One sentence about you, shown in search results and link previews.",
};

/** Big particle text on the first screen. Keep it short. */
export const GATE_TITLE = "portfolio";

/** The opening animation: one line at a time. */
export const INTRO = ["Hi, I'm Your Name.", "I build things."];

export interface Segment {
  href?: string;
  text: string;
}

/** The two paragraphs on the home screen. Add `href` to make a link. */
export const ABOUT: Segment[][] = [
  [
    { text: "I'm a student at " },
    { text: "Your School", href: "https://example.com" },
    { text: "." },
  ],
  [{ text: "A few lines about what you're learning and what you enjoy." }],
];

/** Things you fly past when you scroll. Keep titles short. */
export const PROJECTS: {
  title: string;
  caption: string;
  href?: string;
  /** Left or right of centre, as a share of screen width. */
  x: number;
}[] = [
  { title: "Project One", caption: "What it does, in one line.", href: "https://example.com", x: -0.1 },
  { title: "Project Two", caption: "What it does, in one line.", x: 0.1 },
  { title: "Say hello", caption: "you@example.com", href: "mailto:you@example.com", x: 0 },
];

export const LINKS = [
  { label: "GitHub", href: "https://github.com/your-username" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/your-username/" },
];
