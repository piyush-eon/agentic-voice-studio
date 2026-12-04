<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/brand/wordmark/wordmark-white.png">
    <img src="assets/brand/wordmark/wordmark-blue.png" alt="Timbr" width="300">
  </picture>
</p>

<p align="center">
  The source code for a React Native project tutorial on the <a href="https://www.youtube.com/@RoadsideCoder">RoadsideCoder</a> YouTube channel.
  <br>
  Build an AI voice-over app with Expo and free OpenRouter models: an agent that researches and writes scripts, then voices them in a library voice or your own cloned voice.
</p>

<p align="center">
  <img alt="Expo SDK 58" src="https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white">
  <img alt="React Native 0.88" src="https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=black">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white">
  <img alt="OpenRouter" src="https://img.shields.io/badge/AI-OpenRouter-2f5fe0">
  <img alt="Clerk" src="https://img.shields.io/badge/Auth-Clerk-6C47FF?logo=clerk&logoColor=white">
  <img alt="Supabase" src="https://img.shields.io/badge/DB-Supabase-3ECF8E?logo=supabase&logoColor=white">
</p>

---

## What it does

1. **Describe the video.** "A 30s Short on why cats sleep so much", or a podcast intro, an ad, a story.
2. **Timbo writes the script.** An AI agent researches the web when facts matter, writes to your target length and saves every draft. Ask for changes in the chat.
3. **Approve and record.** Pick a voice and speed. The script's delivery tags (`[excited]`, `[whispering]`, `[break]`) are acted out, not read aloud.
4. **Listen, share, export.** The player shows the speaker's photo with a live caption. Share or export the MP3.

## Features

- **Studio agent:** a tool-calling agent on free models, with web research (`web_fetch`), a `save_script` tool, word-budget guards and a step timeline you can watch.
- **Six formats:** Short, Explainer, Narration, Story, Ad and Podcast intro.
- **One or two voices:** any format can be a Host and Guest conversation. Ask for "a dialogue" in the chat and Timbo switches.
- **Voice cloning:** read a teleprompter for about 20 seconds, or upload a clip. Your clone works in single-voice and two-voice scripts.
- **Library:** every project with an inline waveform player, script previews, format filters and swipe to delete.
- **Free and Pro plans:** Clerk Billing with web checkout, already signed in through Native to Web SSO. Pro records on Fish's paid route, and the player shows what each recording cost.
- **Face ID sign-in,** local notifications when a script or voice-over is ready, and chats saved per project.

## Meet Timbo

<p>
  <img src="assets/brand/mascot/orb-idle.png" alt="Timbo idle" width="64">
  <img src="assets/brand/mascot/orb-listening.png" alt="Timbo listening" width="64">
  <img src="assets/brand/mascot/orb-thinking.png" alt="Timbo thinking" width="64">
  <img src="assets/brand/mascot/orb-done.png" alt="Timbo done" width="64">
  <img src="assets/brand/mascot/orb-error.png" alt="Timbo error" width="64">
</p>

Timbo is the orb that writes your scripts. He idles, listens while you record a clone, thinks while he writes, and celebrates when it's done.

## Tech stack

| Layer              | What's used                                                                                             |
| ------------------ | ------------------------------------------------------------------------------------------------------- |
| App                | Expo SDK 58, React Native 0.88, Expo Router (native tabs), TypeScript                                   |
| Styling            | NativeWind v4 (Tailwind classes)                                                                        |
| Auth and billing   | Clerk: email code, Face ID, Clerk Billing                                                               |
| Database and files | Supabase Postgres with row-level security on the Clerk user id, plus Storage for MP3s and voice samples |
| Server state       | TanStack Query                                                                                          |
| App state          | Zustand                                                                                                 |
| Script agent       | OpenRouter chat completions with the `models` fallback array (free Nemotron models)                     |
| Voice              | OpenRouter text to speech with Fish Audio S2.1 (free route; Pro records on the paid S2.1 Pro route)     |
| Audio              | `expo-audio` for playback and recording, `expo-file-system` for caching                                 |

