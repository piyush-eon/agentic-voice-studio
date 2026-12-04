// OpenRouter, called straight from the app with one key for both chat and speech (see the Backend Decision).
const BASE_URL = "https://openrouter.ai/api/v1";

// Text to speech. Free uses Fish's free route (the only free text-to-speech model left). Pro records
// voice-overs on Fish's paid route: the same voices and quality, without the shared 50-a-day free limit
// or busy errors. Previews and a clone's first line stay on the free route for everyone.
export const SPEECH_MODELS = {
  free: "fish-audio/s2.1-pro-free:free",
  pro: "fish-audio/s2.1-pro",
};
// Pro records on the paid route; set to false to keep everyone on the free route
export const PAID_SPEECH = true;

export function speechModelFor(pro: boolean) {
  return pro && PAID_SPEECH ? SPEECH_MODELS.pro : SPEECH_MODELS.free;
}

export function isPaidSpeech(model: string | null | undefined) {
  return model === SPEECH_MODELS.pro;
}

// The Studio agent. OpenRouter tries each in order when one is busy; openrouter/free picks any free model.
export const AGENT_MODELS = [
  "nvidia/nemotron-3-ultra-550b-a55b:free",
  "nvidia/nemotron-3.5-lightning:free",
  "openrouter/free",
];

// "nvidia/nemotron-3.5-lightning:free" → "Nemotron"
export function modelLabel(model: string) {
  const name = model.split("/").pop()?.split(/[-:]/)[0] ?? model;
  return name.charAt(0).toUpperCase() + name.slice(1);
}

function apiKey() {
  const key = process.env.EXPO_PUBLIC_OPENROUTER_API_KEY;
  if (!key)
    throw new Error("Add EXPO_PUBLIC_OPENROUTER_API_KEY to the .env file");
  return key;
}

// The key's 50 free requests a day are used up (not just a busy model). They reset at midnight UTC,
// and the response says when in X-RateLimit-Reset (milliseconds).
function isDailyCap(response: Response) {
  return (
    response.status === 429 &&
    response.headers.get("X-RateLimit-Remaining") === "0"
  );
}

