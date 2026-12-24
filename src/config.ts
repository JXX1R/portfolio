export const site = {
  name: "jstram.vercel.app",
  role: "Expected Graduation | 2030",
  description: "Aspiring Software Engineer",
};

export const GATE_TITLE = "Welcome";

export const INTRO = ["Jonathan Strambeanu", "Explore my work"];

export interface Segment {
  href?: string;
  text: string;
}

export const ABOUT: Segment[][] = [
  [
    { text: "Computer Science Undergrad @NJIT", href: "https://catalog.njit.edu/undergraduate/computing-sciences/computer-science/bs/" },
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
  { title: "More coming soon...", caption: "Contact: jonremus22@gmail.com", href: "mailto:jonremus22@gmail.com", x: 0 },
];

export const LINKS = [
  { label: "GitHub", href: "https://github.com/JXX1R" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/jonathanstr/" },
];
