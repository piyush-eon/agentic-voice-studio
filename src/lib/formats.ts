// What kind of voice-over a project is. Stored in projects.format; the guide goes into the agent's prompt.
// Any format can be read by one voice or by two (projects.speakers, see lib/dialogue.ts).
export const FORMATS = [
  {
    value: "SHORT",
    label: "Short",
    guide: "A YouTube Short or Reel. Hook in the first three seconds, fast and punchy, end on a payoff.",
  },
  {
    value: "EXPLAINER",
    label: "Explainer",
    guide: "Teaches one idea clearly. Simple words, one step at a time, a quick recap at the end.",
  },
  {
    value: "NARRATION",
    label: "Narration",
    guide: "Documentary-style narration. Measured pace, vivid images, room to breathe between ideas.",
  },
  {
    value: "STORY",
    label: "Story",
    guide: "A short story. A beginning that pulls you in, rising tension, and a satisfying ending or twist.",
  },
  {
    value: "AD",
    label: "Ad",
    guide: "A promo. Name the problem, show the solution and its main benefit, end with one clear call to action.",
  },
  {
    value: "PODCAST_INTRO",
    label: "Podcast intro",
    guide: "A podcast cold open. Tease the episode's most interesting moment, then welcome listeners and say what's coming.",
  },
] as const;

export type ProjectFormat = (typeof FORMATS)[number]["value"];

// Projects made before formats existed are stored as VOICEOVER and treated as Shorts
export function findFormat(value: string) {
  return FORMATS.find((format) => format.value === value) ?? FORMATS[0];
}
