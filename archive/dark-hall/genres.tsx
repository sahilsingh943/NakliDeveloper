import type { ReactNode } from "react";
import { gaze } from "./gaze.ts";

export type Genre = {
  id: string;
  field: string;
  title: string;
  kind: string;
  paper: string;
  ink: string;
  art: ReactNode;
  lesson: string;
  /** [second in the film, note] */
  notes: [number, string][];
};

const audience = Array.from({ length: 5 }, (_, row) =>
  Array.from({ length: 13 }, (_, i) => {
    const x = -262 + i * 75 + (row % 2) * 37;
    const y = 192 + row * 54;
    const [gx, gy] = gaze(150 - x, 295 - y);
    return (
      <g key={`${row}-${i}`}>
        <ellipse cx={x} cy={y} rx="29" ry="18" fill="#FFF1D6" />
        <circle cx={(x + gx * 0.21).toFixed(1)} cy={(y + gy * 0.21).toFixed(1)} r="10.4" fill="#2B0E12" />
      </g>
    );
  }),
);

// Artwork is drawn for a 300 x 450 poster and bleeds sideways, so the wide player can show it too.
// Titles and notes are examples until real YouTube videos are connected.
export const genres: Genre[] = [
  {
    id: "frontend",
    field: "Frontend",
    title: "Two Divs, One Centre",
    kind: "A layout romance",
    paper: "#F58FB0",
    ink: "#5E0728",
    art: (
      <>
        <path d="M45 170h135v135H45z" fill="#C4164F" />
        <path d="M120 245h135v135H120z" fill="#FFE3D1" />
        <path d="M120 245h60v60h-60z" fill="#F58FB0" />
        <circle cx="150" cy="275" r="13" fill="#FFE3D1" />
      </>
    ),
    lesson: "How to centre a div, finally",
    notes: [
      [80, "A grid parent with place-items: center centres its child both ways."],
      [245, "The parent needs some height, or there is no space to centre in vertically."],
      [450, "margin-inline: auto centres a block sideways once it has a width."],
    ],
  },
  {
    id: "backend",
    field: "Backend",
    title: "The Deadlock",
    kind: "A database thriller",
    paper: "#123C7A",
    ink: "#F7E7B5",
    art: (
      <g fill="none" strokeWidth="30">
        <rect x="50" y="175" width="125" height="125" rx="34" stroke="#F0B429" />
        <rect x="122" y="247" width="125" height="125" rx="34" stroke="#7FB4F2" />
        <path d="M175 230v36q0 34-34 34h-8" stroke="#F0B429" />
      </g>
    ),
    lesson: "Why two queries freeze each other",
    notes: [
      [130, "Each transaction holds a lock the other one needs, so neither can move."],
      [342, "Postgres checks after deadlock_timeout, then cancels one of them."],
      [545, "Lock rows in the same order everywhere and the cycle cannot form."],
    ],
  },
  {
    id: "salesforce",
    field: "Salesforce",
    title: "Governor Limits",
    kind: "A courtroom drama",
    paper: "#BFE3EE",
    ink: "#0B3B52",
    art: (
      <>
        <path d="M-900 176h2100v20H-900z" fill="#0B5C7D" />
        <g fill="#fff">
          <circle cx="95" cy="294" r="52" />
          <circle cx="160" cy="259" r="62" />
          <circle cx="215" cy="300" r="46" />
          <path d="M95 290h120v56H95z" />
        </g>
        <path d="M96 366h12v34H96zM144 366h12v34h-12zM192 366h12v34h-12z" fill="#0B5C7D" />
      </>
    ),
    lesson: "Why your trigger hits the limit",
    notes: [
      [95, "A synchronous transaction can run 100 SOQL queries and no more."],
      [270, "A query inside a loop runs once per record, so a batch of 200 breaks it."],
      [480, "Query once before the loop and keep the results in a Map."],
    ],
  },
  {
    id: "ai",
    field: "AI",
    title: "Attention Heads",
    kind: "Science fiction, mostly",
    paper: "#D9441E",
    ink: "#FFF1D6",
    art: audience,
    lesson: "What an attention head looks at",
    notes: [
      [110, "Each token compares its query with the keys of other tokens."],
      [305, "Softmax turns those scores into weights that add up to one."],
      [520, "Several heads run side by side, so each can learn a different pattern."],
    ],
  },
  {
    id: "fde",
    field: "Forward deployed",
    title: "On Site by Monday",
    kind: "An FDE road movie",
    paper: "#F7B733",
    ink: "#3B1C32",
    art: (
      <>
        <path d="M68 290a82 82 0 0 1 164 0z" fill="#D93A1E" />
        <path d="M138 290h24l128 160H10z" fill="#3B1C32" />
        <path d="M148 306h4l2 24h-8zM145 348h10l3 32h-16zM140 400h20l5 50h-30z" fill="#F7B733" />
      </>
    ),
    lesson: "Your first week at a customer",
    notes: [
      [75, "Sit with the people who use the tool before you open your laptop."],
      [260, "Ship one small fix early. It earns you access and trust."],
      [500, "Write down what you hard-coded, so the product team can build it properly."],
    ],
  },
  {
    id: "devops",
    field: "DevOps",
    title: "Works on My Machine",
    kind: "A disaster film",
    paper: "#23694B",
    ink: "#FBEFD3",
    art: (
      <>
        <path d="M45 350h100v58H45zM95 284h100v58H95z" fill="#F5D9A6" />
        <path d="M153 350h100v58H153z" fill="#F26B4E" />
        <path d="M130 190h100v58H130z" fill="#F26B4E" transform="rotate(24 180 219)" />
      </>
    ),
    lesson: "Why it works only on your laptop",
    notes: [
      [90, "Your laptop has versions and settings the server has never seen."],
      [285, "A container image ships the app with the libraries it was tested on."],
      [510, "Pin the base image by digest, so the next build starts from the same place."],
    ],
  },
];
