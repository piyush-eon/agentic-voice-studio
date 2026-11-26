import { countWords } from "@/lib/script-guards";

// A project with two speakers is a dialogue, whatever its format. Its script is plain text, one line
// per turn, each starting with who says it:
//   Host: So what exactly is an AI coding agent?
//   Guest: Think of it as a junior developer that never sleeps.
// The agent writes it that way, and it's split into turns here for the screen and for Fish.
export const SPEAKERS = ["Host", "Guest"] as const;
export type Speaker = (typeof SPEAKERS)[number];
export type DialogueTurn = { speaker: Speaker; text: string };

export function isDialogue(project: { speakers: number }) {
  return project.speakers === 2;
}

// Lines without a label carry on the turn before them; anything before the first label is the Host's
export function parseDialogue(script: string): DialogueTurn[] {
  const turns: DialogueTurn[] = [];
  for (const line of script.split("\n")) {
    const match = line.match(/^\s*(host|guest)\s*:\s*(.*)$/i);
    const text = (match ? match[2] : line).trim();
    if (match) {
      turns.push({ speaker: match[1].toLowerCase() === "host" ? "Host" : "Guest", text });
    } else if (text && turns.length) {
      turns[turns.length - 1].text += ` ${text}`;
    } else if (text) {
      turns.push({ speaker: "Host", text });
    }
  }
  return turns.filter((turn) => turn.text);
}

export function formatDialogue(turns: DialogueTurn[]) {
  return turns.map((turn) => `${turn.speaker}: ${turn.text}`).join("\n");
}

// Spoken words only, so the speaker labels don't count toward the length
export function countDialogueWords(turns: DialogueTurn[]) {
  return turns.reduce((total, turn) => total + countWords(turn.text), 0);
}
