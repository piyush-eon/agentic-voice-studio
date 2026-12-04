// Rules the agent can't be trusted to follow from the prompt alone (from the 4 Nov agent tests):
// it ran 15s scripts to 36s, used markdown and emojis, and invented tags like [smirk].

// About 2.5 spoken words a second, so a 15s Short is roughly 38 words
const WORDS_PER_SECOND = 2.5;
// Drafts up to 15% over the budget are fine; anything longer goes back for a rewrite
const BUDGET_SLACK = 1.15;

// Fish delivery tags that suit voice-overs. Anything else is removed before saving.
export const ALLOWED_TAGS = [
  "excited",
  "calm",
  "confident",
  "curious",
  "happy",
  "serious",
  "surprised",
  "whispering",
  "soft tone",
  "emphasis",
  "laughing",
  "chuckling",
  "sighing",
  "break",
  "long-break",
];

export function wordBudget(targetSeconds: number) {
  return Math.round(targetSeconds * WORDS_PER_SECOND);
}

export function isOverBudget(words: number, targetSeconds: number) {
  return words > wordBudget(targetSeconds) * BUDGET_SLACK;
}

// Spoken words only: [tags] are acted out, not read
export function countWords(script: string) {
  return script.replace(/\[[^\]]*\]/g, " ").split(/\s+/).filter(Boolean).length;
}

export function estimateSeconds(words: number) {
  return Math.round(words / WORDS_PER_SECOND);
}

// Chat replies are shown as plain text, so Markdown marks like **bold** and `code` are dropped
export function plainText(text: string) {
  return text
    .replace(/^\s*#{1,6}\s+/gm, "")
    .replace(/(\*\*|__|\*|`)/g, "")
    .trim();
}

// Makes a draft safe to read aloud: no markdown, emojis or hashtags, and only allowed tags
export function cleanScript(script: string) {
  return (
    script
      // Unknown tags are dropped; known ones are kept in lowercase
      .replace(/\[([^\]]*)\]/g, (_, tag: string) => {
        const name = tag.trim().toLowerCase();
        return ALLOWED_TAGS.includes(name) ? `[${name}]` : "";
      })
      // Markdown: headings, quotes, list markers, bold/italic and code marks
      .replace(/^\s*(#{1,6}|>|[-*•]|\d+\.)\s+/gm, "")
      .replace(/[*_`~]/g, "")
      .replace(/#[\p{L}\p{N}_]+/gu, "")
      .replace(/\p{Extended_Pictographic}/gu, "")
      .replace(/[ \t]+/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim()
  );
}
