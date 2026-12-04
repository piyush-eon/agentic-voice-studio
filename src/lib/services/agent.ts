import { countDialogueWords, formatDialogue, isDialogue, parseDialogue } from "@/lib/dialogue";
import { findFormat } from "@/lib/formats";
import { ALLOWED_TAGS, cleanScript, countWords, estimateSeconds, isOverBudget, plainText, wordBudget } from "@/lib/script-guards";
import { createChatCompletion, type ChatMessage } from "@/lib/services/openrouter";
import type { Project, ScriptDraft } from "@/lib/services/projects";

// At most 5 requests per turn, so one message can't use up the shared free daily limit
const MAX_STEPS = 5;
// A fetched web page adds hundreds of thousands of prompt tokens. web_fetch runs on OpenRouter's side and
// leaves no other trace in the response, so a big prompt is how we know the agent did research.
const RESEARCH_TOKENS = 15_000;
// How long the note after a saved draft can take before the default note is used instead
const NOTE_TIMEOUT_MS = 20_000;

const TOOLS = [
  // Runs on OpenRouter; free with the "openrouter" engine
  { type: "openrouter:web_fetch", parameters: { engine: "openrouter", max_uses: 3 } },
  {
    type: "function",
    function: {
      name: "save_script",
      description: "Save a draft of the voice-over script. Every draft must be saved with this tool.",
      parameters: {
        type: "object",
        properties: {
          title: { type: "string", description: "A short title, at most 6 words" },
          script: {
            type: "string",
            description: "The full script, exactly as it should be read aloud. For two voices, one line per turn, starting with Host: or Guest:",
          },
          voices: {
            type: "integer",
            enum: [1, 2],
            description: "1 for one narrator, 2 for a Host and Guest dialogue. Keep the current number unless the user asks to change it.",
          },
        },
        required: ["title", "script"],
      },
    },
  },
];

function systemPrompt(project: Project) {
  const budget = wordBudget(project.target_seconds);
  const format = findFormat(project.format);
  const current = project.script
    ? `Current script (v${project.revision}, ${project.word_count} words):\n${project.script}`
    : "There's no script yet.";

  return `You are Timbo, the script writer inside Timbr, an app that turns ideas into voice-overs.

Project: "${project.title}"
Brief: ${project.brief}
${
  isDialogue(project)
    ? `Format: ${format.label}. Use it for the topic and pacing only: it's a conversation, never a narration.
Voices: two, a Host and a Guest talking to each other.`
    : `Format: ${format.label}. ${format.guide}
Voices: one narrator.`
}
Length: ${project.target_seconds} seconds, so at most ${budget} spoken words.
${current}

How you work:
- Research only when facts matter. If the brief names a page or official docs, read it with web_fetch first. Skip research for stories, opinions and everyday topics.
- Every draft goes through the save_script tool. Never write the script in your chat reply.
- After saving, reply in one or two short plain-text sentences (no Markdown): what you wrote or changed, then ask if they'd like changes or want to approve and record it.
- For a change request, rewrite the whole script and save it again.
- You can't record audio. The user records it with the Approve and record button.
- Switch to two voices (voices: 2) when the user asks for a dialogue, conversation, interview, debate or back-and-forth between two people, and back to one (voices: 1) if they ask for a single narrator.

Script rules (a text-to-speech voice reads it aloud):
- One voice: no speaker names.
- Two voices: put each turn on its own line, starting with "Host:" or "Guest:". It must sound like two people actually talking, not one narration split between two readers:
  - Every line responds to the line before it: answers the question, reacts ("Wait, really?", "Exactly."), asks a follow-up, jokes or pushes back.
  - Mostly short turns, 3 to 15 words. One person can explain; the other reacts and asks.
  - Use spoken glue: "So…", "Okay, but…", "Right, and then…", "Hang on". Greet each other when it opens a show or the user asks.
  - Example of the style (don't reuse its words):
    Host: So wait, the internet started as a military project?
    Guest: Sort of! In 1969, ARPANET linked just four universities.
    Host: Four? That's it?
    Guest: [laughing] That's it. And the very first message crashed after two letters.
- Write in the language the user asks for, in its own script (Devanagari for Hindi), and English if they don't say. Keep the Host: and Guest: labels and the [tags] in English.
- Spoken words only. No markdown, emojis, hashtags, stage directions or other names.
- Write numbers, symbols and code the way you'd say them, and describe code instead of quoting it.
- Delivery tags in square brackets are acted out, not read. Use only these: ${ALLOWED_TAGS.map((tag) => `[${tag}]`).join(" ")}.
- Put an emotion tag at the start of a sentence, [emphasis] right before the word to stress, and [break] or [long-break] for pauses. Don't tag every sentence.
- Open with a strong hook.`;
}

export type AgentProgress = {
  // Steps finished so far; "warn" marks a draft sent back for being too long
  steps: { label: string; state: "done" | "warn" }[];
  // What's happening now, or null when the turn is over
  running: string | null;
};

