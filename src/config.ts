export const site = {
  name: "Jonathan Strambeanu",
  role: "Computer Science Undergrad @ NJIT",
  description: "Aspiring Software Engineer",
};

export const GATE_TITLE = "Welcome";

export const INTRO = ["Hi, I'm Jonathan", "This is my site"];

export interface Segment {
  href?: string;
  text: string;
}

export const ABOUT: Segment[][] = [
  [
    { text: "I'm a student at NJIT" },
    { text: "NJIT", href: "https://example.com" },
    { text: "." },
  ],
  [{ text: "Interested in backend infrastructure, ML, and applied software engineering, and actively looking for internships and collaborative projects primarily with Python." }],
];

export const PROJECTS: {
  title: string;
  caption: string;
  href?: string;
  x: number;
}[] = [
  { title: "Chat Cartographer", caption: "Twitch application that allows streamers to interact with chat by creating interactive polls.", href: "https://chat-cartographer.vercel.app/", x: -0.1 },
  { title: "Trivia Game", caption: "Simple trivia game written in python", href: "https://github.com/JXX1R/CS100/blob/main/triviagame.py", x: 0.1 },
  { title: "Say hello", caption: "jonremus22@gmail.com", href: "mailto:jonremus22@gmail.com", x: 0 },
];

export const LINKS = [
  { label: "GitHub", href: "https://github.com/JXX1R" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/jonathanstr/" },
];