## Getting started

### What you need

- Node 20+ and the [Expo Go](https://expo.dev/go) app on your phone
- Free accounts on [Clerk](https://clerk.com), [Supabase](https://supabase.com) and [OpenRouter](https://openrouter.ai)

### 1. Install

```bash
git clone https://github.com/piyush-eon/agentic-voice-studio.git
cd agentic-voice-studio
npm install
cp .env.example .env
```

### 2. Clerk

1. Create an application with **Email verification code** sign-in.
2. Under User & authentication, turn on **First and last name**.
3. Copy the **Publishable key** into `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`.
4. For the Pro plan (optional):
   - Billing → turn billing on for users. The development gateway needs no Stripe account.
   - Add the plans `free_user` ($0) and `pro` ($9.99/month).
   - Native applications → turn on **Native to Web SSO**.

### 3. Supabase

1. Authentication → Sign In / Providers → Third-Party Auth → add **Clerk**, and paste your Clerk **Frontend API URL**.
2. Open the SQL Editor and run [`scripts/schema.sql`](scripts/schema.sql). It creates the tables, row-level security and the private `audio` storage bucket.
3. Copy the project URL and the **publishable** key into `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY`.

### 4. OpenRouter

Create an API key and paste it into `EXPO_PUBLIC_OPENROUTER_API_KEY`. Script writing and Free recordings use `:free` models, so they cost nothing. Pro recordings use Fish's paid S2.1 Pro route (about $15 per million characters, so under a cent for a 30s script): add a few dollars of credit to test Pro, or set `PAID_SPEECH` to `false` in `src/lib/services/openrouter.ts` to keep everyone on the free route.

> Free models allow **50 requests a day** per account. A Studio message uses up to 5, a recording 1, and a two-voice recording with a clone 1 per line. Adding $10 of credits raises the limit to 1,000 a day.

### 5. Run it

```bash
npx expo start
```

Scan the QR code with Expo Go. Face ID sign-in and the native splash screen need a development build: `npx expo run:ios` or `eas build --profile development`.

## Project structure

```
src/
  app/              Screens (Expo Router)
    (tabs)/         Home, Studio, Voices, Library
    clone.tsx       Clone your voice
    new.tsx         Plan a voice-over
    record.tsx      Pick voices and record
    generation/     Recording and the player
  components/       Shared UI (voice picker, waveform, Timbo, cards)
  hooks/            Queries, mutations, the agent, audio players
  lib/
    services/       Supabase, OpenRouter and the agent loop
    script-guards   Word budget and script clean-up
    dialogue        Host and Guest parsing
  store/            Zustand studio store
scripts/schema.sql  Database, RLS and storage setup
```

## Scripts

```bash
npx expo start      # dev server
npx expo lint       # ESLint
npx tsc --noEmit    # type check
```

## A note on the API key

To keep the tutorial simple and free, the app calls OpenRouter straight from the phone with an `EXPO_PUBLIC_` key, so anyone with the app could extract it. That's fine for a free-tier key with a spending limit. For a real release, move the agent and recording into a server function (for example, Supabase Edge Functions) and keep the key there.

## Credits

- Voices by [Fish Audio](https://fish.audio) through [OpenRouter](https://openrouter.ai).
- Nandini's photo: ["I don't know about you, but I'm feeling 22!"](https://www.flickr.com/photos/61732052@N02/18230082861) by Flickr user 61732052@N02, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/), cropped.
- The other library voice photos are from [Pravatar](https://pravatar.cc). Their only license note is "CC0" in the site title, so check before reusing them. The faces are not the people behind the voices.
- Built by [RoadsideCoder](https://www.youtube.com/@RoadsideCoder) as a React Native project tutorial on YouTube, sponsored by OpenRouter.