// Errors come back as JSON: { error: { message, code, metadata } }
async function errorFrom(response: Response) {
  const body = await response.json().catch(() => null);
  const message: string =
    body?.error?.message ?? `OpenRouter returned ${response.status}`;
  if (
    isDailyCap(response) ||
    body?.error?.metadata?.limit_source === "openrouter_free_tier_daily"
  ) {
    const reset = Number(response.headers.get("X-RateLimit-Reset"));
    const time = reset
      ? new Date(reset).toLocaleTimeString([], {
          hour: "numeric",
          minute: "2-digit",
        })
      : "midnight UTC";
    return new Error(
      `Today's 50 free requests are used up. They come back at ${time}.`
    );
  }
  if (response.status === 429)
    return new Error("The free models are busy right now. Try again in a bit.");
  return new Error(message);
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Free models get rate-limited, so retry busy responses (429, 503) up to 3 times: 1s, 2s, 4s.
// The daily cap is a 429 too, but it returns straight away.
async function fetchWithRetry(path: string, body: object, signal?: AbortSignal) {
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(`${BASE_URL}${path}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal,
    });
    // Retrying won't help once the daily free requests are gone
    const busy =
      (response.status === 429 && !isDailyCap(response)) ||
      response.status === 503;
    if (!busy || attempt === 3) return response;
    await wait(1000 * 2 ** attempt);
  }
}

// Chat messages in OpenAI's format, which OpenRouter uses for every model
export type ToolCall = {
  id: string;
  type: "function";
  function: { name: string; arguments: string };
};
export type ChatMessage =
  | { role: "system" | "user"; content: string }
  | { role: "assistant"; content: string | null; tool_calls?: ToolCall[] }
  | { role: "tool"; tool_call_id: string; content: string };

type ChatResponse = {
  model: string;
  choices: { message: { content: string | null; tool_calls?: ToolCall[] } }[];
  usage?: { prompt_tokens?: number; cost?: number };
};

// A free model can think for minutes or never answer, so every chat request gets a time limit
const CHAT_TIMEOUT_MS = 90_000;

// One chat request (no streaming). Returns the reply, which model answered and what it cost.
export async function createChatCompletion({
  messages,
  tools,
  timeoutMs = CHAT_TIMEOUT_MS,
}: {
  messages: ChatMessage[];
  tools: object[];
  timeoutMs?: number;
}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let data: ChatResponse;
  try {
    const response = await fetchWithRetry(
      "/chat/completions",
      { models: AGENT_MODELS, messages, tools },
      controller.signal
    );
    if (!response.ok) throw await errorFrom(response);
    data = await response.json();
  } catch (error) {
    if (controller.signal.aborted)
      throw new Error("Timbo took too long to answer. Try again.");
    throw error;
  } finally {
    clearTimeout(timer);
  }

  const message = data.choices[0]?.message;
  if (!message)
    throw new Error("The model returned an empty reply. Try again.");
  return {
    // Only the fields we send back next time; the model's private "reasoning" is left out
    message: {
      role: "assistant" as const,
      content: message.content,
      tool_calls: message.tool_calls,
    },
    model: data.model,
    promptTokens: data.usage?.prompt_tokens ?? 0,
    cost: data.usage?.cost ?? 0,
  };
}

// One line of a two-voice dialogue; every turn needs its own voice
export type SpeechTurn = { text: string; voice: string };

// A recorded sample of someone's voice, sent with each request to speak in that voice (cloning).
// Fish takes the sample instead of a voice id, and won't take one with a multi-speaker input.
export type VoiceReference = { data: string; format: string };

type SpeechRequest = {
  // Script text, or the turns of a dialogue; inline tags like [excited] or [break] are acted out, not read aloud
  input: string | SpeechTurn[];
  // A Fish voice id (library voice); leave it out when sending a reference
  voice?: string;
  reference?: VoiceReference;
  // Optional direction for the whole clip, e.g. "energetic, upbeat"
  instructions?: string;
  speed?: number;
  // The free route unless a Pro recording passes the paid one (speechModelFor)
  model?: string;
};

// Text to speech. Returns the MP3 bytes and OpenRouter's generation id (used to look up the cost).
export async function createSpeech({
  input,
  voice,
  reference,
  instructions,
  speed,
  model = SPEECH_MODELS.free,
}: SpeechRequest) {
  const response = await fetchWithRetry("/audio/speech", {
    model,
    input,
    voice,
    input_references: reference
      ? [
          {
            type: "input_audio",
            input_audio: { data: reference.data, format: reference.format },
          },
        ]
      : undefined,
    instructions,
    speed,
    // The default is raw PCM, which won't play as an MP3
    response_format: "mp3",
  });
  if (!response.ok) throw await errorFrom(response);

  return {
    audio: await response.arrayBuffer(),
    generationId: response.headers.get("X-Generation-Id"),
    model,
  };
}

// What a paid request cost, in dollars. OpenRouter's stats appear 4 to 6 seconds after a speech
// request (404 until then, measured 4 Dec), so it checks every 1.5s for up to 15s; null if they never
// show up (the recording still saves).
export async function getGenerationCost(generationId: string) {
  for (let attempt = 0; attempt < 10; attempt++) {
    await wait(1500);
    const response = await fetch(
      `${BASE_URL}/generation?id=${encodeURIComponent(generationId)}`,
      {
        headers: { Authorization: `Bearer ${apiKey()}` },
      }
    );
    if (response.ok) {
      const body = await response.json().catch(() => null);
      const cost = body?.data?.total_cost;
      if (typeof cost === "number") return cost;
    }
  }
  return null;
}
