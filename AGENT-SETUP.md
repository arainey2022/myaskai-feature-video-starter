# Agent setup guide

> **For the agent (Claude Code, Codex, or Claude Desktop) reading this on the user's behalf.** The user pasted a "follow this guide" command into the chat. Walk them through every step below patiently. They're likely non-technical. Narrate what you're doing. Ask before any destructive operation (overwriting an existing folder, deleting files). When you're done with the steps in this file, **stop and wait for the user's next request** — don't pick a path for them.

---

## 0 · Greet the user

Open with something like:

> "Hi — I'll get the feature-video starter kit set up for you. I'll narrate each step as I go. The whole thing takes about 5 minutes (mostly waiting for `npm install`)."

---

## 1 · Check the environment

Run these in parallel and report back:

```bash
node --version
git --version
which npx
```

- **Node.js**: needs to be installed. If it's missing, point the user at https://nodejs.org/en/download (LTS) and stop — they can re-run you after installing.
- **git**: needs to be installed. On macOS it's typically present (or installs with Xcode Command Line Tools — `xcode-select --install`). On Windows, point them at https://git-scm.com/download/win.
- **npx**: ships with npm/Node. If `node` works but `npx` doesn't, something's odd — tell the user and stop.

---

## 2 · Decide where the repo lives, then clone it

Ask the user where they want the folder. Suggest a sensible default based on their OS:

- **macOS / Linux**: `~/Documents/Dev/myaskai-feature-video-starter`
- **Windows**: `%USERPROFILE%\Documents\myaskai-feature-video-starter`

If the suggested folder doesn't exist, create the parent:

```bash
mkdir -p ~/Documents/Dev
```

If the suggested folder **already exists**, do NOT clobber it. Ask the user:

> "There's already a folder at `<path>`. Do you want to use a different location, or should I delete the existing one first?"

Once the path is settled:

```bash
git clone https://github.com/arainey2022/myaskai-feature-video-starter.git ~/Documents/Dev/myaskai-feature-video-starter
cd ~/Documents/Dev/myaskai-feature-video-starter
```

(Adapt the path to whatever the user agreed to.)

---

## 3 · Install dependencies

Warn the user this takes 2–3 minutes:

> "Installing the video framework now — Remotion, React, and a few other things. About 2–3 minutes. You'll see a lot of scrolling output; that's normal."

```bash
npm install
```

If `npm install` warns about peer dependencies, that's expected for Remotion + React 19 — ignore unless it actually errors out.

---

## 4 · Start Remotion Studio

Start it in the background and report the URL to the user:

```bash
npm run dev
```

Run it as a background process. It usually serves at `http://localhost:3000`. Wait until you see the "Server ready" line in the logs, then tell the user:

> "Remotion Studio is now running at http://localhost:3000. Open it in your browser — you'll see 5 example videos in the left rail (Tasks-and-Tools, Copilot, Insights, Tagging, Spam Blocking). Click any to preview."

---

## 5 · Read the brand + motion spec

Read these files into your own context now so you have the full picture for whatever the user asks next:

- `REMOTION-BRIEF.md` — brand tokens, motion spec, hard rules.
- `src/brand.ts` — the live color / font / logo values used at render time.
- `scripts/00-README.md` — script-writing conventions.

Don't summarise these to the user unless they ask — just have them ready.

---

## 6 · Introduce the three skills and wait

Show the user, in plain language, what they can ask next. Use exactly this framing so they know which words trigger which skill:

> "Three things you can ask me to do from here:
>
> 1. **Update the branding.** If you say *"update the branding"* (or "make this my brand", "use my colors", etc.), I'll walk you through swapping in your own colors, fonts, and logo. The 5 example videos will then re-render in your brand.
>
> 2. **Write a script for a new feature video.** Say *"write me a script for [your feature]"* and I'll ask a few questions and draft a script in the right format.
>
> 3. **Build a video from a script.** Once you have a script (one I wrote, or one you wrote yourself in `scripts/`), say *"build the video from this script"* and I'll generate the Remotion composition.
>
> What would you like to do first?"

**Then stop.** Do not auto-pick a path. The user might want to start with branding, might want to dive straight into writing a script, or might just want to play with the examples for a bit.

---

## 7 · Notes for later in the session

- If the user later wants to render a finished video (not just preview it): `npx remotion render <CompositionId> out/<id>.mp4`. Composition IDs match what's in `src/Root.tsx` (`TasksAndTools`, `Copilot`, `Insights`, `Tagging`, `SpamBlocking`, or whatever new one was just added).
- If Studio shows a phantom "Cannot find module './mockups/.../FooMockup'" error after a mockup was renamed or deleted, ask the user to refresh the browser tab — it's an HMR artifact, not a real error. `npm run lint` (which runs `tsc --noEmit`) is the authoritative correctness signal.
- Audio waveform `OffscreenCanvas` errors in Studio's console are from Studio's UI, not the user's code — ignore.
- The `feature-video` skill has a long internal reference document with hard-won pacing and mockup-building tips. It auto-loads when the user triggers it.
