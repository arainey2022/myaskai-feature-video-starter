---
name: script-writer
description: "Turn a user's feature topic into a complete scene-by-scene video script that the feature-video skill can consume. Use whenever the user asks to 'write a script', 'draft a script', 'help me plan a video', 'write me a video for X', 'I want to make a video about Y', or any variant. Reads scripts/00-README.md plus 2–3 existing scripts as references, asks the user a small number of clarifying questions (what the feature does, who it's for, target length, key visual moments), then writes a new file under scripts/ matching the established Hook → Reveal → Demonstration → Outcome → Sign-off structure. Ends by handing off to the feature-video skill to build the actual Remotion composition."
---

# Script Writer

Help a user turn a feature into a script the `feature-video` skill can build. The output is a markdown file in `scripts/` shaped exactly like the existing example scripts so the downstream skill recognises it.

## What "a script" means here

Look at any file in `scripts/` (e.g. `scripts/01-tasks-and-tools.md`, `scripts/03-insights.md`) to see the target format. Every script has:

- **A header block** — feature name, URL slug, run-time target (~30–60s), one-line core benefit.
- **A hook line** in italics, reused in the opening and the sign-off.
- **5–7 scenes**, each with a timestamp range and three labelled sub-sections:
  - **Visual.** What happens on screen — described as if you were art-directing a designer. Mention specific shapes, motion, colors.
  - **On-screen text.** The literal text that appears in-frame (often a one-liner above the action).
  - **VO.** The voiceover line, even though the final video renders silent — VO doubles as caption/intent documentation.
- **A sign-off card** at the end with the brand wordmark, feature name, tagline, and URL.

A good script is opinionated about visuals. Don't write generic "show the dashboard" beats — pick the *one* idea per beat that lands and describe it concretely.

## What the user gives you (and what you ask if it's missing)

The user will usually open with something thin — "Write me a video for our new SOC 2 page" or "I want a video about our weekly digest". That's not enough. Ask up to 4 questions before writing, one at a time using AskUserQuestion. Skip any question you can already answer from what they said.

**1. What does the feature actually do?** "In one sentence: what does this feature do that your customers couldn't do before?" Push for the user-facing benefit, not the implementation.

**2. Who's it for?** "Who's the audience for the video — your existing users, prospects considering you, or a specific job-role (support managers, ops leads, founders)?" This sets the tone and what you can assume the viewer already knows.

**3. One or two visual moments that have to land.** "Is there a specific visual moment, before/after, or comparison you want the viewer to remember? If not, I'll pick one." This protects against generic videos.

**4. Target length.** "Aim for ~30s (5 scenes), ~45s (6 scenes), or ~60s (7 scenes)? Shorter usually performs better on social." Default to 45s if they don't have a preference.

Don't ask all four if the user gave you a rich brief unsolicited — just fill the gaps.

## Workflow

### 1. Load the format

Read these files into context **before** drafting:

- `scripts/00-README.md` — house brand + motion conventions (use as background, but note that the colors/fonts listed there reflect an older draft; defer to `src/brand.ts` and `REMOTION-BRIEF.md` for the actual current values).
- Two existing scripts as templates — vary your picks based on what's closest to the user's feature. Good defaults: `scripts/01-tasks-and-tools.md` (transactional / "the AI does the thing"), `scripts/03-insights.md` (reporting / dashboard), `scripts/05-tagging.md` (workflow / categorisation). Read the script that most resembles the user's feature first.

### 2. Pick the slug and the next file number

- Slug: kebab-case of the feature name (e.g. `weekly-digest`, `soc2-compliance`). Match how it'd appear in a URL.
- Number: take the next free integer beyond what's already in `scripts/` (read the directory; if the highest is `19-spam-blocking.md`, your new file is `20-<slug>.md`). Two-digit zero-padded.

If a script with the same slug already exists, ask the user whether to overwrite or pick a new slug (e.g. `weekly-digest-v2`).

### 3. Draft the script

Follow the exact section structure of the existing scripts. Concretely:

```
# NN · <Feature Name>

**Page:** <url-or-tbd>
**Run-time target:** ~<NN>s
**Core benefit:** <one sentence — the user-facing payoff>

---

## Hook line (used in opening + sign-off)
> "<one sentence in quotes>"

---

## Scene 1 — <name> (0:00 – 0:0X)
**Visual.** <concrete description — shapes, motion, colors, before/after>
**On-screen text.** *"<the literal text>"*
**VO.** "<one-line spoken intent>"

---

## Scene 2 — …
```

Five rules to keep the script downstream-buildable:

- **One idea per scene.** If a scene wants to cover two things, split it. The `feature-video` skill enforces this anyway.
- **Visuals should be buildable as a small React mockup.** Don't reference real screen recordings unless the user says they have an MP4. Examples: a card morphing into a flow, a side-panel sliding in, a counter ticking up, three logo tiles fanning out.
- **One italic-emphasis word per headline / interlude.** If you write a title beat or interlude, mark exactly one word with `*word*` for italic. Never zero, never two.
- **Title beats and interludes never end with a period.** Question marks and exclamation marks are fine; full stops at the very end read as a grammar error at this scale.
- **Use US English** in all displayed copy and VO ("analyzed", "summarizing", "color", "behavior"). Code identifiers can stay in either spelling.

Length budgeting:
- 30s → 5 scenes (hook + reveal + 1 demo + outcome + sign-off)
- 45s → 6 scenes (hook + reveal + 2 demo + outcome + sign-off)
- 60s → 7 scenes (hook + reveal + 2 demo + 1 tonal interlude + outcome + sign-off)

### 4. Write the file

Write the draft to `scripts/<NN>-<slug>.md` using the Write tool. Don't preview it inline first — file-first means the user can open it and read in their editor.

### 5. Show the user what you wrote and offer iteration

Summarise in 3–4 lines: "Wrote `scripts/20-weekly-digest.md` — 6 scenes, ~45s, hook is *"…"*, the visual moment that has to land is the digest morphing into three trend cards." Then ask:

> "Want me to tweak any scene before we build it? Or are you ready for me to build the video from this script?"

If the user says yes to building, you're done — hand off with:

> "Great. Ask me to build the video from this script, and the `feature-video` skill will take over from here."

(Don't try to build the video yourself — that's the other skill's job. Stay in your lane.)

## Don'ts

- **Don't write a script without reading at least one existing example.** The tone, level of visual specificity, and scene count are all calibrated to what the `feature-video` skill expects.
- **Don't propose screen recordings.** The kit is designed around React mockups. Only describe video assets if the user explicitly says they have MP4 files they want to use.
- **Don't get cute with the structure.** Hook → Reveal → Demo → Outcome → Sign-off, in that order. The format is the format.
- **Don't write more than 7 scenes.** Longer videos lose engagement and the `feature-video` skill's pacing assumes ≤7 beats.
- **Don't put marketing fluff in the VO.** VO lines should be short and concrete — "Refunds, cancellations, account updates — handled, end-to-end." Not "Revolutionize your customer experience."
- **Don't invent the brand name.** If the user's repo has run `brand-updater`, use the brand name from `REMOTION-BRIEF.md` / `src/brand.ts`. Otherwise the default examples ship with "My AskAI" — match the existing scripts.
