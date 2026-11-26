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
- **Splash:** the waveform t on `#f5f6f8` (light) or `#0e1014` (dark). The voiceprint ring (old Logo B) was dropped on 24 Nov.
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
| App state | Zustand: `usePlayerStore` (mini player across tabs), `useStudioStore` (voice, delivery, speed), appearance override |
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
  - The web page doesn't share the app's session, so the user signs in on the web once. Safari and Chrome remember it after that.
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
  6. Approve and record sheet (voice, delivery, speed, quota)
  7. Generating: big thinking Timbo, waveform, steps, "Keep Timbr open until it's done."
  8. Player (waveform scrubber, cost)
  9. Library and glass mini player
  9b. Library, empty: mic-stand Timbo (idle, bobbing), "No voice-overs yet", New voice-over button. Home's last-render tile reuses it small.
  10. Voices (swipe cards)
  11. Clone (teleprompter and mic-level rings)
  12. Dialogue (multi-speaker)
  13. Settings: a modal opened from the Home avatar (no tab bar). Profile hero with tap-to-change photo (expo-image-picker + Clerk user.setProfileImage()), monthly stats, the blue bento plan tile (Free: today's limit as a ring + Upgrade; Pro: renewal, cost, Manage), grouped rows with current values, Sign out and Delete account at the bottom
- **Dropped:** the separate script editor. Its controls moved into the Approve sheet, and text edits happen in the Studio chat.

## Database (applied 26 Nov 2026)

- **Set up like Wealth:**
  - Clerk is a Supabase Third-Party Auth provider (Frontend API URL), so RLS reads `auth.jwt()->>'sub'`.
  - The SQL lives in `scripts/schema.sql`.
  - `src/lib/supabase.ts` (`createClerkSupabaseClient` with `accessToken`), `src/hooks/use-supabase.ts`, `src/hooks/use-user-sync.ts` (upsert on sign-in and on name/photo change, called from the tabs layout).
  - Env: `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_KEY` (publishable key).
- **Five tables.** Like Outpost, store what the agent produces (script, audio), not the chat.
  - `users`: clerk_id (PK), email, name, image_url. Delete account removes this row first; everything cascades.
  - `projects`: title, brief, format (VOICEOVER | DIALOGUE), target_seconds, status (DRAFT | APPROVED), script, turns (dialogue only), word_count, revision (v1, v2), approved_at.
  - `voices`: clones only (library voices live in code): name, color, fish_voice_id, clip_path.
  - `generations`: project_id, voice (library key or voices.id, not an FK), its own copy of `script`, status (PENDING | RUNNING | DONE | FAILED), model, generation_id, cost_usd, seconds, audio_path, error.
  - `usage_events`: kind (CHAT | TTS | CLONE), model, cost_usd. One row per successful call; no project link, so deleting a project or clip can't reset the daily limit.
- **Dropped:** `messages` (the Studio chat lives in screen state for the session) and `script_versions` (the script is a column on `projects`).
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
15. Library and mini player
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
- [ ] Ask Clerk: India availability, passing the Expo session to web checkout, native checkout plans
- [ ] Pick Pro models from the live catalog once credits arrive
- [ ] Curate and test 6–10 Fish library voices (names in mockups are placeholders)
- [ ] Rerun the agent test with the code guards, and check that 15s comes out at about 15s
- [ ] Test the `models` fallback array and structured output for scripts
- [x] Test biometric enrollment after email-code sign-in on a real iPhone (Android still to test)
- [ ] Check Expo Go / development build compatibility for `expo-glass-effect` and `expo-audio` metering
- [ ] One long video like the last course, or split into parts
