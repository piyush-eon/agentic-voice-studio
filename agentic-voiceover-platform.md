# Timbr: YouTube Project Plan (Agentic Voiceover Platform)

## Context / Origin

- Sponsored video for **OpenRouter**.
- Campaign asks:
  - a real working build, depth over coverage
  - at least one multimodal feature
  - real code and real cost (`usage.cost`)
  - honest technical takes
- Their pitch: "one API for every AI model: one key, one endpoint, one bill."
- **Clerk** (also a sponsor, as in previous videos) asked for their **biometric sign-in** to be included.
- Product: a mobile app that turns a video idea into a researched script and an expressive voice-over, optionally in the user's **own cloned voice**.
  - Agentic, not a TTS textbox: the agent plans, researches, writes and revises, then waits for approval before generating audio.
- Rejected ideas:
  - **AI Ad Creator:** image and video generation have no free models on OpenRouter.
  - **AI Travel Companion:** speech-to-text has no free route.
  - Plain "VoiceCraft" TTS studio: replaced by the agentic version.
- Previous React Native video to match in style: [React Native Full Stack Course (2026)](https://youtu.be/HJOCD3yy9mw), the "Wealth" finance app, 5h25m.
  - **Same pattern:** Expo + NativeWind, Clerk + Supabase with Clerk as Supabase's auth provider, Zustand, TanStack Query, AI called straight from the app, EAS publish.
  - **Cut this time:** React Native basics (SafeAreaView, FlatList, styling) and the long hand-built auth UI. Point beginners to the old video.
  - **Kept the same (decided 24 Nov 2026):** the app calls the AI API directly, as Wealth did with `EXPO_PUBLIC_GEMINI_API_KEY`. No backend of our own. Say the trade-offs on camera (see Backend Decision).

## Budget Decision

- **$0 for viewers.** Free mode uses only `:free` models, all tested with a $0-balance key (`usage.cost` = 0).
- **Pro mode** uses paid models with the same code (only the `PLANS` config changes) and shows real `usage.cost` per generation. This covers the sponsor's "real cost" ask.
- Asked OpenRouter (short message) for about $50 of credits for Pro mode, and whether `fish-audio/s2.1-pro-free:free` will stay available. **Waiting on their reply.**

## Naming

- **Product name: Timbr.**
  - "Timbre" is the quality that makes a voice sound like *you*, which ties to cloning.
  - Fits the past vowel-dropped pattern (Trimrr, Kribb, Servd, Welth) while sounding like a modern startup. "Timbr Labs" works too.
- Runner-up: **Formant** (the audio frequencies that make a voice unique). More lab-like, flagship feel like Forge and Outpost.
- Other options considered: Hotmic, Dubbr, Resonix, Larynx Labs, Cadenz.
- **Avoid (already AI or voice products):** Octave (Hume AI TTS), Sonix, Vocode, Phonic.
- **Not yet checked:** domain and trademark availability for Timbr.

## Branding (approved 24 Nov 2026)

- **Sketches:** https://claude.ai/artifact/BBjgTQQ9fpsEMGjXvd6orr
- **Logo (app icon and wordmark): waveform "t"**
  - A bold lowercase t. The crossbar is 7 uneven voice-note bars: 3 left of the stem, 4 right. The stem has a curved tail.
  - Reads at 29px. The bars can animate as the loading state.
  - Small-size version (60px and below, nav bars): 5 wider uneven bars (2 left, 3 right), so the crossbar doesn't blur.
  - Wordmark: "tı" drawn as one shape, then "mbr" in Figtree 800 with tight tracking.
    - The wordmark's bars are a bit bolder than the icon's: width 6 (7 at small sizes) vs 5 (6), on the same centres.
    - The waveform is the icon's own bars, at the same heights and position, plus short bars over the i (2 at full size, 1 small).
    - The t's stem starts higher than in the icon, so a clear stretch of stick shows above the waveform. The t is about 0.87em tall.
    - The i has no dot. The waveform continues over it, with short bars where the dot would be.
    - The dotless i uses Figtree 800's stem width (0.156em), but is shortened to about 0.89 of the x-height so the waveform clears it.
    - The small-size version (fewer, wider bars) is used at 22px and below.
- **Splash:** the waveform t on `#f5f6f8` (light) or `#0e1014` (dark). The voiceprint ring (old Logo B) was dropped on 24 Nov. Applied 27 Nov in `app.json` (`expo-splash-screen` plugin, a `dark` variant), then switched from the t mark to the full **blue wordmark** at 200 wide (`wordmark-white` in dark); it replaced Expo's template blue `#208AEF`. Native splash config only applies in a build: Expo Go shows its own loading screen (just "Timbr"). So the root layout hides the native splash straight away and draws the same picture itself until Clerk has loaded and at least 800 ms have passed; that shows in Expo Go, and in a build it looks like one continuous splash.
- **Colour:** the Studio blue already in the app.
  - Brand `#3d6ef5`.
  - Accent `#2f5fe0` (light) and `#5b8cff` (dark).
  - Ink `#0e1014`.
- **Mascot: Timbo, the orb** (decided 24 Nov 2026; replaces the earlier mic-bot design)
  - A glowing blue orb (radial gradient from `#cfe0ff` through `#5b8cff` to `#1d3a8a`, with a soft glow) and happy arc eyes (closed, content). Round dot eyes were tried and felt uncanny.
  - Small sizes (the Studio "working" indicator, chat): just the orb. It's the AI indicator and the mascot in one.
  - Big moments (empty states, the "You're on Pro" celebration, errors): the same orb sitting in a grey mic yoke and stand.
  - States:
    - Idle: arc eyes, slow breathing.
    - Listening: rings pulse outward during clone recording.
    - Thinking: three logo bars bounce under the eyes.
    - Done: arc eyes plus a small smile, a green sparkle, one hop.
    - Error: the glow turns grey and the eyes droop.
  - Not in lists, the player or settings.
  - Rejected: the boxy mic bot (cluttered at 30px), a sound-blob mascot (too common), and the sound-wave "r" logo (weak as an icon).
- **Assets to make:**
  - iOS icon and Android adaptive icon
  - Splash screen
  - Animating the 5 mascot states (on hold)
  - YouTube thumbnail lockup

- **Asset generation:** `scripts/generate-assets.py` draws every asset as SVG and renders it to PNG.
  - Text is converted to outlines from the Figtree files in `public/source/`, so it doesn't depend on installed fonts.
  - Re-run after any logo change: `pip install fonttools brotli resvg-py`, then `python3 scripts/generate-assets.py`.
- **Asset layout in `public/`:**
  - Root (Expo app config):
    - `icon.png`: 1024px, full-bleed blue, for iOS.
    - `adaptive-icon.png` and `adaptive-icon-monochrome.png`: Android foreground on transparent, inside the safe zone. The background colour is `#3d6ef5`.
    - `splash-icon.png` and `splash-icon-dark.png`: the waveform t in the light and dark accent colours.
    - `favicon.png`: 48px, for web.
  - `brand/logo/`: `logo`, `logo-dark`, `logo-white`, `logo-small`, `logo-small-dark`, as SVG and PNG.
  - `brand/wordmark/`: `wordmark`, `wordmark-dark`, `wordmark-blue`, `wordmark-white`, `wordmark-small`, `wordmark-small-dark`, as SVG and PNG.
  - `brand/mascot/`: `orb-{idle,listening,thinking,done,error}` (small orb) and `timbo-{…}` (orb in the mic stand), as SVG and PNG. These are still images; animation is on hold (see Open / Next Steps).
  - `social/`:
    - `thumbnail-lockup`: a white wordmark on transparent, for YouTube thumbnails.
    - No OG or Twitter images: there's no website, so there are no link previews.
  - `source/`: Figtree 800 and 500 (latin subset, OFL licence), used for the text outlines.
  - In the Expo repo, the root files go in `assets/images/` and are referenced from `app.json`.

## Verified OpenRouter Findings (tested 4 Nov 2026)

Full logs and scripts: `planning/openrouter/` (`LEARNINGS.md`, `AGENT_LEARNINGS.md`, `VOICECRAFT_BRIEF.md`, `tts_test.py`, `agent_test.py`, `agent_test2.py`, `outputs/`).

### Free-tier facts
- No free credits on signup.
- `:free` limits: 20 requests/min, **50 requests/day** under $10 lifetime purchases (1,000/day after).
  - About 4 requests per voice-over, so roughly 12 full runs a day.
- Free models can also return **429 from the upstream provider** at any time (shared pool), separately from your own limits.
- **No free image or video generation.** Listings showing $0 are only the input price; output is billed.
- **No free speech-to-text.**
  - All `/audio/transcriptions` models are paid.
  - Free chat models need a $0.50 balance for audio input (402).
  - Some `:free` models (`inkling-small`) are gated to "agentic harnesses" (403).
- `web_search` is never free (cheapest $0.001/request). `web_fetch` on the `openrouter` engine is free.

### TTS: `fish-audio/s2.1-pro-free:free` (all confirmed by listening)
- Endpoint: `POST /api/v1/audio/speech`. Returns raw bytes; store the `X-Generation-Id` header.
- **Always send `response_format: "mp3"`** (the default is PCM).
- Works:
  - emotion via `instructions`
  - inline tags (`[excited]`, `[whispering]`, `[pause]`), acted out rather than read aloud
  - Hindi, which sounds natural
  - `speed`
  - public Fish voice IDs (the ID from `fish.audio/m/<id>`)
- **Multi-speaker:** `input` is an array of turns, and **every turn needs a `voice`**. The speaker label alone does nothing.
- **Cloning:** `input_references: [{type: "input_audio", input_audio: {data: <base64>, format: "mp3"}}]`; the transcript is optional.
  - A 10s clip from Piyush's reel cloned convincingly in English and Hindi.
- Latency: about 3s for short lines, about 22s for 50s of audio. Generation runs as a background job.
- No pitch or volume parameters.
- HeyGen free TTS shut down 20 Nov 2026, so Fish is the **only free TTS** left. There's no backup.
- Working voice IDs:
  - `b347db033a6549378b48d00acb0d06cd`
  - `802e3bc2b27e49c2995d23ef70e6ac89`
  - `7f92f8afb8ec43bf81429cc1c9199cb1`

### Agent (tool calling on free models)
- Main: `nvidia/nemotron-3-ultra-550b-a55b:free`. Best scripts, uses delivery tags well.
- Fallbacks: `nvidia/nemotron-3.5-lightning:free`, then `openrouter/free`.
- Rejected:
  - `cohere/north-mini-code:free` (emojis and hashtags)
  - `thinkingmachines/inkling:free` (expired)
  - Gemma 4 and Xing 4.0 (only 429s in testing)
  - `dots-3-note-preview` (expires 31 Dec)
- Real agentic test:
  - The agent decided by itself when to research.
  - It respected the approval gate.
  - It mapped "my cloned voice" to the right tool argument.
- Must be enforced in code, not by the prompt:
  - **Length:** asked for 15s, got 36s. Use a word budget of about 2.5 words/sec with a rewrite-if-over check.
  - **Draft saving:** the model only saved on approval. Fix: scripts reach the user only through `save_script`, so every draft is saved.
  - **Script hygiene:** strip markdown and emojis; allow only listed tags (it invented `[smirk]` and `[sipping sound]`).
- `web_fetch` is invisible in the response (no tool call or annotation). The only evidence is the prompt tokens: about 550k for one docs page.

## Tech Stack

| Layer | Choice |
|---|---|
| App | React Native + Expo + TypeScript, Expo Router, **development build** (not Expo Go) |
| UI | NativeWind + React Native Reusables, light and dark from one token set |
| Auth and billing | Clerk (`@clerk/expo`) + biometrics (`@clerk/expo-biometrics`) + Clerk Billing for Pro |
| DB / storage | Supabase Postgres + Storage, with Clerk as Supabase's third-party auth provider; RLS on `auth.jwt()->>'sub'` |
| Backend | **None.** The app calls OpenRouter directly with `EXPO_PUBLIC_OPENROUTER_API_KEY` (agent loop, guards, TTS in `lib/services`). |
| AI | OpenRouter, no AI SDK; hand-written tool loop |
| Server state | TanStack Query: projects, messages, voices, library, usage; mutations for agent turns and generation |
| App state | Zustand: `useStudioStore` (open project, voices, speed) |
| Effects | `expo-blur`, `@gorhom/bottom-sheet`, Reanimated, Skia (waveforms), `expo-haptics`, `expo-audio` |
| Subscriptions | Clerk Billing (see Backend Decision) |

- Simple reads go straight from the app to Supabase with the Clerk token (same `useSupabase()` hook as the last course).

## Backend Decision (24 Nov 2026)

- **No Edge Functions.** Same approach as Wealth: the app calls OpenRouter directly. The user wants to avoid server code where possible.
  - Considered: 2 Edge Functions (`agent`, `generate`; `clone-voice` wasn't needed). Draft code was shown in chat.
  - Considered: Expo Router API routes. They work locally with `npx expo start`, but EAS Hosting's free plan allows 10 CPU-ms and 10 subrequests per request, and native deploys are alpha.
- **Trade-offs to state on camera:**
  - The key ships in the app and can be extracted. A copied key can use up the shared 50-a-day free limit, and later the Pro credits.
  - Pro is checked in the app, not on a server.
  - Generation runs on the phone (about 22s for 50s of audio). Keep the app open; a failed clip shows Regenerate.
  - A real launch moves the AI calls to a server.
- **Pro with Clerk Billing:**
  - The plan comes from `useAuth().has({ plan: "pro" })`, which works on native and picks the `PLANS` model list. No `plan` column in `profiles`.
  - Clerk's checkout is web-only, including in Expo: `<PricingTable />` comes from `@clerk/expo/web` in a `.web.tsx` file. Clerk has no Apple or Google in-app purchase integration.
  - Upgrade flow:
    1. `expo-web-browser` `openAuthSessionAsync(url, "timbr://")` opens `upgrade.web.tsx` in an in-app browser sheet.
    2. The user pays, and the page redirects to `timbr://`, which closes the sheet.
    3. The app refreshes the session, and `has()` turns true.
  - Not an embedded WebView: Google sign-in is blocked there (`disallowed_useragent`).
  - In development the phone opens the page from the Expo dev server at `http://<laptop-ip>:8081/upgrade`. Dev instances use Clerk's shared test Stripe account.
  - **Signed in on the web via Clerk's Native to Web SSO** (released 25 Nov 2026, `@clerk/expo` 4.17+): `prepareSessionTransfer({ destination, presentation: "browser" })` gives a one-time link (60s) that opens the page signed in as the app's user. iOS opens it in the auth sheet; Android uses `openInBrowser` (system browser, needs `expo-intent-launcher` + `expo-application`), because Custom Tabs can't redeem it. Turn on **Native to Web SSO** under Native applications in the Clerk Dashboard (free in development, Pro/Business plan in production).
  - The plan is checked with `has({ plan: "pro" })`; feature keys on the pricing card are labels only. Limits live in `src/lib/plans.ts`.
  - NativeWind on web needs `darkMode: "class"` in `tailwind.config.js`, or the upgrade page throws "Cannot manually set color scheme". Restart with `npx expo start -c` after changing it.
  - Clerk Billing limits (from Clerk's FAQ): USD only, Stripe only, 0.7% fee plus Stripe fees, no 3D Secure, and **not available in India**. App Store and Play rules generally require their own billing for digital subscriptions.
- **Questions for Clerk:**
  - India availability.
  - A supported way to pass the Expo session to the web checkout.
  - Plans for native checkout, and whether `usePlans` and `useSubscription` work on native.

## Clerk Biometrics (verified from Clerk docs, Nov 2026)

- **Sign-in methods:** email code plus biometrics only. No Google or Apple (decided 25 Nov 2026).
- Use `useBiometricCredentials()` from `@clerk/expo-biometrics`. The old `useLocalCredentials()` is deprecated and was password-only.
- **Flows:**
  - **Enroll** after a normal sign-in, once the session is active: `enroll({ reason })`.
  - **Returning user:** `getAvailability()` → `signIn()` → `setActive()`.
  - **Turn off:** `revokeCurrentDeviceCredential()`.
- **Needs:**
  - a development build, not Expo Go
  - a physical device (the iOS Simulator doesn't work)
  - Clerk Dashboard settings: Native API, plus "Sign-in with mobile biometrics"
  - `faceIDPermission` set through the `@clerk/expo` plugin in `app.json`
- **Platforms:**
  - iOS: Face ID / Touch ID.
  - Android: 9+ with a Class 3 biometric. Android 9 and 10 are biometric-only.
- **Caveat:** Clerk warns that Native API opens a sign-in route that skips browser CAPTCHA. Mention it honestly.
- **Tested (25 Nov 2026):** enrollment and Face ID sign-in work after email-code sign-in on a real iPhone.
- **UI copy:** label by device type ("Face ID", "Touch ID" or "fingerprint"), not "Face ID" everywhere.

## Design: "Studio" (light by default, plus dark)

- Blueprint with all mockups: https://claude.ai/artifact/2NKAARxZGJDZaKra5CvFF5
- **Design canvas (Claude Design):** https://claude.ai/artifact/Gd4QqpGmfeJaw9MvwyZjoU
  - All 20 screens at iPhone size (390×844), on a Light page (default) and a Dark page.
  - Clickable in Play: sign-in flow, tab bar, create, record, export and share, Settings sheets, upgrade.
  - Shared components: tab bar, waveform, Timbo (idle, thinking, done, error).
- **Look:**
  - graphite (dark) or cool off-white (light) surfaces
  - one bright blue for actions; red only for recording
  - glass only on floating chrome (tab bar, mini player)
  - waveforms everywhere
- **Trends used:**
  - bento grid home
  - visible agent work (step timeline)
  - bottom sheets
  - bold type with fewer boxes
  - floating tab bar with a centre "+"
- **Themes:** light by default (decided 25 Nov 2026), with Dark and System in Settings. Film mostly in light mode; show dark mode once in the theming chapter.
- **Avoid AI-design tells:** cream backgrounds, trendy serifs, mono labels, pill CTAs, purple gradients. Timbo, the orb, is the Studio indicator; the mic-stand version is for empty states, celebrations and errors.
- **Screens (15, plus the Upgrade, Checkout and Pro states in the blueprint):**
  1. Sign in (email code only)
  2. Face ID sign-in
  3. Turn on Face ID sheet
  4. Home (bento)
  5. Studio (agent chat, step timeline, length meter)
  5b. Studio, models busy: grey error Timbo, amber steps for each busy model, auto-retry 3 times with backoff on 429/503, "Your draft is safe", Cancel / Try now. Only shown when every model in the `models` fallback list fails.
  6. Approve and record sheet (voice, speed, quota; emotion is already in the script's tags)
  7. Generating: big thinking Timbo, waveform, steps, "Keep Timbr open until it's done."
  8. Player (waveform scrubber, cost)
  9. Library (glass mini player dropped 4 Dec 2026)
  9b. Library, empty: mic-stand Timbo (idle, bobbing), "No voice-overs yet", New voice-over button. Home's last-render tile reuses it small.
  10. Voices (swipe cards)
  11. Clone (teleprompter and mic-level rings)
  12. Dialogue (multi-speaker)
  13. Settings: a modal opened from the Home avatar (no tab bar). Profile hero with tap-to-change photo (expo-image-picker + Clerk user.setProfileImage()), monthly stats, the blue bento plan tile (Free: this month's limit as a ring + Upgrade; Pro: renewal, cost, Manage), grouped rows with current values, Sign out and Delete account at the bottom
- **Dropped:** the separate script editor. Its controls moved into the Approve sheet, and text edits happen in the Studio chat.

## Database (applied 26 Nov 2026)

- **Set up like Wealth:**
  - Clerk is a Supabase Third-Party Auth provider (Frontend API URL), so RLS reads `auth.jwt()->>'sub'`.
  - The SQL lives in `scripts/schema.sql`.
  - `src/lib/supabase.ts` (`createClerkSupabaseClient` with `accessToken`), `src/hooks/use-supabase.ts`, `src/hooks/use-user-sync.ts` (upsert on sign-in and on name/photo change, called from the tabs layout).
  - Env: `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_KEY` (publishable key).
- **Six tables.** The agent's output (script, audio) plus the Studio chat. `messages` was dropped on 26 Nov, then brought back the same day so a reopened project shows its conversation.
  - `users`: clerk_id (PK), email, name, image_url. Delete account removes this row first; everything cascades.
  - `projects`: title, brief, format (see `lib/formats.ts`), target_seconds, speakers (1 or 2), status (DRAFT | APPROVED), script, turns (dialogue only), word_count, revision (v1, v2), approved_at.
  - `voices`: clones only (library voices live in code): name, color, fish_voice_id, clip_path.
  - `generations`: project_id, voice (library key or voices.id, not an FK; the Host's for a dialogue), its own copy of `script` and `turns` (dialogue: each line with its voice, added 26 Nov), status (PENDING | RUNNING | DONE | FAILED), model, generation_id, cost_usd, seconds, audio_path, error.
  - `usage_events`: kind (CHAT | TTS | CLONE), model, cost_usd. One row per successful call; no project link, so deleting a project or clip can't reset the daily limit.
  - `messages`: project_id, role (user | assistant), content. Only the user's requests and Timbo's replies; the agent's tool steps aren't kept. Saved after each successful turn.
- **Dropped:** `script_versions` (the script is a column on `projects`).
- **Running SQL from the CLI:** `npx supabase db query --remote=<ref> --file scripts/schema.sql` hangs with no output unless it runs inside a terminal; wrap it in `script -q`.
- **Later:** private Storage buckets for MP3s and clone clips, in the generation chapter.

## Video Chapters (draft, about 4h50m)

1. Intro and demo (clone reveal, Free vs Pro, real cost)
2. Architecture: direct calls like Wealth, and what that trades off
3. Expo setup with a development build, NativeWind light and dark, Reusables, tabs
4. Clerk sign-in and Face ID with biometrics
5. Supabase with Clerk, database design, RLS
6. TanStack Query + Zustand: server state vs app state
7. Home screen
8. First sound: OpenRouter TTS from the app → play the MP3
9. Studio agent: tool loop, `web_fetch`, approval gate
10. Guards in code: word budget, saved drafts, clean scripts
11. Approve and record sheet
12. Generation: upload to Storage, progress, retries
13. Voice library and cloning your own voice
14. Dialogue mode
15. Library
16. Free vs Pro with Clerk Billing: PricingTable sheet, `has()`, `usage.cost` on screen
17. Fallbacks, 429s, free-tier limits (honest take)
18. Publish with EAS

## Build Log: Setup Steps and Bugs (25 Nov 2026)

Everything we hit while building, in order, so the video can show the real fixes.

### Project setup
- **Expo SDK 58.** The App Store's Expo Go only supports SDK 58, so the app uses 58 (RN 0.88, React 19.3, Expo Router in `src/app`).
- **Expo Go on a real iPhone:** the Expo CLI and the Expo Go app must be logged in to the same free Expo account.
- **Styling: NativeWind v4.2.7 (stable) + tailwindcss 3**, set up the same way as Welth.
  - `nativewind/babel` in `babel.config.js`, `withNativeWind` in `metro.config.js`, `src/global.css` imported in the root layout, `nativewind-env.d.ts`.
  - Brand colours live in `src/constants/colors.js`. `tailwind.config.js` reads them, and code imports them only for props without `className` (icon tints, `placeholderTextColor`).
  - v5 is still a release candidate, so it was skipped.
- **Theme:** light only for now (`userInterfaceStyle: "light"`). A theme switch can come later.

### Auth (Clerk)
- **Sign-in methods:** email code plus biometrics. No Google or Apple.
- **One screen for sign in and sign up** (`src/app/sign-in.tsx`):
  - email → `signIn.emailCode.sendCode`
  - `form_identifier_not_found` means a new email → ask for first and last name → `signUp.create({ emailAddress, firstName, lastName })` → `sendEmailCode`
  - 6-box code input → verify → `finalize`
- **Code input:** six boxes drawn over one invisible `TextInput`. One input keeps iOS "From Mail" autofill and paste working; six separate inputs break both. It auto-submits on the 6th digit.
- **Clerk dashboard settings:**
  - Email verification code on.
  - **First and last name** on (User & authentication). Without it, Clerk rejects the name fields.

### Biometric sign-in (needs a development build)
- **Doesn't work in Expo Go:** `@clerk/expo-biometrics` is a custom native module.
  - Expo's own `expo-local-authentication` can't help: Face ID isn't supported in Expo Go, and it can't create a Clerk session anyway.
  - In Expo Go, Clerk's `getAvailability()` throws. The app catches it and shows "Needs a development build".
- **Packages:** `npx expo install @clerk/expo-biometrics expo-dev-client`. The hook is `useBiometricCredentials` from `@clerk/expo/biometrics`.
- **`app.json`:**
  - `["@clerk/expo", { "appleSignIn": false, "faceIDPermission": "..." }]`
  - `ios.bundleIdentifier` / `android.package` set to `com.roadsidecoder.timbr`
- **Clerk dashboard:**
  - Native applications: turn on **Native API**, then add the iOS app: **App ID Prefix** (= Apple Team ID) + bundle ID.
  - User & authentication → **Biometric**: turn on **Sign-in with mobile biometrics**.
- **Flows in the app:**
  - **Enroll:** after sign-in, Home offers the "Sign in faster next time?" sheet once per account (flag in SecureStore). Settings has the same switch.
  - **Sign in:** if this phone has a credential, sign-in opens on "Welcome back, name" → `signIn()` → `result.setActive({ session })`.
    - The name, email and photo for that screen are saved in SecureStore at enrollment, because Clerk doesn't return them before sign-in.
  - **Turn off:** `revokeCurrentDeviceCredential()`, which revokes in Clerk too. It needs an active session, so delete account revokes first.
  - **Sign out keeps the credential**, so signing back in is one tap.
  - **Labels** come from the native module's `biometryType` (Face ID, Touch ID or fingerprint).
- **Works after email-code sign-in:** tested on a real iPhone. The docs didn't say so explicitly.

### Building to a real iPhone with a free Apple account
1. **Xcode → Settings → Accounts:** add your Apple ID → select "(Personal Team)" → **Manage Certificates → + → Apple Development**.
2. **iPhone:** connect by cable → Settings → Privacy & Security → **Developer Mode** on (the phone restarts).
3. **Build:** run `npx expo run:ios --device` and pick the iPhone and your team.
4. **Keychain prompt** ("codesign wants to access key"): enter your **Mac login password**, not your Apple ID password, then click **Always Allow**.
5. **iPhone:** if it says "device management settings do not allow apps from developer", go to Settings → General → **VPN & Device Management** → the Apple Development profile → **Trust**.
6. **Day to day:** run `npx expo start` and open the Timbr app instead of Expo Go. Rebuild only after adding native packages or changing `app.json`.
- **Free accounts:** the build expires after **7 days**, so rerun step 3.

### Bugs we hit and the fixes
- **"No code signing certificates are available to use"** (Expo CLI): Xcode had no Apple account. Fixed with step 1 above.
- **Certificate there but "0 valid identities found"** (`security find-identity -p codesigning -v`):
  - Cause: the Mac only had the old Apple WWDR intermediate certificate (expired Feb 2023). New certificates are signed by **WWDR G3**.
  - Fix: install `AppleWWDRCAG3.cer` from apple.com/certificateauthority into the login keychain.
- **Finding the Team ID with a free Personal Team** (Apple doesn't show it):
  - It's the `OU=` field of the Apple Development certificate: `security find-certificate -c "Apple Development" -p | openssl x509 -noout -subject`.
  - The code in brackets after the email is the certificate ID, **not** the Team ID.
- **Keychain keeps asking or rejects the password:**
  - The keychain password may be an old Mac password.
  - Or allow the signing tools once: `security set-key-partition-list -S apple-tool:,apple:,codesign: -s -k <mac-password> ~/Library/Keychains/login.keychain-db`
- **Clerk plugin adds the Sign in with Apple entitlement by default.** Free accounts can't sign that, so set `appleSignIn: false`.
- **Placeholder text with gaps between every letter** (iOS, e.g. "A s k  f o r…"):
  - Not from our styles; React Native's iOS placeholder picks up kerning.
  - Fix: set `letterSpacing: 0` (`tracking-normal`) on every `TextInput`.
- **Expo Go stuck on a black screen when opened with `simctl openurl`:** press `i` in the Expo terminal instead.
- **Xcode 27 has no `Simulator.app`.** The simulator window is in **DeviceHub.app** (inside Xcode.app/Contents/Applications).
- **Floating + button invisible:** `Link asChild` + a Pressable with a function `style` broke it. Fix: a plain `Pressable` with `router.push`.
- **`SafeAreaView` from `react-native-screens/experimental` defaults to `flex: 1`.** The composer took half the screen; fixed with `flex: 0`.
  - Its bottom inset includes the native tab bar, which is how the + and the composer sit right above the tabs.
- **Gap between keyboard and composer:** the tab-bar inset stayed while the keyboard was open. Fix: turn the bottom edge off on `keyboardWillShow` (iOS) / `keyboardDidShow` (Android).
- **`StyleSheet.absoluteFillObject` is gone in RN 0.88.** Use `absoluteFill` or `inset: 0`.
- **Name not saved at sign-up:** email-only sign-up never asked for it. Fixed with the name step plus the Clerk "First and last name" setting. Old accounts need deleting and re-creating.
- **Android `Alert` shows at most 3 buttons.** The photo menu uses `ActionSheetIOS` on iOS and a 3-button alert on Android.
- **Lint `react-hooks/set-state-in-effect`:** don't call a function that sets state straight from `useEffect`. Await the result, then set state, with an `active` flag for cleanup.
- **Profile photo:** `user.setProfileImage({ file: "data:image/jpeg;base64,..." })` works on React Native. The image comes from `expo-image-picker` with `base64: true`. Call `user.reload()` afterwards so the avatars update.

## Build Log, part 2: Database, data layer and subscriptions (26 Nov 2026)

### Supabase with Clerk (same as Wealth)
- **Steps, in order:**
  1. Supabase → Authentication → Sign In / Providers → Third-Party Auth → **Clerk**, paste the Clerk **Frontend API URL** (Clerk → API keys). No JWT template, no shared secret.
  2. Supabase → Connect → Expo: install `@supabase/supabase-js`, copy `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY` (the **publishable** key, `sb_publishable_…`) into `.env`.
  3. `src/lib/supabase.ts`: `createClerkSupabaseClient(getToken)` with `accessToken`. `src/hooks/use-supabase.ts`: memoized client.
  4. Run `scripts/schema.sql` in the SQL Editor (tables + RLS on `auth.jwt()->>'sub'`).
  5. `src/hooks/use-user-sync.ts`: upsert the user on sign-in, called from the tabs layout.
- **Differences from Wealth to mention:**
  - `useSupabase` uses `[getToken]` deps instead of `[]` (same result, no lint warning).
  - The sync upserts every time, so name and photo changes from Settings reach the `users` table.
  - `users` has a delete policy; Delete account removes the row first, and every table cascades.
- **Not needed:** Clerk's "Connect with Supabase" `role` claim step. Wealth worked without it, and so does Timbr.
- **Schema review (good on-camera moment):** started with 7 tables, cut to 5 after comparing with Outpost.
  - Dropped `messages` at first (like Outpost's `useChat`), then restored: Piyush wanted reopened projects to show their chat.
  - Dropped `script_versions`: the script is a column on `projects`, with a `revision` counter for the "v1, v2" labels. Each `generations` row keeps its own copy of the script.
  - Kept `usage_events`, unlinked from projects, so deleting a clip can't reset the daily limit (Outpost's `AgentPrompt` idea).
- **The blueprint artifact has an ER diagram** of the final schema, with crow's-foot lines for every foreign key.

### Supabase bugs and gotchas
- **"Could not find the table 'public.users' in the schema cache"** after signing in: the schema hadn't been run yet. Run `scripts/schema.sql`.
- **Supabase CLI hangs with no output** (`supabase link`, `db query --remote`): it waits on a hidden terminal prompt. Running it inside a pseudo-terminal works: `script -q /dev/null npx supabase db query --remote=<ref> --agent yes --yes --file scripts/schema.sql`.
- **CLI checks:** the CLI's database role is `supabase_read_only_user`, which can't see other roles' grants in `information_schema`. Use `has_table_privilege('authenticated', 'public.users', 'INSERT')` instead.
- **New tables were already granted to `authenticated`** on this project, so no extra `grant` was needed.
- **`supabase/.temp`** is the CLI's cache; it's in `.gitignore`.

### TanStack Query + Zustand (server state vs app state)
- **Packages:** `zustand`, `expo-network` (installed with `npx expo install`); `@tanstack/react-query` was already there.
- **Files:**
  - `src/lib/query/client.ts`: `staleTime: 30s`, `retry: 1`, plus React Native's `focusManager` (AppState) and `onlineManager` (expo-network).
  - `src/lib/query/keys.ts`: every key includes the Clerk user id; detail keys start with their list key.
  - `src/lib/services/*`: plain functions that **throw** on error (the fix from Wealth, so `isError` and retry work).
  - `src/hooks/queries/*` and `src/hooks/mutations/*`: `enabled: !!user`, mutations invalidate through the key factory.
  - `src/store/studio-store.ts`: voice and speed (not persisted yet). Delivery chips were dropped on 26 Nov: the script's tags carry the emotion.
- **Provider** in the root layout above `ClerkProvider`; `queryClient.clear()` on sign out and delete account.
- **Bug:** `focusManager`/`onlineManager` listeners attached at import crashed the **web** build with "window is not defined" (the web page is server-rendered). Fix: attach them only when `Platform.OS !== "web"`; TanStack handles the browser itself.

### Home and New voice-over with real data
- **Home:** greeting by time of day; This month tile counts this month's `TTS` usage against the plan's limit (was a daily Today tile until 2 Dec 2026); Your voice shows the clone or "Clone your voice"; Last render shows the newest finished clip or Timbo's empty state; Drafts lists real projects; pull to refresh.
- **New voice-over:** "Start with Timbo" creates a project (title from the idea, brief, format, length) and opens Studio on it. "Short" and "Narration" both save as `VOICEOVER`.
- **Supabase join:** `.select("*, projects(title)")` on `generations` gets the project title in one request.

### Settings
- **Plan card matches the design:** blue gradient with React Native's built-in `backgroundImage: "linear-gradient(…)"` (RN 0.88, no extra package). RN has linear and radial gradients but **no conic**, so the usage ring is drawn with `react-native-svg` (`strokeDasharray`).
- **Stats** are real for this month (voice-overs, minutes of audio, clones) in one card with dividers.
- **Help and feedback** opens `mailto:support@example.com`. Just call `Linking.openURL` in a try/catch: on iOS `canOpenURL` can report false for `mailto` unless the scheme is declared.
- **Privacy policy row removed.**

### Subscriptions with Clerk Billing
- **Dashboard setup:**
  1. Billing → Settings: turn on billing **for users**, with the Clerk development gateway (shared test Stripe, no Stripe account needed).
  2. Subscription plans → Plans for Users: rename the default **Free** (`free_user`, $0) and add **Pro** (`pro`, $9.99/month, publicly available; was $5 until 2 Dec 2026).
  3. Add the features to each plan (labels on the pricing card).
  4. Native applications: turn on **Native to Web SSO**.
- **Plan features (display only, the code never reads them):**
  - Free: 10 voice-overs a month, Studio agent on free models, 3 American voices, 1 cloned voice, Dialogue mode.
  - Pro: 300 voice-overs a month, 21 voices in 8 accents, Premium voice model, Unlimited cloned voices, Dialogue mode.
  - (2 Dec 2026) Limits moved from a day (10 / 50) to a month (10 / 300) on both plans. "Premium voice model" is only true once `PAID_SPEECH` is on; no model is named, and script writing stays free on both plans.
- **Decision: check the plan, not feature keys.** `usePlan()` uses `has({ plan: "pro" })` and returns the limits from `src/lib/plans.ts`. Feature keys only matter with several paid tiers.
- **Checkout is web-only** (Clerk docs: no native checkout, no Apple/Google in-app purchase). So:
  - `src/app/upgrade.web.tsx` shows `<PricingTable />` from `@clerk/expo/web`. In manage mode (`?manage=1`) it shows `<UserProfile routing="hash" />` opened on `#/billing`, which is where Cancel, cards and invoices live; the PricingTable has no cancel button.
  - `src/app/upgrade.tsx` is a native fallback that redirects to Settings. Expo Router requires it: "does not have a fallback sibling file without a platform extension".
  - `src/hooks/use-upgrade.ts` opens the page served by the Expo dev server at `http://<hostUri>/upgrade` and passes a return link (`Linking.createURL("settings")`, so `exp://…` in Expo Go and `timbr://` in a dev build). After the sheet closes it calls `getToken({ skipCache: true })` and `user.reload()` so `has()` sees the new plan.
  - The return link is checked on the page (`timbr://` or `exp://` only), so it can't redirect to another site.
- **Signed in on the web automatically: Clerk's Native to Web SSO** (released 25 Nov 2026, `@clerk/expo` 4.17+, import from `@clerk/expo/native-to-web`).
  - iOS: `prepareSessionTransfer({ destination, presentation: "browser" })` gives a one-time link (60 seconds), opened with `WebBrowser.openAuthSessionAsync`. Works in Expo Go.
  - Android: Chrome Custom Tabs can't redeem the link (`cross_site_request`), so it uses `openInBrowser` (system browser), which needs `expo-intent-launcher` and `expo-application`. In Expo Go the package name is Expo Go's, so Android likely needs a development build.
  - If the transfer fails, the page lands with `__clerk_status=session_transfer_failed` and `__clerk_error_code`; the page shows a message.
  - Free in development; production needs Clerk's Pro or Business plan.
  - Before this existed, the only option was a server minting a sign-in token with the secret key, which Timbr doesn't have.
- **Cancelling:** Clerk downgrades at the end of the billing cycle, so the app keeps showing Pro until the renewal date.
- **Considered and rejected:** native subscription management. The JS SDK has `subscriptionItem.cancel()` and `getStatements()`, but Clerk documents native Billing as read-only, so management stays on the web page.

### Subscription bugs and gotchas
- **"Cannot manually set color scheme, as dark mode is type 'media'"** on the upgrade page: `userInterfaceStyle: "light"` makes NativeWind set the scheme on web, which only works with `darkMode: "class"` in `tailwind.config.js`. **Restart with `npx expo start -c`**; without clearing the cache the old stylesheet keeps throwing.
- **"useSubscription can only be used within the ClerkProvider":** importing `@clerk/react/experimental` loads a second build of Clerk's React code, so its context differs from the one `@clerk/expo` sets up. Fix: `clerk.billing.getSubscription({})` through `useClerk()`, wrapped in a TanStack query (`useSubscriptionQuery`).
- **"The billing feature for users is not enabled for this instance"** from Clerk's API: billing was on, but not for **users**.
- **Pricing card text:** a feature name had a trailing tab and the Pro description a trailing blank line (cosmetic, from copy-paste).
- **zsh gotcha:** a loop variable named `path` overwrites `PATH` in zsh, so every command after it is "not found".

### Voices and first sound (free models only)
- **One OpenRouter key** covers chat and speech (`EXPO_PUBLIC_OPENROUTER_API_KEY`). The key is on the free tier with a $2 spending cap as a safety net.
- **Free Fish still works** on OpenRouter (tested 26 Nov), even though its catalog page now 404s. The free model is hardcoded for both plans until the credits arrive.
- **Voices:** no built-in list; `voice` takes any public Fish voice ID. We use 7 of Fish's official "safe to use" AI-designed voices (`src/lib/voices.ts`): Adrian, Hannah, Jordan free; Sarah, Ethan, Laura, Selene Pro.
- **Emotion is per request, not per voice:** `instructions` for the whole clip, `[tags]` inside the script. The app uses tags only (written by the agent); no Delivery chips. Fish lists 71 tags; the app allows a shortlist of 15.
- **Previews:** generated once per voice and cached in the phone's cache folder (`expo-file-system` `File`/`Paths`), played with `expo-audio`. They don't count toward the daily limit.
- **`setAudioModeAsync({ playsInSilentMode: true })`** once in the root layout, or nothing plays with the iPhone's silent switch on.
- **Free daily cap:** 50 free requests a day per key (shared by every user) until $10 of credits are bought.

### Studio agent and recording (the whole flow)
- **Flow:** New voice-over creates a project → Studio opens and the agent writes v1 from the brief → "Ask for changes" revises → Approve and record sheet (voice, delivery, speed, this month's limit) → Generating screen → player.
- **Agent** (`src/lib/services/agent.ts`): hand-written tool loop, no SDK, max 5 requests a turn.
  - `models: [nemotron-3-ultra:free, nemotron-3.5-lightning:free, openrouter/free]`. Tested 26 Nov: the fallback list works (a busy model was skipped, another free Nemotron answered, cost $0).
  - Tools: `openrouter:web_fetch` (free engine, max 3) and `save_script(title, script)`.
  - The system prompt always includes the current script, and the last 20 chat messages go with each turn, so a reopened draft picks up where it left off.
- **Guards in code** (`src/lib/script-guards.ts`), from the 4 Nov failures:
  - word budget 2.5 words/sec, up to 15% over; longer drafts get a tool result saying "too long, rewrite" and the model tries again
  - `cleanScript` strips markdown, emojis, hashtags and any tag not on the allowed list
  - if the model writes the first draft in chat instead of saving, it's sent back to the tool once
- **Research is invisible:** `web_fetch` leaves no trace except a huge prompt; over 15k prompt tokens shows "Researched sources on the web" in the timeline.
- **Approval gate:** the agent has no recording tool. Only the Record button records, and recording approves the script; any later revision sets it back to DRAFT.
- **Recording** (`use-generate-audio.ts`): RUNNING row → Fish free TTS with `speed` (no `instructions`) → MP3 cached on the phone → uploaded to Storage → row DONE → one `usage_events` TTS row. Failures mark the row FAILED and don't count.
- **Storage:** private `audio` bucket, files at `<clerk user id>/<generation id>.mp3`, policy on `(storage.foldername(name))[1] = auth.jwt()->>'sub'`. Played with a 1-hour signed URL when the phone doesn't have its own copy.
- **Length** comes from the MP3 size (Fish returns 128 kbps), no decoding needed.
- **Generating screen** starts the recording once (a module-level set guards against React running effects twice), polls the row every 2s while RUNNING, and treats a RUNNING row over 3 minutes old as "cut off".
- **Formats** (`src/lib/formats.ts`): Short, Explainer, Narration, Story, Ad, Podcast intro. Each adds a one-line writing guide to the agent's prompt; stored in `projects.format`, no schema change.
- **Empty Studio tab** is just the chat: Timbo asks for an idea, and the first message creates a project (length read from "30s" in the text, default 30s) and starts the agent.
- **Library tab:** every DONE generation, newest first, with format filter chips (only formats you've recorded), inline play with a progress line, tap a row for the full player, ••• for Share MP3 (`expo-sharing`) and Delete. Clips made on another phone download once from Storage into the cache. Deleting removes the file and row but not the `usage_events` row, so it doesn't refund this month's limit. Empty state uses the mic-stand Timbo.
- **Gotcha:** a `useFocusEffect` cleanup that depends on a function recreated every render runs on every render. `pause` is wrapped in `useCallback` so playback isn't stopped by its own status updates.
- **Dropped (4 Dec 2026):** the glass mini player that keeps playing across tabs. Not planned for this version.

### Cloning your voice (26 Nov 2026)
- **Fish clones on the fly.** There's no "create voice" call: every request in a cloned voice sends the sample as `input_references` (base64) and no `voice`. So saving a clone just stores the sample; `voices.fish_voice_id` stays empty.
- **Phone recordings work as-is:** `expo-audio`'s `HIGH_QUALITY` preset records M4A (AAC). Tested: an M4A reference with `format: "m4a"` cloned fine on the free model, so no conversion to MP3.
- **Clone screen** (`src/app/clone.tsx`, modal), from the design:
  - Step 1: a teleprompter (the current line big, the last one faded), red rings that grow with the mic level (`isMeteringEnabled`, metering in dB), a timer and a waveform. 10s minimum; `record({ forDuration: 30 })` stops it by itself. **Upload file** uses `File.pickFileAsync` from `expo-file-system` (MP3, M4A, WAV or AAC, under 5 MB), so no document-picker package.
  - Step 2: Timbo says a line in the cloned voice (one free request, logged as `CLONE`), you name it and save.
  - Optional **photo** under the name (`expo-image-picker`, square crop). Saved as `photo.jpg` in the clone's folder (`voices.photo_path`, added 26 Nov) and shown instead of the initial in the pickers, the Voices card and dialogue bubbles (`components/voice-avatar.tsx`, signed link).
- **Storage:** `audio/<user_id>/voices/<voice_id>/sample.m4a` plus `preview.mp3`, under the existing folder policy. The pickers' play button plays `preview.mp3`, so a clone's preview costs no request. Both are kept in the cache after saving.
- **Plan limits:** Free gets 1 cloned voice, Pro unlimited (`useStartClone`).
- **Voices tab (design 8b, plus your voice):** two big cards on top: **a clone and a library voice, both kept selected** (4 Dec 2026). The clone is the one picked last (your first until you pick one; "Clone it in 20 seconds" before you have one) and the library voice is the one picked last (Hannah by default). Picking one never clears the other, and both stay ticked in their lists. Whichever was tapped last records and is tagged **Selected**; the other is tagged Cloned or Library (`clone` and `library` in the studio store). No "You" tag: a clone can be anyone's voice. Then **Your voices** as a list (one row per clone: avatar, name, date, ▶, ••• for Rename (iOS, `Alert.prompt`) and Delete) ending in a Clone row, then **Library voices**. A row per clone scales to any number; one big card per clone didn't.
- **Gotchas:**
  - Recording mode sends iPhone playback to the earpiece: set `allowsRecording: false` again after stopping.
  - The mic permission text is a config plugin option (`microphonePermission`), so Expo Go shows its own text.
  - A 30s auto-stop from a `useEffect` trips `react-hooks/set-state-in-effect`; let the recorder stop itself and react in its status listener (`isFinished`).

- **Library voice avatars:** portrait photos from Pravatar (`i.pravatar.cc/600?img=<n>`), picked per voice and bundled at 600 × 600 in `assets/voices/` (sources in its README). Its only license claim is "CC0" in the page title, and its set includes at least one face that looks like a famous person, so every pick was checked by eye. Tried first: DiceBear Lorelei illustrations (CC0; unisex faces gave male voices female looks until `hairVariant` was set per voice), then Random User photos (128 × 128 max, blurry filling the Voices cards; no license of its own). Also checked: This Person Does Not Exist (domain for sale), fakeface.rest (defers to that site), Generated Photos (free tier is non-commercial and needs consent for avatar products).

### Dialogue (26 Nov 2026)
- **Voices, not a format:** Plan a voice-over has a **Voices** choice (One voice / Two voices) next to Format, stored in `projects.speakers` (1 or 2, added 26 Nov). So any format (Story, Ad, Podcast intro…) can be a Host and Guest conversation. It was briefly a `DIALOGUE` format; that mixed "what kind of script" with "how many voices".
- **From the Studio chat:** the empty Studio makes a one-voice project, so `save_script` has a `voices` (1 | 2) argument. Asking for a dialogue, conversation or interview switches the project to two voices, and asking for a narrator switches it back. Tested on the free models: a one-voice project came back as a 62-word Host/Guest script.
- **"Make it conversational" didn't work (26 Nov):** four requests, but the script only went v1 → v3 and stayed a narration split between two readers. Causes: (1) the free model replied "Saved a more conversational…" without calling `save_script`, and the code only caught that on the first draft; (2) the format guide (e.g. Narration: "Documentary-style narration") fought the dialogue, and the two-voice rule was too vague. Fixes: for two voices the format is "topic and pacing only", concrete back-and-forth rules plus a 4-line example in the prompt, and a reply that claims a change without saving is sent back to the tool once. Tested on the free models: v3 → v4 became real back-and-forth ("Wait, really?", "Okay, but how fast?"), and a fresh two-voice Explainer came out as Q&A with reactions. Both were answered by the `openrouter/free` fallback (Nemotron Nano Omni), so the first two models were busy.
- The agent writes one line per turn starting with `Host:` or `Guest:`; `lib/dialogue.ts` splits it into turns and saves them in `projects.turns`. A draft without both speakers is sent back to the model.
- **Studio** shows each line as a bubble with the speaker and voice ("Host · Adrian"). The Record sheet has a Host picker and a Guest picker; they must differ.
- **Recording:**
  - Each line is recorded on its own and the MP3s are joined by appending the bytes, with 0.6s of silence between speakers (4 Dec 2026). Fish's MP3s are bare 128 kbps mono frames with no header, so the joined file plays and decodes cleanly (checked with ffmpeg). This uses one request per line, out of the free 50 a day.
  - It used to be one multi-speaker request (`input: [{ text, voice }, …]`) for library voices, but Fish leaves no gap between speakers, so the second one started the instant the first stopped.
  - A clone can't be in a multi-speaker request anyway: Fish refuses it ("Reference audio cannot be combined with multi-speaker input", tested).

### Home: Recent and ideas (26 Nov 2026)
- The **Last render** tile became a **Pro card** on Free (dark tile, "Timbr Pro · $9.99/mo", the Pro limits from `lib/plans.ts`, Upgrade to Pro opening the plans like Settings, celebrating mic-stand Timbo). Pro users get nothing there: Recent already has their recordings with ▶.
- Home looked empty once nothing was a draft. **Drafts** became **Recent**: the last 4 projects (from the Library query, so it knows which have a recording), drafts first, each with a Draft tag, ▶ or Approved. Tapping a recorded row opens its player (4 Dec 2026); drafts and unrecorded scripts open the chat. Swipe to delete; "See all" opens the Library.
- A **Try one** section (3 ideas that opened Plan a voice-over filled in) was tried and removed; `new.tsx` still accepts `idea`, `format`, `length` and `speakers` params.

### Library cards (26 Nov 2026)
- A short library looked plain. Now: a strip of 3 stats (Recorded, Of audio, Drafts); **recorded** cards show the voice photos (both stacked for a dialogue), "Adrian & Hannah · Narration · 26 Nov", and a player bar (▶, a waveform that fills in as it plays, a time that counts up); Open player and Open chat were only behind a tap and a ••• menu, which wasn't obvious, so on recorded cards tapping the card opens the player and a chat icon (top right, where ••• was) opens the chat; Share MP3 lives in the player; drafts have a **Continue in chat** button; **drafts** show a 2-line script preview (tags and Host/Guest labels stripped), a Draft or Approved tag and "Continue in Studio".

### Player cover (26 Nov 2026)
- The big square shows the voice photo filling it (a clone without a photo: its colour and initial); a dialogue shows both speakers side by side and dims whoever isn't talking.
- Over a dark fade at the bottom: the line being spoken as a caption, and a waveform that turns white as it plays. Top: a format tag and, for a dialogue, "Adrian speaking".
- Fish returns no timings, so the current line is estimated from word counts (approximate). The generation query now also selects `projects(format)`.

### Notifications (27 Nov 2026)
- **Local notifications only** (`expo-notifications`, no push server), which work in Expo Go: "Your script is ready" (or "Timbo replied") when an agent turn finishes, and "Your voice-over is ready" when a recording finishes. Tapping opens the chat in Studio or the player (`useNotificationTaps` in the tabs layout, `data: { projectId }` / `{ generationId }`).
- Sent only when you aren't looking at the result: Studio and the player call `watch("project:<id>")` / `watch("generation:<id>")` on focus; shown as a banner even while the app is open.
- Permission is asked the first time Timbo starts writing or a recording starts. Settings → Notifications shows On/Off; tapping asks, or opens the phone's Settings after a "no".
- **Limit:** the work runs on the phone, so iOS pauses it a few seconds after leaving the app. The useful case is moving to another tab while Timbo writes (30–60s) or a recording runs.
- Gotchas: Android needs a channel before the permission prompt appears; `Notifications.AndroidImportance` trips eslint's `import/namespace` (re-export), disabled on that line.

### Pro: paid voice model (30 Nov 2026, on since 4 Dec)
- **Decision:** the paid model is for **recording only**. Script writing stays on the free models for both plans.
- Pro records on `fish-audio/s2.1-pro` (paid Fish route: same voices, cloning and multi-speaker, no shared 50-a-day limit or busy pool), about $15 per million characters, so roughly $0.006 for a 30s script. Previews and a clone's first line stay free.
- `SPEECH_MODELS` + `PAID_SPEECH = true` in `lib/services/openrouter.ts`; `speechModelFor(pro)` picks the route. Set it to false to keep everyone on the free route.
- The real cost is looked up after recording (`GET /api/v1/generation?id=…`, `total_cost`). The stats return 404 for 4–6 seconds after a speech request, so it checks every 1.5s for up to 15s; the first version gave up at 4.5s and saved $0 (fixed 4 Dec 2026) and saved in `generations.cost_usd` and `usage_events`. The player shows "Fish S2.1 Pro" for paid recordings.
- Considered and not chosen for scripts: Claude Sonnet 5.5 / GPT 6.2 Sol / Gemini 4 Carbon ($2/$10 per M). Warning if revisited: one `web_fetch` adds ~550k prompt tokens, ~$1.10 a research turn on those.
- **Model confirmed (2 Dec 2026):** S2.1 Pro stays Pro's model. Drama 3 was considered, but Piyush heard all 21 library voices on S2.1 Pro and every accent worked. Paid requests sent all at once can get a 402 `in_flight_budget_exhausted` (not low credit), so send them one at a time, which recording already does.
- Clerk dashboard updated with the $9.99 price and the plan features (4 Dec 2026).
- **Switched on (4 Dec 2026):** `PAID_SPEECH = true`. Tested on a phone: recording on Pro, cloning, and the cost on the player.

### Accents (2 Dec 2026)
- **Decision:** accent belongs to the voice, not a per-request setting. Fish's accent comes from the voice itself, and asking a voice for another accent is unreliable. Clones always keep their own accent.
- ElevenLabs was considered and dropped: on OpenRouter it takes text only (no cloning, no multi-speaker) and costs 3–5× Fish.
- Each library voice has an `accent` (`ACCENTS` in `lib/voices.ts`). The first seven sound American. Pro adds a man and a woman for each of British (James, Sophia), Indian (Gautam, Nandini), Australian (Riley, Chloe), Irish (Eoin, Eimear), Scottish (Gordon, Eilidh), Nigerian (Chidi, Amara) and Singaporean (Wei Jie, Xin Yi): 21 library voices in all.
- Fish's generic "A natural, professional <X> English voice…" voices don't carry the accent: Rohan and Priya (Indian) and the Nigerian and Singaporean pairs sounded wrong. Indian now uses Gautam and Nandini (Fish Official, "Indian-accented English…"). Nigerian and Singaporean use community voice-design voices whose descriptions ask for the accent (Chidi is "Adu", a Nigerian Igbo man picked by ear on the free route after the "Lagos" one sounded wrong; Amara is "Ngozi Okoro", a thick Igbo accent, picked by ear after "Mega Star" and four others sounded wrong; its creator's account has been deleted, so it's the likeliest to disappear; Fish Support's "Trey", "18-female-singapore"); voice design means AI-designed, not cloned. Risk: their authors could delete them, which would break those voices.
- All are voice-design voices (AI-designed, not cloned). American, British, Indian, Australian, Irish and Scottish come from Fish Official (`api.fish.audio/model?author_id=…`, public, no key); the Nigerian and Singaporean pairs are community voices. No Chinese- or Spanish-accented English voices exist there.
- **Other languages (4 Dec 2026):** Timbo writes in the language you ask for, in its own script (Devanagari for Hindi), and English if you don't say; Host:/Guest: labels and [tags] stay English. Before this the prompt said "Spoken English only", so a Hindi brief came back in English. Fish reads Hindi with the library voices (tested with Nandini).
- **Voices tab:** an accent chip row (All + accents) above the library list; rows read "Steady narrator · American male".
- **Voice picker** (Record sheet; New voice-over dropped its pickers 4 Dec 2026, since Record picks them anyway): Pro sees an accent row and one accent's voices at a time; picking an accent picks its first voice unless a clone is selected. Free sees its three American voices with no row.

### Code cleanup (4 Dec 2026)
- A review pass for shorter code, without splitting things into more components: about 480 fewer lines in `src/`.
- Removed: unused queries (`getLatestGeneration`, `getProjects`), Settings' "Appearance · Soon" row, the unused `instructions` speech option.
- `date-fns` for dates (`format`, `startOfMonth`) and one `clock()` in `lib/time.ts` instead of four `m:ss` helpers.
- Busy flags became `useMutation` (Settings photo and Face ID, Record, Edit profile, player export). `useUpgrade` is a mutation that alerts its own errors, so buttons use `upgrade.isPending`.
- One `useClipPlayer` (plus `playOrPause`) for the Library and voice previews; `useVoicePhoto` for every voice picture; `VoiceAvatar` takes the voice object.
- The studio store starts with the default voices (no more `?? DEFAULT_VOICE.id`), and `openProject(id)` opens a chat from any screen.

### Studio bugs and gotchas
- **"Free requests used up" while cloning (26 Nov):** it was the real daily cap, 52 of 50 used, $0 spent (`GET /api/v1/key` shows `free_model_daily_requests`). The 429 for it has `X-RateLimit-Remaining: 0` and `limit_source: "openrouter_free_tier_daily"`, and resets at 00:00 UTC (`X-RateLimit-Reset`). The app now says so with the reset time and doesn't retry; a busy model still retries. Every free model shares the 50: an agent turn uses up to 5, a clone 1, a one-voice recording 1 per sentence, a dialogue with a clone 1 per line.
- **Accents:** asking Fish for an accent ("speak with a British/Indian accent") had no audible effect when Piyush listened. Accent comes only from the voice, so each accent needs its own voice (see Accents above).
- **No pauses between sentences (4 Dec 2026):** Fish S2.1 picks its own pauses. Measured with ffmpeg `silencedetect`: 0.4–0.6s after ".", "।", `[break]`, `[long-break]` or `[pause]`, and no change from ellipses, blank lines or an `instructions` direction. Fix: a one-voice script is recorded one request per sentence (`splitSentences`, ends at . ! ? ।), joined with 0.7s of silence the app builds itself (silent MP3 frames: MPEG-1 Layer III header `FF FB 90 C4` + zeros, 417 bytes per 1152 samples, Fish's 128 kbps 44.1 kHz mono). Gaps come out at about 0.95s. Dialogues stay one request.
- **Stuck on "Writing a note" (4 Dec 2026):** after a draft is saved, one more model call writes the short note. `openrouter/free` can pick a slow model, and there was no time limit. Now every chat call stops at 90s, and the note gets 20s; if it's slow or fails, the turn ends with "Here's the new draft. Want any changes?" since the draft is already saved. Reopening the chat had looked "done" because the draft was saved before the note.
- **Asterisks in replies (4 Dec 2026):** models write `**bold**`, and React Native's `<Text>` shows it as is. Replies are now plain text: the prompt asks for no Markdown and `plainText()` strips `**`, `*`, backticks and `#` (also from old saved replies and the notification).
- **Sheet → tab:** `router.navigate("/studio")` from the New voice-over sheet stacked Studio as another sheet. Fix: `router.dismiss()` first, then navigate.
- **Record sheet broken (avatars stacked top-left):** a horizontal `ScrollView` inside a `formSheet` with `sheetAllowedDetents: "fitToContents"` gets laid out wrongly. Fix: no ScrollView in content-sized sheets; the voice picker is a wrapping row.
- **Studio lost the open project after switching tabs:** it came from route params, which a tab switch drops. Fix: the open project lives in the Zustand studio store (`projectId`); New voice-over, Home drafts and the empty Studio set it. A **New chat** button (top right) clears it; the project itself stays saved. Coming back to the tab keeps a **draft** open, but an approved or recorded project resets to a new chat. A project opened from another screen (Home, Library, player, Plan a voice-over) sets `justOpened` in the store, so it's always shown on arrival; the flag clears the first time the tab comes into view.
- **Finding a project again:** drafts are on Home; recorded projects used to be reachable only as audio. Now the Library is one list of projects (newest first) with format filter chips: tap a project to reopen its chat in Studio, ▶ plays its latest recording, ••• (recorded projects only) has Open player, Share MP3 and Open chat; deleting is a swipe (removes its MP3s from Storage; chat and recordings cascade; usage stays). Studio stays just the chat. The player and the Library's ••• menu have **Open in Studio**, which reopens the saved chat and script.
- **Swipe to delete** (Library projects and Home Recent): same setup as Welth's transactions: `ReanimatedSwipeable` with its defaults and `overshootRight={false}`, so a swipe snaps open on a 64px red trash button and tapping it confirms. Overriding `friction` (2) and `rightThreshold` made it stiff, and a swipe-all-the-way version without a button didn't snap. The button is hidden until a swipe starts, or it peeks out past Home's rounder corners. Needs `GestureHandlerRootView` at the root layout.
- **Player Export MP3 and Share script (4 Dec 2026):** Export MP3 opens the share sheet (`expo-sharing`) with the MP3 copied to a file named after the voice-over; "Save to Files" is the export on a phone. The header's Share button used to do the same, so it now shares the script text (tags removed) with React Native's `Share`.
- **Waveform in the cover** only filled half the width: fixed bar count and width. Added a `stretch` prop (`justifyContent: "space-between"`).
- **OpenRouter model lookups:** `/models/<id>/endpoints` without `:free` shows the paid providers. Always check the `:free` ID.
- **Lint `react-hooks/purity`:** no `Date.now()` during render. Read it once with `useState(() => Date.now())`.
- **RN 0.88 refs:** `useRef<ScrollView>` no longer types; use `useRef<ComponentRef<typeof ScrollView>>(null)` (same for `TextInput`).
- **"Change ›" in New voice-over** opened the Voices tab and closed the sheet, losing the typed idea. Replaced with an inline voice picker (now only on the Record sheet).
- **zsh:** never name a loop variable `path`; it overwrites `PATH`.

## Open / Next Steps

- [ ] OpenRouter reply: credits, and how long Fish free stays available
- [x] Sketch logo and mascot (waveform t, Timbo)
- [ ] Domain and trademark check for **Timbr**
- [x] Generate static brand assets into public/ (icons, splash, wordmarks, mascot frames, social)
- [ ] **On hold:** animate Timbo and the logo
  - Lean: draw both in code as `<Timbo state />` and `<TimbrLogo animated />`, using react-native-svg and Reanimated. That gives transparency, theming and smooth state changes with no asset files.
  - Outside the app: transparent animated WebP or APNG for the README and socials, and a transparent WebM or ProRes `.mov` for the YouTube edit.
  - No GIFs: they only support hard-edged transparency.
  - The app icon can't animate. For an animated splash, show the still splash first, then hand over to an in-app animated logo.
- [x] Subscriptions: Clerk Billing with web checkout in a browser sheet
- [ ] Ask Clerk: India availability, native checkout plans (passing the Expo session to the web is solved by Native to Web SSO)
- [x] Supabase with Clerk, six-table schema (`messages` added back 26 Nov), user sync
- [x] TanStack Query + Zustand, Home and Settings with real data
- [x] Upgrade to Pro and Manage subscription on iOS (Expo Go)
- [x] Test upgrade and manage on Android
- [x] Confirm the "Renews … · $9.99/mo" line on the Pro card (`clerk.billing.getSubscription` on React Native)
- [x] Pick Pro models from the live catalog once credits arrive (S2.1 Pro, 2 Dec 2026)
- [x] Switch on `PAID_SPEECH` and make one paid test recording on Pro (4 Dec 2026)
- [x] Curate and test Fish library voices (21 voices in 8 accents, picked by ear)
- [x] Check that 15s comes out at about 15s (11–15s; the target is a ceiling, so that's fine)
- [ ] Test the `models` fallback array and structured output for scripts
- [x] Test biometric enrollment after email-code sign-in on a real iPhone (Android still to test)
- [ ] Check Expo Go / development build compatibility for `expo-glass-effect` and `expo-audio` metering
- [ ] One long video like the last course, or split into parts