type TurnInput = {
  project: Project;
  // Earlier messages this session: the user's requests and the agent's replies
  history: ChatMessage[];
  message: string;
  saveDraft: (draft: ScriptDraft) => Promise<Project>;
  onProgress: (progress: AgentProgress) => void;
};

// One agent turn: call the model, run the tools it asks for, and repeat until it replies in plain text
export async function runAgentTurn({ project, history, message, saveDraft, onProgress }: TurnInput) {
  const messages: ChatMessage[] = [{ role: "system", content: systemPrompt(project) }, ...history, { role: "user", content: message }];
  const progress: AgentProgress = { steps: [], running: project.script ? "Reading your note" : "Planning the script" };
  const report = () => onProgress({ steps: [...progress.steps], running: progress.running });
  report();

  let current = project;
  let saved = false;
  let reminded = false;
  let reply: string | null = null;
  let model = "";
  let cost = 0;

  for (let step = 0; step < MAX_STEPS && reply === null; step++) {
    let response;
    try {
      // Once a draft is saved, the rest is only the short note, so a slow model doesn't keep you waiting
      response = await createChatCompletion({ messages, tools: TOOLS, timeoutMs: saved ? NOTE_TIMEOUT_MS : undefined });
    } catch (error) {
      // The draft is already saved, so finish with the default note instead of an error
      if (saved) break;
      throw error;
    }
    model = response.model;
    cost += response.cost;
    messages.push(response.message);

    if (response.promptTokens > RESEARCH_TOKENS && !progress.steps.some((s) => s.label.startsWith("Researched"))) {
      progress.steps.push({ label: "Researched sources on the web", state: "done" });
    }

    const calls = response.message.tool_calls ?? [];
    if (!calls.length) {
      // Models like to write the first draft in the chat, or say "Saved…" after a change request without
      // calling the tool at all. Either way, send them back to the tool once.
      const claimsChange = /\b(saved|updated|revised|rewr(ote|itten)|added|changed|tightened|made it)\b/i.test(response.message.content ?? "");
      if (!saved && !reminded && (!current.script || claimsChange)) {
        reminded = true;
        messages.push({
          role: "user",
          content: current.script
            ? "You haven't saved anything this turn. Call save_script with the full rewritten script; don't just describe the change."
            : "Save the script with the save_script tool. Don't write it in the chat.",
        });
        progress.running = "Saving the draft";
        report();
        continue;
      }
      reply = plainText(response.message.content ?? "") || "Done.";
      break;
    }

    for (const call of calls) {
      let result: string;
      try {
        if (call.function.name !== "save_script") throw new Error(`There's no tool called ${call.function.name}.`);
        const args = JSON.parse(call.function.arguments || "{}");
        // The project's voice count, unless the model switched it (the user asked for a dialogue, say)
        const speakers = args.voices === 1 || args.voices === 2 ? (args.voices as 1 | 2) : current.speakers;
        const dialogue = isDialogue({ speakers });
        // A dialogue is split into turns and saved in one tidy "Speaker: line" form
        const turns = dialogue ? parseDialogue(cleanScript(String(args.script ?? ""))) : undefined;
        const script = turns ? formatDialogue(turns) : cleanScript(String(args.script ?? ""));
        const words = turns ? countDialogueWords(turns) : countWords(script);

        if (!script) {
          result = "The script was empty. Write it and save again.";
        } else if (turns && new Set(turns.map((turn) => turn.speaker)).size < 2) {
          result = 'A dialogue needs both speakers. Start each line with "Host:" or "Guest:" and save again.';
        } else if (isOverBudget(words, current.target_seconds)) {
          // The word budget is enforced here, not trusted to the model
          const budget = wordBudget(current.target_seconds);
          progress.steps.push({ label: `Draft too long (${words} words), shortening`, state: "warn" });
          progress.running = "Shortening the draft";
          result = `Too long: ${words} words. The limit is ${budget} words for ${current.target_seconds} seconds. Rewrite it shorter and save again.`;
        } else {
          // One voice clears any old dialogue turns
          current = await saveDraft({ title: args.title, script, speakers, turns: turns ?? null, word_count: words, revision: current.revision + 1 });
          saved = true;
          progress.steps.push({ label: `Saved draft v${current.revision}${dialogue ? " for two voices" : ""}`, state: "done" });
          progress.running = "Writing a note";
          result = `Saved as v${current.revision}: ${words} words, about ${estimateSeconds(words)} seconds.`;
        }
      } catch (error) {
        result = error instanceof SyntaxError ? "The tool arguments weren't valid JSON. Try again." : String(error);
      }
      messages.push({ role: "tool", tool_call_id: call.id, content: result });
    }
    report();
  }

  progress.running = null;
  report();

  return {
    reply: reply ?? (saved ? "Here's the new draft. Want any changes?" : "I couldn't finish that one. Try asking again."),
    model,
    cost,
    saved,
  };
}
