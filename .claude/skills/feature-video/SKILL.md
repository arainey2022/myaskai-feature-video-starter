---
name: feature-video
description: "Build a Remotion feature-launch video from a topic + script, end-to-end. Use this skill whenever the user asks to make, create, draft, or update a feature video, launch video, product video, or Remotion composition in this repo. Trigger on phrases like 'make a feature video for X', 'create a launch video', 'build a Remotion video', 'video for the [feature] feature', or 'build the video from this script'. Produces a near-final video by reusing the components in this repo (RevealCard, TitleBeat, LoadingVerb, ChatPanel, DemoBeat, EndCard, mockup components under src/components/mockups/). Defaults to fully-animated React mockups instead of screen recordings."
---

# Feature Video

Build a 60–90s feature-launch video in this repo's house style.

## Brand naming — non-negotiable

Use the brand name and casing defined in [`REMOTION-BRIEF.md`](../../../REMOTION-BRIEF.md) and [`src/brand.ts`](../../../src/brand.ts) for every piece of *displayed text*: chat bubbles, headlines, taglines, mockup card content (article titles, sub-headers, footer captions, etc.), and end-card sub-brand lines. Match the casing exactly — never improvise variants.

The shipped examples in this repo use **My AskAI** (space + capital A) and the lowercase filesystem slug `myaskai-…` (e.g. `myaskai-bubble.png`). If the user has run the `brand-updater` skill, the brand name / colors / logo will already reflect *their* brand — read `REMOTION-BRIEF.md` to confirm what's current before generating any copy. Code identifiers and filesystem paths keep whatever lowercase slug the repo currently uses; don't rename them mid-flight.

When generating chat content, mockup labels, or any string that ships in the rendered video, double-check the casing — it's the easiest detail to leak through from older drafts or screenshots.

The output of this skill: a working `src/Root.tsx` `defaultProps` object + any new mockup components in `src/components/` that animate UI flows in pure React. The video should preview in Remotion Studio without needing real screen recordings.

Read [`REMOTION-BRIEF.md`](../../../REMOTION-BRIEF.md) at the project root before starting — sections 2 (brand tokens), 3 (motion spec), 4 (components) and 6 (hard rules) are non-negotiable. This skill encodes the *deviations and refinements* discovered while building the worked-example videos in this repo.

## When to use

The user gives you a topic ("Feature: Helpdesk handoff") and a script (chat lines, scene order). Run through the workflow below. Do not ask for asset URLs unless the user has them — default to React mockups.

## Repo layout — multi-video (REQUIRED)

The repo registers **one Remotion `<Composition>` per feature video**, all sharing the same chrome (`RevealCard`, `TitleBeat`, `LoadingVerb`, `ChatPanel`, `DemoBeat`, `EndCard`, brand tokens, motion spec). When you add a new video, you ADD to this structure — never duplicate the repo or replace another video's defaultProps.

```
src/
  Root.tsx                   # registers ALL compositions (one <Composition> per video)
  FeatureVideo.tsx           # shared composition logic + Zod schema
  brand.ts, spec.ts, verbs.ts
  components/                # shared chrome
    RevealCard.tsx, TitleBeat.tsx, DemoBeat.tsx, ChatPanel.tsx,
    LoadingVerb.tsx, EndCard.tsx, BrandSpark.tsx, TextureOverlay.tsx,
    ScreenRecording.tsx
    mockups/
      <feature-id>/          # per-video mockups live here, scoped by feature
        FooMockup.tsx
        BarMockup.tsx
  videos/
    <feature-id>.ts          # exports `<featureId>Props: FeatureVideoInput`
features/
  <feature-id>.json          # JSON twin of defaultProps for `--props=` rendering
public/
  features/<feature-id>/     # icons, optional MP4 assets per video
  audio/                     # shared bg music
```

Each `src/videos/<feature>.ts` exports a named `FeatureVideoInput` constant (e.g. `guidanceProps`, `tasksAndToolsProps`). `src/Root.tsx` imports them and registers a `<Composition id="...">` per video. Studio shows them in its sidebar; render with `npx remotion render <CompositionId> out/<id>.mp4`.

**Mockup component pattern.** A mockup is referenced from a beat by a string id (`'guidance' | 'sop' | 'api' | 'triggers' | 'outcome' | …`). `DemoBeat.tsx` keeps a `MOCKUPS` registry that maps that id to the component. To add a video's mockup:

1. Drop the component under `src/components/mockups/<feature-id>/MyMockup.tsx`.
2. Add the id to the `mockup` enum in the Zod schema in `src/FeatureVideo.tsx` (e.g. `'guidance' | 'sop' | 'helpdesk-inbox'`).
3. Import + register the component in the `MOCKUPS` map at the top of `DemoBeat.tsx`.
4. Reference it from the beat: `{ layout: 'chat-plus-mockup', mockup: 'helpdesk-inbox', mockupSlideStart: 80, … }`.

**Per-beat fields the multi-video pattern adds:**
- `mockup` — which mockup id to render on `chat-plus-mockup` (default `'guidance'`).
- `mockupSlideStart` — frame at which the mockup slides in. Default 104 (Guidance staged text). For shorter chat captions, use ~12 frames after typing-end (e.g. caption is 30 chars → slideStart ≈ 50; a 51-char caption → ≈ 80).

## Hard preferences (apply by default)

These override the brief where they conflict:

0. **Title beats and interludes never end with a period.** "AI hands over. Humans pick *up*" — not "*up*." The trailing full stop reads as a grammar error rather than emphasis at this scale and slows the cut. Inner punctuation is fine ("AI hands over. Humans pick *up*"); strip only the *final* full stop. Question marks and exclamation marks are kept since they carry meaning. Loading verbs end with `…` (ellipsis), which is correct — don't strip those.

0a. **Loading verbs render as plain italic — no bold emphasis.** `LoadingVerb` strips `*…*` markers defensively, but you should still avoid them in verb strings. The italic-serif treatment alone carries the loading feel; bolding a word inside it makes the verb look like it's shouting. If you want to draw the eye to a key word, save the `*word*` for a TitleBeat or interlude where it actually does italic-on-non-italic emphasis.

1. **No screen recordings.** Build a small React component for any "screen" the script needs (e.g., `GuidanceMockup`, `HelpdeskInbox`, `ReportDashboard`). Use frame-based interpolations, not video files. Include an animated cursor that hovers and clicks where the user's eye should go. The brief's `screen-with-overlay`, `screen-only`, and `chat-plus-screen` layouts only get used if the user explicitly provides an MP4.
2. **Sufficient waits between scenes.** Loading verbs default 18 frames (0.6s) is too fast for narrative — use 33–84 frames. Always add +9–15 frames of "tail" after an AI response finishes typing before transitioning. Always fade out chat-only beats (last 9 frames). See *Pacing recipes* below.
3. **Smooth typing.** `charsPerFrame = 1.0` (one character per frame) in every typewriter — `ChatPanel`, mockup components, and `HighlightedPrefix`. 2.5+ feels chunky. Plan beat durations around 1cpf typing.
4. **Pulse on loading verbs.** Set `transitionVerbPulse: true` on every verb. Default-off is too sterile.
5. **Bigger chat text.** Default `fontSize: 24` is too small at 1920×1080. Use `chatFontSize: 36–54` per beat. Pair with `panelWidthScale: 1.25` for long responses.
6. **No bouncy or zoom-out exits.** Don't set `transitionVerbZoomExit: true`.
7. **Anchor the user message at the top, grow the response downward.** Don't centre chat-only beats vertically — as the AI response types in, a centred column reflows and shoves the user question upward, which is jarring. Top-anchor the chat column with a fixed `paddingTop` (240px works on 1080) and set `transformOrigin: 'top center'` on the scaled wrapper so the user bubble's Y stays put and the response just grows downward into the empty space below. Pick the `paddingTop` so the longest expected response still fits above the bottom of the frame without needing to move the question. Concretely, on the `chat-only` layout in `DemoBeat.tsx`:

    ```tsx
    <AbsoluteFill style={{ backgroundColor: brand.colors.cream, alignItems: 'center', paddingTop: 240 }}>
      <TextureOverlay variant="cream" />
      <div style={{ transform: `scale(${overlayScale})`, transformOrigin: 'top center', opacity: contentOpacity }}>
        <ChatPanel ... />
      </div>
    </AbsoluteFill>
    ```

8. **Reserve the AI bubble's final size from frame 1 (no in-bubble jump).** Top-anchoring the column isn't enough on its own — when the AI bubble itself wraps to a new line mid-typewriter, the bubble's height grows and any centred parent (e.g. the `chat-plus-mockup` left column with `alignItems: 'center'`) re-flows, jolting the user bubble upward. Fix it inside `ChatPanel` by layering a hidden full-text "ghost" underneath the visible typewriter so the bubble's outer dimensions match the *final* text from frame 1:

    ```tsx
    <span style={{ display: 'inline-grid' }}>
      <span style={{ gridArea: '1 / 1', visibility: 'hidden', whiteSpace: 'pre-line' }} aria-hidden>
        {bubble.text}
      </span>
      <span style={{ gridArea: '1 / 1', whiteSpace: 'pre-line' }}>
        {visibleNode /* displayText, optionally wrapped in HighlightedPrefix */}
      </span>
    </span>
    ```

    Apply only when `(typewriter || aiStagedText)` is truthy and the bubble is from the AI. The bubble's height is locked to the wrapped final text; visible content fills downward inside it. Works regardless of whether the parent column is centred or top-anchored.

9. **Mockup body text wants 30+ pt at 1080p.** Reply lines, KB-article bodies, callout text, and similar "body inside a mockup card" elements look anaemic at 20–24 pt. Use 30–34 pt for body, 36–42 pt for the title row, 14–16 pt for header eyebrow text. The card scale (`screenScale`) handles further enlargement, but baseline body type needs to start at 30+.

10. **Frame loading verbs around the user-side benefit, not the AI's mechanic.** "Learning from your team…" beats "Capturing the reply…" because the audience reads the verb during a pause and "what does this give me" lands harder than "what is the system doing". When in doubt, swap *what the AI does* for *what the user gets*.

11. **US English everywhere in displayed copy.** Chat bubbles, mockup labels, captions, headers, verbs, taglines — all use US spellings. `analyzed` not `analysed`, `summarizing` not `summarising`, `categorize`, `customize`, `optimize`, `color`, `behavior`, `enrolment` → `enrollment`, etc. Audit every newly-written string for `-ise` / `-yse` / `-our` Britishisms before committing. Code identifiers, comments, and filenames can stay in either spelling — only displayed copy needs to be US. Note: this skill file itself contains some UK spellings in prose; don't carry them into video copy.

12. **Use "topic" not "theme" for any conversation/ticket-categorization payload.** "Topic" reads as subject-matter and matches My AskAI's product copy across the dashboard (auto-tagging → topics, weekly insights → topics, routing rules → topics). "Theme" reads as visual / design-language and confuses the audience. Header eyebrow text in mockups: `TOP TOPICS`, `TOPIC VOLUME`, `AI RESOLUTION BY TOPIC`. Same rule applies to chat copy ("Top topics, ranked by volume.") and Zod enum ids (`'insights-themes'` → fine as a code id, but the *displayed text* inside the mockup says "topics").

13. **For "question → mockup → AI answer" beats, use `mockupStaysRight: true`.** The default `chat-plus-mockup` choreography (chat fades out, mockup centres + scales) is wrong when the chat needs to *carry the punchline* after the mockup runs. Set `mockupStaysRight: true` on the beat — chat stays visible at full opacity, mockup stays anchored in the right column at base scale, and the answer types in on the left after the mockup completes. Use `thinkingWords` + `thinkingDuration` to keep the AI bubble offscreen until the mockup is done. Compute `thinkingDuration ≈ slideEnd + lastMockupEvent − bubbleStartFrame` so the typewriter starts within ~12 frames of the mockup's final hold. The two patterns to reach for:
    - **Default chat-plus-mockup** (no flag): chat sets *the question*, mockup sets *the answer*. Chat fades when the cursor clicks. Use for "we connected; here's what's syncing" or "here's a list of capabilities" beats where the answer IS the visual.
    - **`mockupStaysRight: true`**: chat sets *the question*, mockup *demonstrates the lookup*, chat sets *the literal answer in words*. Use for "where's my order?" / "can I get a refund?" where the mockup is mid-flight evidence and the audience expects the AI to then say the specific answer back.

14. **Don't pair an interlude with a verb at the same scene transition.** "*Plug your AI into Shopify*" interlude immediately followed by "*Connecting your store…*" verb reads as a double loading screen — both occupy the audience's "now we're chapter-breaking" slot back-to-back. Pick *interlude OR verb*, not both, between any two demo beats. Heuristic: if the upcoming beat opens with a chat-plus-mockup verb that already names what's about to happen, drop the interlude. Inverse of the existing rule (drop the verb when an interlude already chapter-breaks); same principle viewed from either side.

## Workflow

### 1. Brief ingest

The user gives you:
- Feature name (e.g. "Helpdesk Handoff")
- Feature id (kebab-case slug used in filenames, e.g. `helpdesk-handoff`). Derive from the name if not given.
- Headline with one italicised word: `My AskAI now hands off to *humans*`
- Tagline: `Smarter handoffs. Happier customers.`
- A script: 3–6 demo beats, each a question→response or before/after, plus optional interlude
- Sub-brand line for the end card (positioning, not niche)

If any of these are missing, ask for them before generating. **Never replace an existing video's `defaultProps` to make space for a new one** — they coexist as separate compositions (see *Repo layout*).

### 2. Plan the beat structure

A beat is one of:
- `chat-only` — user question, optional thinking phase, AI response. The workhorse.
- `chat-plus-mockup` — chat on the left, animated React mockup on the right.
- (Avoid `chat-plus-screen` / `screen-only` / `screen-with-overlay` unless the user supplies real MP4s.)

Sketch the beats in order with what each illustrates:
- Beat 0: "before" — show how the AI responds badly without guidance.
- Beat 1: the *fix* — chat-plus-mockup illustrating the configuration UI.
- Beat 2: "after" — same prompt, better response. Highlight the change.
- Interlude: italic phrase setting up the rest, e.g. `"Three ways to *guide* your AI"`.
- Beats 3+: example responses showing each variant.

### 3. Build the mockup component(s) for chat-plus-mockup beats

**Two-phase entrance pattern (REQUIRED).** Every mockup receives two timing props from `DemoBeat`:

- `delayFrames` — the frame at which the **mockup card** should fade/translate into view. The mockup uses this to anchor its `cardEnter` (or `card1In/2In/3In` for multi-card layouts) animations. Set so the card is *visible during the slide-in from the right*.
- `contentStartFrame` — additional offset (typically 68 frames) for **internal content** (cursor moves, text typing, beam scans, request lines, dot motion). All non-card-entrance events should add this offset so internal motion only starts *after* the card has reached the centre of the screen. Without this, viewers miss the action — it plays while the card is still translating.

The two-phase rule: the slide-in is the "where to look" cue; the centred card is the "now watch this" payoff. Internal motion belongs to the second phase.

Pattern for a UI mockup (mirrors `GuidanceMockup`):

```tsx
import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { brand } from '../brand';

export const MyMockup: React.FC<{ delayFrames?: number; contentStartFrame?: number }> = ({ delayFrames = 0, contentStartFrame = 0 }) => {
  const rawFrame = useCurrentFrame();
  const frame = rawFrame - delayFrames; // so DemoBeat can sequence the slide-in
  // Card entrance stays anchored at 0 — animates in DURING the slide.
  // All internal events get + c so they only fire AFTER the card has centred.
  const c = contentStartFrame;
  const TIMELINE = {
    cardEnter: 0,
    cursorAppear: 12 + c,
    cursorArrive: 38 + c,    // cursor lands on first target
    buttonClick: 42 + c,
    formShow: 50 + c,
    typeStart: 60 + c,
    typeEnd: 116 + c,
    saveAppear: 122 + c,
    cursorMoveToSave: 130 + c,
    saveClick: 152 + c,
  };

  // Card entrance
  const cardOpacity = interpolate(frame, [0, 8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cardTranslate = interpolate(frame, [0, 8], [12, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Cursor: idle position → target → after click move out of the way → next target
  const cursorX = interpolate(frame, [TIMELINE.cursorAppear, TIMELINE.cursorArrive, TIMELINE.buttonClick + 8, TIMELINE.buttonClick + 22, TIMELINE.cursorMoveToSave, TIMELINE.cursorMoveToSave + 16], [440, 60, 60, 560, 560, 488]);
  const cursorY = interpolate(frame, [TIMELINE.cursorAppear, TIMELINE.cursorArrive, TIMELINE.buttonClick + 8, TIMELINE.buttonClick + 22, TIMELINE.cursorMoveToSave, TIMELINE.cursorMoveToSave + 16], [320, 100, 100, 30, 30, 232]);
  const cursorClickPress = (frame >= TIMELINE.buttonClick && frame < TIMELINE.buttonClick + 4) || (frame >= TIMELINE.saveClick && frame < TIMELINE.saveClick + 4) ? 0.85 : 1;

  // Typewriter (1 char/frame to match ChatPanel)
  const TEXT = 'whatever the user types';
  const cpf = TEXT.length / (TIMELINE.typeEnd - TIMELINE.typeStart);
  const chars = Math.min(TEXT.length, Math.floor(Math.max(0, frame - TIMELINE.typeStart) * cpf));
  const typed = TEXT.slice(0, chars);

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ position: 'relative', opacity: cardOpacity, transform: `translateY(${cardTranslate}px)`, backgroundColor: brand.colors.paper, borderRadius: 16, padding: 36, boxShadow: '0 12px 40px rgba(31,42,68,0.12)', width: 600, minHeight: 320 }}>
        {/* …header, button, form, save row… */}
        {/* Cursor at end so it sits on top */}
        <div style={{ position: 'absolute', left: cursorX, top: cursorY, transform: `scale(${cursorClickPress})`, transformOrigin: 'top left', pointerEvents: 'none' }}>
          <svg width="28" height="28" viewBox="0 0 24 24">
            <path d="M3 2 L3 18 L7.5 14 L10.2 20 L13 18.8 L10.4 13 L16 13 Z" fill={brand.colors.ink} stroke={brand.colors.paper} strokeWidth="1" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </div>
  );
};
```

**Where the mockup lives:** `src/components/mockups/<feature-id>/MyMockup.tsx`. Import path back to `brand` is `'../../../brand'`.

**Wire it up:** in `src/components/DemoBeat.tsx`, add it to the `MOCKUPS` registry; in `src/FeatureVideo.tsx`, add its id to the `mockup` enum on the beat schema. Reference per-beat with `{ layout: 'chat-plus-mockup', mockup: '<id>', mockupSlideStart: <frame> }`.

For `chat-plus-mockup`, the mockup slides in from the right *after* the chat finishes typing — set `mockupSlideStart` to ~12 frames after typing-end (typing-end ≈ `bubbleStart + 10 + textLength` at 1cpf). DemoBeat computes `slideEnd = mockupSlideStart + 20` and passes it as `delayFrames` to the mockup.

### 4. Author `src/videos/<feature-id>.ts` and register it

Each video gets its own `src/videos/<feature-id>.ts` exporting a named `FeatureVideoInput` constant. **Don't author defaultProps directly in `Root.tsx`** — `Root.tsx` only registers compositions. Pattern:

```ts
// src/videos/helpdesk-handoff.ts
import type { FeatureVideoInput } from '../FeatureVideo';

export const helpdeskHandoffProps: FeatureVideoInput = {
  featureName: 'Helpdesk Handoff',
  featureLogoSrc: '/public/features/helpdesk-handoff/icon.png',
  headline: 'My AskAI now hands off to *humans*',
  tagline: 'Smarter handoffs. Happier customers.',
  beats: [/* … */],
  interlude: { afterBeat: 1, text: '…', bg: 'berry' },
  subBrand: 'for Helpdesk teams',
};
```

Then add a `<Composition>` to `src/Root.tsx`:

```tsx
import { helpdeskHandoffProps } from './videos/helpdesk-handoff';

<Composition
  id="HelpdeskHandoff"                  // PascalCase composition id (matches `npx remotion render <id>`)
  component={FeatureVideo}
  durationInFrames={calculateDuration(helpdeskHandoffProps)}
  fps={composition.fps}
  width={composition.width}
  height={composition.height}
  schema={featureVideoSchema}
  defaultProps={helpdeskHandoffProps}
  calculateMetadata={({ props }) => ({ durationInFrames: calculateDuration(props) })}
/>
```

Also write a JSON twin to `features/<feature-id>.json` (so the user can render with `--props=features/<id>.json`).

The `FeatureVideoInput` schema (in `src/FeatureVideo.tsx`) supports these per-beat knobs — use them aggressively:

| Field | Use for |
|---|---|
| `layout` | `'chat-only'` or `'chat-plus-mockup'`. Default to `'chat-only'`. |
| `chat` | array of `{ role, text }` bubbles |
| `transitionVerb` | italic loading verb. Pair with `transitionVerbDuration` and `transitionVerbPulse: true`. |
| `transitionVerbDuration` | 33–84 frames. Default 18 is too fast. |
| `transitionVerbPulse` | always `true` |
| `durationFrames` | beat length in frames. See *Pacing recipes*. |
| `chatFontSize` | 36 for chat-only narrative; 54 for "feature example" beats; 48 for chat-plus-mockup |
| `typewriter` | `true` whenever the AI response should type out (most beats) |
| `aiResponseDelay` | 8–9 frames pause between user question landing and the thinking/typing starting |
| `thinkingWords` + `thinkingDuration` | for example beats — cycling words like `['Thinking', 'Escalating']`, ~60 frames |
| `aiHighlightPrefix` | the phrase to wrap with an animated highlight (e.g. `'Hey there 👋'`). Highlight starts only *after* the full message has finished typing. |
| `aiStagedText` | `{ segments: string[], segmentDelays: number[] }` for paced reveals (e.g. `'Helpful'` … `', but it doesn't sound like me.'` … `'\nLet's fix that.'` with 12-18f pauses) |
| `panelWidthScale` | 1.25 for example beats with long responses |
| `screenScale` | for `chat-plus-mockup` — bumps the mockup card. 1.875 for a single tall card; 1.4 for a wider card; **1.1 for full-width row layouts** (e.g. 3 cards side-by-side at 880+ px base). Compute: `cardBaseWidth × screenScale ≤ 1500 px` to keep the card off the viewport edges during the slide-in position (right-column centred at 1344 px) and after centring (50 % of 1920). |
| `caption` | optional italic-serif line rendered above a `chat-only` beat — use as a visual stand-in for the script's voiceover narration. ~36 px, color `#7a6f5e`, fades in over frames 12–30. The chat below is automatically anchored higher (`paddingTop: 120` instead of 240) when caption is set. |

### 5. Pacing recipes

All values are frames at 30fps. Add fades/tails on top of "content done" timing.

#### Reveal card → title beat

- `motion.hold.revealCard = 80` (60 default + 12f fade-out + 8f pause on bare bg)
- RevealCard's inner card uses `exitOpacity = interpolate(frame, [60, 72], [1, 0])`

#### Loading verbs

| Verb importance | `transitionVerbDuration` |
|---|---|
| Tonal interlude / less critical | 33 (1.1s) |
| Standard between-scene | 57 (1.9s) |
| "Branded" verb introducing a key example | 69–84 (2.3–2.8s) |
| The very first verb after the title beat | 78–90 |

Always `transitionVerbPulse: true`.

`LoadingVerb.tsx` settings: `<BrandSpark size={80}>`, font size 63, no zoomExit.

#### chat-only beats with typewriter (1cpf)

Beat duration ≈ `bubbleStart + 10 (fade-in) + textLength + tail (15-30) + fadeOut (9)`.

Where `bubbleStart` for the AI bubble = `6 + 1*12 + thinkingDuration + aiResponseDelay`.

Worked example for a beat with thinking 60, aiResponseDelay 9, AI text length 110 chars:
- bubbleStart = 6 + 12 + 60 + 9 = **87**
- typeStart = 97
- typeEnd = 97 + 110 = **207**
- tail (+0.5–1s) = +15–30 → 222–237
- + 9 fade-out → **231–246**

Round up to a clean number. For this beat: `durationFrames: 240` works.

#### chat-plus-mockup beats

- Chat with `aiStagedText` (or short caption) should fully type out before the mockup slides in.
- Compute staged-text completion: `bubbleStart + 10 + Σ(seg.length + delay)` at 1cpf. Tune `mockupSlideStart` per beat.
- DemoBeat computes `slideEnd = mockupSlideStart + 20`, then layout-shift completes at `slideEnd + 68` (44 hold + 24 centring).
- DemoBeat passes `delayFrames={slideEnd}` (card animates in during slide) and `contentStartFrame={68}` (internal animations wait for centring) to the mockup.
- `durationFrames` ≈ `slideEnd + 68 + mockupInternalLastEvent + 20–30 (tail)`. The +68 is the centring delay; budget for it explicitly.
- For "and hold for X seconds before cutting" feedback, add `30 × X` frames to `durationFrames`. The chat-only fade-out at the last 9 frames runs inside this budget.

##### `mockupStaysRight` beats (question → mockup → answer)

When the chat must render the literal answer after the mockup has played out:

- Chat is `[user, ai]`; the user bubble shows up first, then a thinking indicator bridges the wait, then the AI bubble types the answer.
- AI `bubbleStart = startFrame(=6) + i(=1)*12 + aiResponseDelay + thinkingDuration` → `18 + aiResponseDelay + thinkingDuration`.
- Want `bubbleStart` ≈ `slideEnd + lastMockupEvent + 12`. Solve for `thinkingDuration`. Typical values: 360–390 frames (12–13s) with `aiResponseDelay: 8`.
- `durationFrames ≥ bubbleStart + 10 + textLength + 30 (tail)`.
- Use multiple `thinkingWords` rotated through the duration so the indicator doesn't visually freeze on one phrase — e.g. `['Looking up your order', 'Reading from Shopify']`. ChatPanel's `ThinkingIndicator` cycles them across the duration with per-word fades.
- `aiHighlightPrefix` works exactly as on chat-only beats: it's now also passed through to chat-plus-mockup ChatPanel since the threading was added.

##### "Detection chip → morph" pattern

When a mockup shows a chip *appear* (e.g. "Knowledge gap detected" with a pulsing dot) and then *morphs* into the next state (e.g. into a knowledge-base article), the chip needs a *deliberate hold* between fade-in and morph-start, otherwise the eye doesn't register what the chip said. Pacing:

- `chipIn` — fade-in begins, completes 12 frames later (`chipIn + 12`)
- **Hold ≥ 15 frames (0.5s)** at full opacity before morph starts
- `morphStart` ≥ `chipIn + 27`

Example used in `KnowledgeGapMockup`: `chipIn = 96 + c`, `morphStart = 126 + c` → 30-frame gap → 18 frames of full-opacity hold before morph (≈0.6s). For the chip's own opacity track, gate it with `[chipIn, chipIn + 12, morphStart, morphEnd]` mapping to `[0, 1, 1, 0]` so the hold is automatic.

##### "Final element settles → cut" pattern

After the *last* animated element of a mockup beat finishes its fade-in (typically a "verified" / "complete" chip after a card morph, or the final tick on an outcome list), reserve **≥30 frames (1s) of hold** before the parent beat ends. Compute beat duration as:

```
durationFrames ≥ delayFrames + contentStartFrame + lastEvent.start + lastEvent.animLength + 30
              =  slideEnd       + 68              + lastEvent.start + lastEvent.animLength + 30
```

Skipping this makes the cut feel premature — the viewer sees the chip but doesn't get to *read* it. The trailing 9-frame chat-only fade is independent of this hold; it runs concurrently inside the parent beat.

#### End card

- `motion.hold.endTagline = 75` (60 default felt too rushed)
- `motion.hold.endLockup = 45`

### 6. Highlights, staged text, and pulses — when to use each

- **`aiHighlightPrefix`** — when the AI response demonstrates a *change* and you want to draw the eye to the changed phrase. Only use on the "after" beat in a before/after pair. Highlight color: `rgba(230, 73, 23, 0.28)` (transparent vermilion).
- **`aiStagedText`** — when the AI's framing should land in beats. Good for short reactions ("Helpful" / ", but it doesn't sound like me." / "\nLet's fix that."). Don't use on long messages.
- **`thinkingWords`** — only on "example" beats showing how the AI handles a category of message. Cycle 2–3 words that name what the AI is doing (`['Thinking', 'Escalating']`). 60 frames is the right duration.
- **`typewriter: true`** — on every AI bubble unless it's a single sticky line.

### 6.5 Mockup design patterns

**Sequential multi-stage demos** — when a mockup walks through several discrete steps (e.g. agent calls 3 different APIs in order, or N tickets resolve one after another), encode the sequence as `STAGE_LEN` + `stageStart(i)` rather than naming every event:

```ts
const STAGE_LEN = 80; // frames per stage at 30fps ≈ 2.7s
const SUB = { beforeAt: 0, outboundStart: 14, outboundEnd: 44, hit: 44, responseStart: 50, responseEnd: 74, afterAt: 74 };
const stageStart = (i: number) => contentStartFrame + i * STAGE_LEN;
// Stage i's outbound dot fires at: stageStart(i) + SUB.outboundStart
```

This keeps stage timing uniform, makes adding/removing a stage a one-line change, and lets the agent-narration panel and the visual API panel share the same clock.

**Orthogonal connector lines (H/V only)** — for "agent calling external systems" mockups, draw connector paths with only horizontal and vertical segments anchored at a single point (e.g. the AI sparkle):
- Middle endpoint → single horizontal run from sparkle.
- Top endpoint → vertical up first, then horizontal across.
- Bottom endpoint → vertical down first, then horizontal across.

Implement with SVG `<path>` and `M x y V y2 H x2` notation. Animate the draw with `stroke-dashoffset`. For the travelling dot, compute position piecewise along the path's segments. Reference: `APIMockup.tsx`'s `pathFor()` and `pointAtProgress()` helpers. Diagonal lines look messy; orthogonal routing reads as "structured system call".

**Branded SVG icons over emojis** — never use emoji glyphs as visual icons inside mockups (cards, badges, etc.). Build small SVG icons in vermilion (`brand.colors.vermilion`) with `stroke="…"` and `stroke-width: 2.4`. Keep them flat, uniform line weight, no fills unless solid. Reference: `TriggersCardsMockup.tsx`'s inline `TriggerIcon` / `TestIcon` / `HandoverIcon`. Emojis render inconsistently across browsers, don't pick up brand color, and clash with the marker-texture aesthetic.

**Real third-party logos over hand-drawn approximations** — when a "works with X" mockup needs to show real third-party brands (helpdesks, CRMs, payment processors, etc.), don't try to hand-draw their marks in inline SVG. Recognisable trademarks are notoriously hard to fake — and a bad approximation reads as bootleg. Pull the real favicon to disk with Google's favicon service:

```bash
mkdir -p public/features/<feature-id>
curl -sSL --fail-with-body -o public/features/<feature-id>/intercom.png \
  "https://www.google.com/s2/favicons?domain=intercom.com&sz=128"
# repeat for zendesk.com, freshdesk.com, hubspot.com, gorgias.com, …
```

Reference via `staticFile('features/<feature-id>/intercom.png')` in an `<img>`. A few gotchas:
- The service occasionally returns JPEG inside a `.png` filename (Zendesk, in particular). `<img>` and `staticFile` both don't care about the extension/content mismatch — but you can rename to `.jpg` for hygiene.
- Sizes returned vary (Intercom's was 48×48, others 128×128). Display at ~40–48 px and they all hold up; pushing larger reveals the smaller ones as soft.
- Render each logo at a consistent size (e.g. `width: 48; height: 48; objectFit: contain; borderRadius: 8`) so the row feels uniform even with shape variance between brands.
- Pair each card's logo with the **brand name in that brand's colour** (not in `brand.colors.ink`). Reads as "logo wall" instead of generic card stack. Reference: `HelpdeskIntegrationMockup.tsx`'s `HELPDESKS` array — each entry has its own `fg` colour fed to the name text.

**Integration mockup vs logo-wall mockup — pick the right primitive.** There are two distinct chat-plus-mockup patterns for "we work with these tools":

- **Logo wall** (`HelpdeskLogosMockup` / chatbot-to-human-handoff video) — pure 5-card row with sequential highlight. Zero "integration" semantics. Use when the script frames the helpdesks as compatibility ("works with") rather than active wiring.
- **Integration hub** (`HelpdeskIntegrationMockup` / live-translation video) — a My AskAI orb at top centre with SVG `<line>` connectors fanning down to each card-top, plus an active-card "Connected" pill walking across the row in 24-frame slots, finishing with a finale state where every connector lights at once. Use when the script frames the relationship as plugging-into ("inside the helpdesk you already use") rather than mere compatibility.

Don't reuse the wrong one — pick by the script's framing. The integration hub is also where you should reach for the **My AskAI bubble logo, not `BrandSpark`**: the orb at top is `<img src={staticFile('logo/myaskai-bubble.png')}>` inside a vermilion-bordered circle, with a "My AskAI" serif label below. The bubble carries more brand recognition than the bare sparkle when paired with the wordmark; the sparkle reads as decoration, the bubble reads as "this is the product".

**Sequenced text crossfade for language morphs (or any swap)** — when one body of text morphs into another (Spanish → English, before-state copy → after-state copy, plain text → highlighted text), do **not** crossfade the two layers simultaneously. At any midpoint, both at 50 % opacity in the same position read as a blur, not a transition. Sequence them:

```ts
const morphMid = T.morphStart + 14;            // ~0.5s after morph begins
const enOpacity = interpolate(frame, [T.morphStart, morphMid], [1, 0], { … });
const esOpacity = interpolate(frame, [morphMid + 2, T.morphEnd], [0, 1], { … });
```

Layer both texts in the same box via `display: 'inline-grid'` with both children on `gridArea: '1 / 1'`, plus a hidden `aria-hidden` ghost showing the **longer of the two strings** to lock the box's height from frame 1. Without the ghost, the textarea snaps shorter when EN clears and taller again when ES paints in. Pair the morph with a vermilion sweep underline (`linear-gradient(90deg, vermilion 0% → progress%, transparent → 100%)`) anchored at the textarea's bottom — sells the "translating" without needing a per-letter morph.

**Hyperlink styling inside typewriter text** — when a portion of typewriter output should look hyperlinked (vermilion + underline), don't try to embed markup or do regex replacement on the typed substring. Split the source string at authoring time:

```ts
const REPLY_EN_PREFIX = "Sorry about that. … here's the ";
const REPLY_EN_LINK   = "tracking link";
const REPLY_EN_SUFFIX = ".";
const REPLY_EN = REPLY_EN_PREFIX + REPLY_EN_LINK + REPLY_EN_SUFFIX;
```

Then render with a helper that slices the typed substring across the three regions and wraps the link slice in styled markup:

```tsx
const TypedReplyWithLink: React.FC<{ typed: string; prefix: string; link: string; suffix: string }> =
  ({ typed, prefix, link, suffix }) => {
    const visiblePrefix = typed.slice(0, Math.min(typed.length, prefix.length));
    const visibleLink   = typed.slice(prefix.length, prefix.length + link.length);
    const visibleSuffix = typed.slice(prefix.length + link.length);
    return <>
      {visiblePrefix}
      {visibleLink && <LinkText>{visibleLink}</LinkText>}
      {visibleSuffix}
    </>;
  };
```

The link styling progressively reveals as the typewriter crosses into the link characters — reads as the agent typing, the link auto-formatting at exactly the moment they hit "tracking link". Style: `color: brand.colors.vermilion; textDecoration: 'underline'; textUnderlineOffset: 4; textDecorationThickness: 2`. Plays well with the inline-grid ghost technique because both EN and ES strings can include their own (separately-defined) link span. Without this, "tracking link" reads as a mention of a missing thing — the eye expects the affordance and doesn't see one.

**Conditional content reveal (sequential active state)** — when a mockup walks attention across multiple sub-elements (e.g. a dot bouncing across 3 cards), reveal each tile's body text only at the moment the dot lands on it:

```ts
const bodyOpacity = interpolate(frame, [activeAt, activeAt + 12], [0, 1], { extrapolateLeft: 'clamp' });
```

Titles + icons stay visible from card entrance; bodies fade in at active time. Reads as: headline → title gives context → body fills in detail just-in-time.

**Status chips belong in the chrome row, not the body.** Mockups that wrap the content in a browser-frame chrome (traffic-light dots + URL) are the natural home for "AI did something" status pills like `READ BY AI`, `LIVE`, `CONNECTED`. Putting them in the body — even at `position: absolute; top: 12; right: 18` — invariably overlaps the body's first row of content (the order header, the table title, etc.). Move the chip into the chrome row alongside the URL, with `flex: 1` between them to push it to the right. Keeps the body padding clean and reads as "tab-level state", which is what the chip *is*. Same reasoning for the Connect mockup tile: don't absolute-position a chip on top of the title; give the chip its own row at the top of the tile so the layout doesn't depend on overlap math.

**Card whitespace reality check** — `minHeight` defaults are usually too tall and leave a dead zone below content. After laying out, set `minHeight` to roughly `lastContentBottom + 36` (one padding unit), or remove `minHeight` entirely and let the card grow to fit. The Tasks & Tools outcome stack went from `minHeight: 460` → no minHeight, eliminating obvious bottom slack. Inverse problem: when the *last* element of a card is a small chip or tag (e.g. a "Verified from agent reply" pill), add a `marginBottom: 24` on it so it doesn't kiss the card's bottom edge — chips read crowded without breathing room beneath them.

**Radial labels around an SVG diagram** — for "loop" or "hub & spoke" mockups (nodes arranged on a circle, labels positioned outside each node), don't centre-anchor the labels with `translate(-50%, -50%)` — diagonal labels overflow back across their own nodes. Instead, anchor each label by *which side of the centre it sits on*:

```ts
const dx = pos.x - CENTER, dy = pos.y - CENTER;
const len = Math.sqrt(dx*dx + dy*dy) || 1;
const ux = dx/len, uy = dy/len;
const anchorX = pos.x + ux * (NODE_RADIUS + LABEL_OFFSET);
const anchorY = pos.y + uy * (NODE_RADIUS + LABEL_OFFSET);

const isRight = ux > 0.2;
const isLeft  = ux < -0.2;
const transform = isRight ? 'translate(0, -50%)'
                : isLeft  ? 'translate(-100%, -50%)'
                : uy < 0  ? 'translate(-50%, -100%)'  // top
                          : 'translate(-50%, 0)';      // bottom
const textAlign = isRight ? 'left' : isLeft ? 'right' : 'center';
```

`LABEL_OFFSET` ≥ 18 for ~24 pt labels (8–10 looked visibly cramped against the icon). Card width must satisfy `2 × (RADIUS + NODE_RADIUS + LABEL_OFFSET + maxLabelHalfWidth) + 2 × CARD_PADDING ≤ cardWidth`. For the self-learning loop: SIZE 720, RADIUS 200, NODE_RADIUS 44, LABEL_OFFSET 18, padding 40 → card 800 px square fits 24 pt labels comfortably. Bumping label size? Bump SIZE first.

**Decision-graph routing pattern** — for "AI handles X, escalates Y" or any either/or routing demo: lay out N source items in a left column (50–60% card width), draw orthogonal connector lines into one of two bucket cards on the right (40–50% width). The "matched" bucket gets a vermilion border + glow + soft tint; the "unmatched" bucket stays neutral cream. The "matched" routes draw in vermilion (3 px stroke, 0.95 opacity); "unmatched" routes draw in muted grey (#9c9384, 2 px, 0.55 opacity). Stagger the per-source line draws with `perTopicStagger ≈ 8` and `lineDrawLen ≈ 22`. Reference: `HandoffRulesMockup.tsx`. This pattern beats a linear "trigger → outcome" line for any feature whose value is *deciding* between two paths, because the visual immediately conveys "five things in, sorted into two buckets" without needing labels.

**Two-column mockup pattern** — for mockups that show "system action" + "agent narration" together (the most common chat-plus-mockup), split the white card horizontally:
- Left ~55–60%: visual animation (orb + endpoints + connectors, or stack + counter).
- Right ~40–45%: agent chat panel — labelled "AGENT", divided from animation by a thin border, bubbles fade in from the same `stageStart(i)` clock as the visual events.

Bubbles in the agent panel use a small `BrandSpark` glyph (size 14) in vermilion for "thinking" lines and green (`#5a8f60`) for "result" lines. Italic for thinking, regular for results. This visually separates *what the agent is about to do* from *what it has confirmed*.

**Streaming-inbox-during-scan pattern** — when a mockup needs to convey "the AI is reading every conversation" (or any "scanning the data" phase), don't show an empty scan beam over a blank card. Stream **real ticket lines** through a fixed-height viewport with a vermilion beam highlighting one row at a time. The detail that sells it is per-row brightness modulated by distance from the beam. Structure:

```tsx
const VIEWPORT_H = ROW_H * VISIBLE_ROWS;
const SCAN_TICKETS = [
  { subject: "Where's my refund? It's been 12 days", sender: 'Anna K.' },
  // … 10–12 real-feeling ticket subjects + senders
];

// Scroll offset: tickets advance by `(N - VISIBLE_ROWS)` rows over the scan duration
const scrollProgress = interpolate(frame, [scanStart, scanEnd], [0, SCAN_TICKETS.length - VISIBLE_ROWS], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
const scrollY = scrollProgress * ROW_H;

// Beam sits ~45 % down the viewport with a small sin-wave oscillation so it doesn't look frozen
const beamY = VIEWPORT_H * 0.45 + Math.sin((frame - scanStart) * 0.18) * 18;

// Per-row brightness: 0.45 baseline + 0.55 × beam-proximity
const rowCentreY = i * ROW_H + ROW_H / 2 - scrollY;
const beamProx = Math.max(0, 1 - Math.abs(rowCentreY - beamY) / 30);
// → opacity = 0.45 + beamProx * 0.55, plus a vermilion dot prefix that brightens the same way
```

Wrap the viewport in `overflow: hidden` with top + bottom 28-px white-to-transparent gradients so tickets fade in/out at the viewport edges instead of popping. The beam itself is a 44 px vermilion radial gradient (`linear-gradient(180deg, rgba(230,73,23,0), rgba(230,73,23,0.22), rgba(230,73,23,0))`) plus a 2 px centre line at 0.35 alpha. Reference: `InsightsThemesMockup.tsx`.

This pattern beats the original "scan beam over a blank card" because:
1. You can read what's being analyzed during the pause.
2. The motion feels like a working system rather than a placeholder.
3. The streaming list visually previews the kind of input that produces the soon-to-fade-in summary, which makes the cause→effect of the demo land harder.

**Two-stage same-viewport crossfade** — when a mockup walks through a "scan/process X" phase followed by a "here's the result" phase, **don't grow the card** between phases. Instead, layout a fixed-height stage `<div>` with two absolutely-positioned children — the streaming/processing visual and the summary rows. Crossfade them inside the stage. Card height stays constant; only the stage contents change. Without this, the card gets tall during the scan, then shorter when the rows appear, and the surrounding chat-plus-mockup layout reflows visibly. Anchor the resolved-state's reveal one beat (≥10 frames) *after* the scan-state's fade-out begins so they don't overlap visually:

```tsx
const T = {
  scanStart: 8 + c,
  scanEnd: 90 + c,
  inboxFadeOut: 90 + c,   // scan content fades 90→100
  rowsStart: 100 + c,     // resolved rows start fading in at 100
};
```

**AI-resolution-by-X table pattern** — for "weekly digest" / "performance report" / "weekly insights" mockups, the most-valued data point is **how well the AI is performing per category**, not just sentiment or volume. Build the table as one row per category:

```
TOPIC                  RESOLVED BY AI            STATUS
Refund delays          [██░░░░░░░░] 32 %         Needs work  (vermilion pill)
Subscription cancels   [█████░░░░░] 58 %         OK          (ochre pill)
Shipping confusion     [███████░░░] 74 %         OK
Login issues           [████████░░] 87 %         Strong      (green pill)
Discount enquiries     [█████████░] 92 %         Strong
```

- Status palette: vermilion `brand.colors.vermilion` for **Needs work** (≤ 50 %), ochre `#C98A3D` for **OK** (50–80 %), green `#5a8f60` for **Strong** (≥ 80 %). Bar fill colour matches the status colour. Pill is hollow with a 1.5 px border in the same colour.
- Sequential row reveal at 20-frame intervals (`row0In = 60+c, row1In = 80+c, …`); each row's bar animates from 0 to its target percentage over 18 frames starting 8 frames after the row fades in.
- After the last row settles, fade in an italic-serif callout in `#5a544a` that names the worst-performing category in plain language: *"Refund delays need work — only 1 in 3 are resolved without a human."* This single sentence is the meaning the table earns.
- Header line above the table mirrors the column headers in 13 pt eyebrow text (letter-spacing 1.2, `#8a8377`, weight 700) with a 1 px bottom border. Card width 820, padding 32/36, gap 20.

Reference: `InsightsDigestMockup.tsx`. Reusable for any reporting feature where the value is "where is my AI strong / weak" — adapt the column to whatever dimension matters (channel, tag, language, segment).

**Sources-into-orb with connector lines** — for "many → one" mockups (N data sources flowing into the AI orb), place the orb on the left and the source rows on the right, and **render an SVG overlay across the whole body so connector lines and rows share coordinate space**. Lines are visible from frame 1 in dashed grey ("available connection point"), then redraw in vermilion via `stroke-dashoffset` as each row indexes. After each line completes, send a particle along the same path into the orb — the static line confirms *what* is connected; the particle confirms *data is flowing*.

Geometry pattern (used in `KnowledgeSourcesMockup.tsx`):

- Compute body width as `ORB_COL_W + COL_GAP + SRC_COL_W` and body height as `N * (ROW_H + ROW_GAP) - ROW_GAP` so the layout is deterministic.
- Wrap the body in a `position: relative` div sized to those dimensions. Absolutely position **both** the orb and the source rows inside it (don't use flex — flex children can't share coordinates with the SVG).
- Add a single SVG overlay: `position: absolute; inset: 0; pointer-events: none; overflow: visible` covering the body.
- For each row, compute `length = Math.hypot(SOURCE_X - orbEdgeX, rowY - ORB_CY)` once. Idle line: `<path>` with `stroke="#E8E4DC"; strokeDasharray="6 6"`. Active line: same path with `strokeDasharray={length}; strokeDashoffset={length * (1 - drawProgress)}` and vermilion stroke (3 px).
- Particle along the line: `px = SOURCE_X + (orbEdgeX - SOURCE_X) * pProgress; py = rowY + (ORB_CY - rowY) * pProgress` (progress 0 → 1, row → orb). 8 px vermilion circle with a 10 px shadow blur scales 0.4 → 1 → 0.2 across the travel.

Counter ticks up across stages using `interpolate(frame, [absorbAt, absorbAt + 16], [prev, target])`. Targets should pass through realistic interim values that **match the per-source meta** (e.g. 412 pages → 596 [+184 articles] → 942 → 13,430 [+12,488 tickets] → 13,454 → 13,580), not equal increments — flat progressions read as synthetic.

The orb pulses on each absorption by taking the **max** pulse / halo across all stages so concurrent absorbs compound rather than overwriting:

```ts
let orbPulse = 1, orbHalo = 0;
for (let i = 0; i < SOURCES.length; i++) {
  const absorbAt = stageStart(i) + 38;
  const pulse = interpolate(frame, [absorbAt, absorbAt+8, absorbAt+22], [1, 1.12, 1], { … });
  if (pulse > orbPulse) orbPulse = pulse;
  // …same for halo
}
```

This pattern beats the simpler "particles only, no lines" because viewers can't read the connection topology from particles alone — the static dashed line tells the story even before the first particle fires.

**Inline citation chips during typewriter** — when an AI answer needs `[1]` / `[2]` citations to appear at specific positions inline (mid-sentence, not at the end), encode the answer as `parts: { text: string; citation?: 1 | 2 }[]` rather than a single string with index lookups.

```ts
const PARTS = [
  { text: 'Yes — we ship to Germany via DHL', citation: 1 },
  { text: '. Standard delivery is ' },
  { text: '3–5 business days', citation: 2 },
  { text: '.' },
];

let cursor = 0;
const partWindows = PARTS.map((p) => {
  const start = T.typeStart + cursor;
  const end = start + p.text.length; // 1 char/frame
  cursor += p.text.length;
  return { start, end };
});

// Chip lands 4 frames after its part finishes typing
const chipTime = (n: 1 | 2) =>
  partWindows[PARTS.findIndex((p) => p.citation === n)].end + 4;
```

Render by iterating `PARTS`, slicing each part's text by `frame - window.start`, and inserting a chip span after that part once `frame >= chipTime(part.citation)`. The chip is a 28 px circular vermilion pill with white sans-700 text (the citation number) that scales `0.5 → 1.2 → 1.0` over 16 frames.

Use the same `inline-grid` ghost technique as `ChatPanel`: the ghost layer renders the full text *plus* a same-sized invisible div for each chip slot, so the bubble's wrapped dimensions are locked to the final state from frame 1. Without the chip-slot ghosts, the bubble grows when each chip lands and any centred parent re-flows.

Below the bubble, show numbered source preview cards (`[1]` chip + "1" badge on the source card) so the citation chip → source card relationship reads at a glance. Reference: `CitedAnswerMockup.tsx`.

**Streaming-tests-with-pass-fail-flips pattern** — when a mockup needs to convey "the AI is being tested against a suite", reuse the streaming-inbox-during-scan viewport but flip per-row status as the beam passes. Each row has a deterministic `flipFrame(i) = scanStart + (i+1)*FLIP_STEP`; before that frame it's `PENDING` (grey dot), after it's `PASSED` (green tick) or `FAILED` (red cross) based on a `pass` boolean baked into the row data. With 10 rows × FLIP_STEP=11 frames, the scan window is ~130 frames (~4.3s) — long enough to read each verdict.

Critical: **derive the live counter from actually-evaluated rows, not from a separate `interpolate(frame, [start, end], [0, N])` curve.** With low N (e.g. 2 failures), `floor(progress * 2) = 0` until progress > 0.5 — so the counter visibly lags the row state changes. The fix:

```ts
const passedCount = TESTS.filter((t, i) => t.pass && frame >= flipFrame(i)).length;
const failedCount = TESTS.filter((t, i) => !t.pass && frame >= flipFrame(i)).length;
const ranCount = passedCount + failedCount;
```

Counter and per-row chips now share the same source of truth and stay perfectly in sync. After scan completes, fade in a vermilion summary chip below the list (e.g. "2 failures detected — both on the Refunds topic"). Reference: `TestRunMockup.tsx`. Reusable for any "evaluate N items in sequence" beat — content moderation passes, accessibility checks, regression suites.

**Reply Inspector pattern (explainability beat)** — for any feature about transparency / "show your working" / debugging an AI reply, build a card with three vertical sections:

1. **Conversation under inspection** (top): the customer Q + AI reply, with a status chip beside the AI bubble (e.g. `FAILED TEST`, `LOW CONFIDENCE`).
2. **Two-column "what was used"** (middle): `KNOWLEDGE USED` left + `GUIDANCE APPLIED` right. Each column lists 2 items as small cards. Crucially, the actually-cited sources get a vermilion border + `CITED` pill; alternatives that were *available but skipped* render greyed. The contrast tells the story (the AI used X but should have also checked Y) — without it, the cards just look like "knowledge".
3. **`ASK WHY` panel** (bottom): a small input box with a question typewriting in (`Why did you refuse the return?`), then an italic-serif AI explanation appears beneath in a vermilion-tinted callout marked with the brand sparkle. The explanation should *name the skipped source* by name (e.g. "Skipped the Damaged Goods FAQ — which would have allowed an exchange") so the relationship between the cited/skipped chips above and the explanation below reads as cause-and-effect.

Reference: `ReplyInspectorMockup.tsx`. Reusable for any explainability / observability / debugging beat — confidence scores, audit logs, "show your reasoning" features. The pattern beats a "scorecard" framing for trust-related features because it shows transparency *as an experience* (you can drill into a single reply) rather than as a metric.

### 7. Background music

Always add this to `FeatureVideo.tsx` once the composition is structured:

```tsx
import { Audio, Sequence, staticFile } from 'remotion';

const totalFrames = calculateDuration(props);
sequences.push(
  <Sequence key="bg-music" from={0} durationInFrames={totalFrames}>
    <Audio
      src={staticFile('audio/<file>.mp3')}
      volume={(f) => {
        const fadeIn = Math.min(1, f / 15);
        const fadeOut = Math.min(1, (totalFrames - f) / 30);
        return 0.4 * Math.min(fadeIn, fadeOut);
      }}
    />
  </Sequence>,
);
```

Default audio file lives at `public/audio/`. If none exists, ask the user to drop one in or skip music.

### 8. Verify

After authoring the new video:
- Run `npx tsc --noEmit` (silent = good).
- Open the new composition in Studio at `/<CompositionId>` (e.g. `/HelpdeskHandoff`). The previously-active video at `/Guidance` (etc.) should still load — confirm both compositions appear in the Studio sidebar.
- Check the Remotion Studio preview logs for errors. **Note:** `OffscreenCanvas` "value outside unsigned long range" errors come from Studio's audio-waveform UI, not from your code; ignore them. Webpack `Cannot find module './mockups/.../FooMockup'` and `ReferenceError: FooMockup is not defined` errors that linger in the console buffer after deleting a mockup are **stale HMR artefacts** from intermediate edit states — they don't reappear on a fresh load. `tsc --noEmit` passing is the authoritative signal.
- If the user reports the preview not updating, suggest a hard browser refresh — Studio sometimes caches `calculateMetadata` after duration changes, and stale HMR can keep referencing renamed/moved modules.
- **Programmatic seeking in Studio.** The frame counter at the bottom-left renders as a `<button>` whose `textContent` is just the frame number. Click it to swap it for an `<input type="text">` with the same value; set the value via the native setter, dispatch `input` + `change` + `keydown(Enter)`, and `blur()` it to commit. The big slider with class `__remotion-timeline-slider` is the **timeline-zoom** range (max=5), NOT a frame-seek input — don't confuse the two. For step-by-step seeks, the `Step back one frame` / `Step forward one frame` buttons (find via `title` regex) are reliable to click in a loop. Plain `ArrowRight` / `ArrowLeft` keydowns dispatched on `window` cycle through compositions in the sidebar instead of seeking, and `?f=N` / `?t=N` in the URL is also unreliable — use the input or the step buttons.
- Re-render only when the user explicitly asks. Use the composition id, not "FeatureVideo": `npx remotion render <CompositionId> out/<feature-id>.mp4`.

## Common pitfalls

- **Don't reuse the same cpf in multiple files without keeping them in sync.** ChatPanel typewriter, ChatPanel staged text, HighlightedPrefix start-time math, and any mockup typewriter must all use 1.0.
- **Cursor must move *off* the form after clicking** — otherwise it visually covers the textbox the user is supposed to read.
- **Don't `display: none` an AI bubble during thinking and forget to gate it on `frame < bubbleStart`** — forgetting leaves the bubble taking layout space below the thinking indicator.
- **Don't anchor the highlight start at the prefix-typed time** — anchor it at *full message* typed time so the user has read the line before the highlight appears.
- **Don't put ellipsis in `aiStagedText` segments unless intentional** — segments concatenate, so the bubble text and the segments must produce the same string.
- **Beat duration overruns are silent.** If `durationFrames` is too short, content gets cut off mid-typing with no warning. Always compute the worst-case end frame (typing end + highlight + fade) before setting `durationFrames`.
- **Low-N counter via `floor(progress * N)` lags visibly.** When a counter ticks alongside per-row state changes (PASS/FAIL flips, "complete" badges, etc.) and N is small (≤ 5), don't compute the count from a separate `interpolate(frame, [start, end], [0, N])` curve and `Math.floor`. With N=2, `floor(0.48 * 2) = 0` even after the first row has visibly flipped — counter says `0 failed` while the user can see one red cross on screen. Derive the count directly from the actually-evaluated row state: `TESTS.filter((t, i) => !t.pass && frame >= flipFrame(i)).length`. See *Mockup design patterns › Streaming-tests-with-pass-fail-flips pattern*.
- **When you change the visible row count (or any displayed total) inside a mockup, grep for the old number across the video config + JSON twin.** Beat 3's "after" chat copy and `aiHighlightPrefix` typically encode the test/source/item count from the mockup beat ("8 of 10 tests passed", "Six sources. One brain.", "32 of 34 tests"). When you tighten or shorten the mockup data — e.g. shrink TESTS from 12 to 10, or drop a knowledge source row — these strings drift and become a lie. Three places to update in lockstep: the mockup component's data array, the next beat's chat in `src/videos/<feature>.ts`, and the matching `features/<feature>.json`.
- **"Scorecard" framing is wrong for explainability features.** The first cut of the Testing & QA video had Beat 2 as a QA scorecard (pass-rate by topic, red/amber/green status). The user redirected: the feature is about *being able to drill into a single reply* — see what knowledge was used, what guidance applied, ask why in natural language. Litmus test: if the user can act on a single reply, build an *inspector* (see *Mockup design patterns › Reply Inspector pattern*); only build a scorecard when the value is "AI performance over time, broken down by category". Trust-related features (testing, QA, accuracy, no-hallucinations) almost always want the inspector.
- **Verb ellipsis is opt-in by feature voice.** The Knowledge / User Data videos drop the trailing `…` for a calmer / factual tone. The Testing & QA video keeps it (`Running every test…`, `Showing the AI's working…`) because the verbs describe an *action being performed* by the system that the audience is waiting on, where the ellipsis adds load-state energy. General rule: declarative or stative verbs ("Grounded in *your* content", "Connecting your knowledge") read cleaner without; transitive / kinetic verbs ("Running…", "Showing…", "Drafting…") want the ellipsis.
- **A new mockup needs THREE wires, not one.** Component file under `src/components/mockups/<feature>/`, registry entry in `MOCKUPS` in `DemoBeat.tsx`, and a new variant on the `mockup` Zod enum in `src/FeatureVideo.tsx`. Forgetting the enum yields a silent Zod parse failure that strips the `mockup` field and falls back to `'guidance'`.
- **`mockupSlideStart` defaults to 104.** Tuned for the Guidance video's staged-text completion. For shorter chat captions you must override it or the mockup arrives at a dead beat.
- **Don't replace a video to add a new one.** Add a new `<Composition>` in `Root.tsx` and a new `src/videos/<feature>.ts`. The old composition keeps working; both appear in the Studio sidebar.
- **Forgetting to load mono.** If a mockup uses `brand.fonts.mono` (e.g. for API endpoint text like `POST /cancel-subscription`), `Root.tsx` must `loadFont()` JetBrains Mono via `@remotion/google-fonts/JetBrainsMono`. Without the import, mono text falls back to platform mono and looks generic.
- **Missing feature icon.** `featureLogoSrc` paths under `/public/features/<feature-id>/icon.png` won't fail loudly — the RevealCard renders blank where the icon should be. If the feature has no custom icon yet, point `featureLogoSrc` to `/public/logo/myaskai-bubble.png` instead of inventing a placeholder.
- **Internal mockup motion fires while sliding in.** The fix: pass both `delayFrames={slideEnd}` (card animates in during slide) AND `contentStartFrame={68}` (internal events wait for centring) — see Step 3. If you only pass `delayFrames=layoutShiftEnd`, the card itself disappears during the slide; if you only pass `delayFrames=slideEnd`, internal motion plays half-off-screen.
- **Mockup row overflows viewport edge.** When a chat-plus-mockup contains a wide row (e.g. 3 side-by-side cards totalling 880+ px base), the right column's translation puts content centred at viewport x=1344 during slide-in. At `screenScale: 1.4` an 880 px row becomes 1232 px wide — its right edge sits at ~1960 px (off the 1920 viewport). Drop `screenScale` to 1.1 for full-width row layouts. Math: `cardBaseWidth × screenScale ≤ 1500 px` keeps both edges clear in the **centred** state. The **slide-in** state is tighter: at slideEnd the mockup is anchored to the right column (centred at viewport x=1344 → max half-width 576 px before the right edge crosses 1920), so the binding budget is `cardBaseWidth × screenScale ≤ ~1130 px`. Practical layout for a 5-card "logo row" video: cards 152×134, gap 20 → row 840 px, `screenScale: 1.35` → 1134 px during slide-in (~10 px breathing on the right), 1270 px after the centring `mockupExtraScale` of 1.12 (plenty of breathing). If you want the mockup *bigger* when centred, shrink the base layout and bump `screenScale` — don't try to add screenScale on top of a row that already fills the column.
- **Card height jumps when late-arriving content appears.** If a parent card grows mid-beat (a translation note slides in below the customer message; a textarea appears after the cursor wakes; a "Sent" badge lands), and that growth happens inside a `chat-plus-mockup` whose left column is `alignItems: 'center'`, the entire mockup re-flows downward — even with the inline-grid ghost on chat bubbles. Two fixes, applied together:
  1. Set an explicit `minHeight` on the parent card sized for its **final** content (e.g. `minHeight: 380` for a 2-section ticket card that ends with a translation note; `minHeight: 540` for a compose card with textarea + button row + sent chip).
  2. Render late children **unconditionally** (so they take their layout space from frame 1) and gate their *visibility* on opacity + transform instead of mounting via `{frame >= X && (…)}`. Pattern: `opacity: frame >= T.noteCardIn ? noteCardOpacity : 0; transform: translateY(${frame >= T.noteCardIn ? noteCardY : 0}px)`. Mounting-on-time leaves an empty slot that pops the parent height the instant the child mounts; opacity-on-time keeps the slot reserved.
- **`*word*` italic markup leaks into mockup label content.** The `*` markers are a `TitleBeat` / `LoadingVerb` parser concern — not a free-form text feature. Don't write `'My AskAI now translates *every* message'` inside a chat bubble or a mockup card body; the asterisks render literally there. Reserve the markup for `headline`, `interlude.text`, `interlude2.text`, and `transitionVerb`.
- **Voiceover lines are absent — supply visual stand-ins.** Scripts often include VO lines that the brief forbids. Don't drop them silently — promote the VO's intent to (a) the `caption` field on chat-only beats, (b) an interlude title, or (c) on-mockup label text.
- **Loading verbs aren't strictly gerunds.** Imperatives work too ("Connect your APIs…") and sometimes read better when introducing a multi-step demo. The italic-serif treatment carries the loading feel regardless.
- **Script Scene 2 (feature-name reveal) belongs AFTER Beat 0**, not at the start. The opening RevealCard + TitleBeat is the brand bumper; the in-narrative reveal — "Real AI agents *act*" or similar — should sit as an interlude after the dead-end / before-state beat to deliver the "here's the answer" payoff.
- **Bubble jumps mid-typewriter even with `paddingTop: 240`.** Top-anchoring the chat *column* doesn't lock the AI bubble's *outer* size — when the typewriter wraps to a new line, the bubble grows and any centred parent re-flows. Apply the inline-grid ghost technique inside ChatPanel (see Hard preferences §8). Always verify by sampling the user-bubble's `getBoundingClientRect().y` at typewriter-start and typewriter-end frames; they should match exactly.
- **`motion.hold.revealCard` is 80, not 60. `endTagline` is 75, not 60.** The brief in `REMOTION-BRIEF.md` says 60 for both, but `src/spec.ts` overrides them. When doing duration math by hand, read `spec.ts` first. Off-by-20 errors when computing where a beat starts in the composition timeline are nearly always this.
- **The `chat-plus-mockup` left column uses `alignItems: 'center'`.** That centres the chat panel vertically inside its 40 % column. Without the inline-grid ghost it visibly jumps as the bubble grows — even though the column itself isn't moving. Don't "fix" this by changing the column to `flex-start` (it'll stick the chat to the top of the column, which looks odd). Fix the bubble.
- **"Verb" naming should describe the *user's win*, not the *system's mechanic*.** "Learning from your team…" reads as a benefit the audience receives; "Capturing the reply…" reads as plumbing. The audience pauses on the verb for 1–2 s — make those seconds carry meaning.
- **Body text in mockup cards needs ≥30 pt at 1920×1080.** 24 pt looks fine on a laptop while editing, then shrinks to invisible on a phone feed. Rule of thumb for Twitter / IG autoplay: minimum 30 pt body, 36 pt for "important" lines.
- **Radial labels around an SVG diagram cannot use `translate(-50%, -50%)`.** Top/bottom labels that should be centred above/below their node end up overlapping the node. Anchor by half-side-of-circle (see *Mockup design patterns › Radial labels*). Diagonal labels at 24 pt need ≥18 px offset from the icon edge — anything less reads as crowded.
- **Studio keyboard navigation via dispatched events is unreliable.** Studio's frame counter sometimes lags behind the displayed frame, and arrow-key seeking can advance multiple frames per dispatch. To verify timing claims, snapshot a known leaf element's text/opacity via `document.querySelectorAll`/`getComputedStyle` rather than trusting "I pressed right N times so I should be at frame X".
- **Use `npx remotion still <Composition> /tmp/foo.png --frame=N` for visual verification, not Studio scrubbing.** Studio's `?frame=` query param doesn't seek (it ignores it), and the slider input visible in the DOM controls something else (zoom, timeline width, etc.), not the playhead. The fastest way to inspect a beat at a specific frame is to render a still PNG and Read it. Each still takes ~5–10 s. Cheaper than playing back through Studio. For cache-warm parallel renders, fire 3–5 stills in one message and Read the resulting PNGs in another.
- **TitleBeat used to render trailing punctuation as a separate flex token.** A pattern like `*word*.` would render with an 18-px gap between "word" and ".", which reads as a typo. The fix is in `TitleBeat.tsx`: tokenise into "visual words" where each word can hold mixed italic/non-italic *runs* inside a single `inline-block` span, so trailing punctuation glues to the italic word with no gap. If you ever rewrite the splitter, keep this property — it's not optional.
- **LoadingVerb no longer parses `*…*` as bold.** It strips the markers and renders plain italic. So writing `transitionVerb: 'Routing your *rules*…'` produces *Routing your rules…* with no emphasis at all — the `*…*` is dead syntax. Don't author with it. If a verb needs to land harder, lengthen `transitionVerbDuration` (60 → 78) or pulse it; don't try to bold a word inside.
- **Reuse mockups across feature videos when the script payload is the same.** "This works in any helpdesk you use" appears in at least three scripts (live-translation, chatbot-to-human-handoff, multilingual). The `helpdesk-integration` mockup (My AskAI orb at top centre, vermilion connector lines down to 5 helpdesk cards, walking "Connected" badge) is the canonical visual for this beat — point new videos' `mockup` field at it instead of building a parallel mockup. Same for any other "we plug into your stack" idea that comes up later.
- **Drop the verb when an interlude already chapter-breaks into the beat.** A `transitionVerb` before a beat that immediately follows a TitleBeat-style interlude reads as redundant — the interlude already paused the audience. Heuristic: a verb belongs *between* two demo beats to bridge them, not *after* an interlude that's already done that job. The Live Translation and Chatbot-to-Human-Handoff videos both omit the verb on the post-interlude2 helpdesk-integration beat.
- **`mockupSlideStart` must clear typing-end for longer chats.** Default `70` works for ≤ ~30-char AI bubbles. For longer chat text (e.g. 56 chars with `aiResponseDelay: 8`, no preceding user bubble: typing ends ≈ frame 78), bump `mockupSlideStart` to ~90–100 so the slide-in doesn't visually compete with the typewriter. General rule: `mockupSlideStart ≥ 6 + i*12 + aiResponseDelay + 10 + textLength + 12` where `i` is the AI bubble's index in `chat[]`.
- **`LoadingVerb` parses `*word*` as bold-on-italic — but using bold is opt-in.** Historically `LoadingVerb` rendered the raw verb string in italic, so any `*word*` markers showed up as literal asterisks on screen. The current parser turns `*word*` into a `<span style="fontWeight: 700">` on top of the italic backdrop. Two valid styles: (a) **emphasise nothing** — write `'Connecting your backend…'` and let the italic carry it; (b) **emphasise one word** — write `'Connecting your *backend*…'` for bold-italic on that word. Don't leave asterisks in by accident; the bold pattern should be a *deliberate* call. Default to no emphasis unless the script explicitly asks for it. (Note: existing chatbot-to-human-handoff/self-learning videos all use this parser too — changes there are safe.)
- **EndCard renders TWO sub-scenes — penultimate ≠ last.** `EndCard.tsx` mounts a `<TitleBeat text={tagline}>` (penultimate, on cream) followed by a `<LogoWithWordmark subBrand={subBrand}>` (last, wordmark + uppercase subBrand). When the user says "remove X from the penultimate scene", they mean the **tagline** field; "from the final scene" means **subBrand**. Read `EndCard.tsx` before editing — don't assume.
- **Resizing a mockup card requires re-tuning the absorption target.** When you bump a card width (e.g. UserDataAPIMockup payload card 220 → 300), the payload's travel target X needs to recentre on the orb: `payloadX_target = ORB_CX − payloadWidth / 2` (and similarly for Y if it lands on the orb centre). If you only bump the width, the payload arrives off-centre and the absorb-into-orb scale-down looks misaligned. Same rule applies to any "thing flies into the orb" pattern.
- **Mockup mono body text needs ≥17 pt at 1080p.** Mono fonts (`brand.fonts.mono`) read denser than sans, so the ≥30 pt body rule from the regular guidance doesn't apply directly. JSON payload keys/values, API endpoint paths, and any `font-family: JetBrainsMono` body text should be at least 17 pt with 14 pt for mono headers/labels. 13 pt becomes invisible on a phone feed.
- **Don't compute timing helper vars unless they're referenced.** `chipTime(1)` and `chipTime(2)` are tempting to assign to `chip1At` / `chip2At` for "documentation", but if the render loop already calls `chipTime(p.citation)` inline, the named vars are dead code and `tsc --noEmit` rejects the build with TS6133. Either reference them or delete them.
- **The "guarded refusal" beat is a high-value payoff for trust-related features.** Knowledge-base / accuracy / no-hallucinations videos benefit from a chat-only beat *after* the canonical "before / fix / after" arc — it's where you prove the AI has restraint, not just capability. Pattern: verb framed around the user's win ("Grounded in *your* content"), short caption ("Nothing made up. Ever."), AI gracefully refuses an off-topic question and pivots to what it CAN answer ("Happy to help with shipping, returns or pricing instead."). The pivot matters — a bare refusal reads as obstinate; a refusal-plus-pivot reads as well-trained.
- **Verb ellipsis (`…`) is opt-in for declarative-tone scripts.** The brief defaults to a trailing ellipsis on every loading verb ("Drafting…", "Searching…"). For calmer / factual scripts (Knowledge, User Data) the bare verb without the ellipsis reads cleaner: "Connecting your *knowledge*", "Answering with *receipts*", "Grounded in *your* content". The italic-serif treatment carries the loading feel without needing the trailing dots.
- **`aiHighlightPrefix` orphans trailing punctuation.** The highlight wraps the prefix in a `<span style="display: inline-block">`, which becomes a single line-break unit. When the prefix is long enough to wrap inside the bubble (e.g. "Opened items are fine within 14 days" = 36 chars at 36pt → wraps to two lines), the inline-block's last line ends near the right edge and any character that follows the closing tag (typically a comma or period) gets pushed to its own line. Result: a line that starts with `, …` looking like a typo. Fix: include the trailing punctuation *inside* the prefix — `aiHighlightPrefix: 'Opened items are fine within 14 days,'` (with the comma) keeps the comma glued to "14 days". Same applies for periods and other punctuation that follows the highlighted phrase.
- **`mockupSlideStart` for staged-text beats: compute against the *last segment*, not the bubble's start.** With `aiStagedText: { segments, segmentDelays }` the chat keeps typing well past `bubbleStart + 10 + textLength`. Formula at 1cpf: `typingEnd = bubbleStart + 10 + Σ(seg.length + delay)`. For a 3-segment AI bubble with segment lengths 19/30/20 and inter-segment delays 16/16, that's `6 + 10 + (19 + 16 + 30 + 16 + 20) = 117`. Set `mockupSlideStart ≥ typingEnd + 12` (≈ 130) so the card doesn't slide in over still-animating text. Symptom of getting it wrong: ticket-stream / orb-pulse / counter starts ticking while the staged text is still typing the third segment, splitting the audience's attention. The default `mockupSlideStart: 70` is for short single-line captions; staged text wants 100–140.
- **"Knowledge-based" features need knowledge-shaped Q&A, not transactional Q&A.** Features that demonstrate the AI *learning facts from text* (training-on-historic-tickets, knowledge-base, custom-answers) need before/after questions whose answers are policy/voice/fact information the AI could only know by having read past replies — returns policy, shipping windows, pricing rules, eligibility criteria, "do you support X?". Avoid order-status / refund-this-specific-payment / cancel-this-subscription questions: those need a real-time data lookup, look like `user-data-api` or `tools/SOP` features, and undermine the message ("the AI couldn't have learned *that* from past tickets — it needs to call your backend"). Litmus test: if the answer would be the same for every customer asking the same question, it's knowledge-shaped; if the answer depends on *who* is asking, it's transactional and belongs in a different feature video.
- **DemoBeat's `chat-plus-mockup` ChatPanel call historically dropped `thinkingWords` / `thinkingDuration` / `aiHighlightPrefix` / `panelWidthScale`.** Threading was added with the Shopify video so you can use thinking pulses + highlights inside chat-plus-mockup beats. If you find yourself building one of these features and the props seem to do nothing, check that DemoBeat's chat-plus-mockup branch passes them through to ChatPanel — not just the chat-only branch.
- **Cursor click positions need verification with stills, not eyeballed in source.** The cursor's `left/top` is in the card's padding-box (relative to its `position: relative` ancestor), not viewport. After authoring a click trajectory, render a still at the click moment and confirm the cursor TIP visibly overlaps the target (button / chip / text input). The Shopify Actions mockup shipped with `[230, 540]` cursor X for the Confirm refund button when the actual button center was at card-x ≈ 760 — visually the cursor looked like it was clicking blank modal whitespace. Always: pick stills at `cursorArrive`, `actionClick + 4`, `cursorAtConfirm`, and `confirmClick + 4` and verify each.
- **Same-transition double loading screen.** Don't pair an interlude with a verb at the same scene break — both occupy the "we're chapter-breaking" slot back-to-back and read as redundant. The Shopify video's first cut had "*Plug your AI into Shopify*" interlude → "*Connecting your store…*" verb → mockup; the audience read both as load screens and the rhythm sagged. Pick one (see Hard preferences §14).

## Reference: known-good values from the worked-example videos

For "before / after with three guidance examples" structure (~70s total):

| Section | Frames | Notes |
|---|---|---|
| RevealCard | 80 | with fade-out + 0.25s pause |
| TitleBeat (headline) | 75 | brief default |
| Beat 0 (chat-only "before") | 189 | typewriter, +0.3s tail, aiResponseDelay 8 |
| Beat 1 (chat-plus-mockup) | 310 | staged text + slide-in + mockup cycle |
| Verb (introducing "after") | 78 | pulse, big font |
| Beat 2 (chat-only "after") | 174 | typewriter + highlight prefix |
| Interlude | 75 | "Three ways to *guide* your AI" |
| Verb (example 1) | 69 | pulse |
| Beat 3 (example 1) | 219 | thinking 60, aiResponseDelay 9, font 40, panelWidthScale 1.25 |
| Verb (example 2) | 84 | pulse |
| Beat 4 (example 2) | 297 | longer text |
| Verb (example 3) | 63 | pulse |
| Beat 5 (example 3) | 247 | |
| EndCard | 120 | tagline 75 + lockup 45 |

Total ≈ 2100 frames ≈ 70s.

## Reference: known-good values from the Tasks & Tools video

For "dead-end → reveal → SOP → API → guardrails → outcome" structure (~70s total) — uses captions on chat-only and the two-phase mockup pattern:

| Section | Frames | Notes |
|---|---|---|
| RevealCard | 80 | uses `/public/logo/myaskai-bubble.png` since no custom feature icon |
| TitleBeat (headline) | 75 | "Make your AI *finish* the job" |
| Beat 0 (chat-only "dead-end") | 180 | typewriter, caption "Most AI agents send a link, then stop." |
| Interlude (Scene 2 reveal) | 75 | "Real AI agents *act*", vermilion bg |
| Verb (Starting with the SOP) | 60 | pulse |
| Beat 1 (chat-plus-mockup, sop) | 440 | mockupSlideStart 80, screenScale 1.4 |
| Verb (Connect your APIs) | 66 | pulse |
| Beat 2 (chat-plus-mockup, api) | 435 | mockupSlideStart 60, screenScale 1.4, +0.5s tail hold |
| Interlude2 | 75 | "You stay in *control*", vermilion bg |
| Beat 3 (chat-plus-mockup, triggers) | 330 | mockupSlideStart 50, screenScale **1.1** (wide row layout) |
| Verb (Resolved automatically) | 60 | pulse |
| Beat 4 (chat-plus-mockup, outcome) | 330 | mockupSlideStart 46, screenScale 1.4 |
| EndCard | 120 | tagline 75 + lockup 45 |

Total ≈ 2125 frames ≈ 71s.

Stage timing for sequential mockups (API): `STAGE_LEN = 80`, `SUB = { beforeAt: 0, outboundStart: 14, outboundEnd: 44, hit: 44, responseStart: 50, responseEnd: 74, afterAt: 74 }`. The `before` agent line lands as the outbound dot fires; the `after` line lands as the response check returns.

## Reference: known-good values from the Self-Learning video

For "escalation → capture-morph → loop → climbing chart → outcome" structure (~67s) — exercises four custom mockups including a radial diagram, a line chart, and the chip → article morph:

| Section | Frames | Notes |
|---|---|---|
| RevealCard | 80 | re-uses `/public/logo/myaskai-bubble.png` |
| TitleBeat (headline) | 75 | "Your AI learns from your *team*" |
| Beat 0 (chat-only "escalation") | 168 | caption "Most AI agents escalate the same questions, again and again." |
| Verb (Learning from your team) | 60 | pulse — benefit-framed verb |
| Beat 1 (chat-plus-mockup, knowledge-gap) | 420 | mockupSlideStart 60, screenScale 1.05; chip-detected hold 0.5s + verified-chip hold ~1.8s; reply lines 32 pt |
| Interlude | 75 | "Every escalation makes the next one *easier*", vermilion bg |
| Beat 2 (chat-plus-mockup, self-learning-loop) | 380 | mockupSlideStart 50, screenScale 1.15; SVG canvas 720, RADIUS 200, label fontSize 24 |
| Verb (Resolution climbing) | 60 | pulse |
| Beat 3 (chat-plus-mockup, resolution-rate) | 360 | mockupSlideStart 60, screenScale **1.33**; line draw 90 frames + chip 14 frames + 30-frame settle |
| Beat 4 (chat-plus-mockup, outcome-checklist) | 270 | mockupSlideStart 50, screenScale **1.46**; row gap 28 px |
| EndCard | 120 | tagline 75 + lockup 45 |

Total ≈ 2068 frames ≈ 69s.

Mockup-internal timelines that worked (`c = contentStartFrame = 68` always):

- **knowledge-gap**: chipIn 96+c, morphStart 126+c (= 30-frame chip→morph hold, ~0.6s held at full opacity), articleTitleIn 144+c, articleBody1 162+c, articleBody2 178+c, verifiedChipIn 198+c. Trailing hold of ~50f after chip animation completes.
- **self-learning-loop**: pass1 spans 8+c to 8+c+90 (3.0s draw); pass2 (faster repeat) starts at 8+c+96 and runs 54f.
- **resolution-rate**: axesIn 8+c, lineDrawStart 24+c, lineDrawEnd 24+c+90, finalDotIn at lineDrawEnd, chipIn 24+c+100.
- **outcome-checklist**: item1 14+c, item2 36+c, item3 58+c (≈0.7s between ticks); halo dies 30f after each tick.

## Reference: known-good values from the User Data video

For "empty answer → reveal → one endpoint → personal answers" structure (~50s) — exercises a single-endpoint API mockup with a JSON payload that flies into the orb, plus a sequential-reply-cards mockup with "Live data" chips:

| Section | Frames | Notes |
|---|---|---|
| RevealCard | 80 | re-uses `/public/logo/myaskai-bubble.png` |
| TitleBeat (headline) | 75 | "Your AI now knows the *customer*" |
| Beat 0 (chat-only "before") | 180 | typewriter, caption "Generic answers feel like a fobbing-off." |
| Interlude | 75 | "Your AI knows what your *customers* know.", vermilion bg |
| Verb (Connecting your backend) | 60 | pulse — italic only, no `*word*` emphasis |
| Beat 1 (chat-plus-mockup, user-data-api) | 380 | mockupSlideStart 60, screenScale 1.05; orb pulse + JSON payload absorb at T.absorbEnd 168+c |
| Verb (Pulling live data) | 60 | pulse |
| Beat 2 (chat-plus-mockup, personal-replies) | 460 | mockupSlideStart 55, screenScale 1.15; STAGE_LEN 90; longest reply 67 chars |
| EndCard | 120 | tagline 75 + lockup 45 |

Total ≈ 1490 frames ≈ 49s.

Mockup-internal timelines that worked (`c = contentStartFrame = 68` always):

- **user-data-api** (single endpoint variant of APIMockup): outboundStart 14+c, outboundEnd 50+c, payloadAppear 64+c (JSON card pops out of endpoint), payloadTravelStart 92+c, payloadTravelEnd 152+c (arrives at orb), absorbEnd 168+c (scales to 0.05 into orb), orb pulse + halo at 152+c. **Dimensions:** card 1100×540, W 980 × H 420 SVG canvas, orb radius 80 (BrandSpark size 80), endpoint 320×86 mono fontSize 24, payload card 300px wide mono fontSize 17 with 14pt vermilion `{ customer }` header.
- **personal-replies**: STAGE_LEN 90; per-stage flow = userIn at start, AI bubble fade-in at start+22, typewriter at start+26 (1 cpf), "LIVE DATA" chip at typeEnd+8 with scale 0.85 → 1.05 → 1.0 over 28f. User bubbles 22pt sans on `#F4EFE3`; AI bubbles 22pt sans on cream (use the inline-grid ghost technique to lock height). Card width 760 fits comfortably at screenScale 1.15.

Lessons specific to this video:

- **Single-endpoint API mockup** (vs the 3-stage Tasks & Tools APIMockup) is much simpler: one horizontal connector, one outbound dot, one payload card that pops at the endpoint, holds while fields stream in, then travels to the orb and absorbs (scale → 0.05 + fade). Skip the multi-stage `STAGE_LEN` framework — direct timeline keys read more cleanly.
- **JSON payload card position math**: when a card "absorbs" into the orb, target `payloadX = ORB_CX − cardWidth/2` (centre the card on the orb). If you resize the card later, re-tune this — easy to forget.
- **"LIVE DATA" chip** is a useful brand signal: small vermilion-bordered pill with a vermilion dot prefix, 14pt sans uppercase, pulses in 0.85 → 1.05 → 1.0 over ~28 frames. Reusable for "verified", "live", "real-time" status indicators in any mockup.
- **Verb emphasis is opt-in** — for User Data the script's voice is calm/factual, so verbs read better with no `*word*` markup at all. Save the bold-italic emphasis for verbs that introduce a key payoff scene.


## Reference: known-good values from the Live Translation video

For "copy-paste tax → reveal → incoming translation → outgoing translation → helpdesk integration" structure (~66s) — exercises three custom mockups including a real-favicon logo wall with a My AskAI integration hub, plus an EN→ES text-morph crossfade with hyperlink styling:

| Section | Frames | Notes |
|---|---|---|
| RevealCard | 80 | re-uses `/public/logo/myaskai-bubble.png` |
| TitleBeat (headline) | 75 | "Your agent now speaks *every* language" — user-centric "Your agent" framing won over "My AskAI now…" |
| Beat 0 (chat-only "copy-paste tax") | 195 | typewriter, caption "Most agents lose half the conversation to copy-paste."; aiResponseDelay 10; user "Hola, mi pedido no ha llegado." → AI "Sorry — give me a sec, translating…" |
| Interlude (Scene 2 reveal) | 75 | "The translator now lives *inside* your helpdesk", vermilion bg |
| Verb (Reading every language) | 60 | pulse |
| Beat 1 (chat-plus-mockup, incoming-translation) | 420 | mockupSlideStart 80, screenScale 1.2; card minHeight 380 reserves space for the internal-note translation card; globe icon pulses while translating |
| Verb (Sending in their language) | 66 | pulse |
| Beat 2 (chat-plus-mockup, outgoing-translation) | 510 | mockupSlideStart 60, screenScale 1.2; card minHeight 540; EN→ES text crossfade sequenced (EN out 0–14f, ES in 16–30f); "tracking link" / "enlace de seguimiento" rendered as hyperlink (vermilion + underline) inside typewriter |
| Interlude2 | 75 | "Nothing new to *learn*", vermilion bg |
| Beat 3 (chat-plus-mockup, helpdesk-integration) | 380 | mockupSlideStart 50, screenScale **1.35** (compact 152×134 cards, gap 20 → row 840 px keeps right-edge breathing during slide-in); 5 real favicons + My AskAI orb hub + connector lines + walking "Connected" badge in 26-frame slots |
| EndCard | 120 | tagline 75 + lockup 45 |

Total ≈ 1986 frames ≈ 66s.

Mockup-internal timelines that worked (`c = contentStartFrame = 68` always):

- **incoming-translation**: customerHeaderIn 8+c, customerLineIn 22+c, esChipIn 38+c, noteCardIn 78+c (translation note slides in from below), noteHeaderIn 96+c (globe icon + "LIVE TRANSLATION · INTERNAL NOTE" header), noteTypeStart 112+c, noteTypeEnd 112+c+TEXT.length, enChipIn at typeEnd+8. Card minHeight 380 — note card always rendered, opacity-gated, so parent height is locked from frame 1.
- **outgoing-translation**: contextIn 10+c, textareaIn 24+c, cursorAppear 30+c, typeStart 42+c, typeEnd 42+c+REPLY_EN.length, cursorMove typeEnd+8, buttonClick cursorMove+22, morphStart buttonClick+10, morphMid morphStart+14, morphEnd morphStart+30, sentChipIn morphEnd+10. Both EN and ES texts layered via `display: inline-grid` with both children on `gridArea: '1 / 1'` plus a hidden ghost of the longer string locking the textarea height.
- **helpdesk-integration**: cards stagger-in by `STAGGER 6`, orbIn 30+c, linesStart 60+c (SVG `<line>` strokeDashoffset draws), linesEnd 96+c, badgeStart 96+c, highlightStart 102+c with `HIGHLIGHT_LEN 26` per card, finaleStart at highlightStart + N*HIGHLIGHT_LEN + 12 (all connectors light at once). My AskAI orb at top centre is `<img src={staticFile('logo/myaskai-bubble.png')}>` inside a 110px vermilion-bordered circle with "My AskAI" serif label below.

Lessons specific to this video:

- **Real third-party logos beat hand-drawn approximations.** Pull favicons via `https://www.google.com/s2/favicons?domain=<domain>&sz=128` to `public/features/<feature-id>/`. Reference via `staticFile()` in `<img>`. See *Mockup design patterns › Real third-party logos*.
- **Sequenced text crossfade for language morphs.** Don't crossfade simultaneously — fully fade out source before fading in target, or both languages overlap mid-morph and the textarea reads as a blur. See *Mockup design patterns › Sequenced text crossfade*.
- **Hyperlink styling inside typewriter.** Split source string into prefix + link + suffix at authoring time, render with a `<TypedReplyWithLink>` helper that slices the typed substring across all three regions and wraps the link slice in vermilion + underline styling. The link reveals progressively as the typewriter crosses into it. See *Mockup design patterns › Hyperlink styling*.
- **Slide-in width budget is tighter than centred budget.** For chat-plus-mockup beats, `cardBaseWidth × screenScale ≤ ~1130 px` keeps the mockup's right edge clear during slide-in (when it's anchored to the right column at viewport x=1344). The `≤ 1500 px` rule applies to the *centred* state only. Practical: `screenScale: 1.35` on a ~840 px row leaves ~10 px breathing on the right during slide-in, then becomes a comfortably large 1270 px after the centring `mockupExtraScale` of 1.12.
- **Card height jumps when late content mounts.** Don't `{frame >= X && (…)}` content that would grow the parent — render unconditionally, gate visibility via opacity + transform, and set parent `minHeight` to the final size. The `chat-plus-mockup` left column's `alignItems: 'center'` re-centres the chat panel any time the mockup's height changes mid-beat, which manifests as the chat bubble jumping vertically. See Common pitfalls.
- **"Your agent now …" can beat "My AskAI now …" for headlines.** User-centric framing puts the audience in the picture. Try both phrasings when the feature is something the audience's *agent* does (translate, hand off, draft, learn) rather than something *the product* does (connect to APIs, integrate with X). Use `featureName` (e.g. "Live Translation") as the RevealCard title regardless — the headline is where the framing choice lands.
- **"Connected" badge walking across the row** sells integration far better than a static logo wall. The orb-at-top + connector-lines + walking-badge pattern in `HelpdeskIntegrationMockup` is reusable for any "we plug into these" beat. The pure logo-wall variant (`HelpdeskLogosMockup`) stays valid for compatibility-only framing — pick by what the script wants the row to *say*.

## Reference: known-good values from the Chatbot-to-Human Handoff video

For "bad handover → reveal → routing rules → warm handover → wherever you work → integration" structure (~65s) — exercises a category-routing decision graph, a wireframe helpdesk inbox with docking customer card + agent reply, and *reuses* the live-translation `helpdesk-integration` mockup for the closing beat:

| Section | Frames | Notes |
|---|---|---|
| RevealCard | 80 | re-uses `/public/logo/myaskai-bubble.png` |
| TitleBeat (headline) | 75 | "Hand off with full *context*" |
| Beat 0 (chat-only "bad handover") | 180 | typewriter, caption "Most handovers force the customer to start over."; user "I want a refund for order #4821." → AI "Hi there! How can I help you today?"; aiResponseDelay 8 |
| Interlude (Scene 2 reveal) | 75 | "AI hands over. Humans pick *up*", vermilion bg, **no trailing period** |
| Verb (Deciding what to escalate) | 60 | pulse — benefit-framed, no `*…*` markup |
| Beat 1 (chat-plus-mockup, handoff-rules) | 380 | mockupSlideStart **92** (chat is 56 chars, longer than default), screenScale 1.15; routing decision graph with 5 topic chips → "AI replies" / "Escalate" buckets, vermilion lines for matched routes |
| Verb (Gathering escalation context) | 60 | pulse |
| Beat 2 (chat-plus-mockup, warm-handover) | 480 | mockupSlideStart 70, screenScale 1.1; wireframe helpdesk inbox with customer card docking from right (24+c → 46+c), 3-bullet conversation summary (84/104/122+c), agent reply typewriter at 156+c |
| Interlude2 | 75 | "Wherever your team *works*", vermilion bg, **no trailing period** |
| Beat 3 (chat-plus-mockup, helpdesk-integration) | 380 | mockupSlideStart 50, screenScale 1.35; **reuses** the live-translation hub-and-spoke mockup; **no transition verb** — flows straight from interlude2 |
| EndCard | 120 | tagline 75 + lockup 45 |

Total ≈ 1965 frames ≈ 65s.

Mockup-internal timelines that worked (`c = contentStartFrame = 68` always):

- **handoff-rules**: cardEnter 0 (during slide), topicsStart 14+c with `perTopicStagger 8`, bucketsIn 16+c (top) and 24+c (bottom), linesStart 70+c with same per-topic stagger and `lineDrawLen 22`. Matched routes use vermilion stroke 3 px / 0.95 opacity; non-matched routes use #9c9384 stroke 2 px / 0.55 opacity. Buckets: cream tint for "AI replies", vermilion-glow for "Escalate". Card 820 wide, padding 40, topic column 280 + 80 gap + bucket column 280.
- **warm-handover**: cardEnter 0, profileSlideIn 24+c → 46+c (translateX 220 → 0), summaryHeaderIn 70+c, bullets 86/104/122+c, agentReplyStart 156+c, agentReplyEnd 156+c+74 (1 cpf, 74-char reply), greenCheckIn at replyEnd+6. Browser-frame chrome: 3 traffic-light dots (#E8716A / #E9C26B / #82C089) + "Support · Inbox" label. Ticket rail 220 px wide, conversation pane fills the rest. Agent reply uses the inline-grid ghost technique to lock bubble height during typewriter.

Lessons specific to this video:

- **Reused `helpdesk-integration` mockup verbatim from live-translation** for the closing beat — same `mockup` id, no new component file. The script asked for "this works in any helpdesk" and the hub-and-spoke + walking-badge pattern was already canonical. This is the model: when the next video needs an integration-grid scene, point its `mockup` field at `'helpdesk-integration'`. Don't build parallel mockups for the same payload.
- **Initially built two competing variants** before reuse: a 5-card row with cycling highlights (`HelpdeskLogosMockup`), then a single helpdesk-window with its name swapping in the corner. Both worked but neither felt as integration-y as the orb-and-connector hub. Lesson: when a script names a feature pattern that already has a canonical mockup elsewhere, *use the existing one* even if you have to wire a new mockup id during early prototyping. The wasted code stays valid for compatibility-framing scenes.
- **A verb after an interlude is redundant.** Beat 3 originally had a "Wherever you work…" verb between interlude2 ("Wherever your team works") and the mockup. The interlude already provides the chapter break and pacing pause — the verb just delays the demo. Removed the verb and the cut tightened by 60 frames with no loss of clarity. General rule: pick *interlude OR verb* as the chapter break, not both.
- **Title beats / interludes never end with a period.** "AI hands over. Humans pick *up*" reads cleaner than "*up*." at this scale. Hard rule now (see Hard preferences §0). Inner periods are fine; only strip the *final* one.
- **LoadingVerb stripped of `*…*` bold rendering.** Used to render `*word*` as bold-on-italic; the bold reads as shouting at 63 px. Now the component strips markers and renders plain italic regardless. Old verb strings with `*word*` still parse safely (just no emphasis applied).
- **TitleBeat trailing-punctuation glue fix lives in the renderer.** TitleBeat previously split words on whitespace into separate flex items with 18 px gap, which broke `*word*.` as "word . " The fix tokenises into "visual words" that can carry mixed italic+non-italic runs in a single inline-block — punctuation stays glued. Don't undo this unless you have a specific reason.
- **Decision-graph mockup pattern works for any either/or routing feature.** N source items left → 2 buckets right with orthogonal vermilion-or-grey connectors. See `HandoffRulesMockup.tsx` and *Mockup design patterns › Decision-graph routing pattern*. Reusable for permissions, eligibility, escalation rules, A/B routing, etc.
- **Verb naming reinforced**: "Routing your *rules*…" → "Deciding what to escalate…" and "Handing over to *Sarah*…" → "Gathering escalation context…" both swapped *system-mechanic* for *user-benefit* framing. Audience reads the verb as "what do I get?", not "what is the system doing?".

## Reference: known-good values from the Insights video

For "blind manager → reveal → top topics ranked → trends → weekly digest" structure (~67s) — exercises a streaming-inbox-during-scan mockup, a stacked-area trend chart with a spike callout, and an AI-resolution-by-topic table for the weekly digest:

| Section | Frames | Notes |
|---|---|---|
| RevealCard | 80 | re-uses `/public/logo/myaskai-bubble.png` |
| TitleBeat (headline) | 75 | "Turn conversations into *insights*" |
| Beat 0 (chat-only "blind manager") | 192 | typewriter, caption "The answers are buried in your conversations — and nobody's reading."; user "What's been driving tickets this week?" → AI "I'd have to read all 2,341 conversations to know."; aiResponseDelay 8 |
| Interlude (Scene 2 reveal) | 75 | "Every conversation has *signal*", vermilion bg, **no trailing period** |
| Verb (Reading every conversation) | 60 | pulse |
| Beat 1 (chat-plus-mockup, insights-themes) | 480 | mockupSlideStart 70, screenScale 1.05; streaming inbox phase 8→90+c with 12-row ticket list scrolling past a vermilion beam, then crossfade to 5 ranked topic rows starting at 100+c; spike pulse on row 0 at 254+c; +30f hold |
| Verb (Spotting trends) | 60 | pulse, `*trends*` markup |
| Beat 2 (chat-plus-mockup, insights-trends) | 380 | mockupSlideStart 60, screenScale 1.05; reuses `TagTrendsMockup` stacked-area pattern with topic labels (Refund delays spikes at W6–W8); flag callout "↑ Refund delays +38% this week" |
| Verb (Summarizing the week) | 60 | pulse |
| Beat 3 (chat-plus-mockup, insights-digest) | 440 | mockupSlideStart 56, screenScale 1.1; weekly digest card with AI-resolution-by-topic table, summary callout, and footer |
| EndCard | 120 | tagline 75 + lockup 45 |

Total ≈ 2022 frames ≈ 67s.

Mockup-internal timelines that worked (`c = contentStartFrame = 68` always):

- **insights-themes**: counterStart 8+c, counterEnd 60+c (52f tick to 2,341), scanStart 8+c, scanEnd 90+c (~2.7s of streaming tickets), inboxFadeOut 90+c → 100+c, rowsStart 100+c with `ROW_GAP 28` (5 rows fully in by 240+c), spikePulse 254+c (pulses for 30f). Card 820 wide. Streaming viewport: `TICKET_ROW_H 44`, 5 visible rows = 220 px. 12 ticket subjects + senders rotate through; beam oscillates with `Math.sin((frame - scanStart) * 0.18) * 18` at 45 % viewport height. Per-row brightness `0.45 + beamProx * 0.55` where `beamProx = max(0, 1 - dist/30)`.
- **insights-trends**: identical timing to TagTrendsMockup — axesIn 8+c, drawStart 24+c, drawEnd 24+c+90, flagIn 24+c+80. Same 8-week stacked-area structure, just with topic labels (Discount enquiries / Shipping confusion / Subscription cancels / Login issues / Refund delays) instead of tag hashes. Refund delays uses brand vermilion as its fill; other series use the warm-orange palette (`#FBD6C9`, `#F8B49C`, `#F5916F`, `#F26B3F`).
- **insights-digest**: headerIn 10+c, tableLabelIn 44+c, row0In 60+c with 20-frame stagger (rows 1–4 at 80/100/120/140+c), summaryIn 178+c, footerIn 218+c. Bar fill animates 0→target% over 18f starting 8f after row reveal. Status pills: vermilion `Needs work` (≤50 %), ochre `#C98A3D` `OK` (50–80 %), green `#5a8f60` `Strong` (≥80 %). Card 820 wide, padding 32/36, gap 20.

Lessons specific to this video:

- **"Scanning" beats are dead air without real content.** The first cut had a vermilion beam sweeping over a blank card while the counter ticked — the eye doesn't engage with empty motion. Replacing it with a streaming list of real ticket subjects + senders made the scan phase the most visually-interesting part of the beat. Lesson: when the script says "the AI reads X", show X scrolling past, not just an indicator that something is happening. See *Mockup design patterns › Streaming-inbox-during-scan pattern*.
- **The weekly-digest payoff is "where is my AI weak", not "what's trending".** First draft had Top movers + sentiment + biggest-mover, mirroring email-digest conventions. The user redirected: the high-signal data is *AI resolution per topic* — which categories the agent handles cleanly vs which still need humans. This pattern generalises: for any reporting beat in a My AskAI video, default to "AI performance broken down by category" with red/amber/green status, plus a one-line callout naming the worst-performing category. See *Mockup design patterns › AI-resolution-by-X table pattern*.
- **"Topic" is the canonical My AskAI term, not "theme".** First draft used `THEMES` everywhere (header, chat, comments). Build with "topic" from the start — header eyebrow text, chat copy, file-internal constants. Code identifiers like the Zod enum `'insights-themes'` can stay (renaming would break the schema), but the visible text is always "topic".
- **US English everywhere.** First-draft chat had "Summarising the week…", mockup had "conversations analysed", trend chart said "spotting trends". User redirected. Audit every newly-authored string before committing for `analyse(d)`, `summarise(d)`, `categorise`, `behaviour`, `colour`, etc. — convert to US.
- **No trailing period on interludes.** Same rule as Chatbot-to-Human-Handoff: "Every conversation has *signal*" beats "*signal*." at this scale. The user redirected on this — confirm the rule from Hard preferences §0 sticks for every video, not just retroactively on the one that started it.
- **Two-phase content in a single mockup needs a fixed-height stage.** `InsightsThemesMockup` runs two phases (streaming inbox → ranked rows). A naive layout grew the card during the scan phase and shrank during the rows phase — the chat panel jumped. Fixed-height stage with two absolutely-positioned children (crossfaded) eliminated the jump. See *Mockup design patterns › Two-stage same-viewport crossfade*.
- **Beat budget for two-phase mockups must account for both phases.** Initial beat duration of 440f was tuned for a single-phase rows-only mockup. The streaming-inbox addition required 480f. When adding a setup phase to an existing mockup, recompute the worst-case end frame: `slideEnd + lastEvent + 30f hold`.
- **Reusing existing mockup patterns is fine — `insights-trends` is essentially `TagTrendsMockup` with new labels.** Don't build a parallel implementation when the visual is identical; copy the file and rename the data only. (Chose to copy rather than reuse the same component because the "topic" labels are specific to Insights and would muddy `TagTrendsMockup` if shared.)


## Reference: known-good values from the Knowledge video

For "before-can't-answer → connect-sources → cited-after → grounded-refusal" structure (~60s) — exercises a six-row sources-into-orb mockup with connector lines + counter, and a chat-card cited-answer mockup with inline citation chips:

| Section | Frames | Notes |
|---|---|---|
| RevealCard | 80 | re-uses `/public/logo/myaskai-bubble.png` |
| TitleBeat (headline) | 75 | "Train your AI on *your* content" |
| Beat 0 (chat-only "before") | 180 | typewriter, caption "A chatbot is only as smart as what it knows."; user "Do you ship to Germany, and how long does it take?" → AI "I'm not sure about specific shipping policies — could you check the website?"; aiResponseDelay 8 |
| Interlude (Scene 2 reveal) | 75 | "Feed it everything you *know*", vermilion bg, **no trailing period** |
| Verb (Connecting your knowledge) | 60 | pulse, **no trailing ellipsis** |
| Beat 1 (chat-plus-mockup, knowledge-sources) | 510 | mockupSlideStart 60, screenScale 1.05; six sources × STAGE_LEN 50; AI bubble "Six sources. One brain."; +30f hold |
| Verb (Answering with receipts) | 66 | pulse, no trailing ellipsis |
| Beat 2 (chat-plus-mockup, cited-answer) | 380 | mockupSlideStart 70, screenScale 1.2; AI bubble "Specific answers. Sourced from your content." |
| Verb (Grounded in your content) | 60 | pulse, no trailing ellipsis |
| Beat 3 (chat-only "guarded refusal") | 210 | typewriter, caption "Nothing made up. Ever."; user "What's the weather in Berlin today?" → AI "That isn't in your content — I won't guess. Happy to help with shipping, returns or pricing instead." |
| EndCard | 120 | tagline "Sourced. Specific. Yours." (75) + lockup "Powered by your knowledge" (45) |

Total ≈ 1816 frames ≈ 60.5s.

Mockup-internal timelines that worked (`c = contentStartFrame = 68` always):

- **knowledge-sources**: `STAGE_LEN = 50`. Per stage `s = c + i*50`: row in [s, s+12], progress fill [s+6, s+24], check chip in [s+26, s+34], particle fly [s+26, s+38]. Connector line stroke-in [s+6, s+24] using `strokeDashoffset = length * (1 - drawProgress)`. Last absorb at i=5 → frame c+288, orb pulse ends at c+310. Counter targets [412, 596, 942, 13430, 13454, 13580]. Card 1040 wide, body 968×446 (orb-col 300 + gap 30 + source-col 638). Orb at (150, 223), R=78. Source rows absolutely positioned at left=330, top=`i*92`.
- **cited-answer**: `T.userIn = 14+c, T.aiBubbleIn = 36+c, T.typeStart = 48+c`. Answer split into 4 parts (32/23/17/1 chars at 1cpf, total 73). Citation chips fire at `chipTime(n) = partWindows[…].end + 4`. Source preview cards at `typeEnd+12` and `typeEnd+32`. Card width 880; bubble fontSize 26pt; chip 28×28 px circular vermilion pill with white sans-700 number, scale 0.5 → 1.2 → 1.0 over 16 frames.

Lessons specific to this video:

- **Sources-into-orb beats particles-only.** First draft used floating particles travelling toward the orb without static connector lines. Visually busy; viewers couldn't read the connection topology. Adding idle dashed grey lines from each row to the orb made the relationship literal — the line tells you what's connected before any motion fires; the particle then proves data is flowing. Don't ship "many → one" mockups without the lines.
- **Counter through realistic interim values, not equal increments.** With six sources of wildly different magnitudes (a 184-article help center vs a 12,488-ticket archive), an equal-step counter [2k, 4k, 6k, 8k, 10k, 12k] would feel synthetic. Real targets [412, 596, 942, 13430, 13454, 13580] — each delta matching the source's meta — read as actual indexing. Always sanity-check the deltas against the source labels.
- **The "guarded refusal" beat is the trust payoff.** Adding a chat-only beat after the "after" beat — where the AI gracefully refuses an off-topic question and pivots to what it CAN answer — is what makes a knowledge-base / accuracy / no-hallucinations video land. The pivot ("Happy to help with shipping, returns or pricing instead") matters: a bare refusal reads as obstinate.
- **Verb ellipsis is opt-in for declarative scripts.** All three verbs in this video drop the trailing `…` ("Connecting your *knowledge*", "Answering with *receipts*", "Grounded in *your* content"). The italic-serif treatment carries the loading feel without the dots, and bare verbs read cleaner for calmer / factual scripts than for kinetic / energy-driven ones.
- **Citation chip ghosts must be in the inline-grid layer.** The `inline-grid` ghost has to mirror not just the full text but also reserve same-sized invisible slots for each citation chip. Without the chip slots, the bubble grows when each chip lands and the parent re-flows. Generalisation: any inline element that *appears* during typewriter (not just text) needs a ghost slot.
- **TS6133 catches "documentation by assignment".** Tempting to compute `chip1At = chipTime(1)` for "readability"; if the render loop already calls `chipTime(p.citation)` inline, those named vars are dead code and `tsc --noEmit` rejects the build. Either reference them or remove them — don't leave them in for narrative.
- **`mockupSlideStart` for very short chat is ~60, not 70+.** Beat 1's chat is just "Six sources. One brain." (24 chars). At 1cpf with `aiResponseDelay` defaulting low, typing finishes around frame 40. Slide-in at 60 lands the mockup right after the chat settles — no dead air, no overlap.

## Reference: known-good values from the Training on Historic Tickets video

For "blank-slate cold start → import past tickets → learned patterns → trained answer" structure (~58s) — exercises a ticket-stream-into-orb mockup with a live counter, a 3-card themed-pattern mockup, and a knowledge-shaped before/after pair on a returns-policy question:

| Section | Frames | Notes |
|---|---|---|
| RevealCard | 80 | re-uses `/public/logo/myaskai-bubble.png` |
| TitleBeat (headline) | 75 | "Your AI now learns from every *past* reply" |
| Beat 0 (chat-only "before") | 200 | typewriter, caption "Most AI agents launch with no idea how your team replies." |
| Interlude | 75 | "Start where your team *left off*", vermilion bg |
| Verb (Connecting your helpdesk) | 60 | pulse, no `*word*` emphasis |
| Beat 1 (chat-plus-mockup, historic-import) | 480 | mockupSlideStart **130** (waits for staged-text completion at frame 117), screenScale 1.05; 12-ticket stream at 14-frame intervals, 30-frame travel; counter 0→12,847 over same window; TRAINED pill at mockup-frame 200+c |
| Verb (Spotting your patterns) | 60 | pulse |
| Beat 2 (chat-plus-mockup, learned-patterns) | 380 | mockupSlideStart 70, screenScale 1.1; 3 cluster cards stagger in 26 frames apart; sample-reply fade at +28+c, LEARNED pill at +60+c |
| Beat 3 (chat-only "after") | 260 | typewriter + aiHighlightPrefix, caption "Same question — now answered like your best agent." |
| EndCard | 120 | tagline 75 + lockup 45 |

Total ≈ 1790 frames ≈ 60s.

Lessons specific to this video:

- **Knowledge-shaped Q&A is mandatory for "training" features.** First draft used "cancel order #2294 and refund £42" as the before/after question — that's transactional (needs a real-time backend lookup) and undermines the "learned from past tickets" claim. Switching to "Hi — can I still return this if I've already opened the box?" (a returns-policy fact) makes the after-answer "Opened items are fine within 14 days, as long as everything's still resaleable" obviously inferable from past team replies. Same litmus test for any "AI learns X from text" feature.
- **Staged-text + mockup slide-in is a timing trap.** Beat 1's first draft had `mockupSlideStart: 60` — but the staged AI bubble has 3 segments + 2 inter-segment delays of 16 frames each, so typing-end is frame 117 not frame 50. The mockup was sliding in *over* the still-typing text. Compute typing-end against staged segments + delays before picking the slide value (see Common pitfalls).
- **`HistoricImportMockup` two-section layout works at screenScale 1.05.** Card 1100 wide × ~540 tall fits: header eyebrow + green "Connected" pill, an animation row (980×320 with source box on left, dashed connector, AI orb on right, in-flight ticket pills), then a 56pt counter + 10px progress bar + caption row. Each in-flight ticket is 140×36, fades+scales at both ends, with vertical wobble from `Math.sin((i + p*2)*Math.PI) * 6` for a lively stream. Orb pulses on each absorption (computed by tracking `latestAbsorbAt`).
- **Counter visual: tabular-nums + "/ target" suffix.** `fontVariantNumeric: 'tabular-nums'` keeps digit positions stable as the counter ticks (otherwise digits shift width and the number "wobbles"). Pair the live count with a faded `/ 12,847` target so viewers see the milestone before it's reached — landing on the target reads as completion.
- **3-card themed-pattern layout: 320 × ~280 cards, 26-pt body.** Card width 320 with 26-pt title and 18-pt italic-serif sample reply fits cleanly at screenScale 1.1 (= total visual width ~1130 px, well within the 1500-px budget). Each card has a 14-pt eyebrow ("1,243 TICKETS"), a sans-serif title, a thin divider, an italic sample reply that fades in 28 frames after card entrance, then a vermilion "✓ LEARNED" pill that pops with `scale: 0.8 → 1.08 → 1.0` over 18 frames, anchored bottom-left. The vermilion border activates only after the LEARNED pill lands, which makes the "card → pattern" graduation legible.
- **`aiHighlightPrefix` for the after-answer should include any trailing punctuation.** "Opened items are fine within 14 days" without the comma left an orphaned ", as long as…" line in the bubble. With the comma included — "Opened items are fine within 14 days," — the comma stays on the same line as "14 days" and the highlight reads as one unit.

## Reference: known-good values from the Multilingual video

For "English-only wall → auto-detect → KB fan-out → multilingual replies" structure (~70s) — three custom mockups including a scanning-strip detector, a 1→N knowledge-fan diagram, and a stacked multi-language reply card. Distinct from the existing `LiveTranslation` video, which focuses on helpdesk-to-customer translation pipelines; `Multilingual` is about the chatbot auto-detecting and replying natively.

| Section | Frames | Notes |
|---|---|---|
| RevealCard | 80 | re-uses `/public/logo/myaskai-bubble.png` |
| TitleBeat (headline) | 75 | "Your AI now speaks every customer's *language*" |
| Beat 0 (chat-only "before") | 180 | caption "An AI that only speaks English misses half your customers." Spanish question, English-only AI hits a wall. typewriter, aiResponseDelay 8 |
| Interlude | 75 | "Speak every language *natively*", vermilion bg |
| Verb (Detecting language) | 60 | pulse |
| Beat 1 (chat-plus-mockup, language-detect) | 490 | mockupSlideStart 70, screenScale 1.05; 2 detection cycles at STAGE_LEN 150 (ES → JA), highlight strip + DETECTED chip + AI reply per cycle |
| Verb (One source, *every* language) | 66 | pulse, bold-italic emphasis |
| Beat 2 (chat-plus-mockup, knowledge-fanout) | 360 | mockupSlideStart 60, screenScale 1.05; source card top-centred, 6 stubs across 3 rows (offsets ±200, ±360, ±130) with independent diagonal lines |
| Interlude2 | 75 | "Always in their *language*", vermilion bg |
| Verb (Replying in their language) | 60 | pulse |
| Beat 3 (chat-plus-mockup, multilingual-replies) | 470 | mockupSlideStart 60, screenScale 1.15; 3 stacked Q&A cards (DE/PT/FR) at STAGE_LEN 90, "AUTO · LANG" chip per reply |
| EndCard | 120 | tagline 75 + lockup 45 |

Total ≈ 2110 frames ≈ 70s.

Lessons specific to this video:

- **Check for adjacent existing videos before kicking off a new one.** The repo already had a `LiveTranslation` video before "multilingual" was requested — the two are *related but distinct*: LiveTranslation = translating between agent and customer in a helpdesk; Multilingual = chatbot auto-detecting the customer's language and replying natively. Confirm the angle is genuinely new before building 3 new mockups; otherwise propose an edit to the existing video.
- **One-to-many "fan-out" diagrams should NOT use a shared horizontal trunk.** First draft of `KnowledgeFanoutMockup` used `M sourceCx sourceBottom V elbowY H stubCx V stubTop` for each stub — but because every stub's elbow sat on the same horizontal y, the lines visually merged into a single bus and the layout read as "stub A → stub B → stub C" instead of "source → A, source → B, source → C". Fix: direct diagonal `M sourceCx sourceBottom L stubCx stubTop` per stub. Each line is its own anchor.
- **For 1→N fan-out with N ≥ 4, stagger the stubs across multiple rows with *alternating row offsets* so line lengths vary.** A single-row layout makes all lines the same length and reads as a regimented tree. Three rows × 2 stubs each, with row horizontal offsets like [200, 360, 130] (close, wide, close-in), gives the lines a "splay" feel where some are short, some long. Bigger stubs become possible too: 240×92 fits cleanly across 3 rows in a 1080-wide card vs. 152×110 cramped into a single row.
- **Position-absolute children IGNORE their parent's padding.** A common pattern in mockups is "parent has `padding: 12px 0`, header child sits in normal flow, highlight rect uses `position: absolute, top: i*ROW_H`." But the absolute child's `top: 0` references the parent's *padding edge* (i.e. just inside the border, BEFORE the padding-top is applied). Result: the highlight is offset by the parent's padding-top from where the rows actually sit. Fix: either remove parent padding and use a fixed-height header row in normal flow that matches the absolute math, or compute the absolute `top` to include parent padding-top. In `LanguageDetectMockup` the header was `padding: '4px 16px 12px'` (~29 px) plus parent `padding: '12px 0'` — so rows started at 12 + 29 = 41 px, but the highlight was positioned at `38 + i*38`, leaving a ~3 px misalignment on every row. Setting an explicit `HEADER_H = 38` and removing parent padding fixed it.
- **`window.location.href = '/path'` is unreliable for in-Studio navigation; use `window.location.replace()`.** When verifying a freshly-registered composition by setting `href`, the Studio sometimes ignores the navigation (stays on the previous comp). `window.location.replace('http://localhost:3000/Multilingual')` fires the navigation reliably.
- **Studio's frame-counter button is NOT the playback-rate button.** Both render as small text buttons near the timeline. The frame counter shows just digits ("1310"); the playback-rate button shows `1x ` (trailing space) and has `title="Change the playback rate"`. Filtering `buttons.find(b => /^\d/.test(b.textContent))` catches the rate button by mistake — and clicking it opens a dropdown that interferes with subsequent screenshots. Filter on title or use `^\d+$` (digits-only with no suffix).
- **The "Step forward one frame" button advances exactly 1 frame per dispatched click on a settled timeline.** Earlier guidance suggested it sometimes stepped 2-3 frames per click; that turned out to be an artefact of dispatching clicks before the page had finished loading after a `replace()` navigation. After a clean reload + a small wait (or a click on `Jump to beginning` first), 1 click = 1 frame consistently. Reset with `Jump to beginning` rather than re-navigating, to keep the counter calibrated.
- **3-row alternating-offset fan-out math.** Inner card width 1008 (CARD_W − 72 padding), card centre 504. Row offsets [200, 360, 130] place stubs at x ∈ {304, 704, 144, 864, 374, 634}. Row tops at SOURCE_H + 100, +222, +344 (constant 30-px row gap, STUB_H = 92). GRID_BOTTOM = 528, card minHeight needs to be ≥ 720 (header 22 + gap 18 + grid 548 + gap 18 + footer 22 + padding 72). If you tighten the row offsets, also re-check the connector strokeOpacity — overlapping diagonal lines look muddy at 0.85, drop to 0.7 when paths cross.
- **Rule of thumb for "different stubs need to feel separate":** if your first instinct is "draw a tree", question whether you're showing a relationship that is actually a tree (parent → child → grandchild) or a *fan-out* (one source, N peers). Translation, A/B variants, and "one input → many outputs" are fan-outs and want independent direct lines. Workflows, hierarchies, and decision branches are trees and want the shared-trunk treatment.

## Reference: known-good values from the Testing & QA video

For "manager-blind → run-tests → inspect-failure → answered-with-proof" structure (~63s) — exercises a streaming-test-list mockup with per-row PASS/FAIL flips and a Reply Inspector for explainability:

| Section | Frames | Notes |
|---|---|---|
| RevealCard | 80 | re-uses `/public/logo/myaskai-bubble.png` |
| TitleBeat (headline) | 75 | "Test every change before it goes *live*" |
| Beat 0 (chat-only "before") | 200 | typewriter, caption "Most teams ship AI changes and just hope nothing broke." User: "Did the latest knowledge update break anything?" / AI: "I have no idea — you'd need to test every reply yourself." aiResponseDelay 8 |
| Interlude | 75 | "Ship AI changes with *confidence*", vermilion bg |
| Verb (Running every test…) | 60 | pulse, kinetic verb keeps the trailing `…` |
| Beat 1 (chat-plus-mockup, test-run) | 380 | mockupSlideStart 70, screenScale 1.05; 10 test rows with per-row PASS/FAIL flips on FLIP_STEP=11; counter derived from evaluated rows (8 pass / 2 fail); "2 failures detected — both on the Refunds topic" summary chip |
| Verb (Showing the AI's working…) | 60 | pulse |
| Beat 2 (chat-plus-mockup, reply-inspector) | 500 | mockupSlideStart 80, screenScale 1.05; conversation block + KNOWLEDGE USED / GUIDANCE APPLIED two-column reveal + ASK WHY input + italic-serif AI explanation |
| Interlude2 | 75 | "Catch breaks before *customers* do", vermilion bg |
| Beat 3 (chat-only "after") | 260 | typewriter + aiHighlightPrefix "8 of 10 tests passed.", caption "Same question — now answered with proof." |
| EndCard | 120 | tagline 75 + lockup 45 |

Total ≈ 1885 frames ≈ 63s.

Mockup-internal timelines that worked (`c = contentStartFrame = 68` always):

- **test-run**: `FLIP_STEP=11`, scanStart 8+c, scanEnd 130+c, summaryIn 138+c (+14f fade-in, +30f hold). Card 820 wide, 5 visible rows × ROW_H 50 = 250-px viewport. Beam at 55 % viewport height with `Math.sin((frame - scanStart) * 0.16) * 14` oscillation. Counter derived directly from `TESTS.filter((t, i) => t.pass && frame >= flipFrame(i)).length` so per-row chip state and the live counter share the same source of truth.
- **reply-inspector**: cardEnter 0, headerIn 8+c, convoIn 22+c, failChipIn 50+c, sectionAIn/sectionBIn 76+c, knowledge1 86+c / knowledge2 104+c (left column), guidance1 96+c / guidance2 114+c (right column), askInputIn 130+c, askTypeStart 144+c (1 cpf, ASK_QUESTION 30 chars → typeEnd 174+c), explanationStart 184+c (typewriter 1 cpf, EXPLANATION 90 chars → end 274+c), 30f hold. Card 920 wide.

Lessons specific to this video:

- **Streaming-list-with-pass-fail-flips works for any "evaluate N items" beat.** Reuse the InsightsThemes streaming pattern but encode each row's `pass: boolean` and flip its status chip from PENDING → PASSED/FAILED at deterministic `flipFrame(i) = scanStart + (i+1)*FLIP_STEP`. See *Mockup design patterns › Streaming-tests-with-pass-fail-flips pattern*. Reusable for content moderation, accessibility checks, regression suites, or any sequenced verdict beat.
- **Counter derived from rendered row state, not from a separate progress curve.** First draft used `floor(counterProgress * FAILED_FINAL)` which lagged because with N=2 the `floor` only steps once progress passes 0.5. Counter visibly said "0 failed" while a red FAILED chip was already on screen. Fix: derive counts directly from `TESTS.filter(...).length` over evaluated rows. See Common pitfalls.
- **Reframe "scorecard" beats as "inspector" beats for explainability features.** First Beat 2 was a QA scorecard (pass-rate by topic, red/amber/green). User redirected: the feature value is being able to drill into a single reply and see what knowledge was used + what guidance applied + ask in natural language. The Reply Inspector pattern (conversation + cited-vs-skipped knowledge column + guidance column + "ASK WHY" input) is reusable for any debugging / observability / "show your reasoning" feature. See *Mockup design patterns › Reply Inspector pattern*. Litmus test: if the user can act on a single reply, build an inspector; only build a scorecard when the value is "AI performance over time, broken down by category".
- **Cited-vs-skipped contrast tells the story in two-column "what was used" panels.** Render the actually-cited source with a vermilion border + `CITED` pill and a vermilion bullet dot; render alternative-but-skipped sources with a grey border + grey dot. Without this contrast the cards just look like generic "knowledge". The AI explanation panel should *name the skipped source* by its title ("Skipped the Damaged Goods FAQ — which would have allowed an exchange") so the relationship between the chip state above and the explanation below reads as cause-and-effect.
- **Verb ellipsis is opt-in by verb tone, not by whole-feature voice.** Running, Drafting, Showing, Spotting, Building all want the trailing `…` because they describe an action being performed *now* that the audience is waiting on. Stative or declarative verbs (Grounded, Connected, Trained, Answering) read cleaner without. The Testing & QA video keeps `…` on both verbs because they're kinetic; the Knowledge / User Data videos drop it because their verbs are stative.
- **When you change the visible item count inside a mockup, grep for the old number across config + JSON + mockup.** Beat 3's "8 of 10 tests passed" number flows through (a) the on-screen counter total in `TestRunMockup` data array, (b) the chat string in `src/videos/testing-and-qa.ts`, (c) the `aiHighlightPrefix` which gets the vermilion highlight, and (d) the JSON twin. Missing any one creates a video that contradicts itself between beats.

## Reference: known-good values from the Shopify video

For "blind chatbot → connect → look-up-and-answer → act-and-confirm" structure (~74s) — exercises a real-favicon connect mockup, a Shopify-admin order detail with a beam scan, and an actions modal that fires a refund. First video to use `mockupStaysRight: true` so the chat carries the literal answer after the mockup runs:

| Section | Frames | Notes |
|---|---|---|
| RevealCard | 80 | uses `/public/features/shopify/shopify.png` (real favicon) |
| TitleBeat (headline) | 75 | "Your AI now plugs into *Shopify*" |
| Beat 0 (chat-only "before") | 200 | typewriter, caption "Most AI agents can't see what's in your store." User: "Where's my order #4521?" / AI generic refusal. aiResponseDelay 8 |
| Verb (Connecting your store…) | 60 | pulse — kinetic verb keeps the trailing `…`. Originally paired with a "Plug your AI into Shopify" interlude — that doubled with the verb so the interlude was cut. |
| Beat 1 (chat-plus-mockup, shopify-connect) | 460 | mockupSlideStart 60, screenScale 1.0, default chat-fade-out (no `mockupStaysRight`); cursor → "Connect store" → handshake animates → 4 data tiles populate (Orders 12,847 / Customers 8,231 / Products 412 / Fulfillments 1,203) |
| Verb (Looking up your order…) | 60 | pulse |
| Beat 2 (chat-plus-mockup, shopify-order) | 500 | **`mockupStaysRight: true`**, mockupSlideStart 100, screenScale 1.0; chat: user question + thinkingWords `['Looking up your order','Reading from Shopify']` thinkingDuration 360, then AI types highlighted answer; mockup beam scans down the order card, READ BY AI chip lands in the address bar |
| Interlude | 75 | "Read *and* act", vermilion bg |
| Verb (Refunding order #2104…) | 60 | pulse |
| Beat 3 (chat-plus-mockup, shopify-actions) | 530 | **`mockupStaysRight: true`**, mockupSlideStart 70, screenScale 1.0; chat: user question + thinkingWords `['Checking refund eligibility','Issuing refund']` thinkingDuration 390, then AI confirms; mockup cursor clicks Issue refund → confirm modal → progress bar → green "Refund issued — confirmation #RF-2104-A" |
| EndCard | 120 | tagline "Connected to your store." + subBrand "for Shopify stores" |

Total ≈ 2220 frames ≈ 74s.

Mockup-internal timelines (`c = contentStartFrame = 68` always):

- **shopify-connect**: cursorAppear 14+c, cursorArrive 38+c (lands on Connect button at card-x 600), buttonClick 46+c, connectingStart 50+c, connectorDrawStart 56+c → connectorDrawEnd 100+c, connectedAt 100+c, cursorLeave 110+c, tile0In 116+c (Orders), tile1In 140+c, tile2In 164+c, tile3In 188+c, countTickLen 22 each. Card 1080 wide. Counter targets [12847, 8231, 412, 1203] each animate to a real-feeling Shopify-store size. Status pill (top-right) flips NOT CONNECTED → CONNECTING… (vermilion pulsing dot) → CONNECTED. The earlier draft had the SYNCED chip absolute-positioned at top:14, right:14 INSIDE each tile — overlapped the icon+title row at any viewport scale. Fix: gave the chip its own row at the top of the tile (3-row layout: chip → icon+title → count). See *Mockup design patterns › Status chips belong in the chrome row, not the body*.
- **shopify-order**: headerIn 8+c, customerIn 24+c, lineItemIn 40+c, shippingIn 56+c, timelineIn 72+c, scanStart 92+c, scanEnd 168+c (~76f beam scrolling y=120 → y=540), readChipIn 174+c. Card 880 wide. Browser-frame chrome holds traffic-light dots + URL `your-store.myshopify.com / orders / #4521` + READ BY AI chip on the right. Body has order header, customer card with avatar SC pill, line item with sage-green linen-shirt thumbnail, DHL Express tracking row with ETA FRI pill, and 5-step fulfillment timeline ([Placed, Paid, Shipped, In transit] done, Delivered pending). The earlier draft put READ BY AI inside the body at top:12, right:18 — visually overlapped the "Order #4521" header. Fix: moved the chip into the chrome row.
- **shopify-actions**: cursorAppear 14+c, cursorArrive 50+c (lands on Issue refund chip card-local 130, 220), actionClick 58+c (modal opens), modalIn 66+c, cursorMoveToConfirm 96+c, cursorAtConfirm 126+c (Confirm refund button card-local 760, 405), confirmClick 134+c, progressStart 142+c, progressEnd 196+c (54f progress fill), successIn 200+c, cursorLeave 210+c. Card 880 wide. The earlier draft had cursor X go through `[820, 230, 230, 460, 540, 540, 700, 820]` — the (540, 380) confirm position landed on modal description whitespace, not the Confirm button (which is flex-end aligned at card-x ~760). Fix: trajectory updated to land cursor TIP on actual button centres. See Common pitfalls › Cursor click positions need verification with stills.

Lessons specific to this video:

- **First use of `mockupStaysRight: true`** — needed for "question → mockup → AI literal-answer" flows where the chat must carry the punchline. See Hard preferences §13 + the `mockupStaysRight` pacing recipe.
- **Chat-plus-mockup ChatPanel didn't pass `thinkingWords` / `thinkingDuration` / `aiHighlightPrefix` / `panelWidthScale`** — added now in DemoBeat. If thinking pulses or highlights silently no-op inside chat-plus-mockup beats, this is the cause.
- **Real-favicon assets dropped to `public/features/shopify/shopify.png`** via `https://www.google.com/s2/favicons?domain=shopify.com&sz=128`. Shopify-green token: `#5E8E3E`. Connect-card border + brand label colour use this directly so the card reads as Shopify on sight.
- **Reused order numbers across beats but with distinct flows.** Order #4521 is used in Beat 0 (the chatbot fails to look it up) and Beat 2 (it succeeds). Order #2104 is the refund target in Beat 3. Don't reuse the same order across read-and-refund unless the script intends one continuous narrative — Marcus / Sarah are different customers in this script and that's fine.
- **Don't double up interlude + verb at the same scene transition.** First cut had interlude "*Plug your AI into Shopify*" → verb "*Connecting your store…*" → mockup all in a row. Two consecutive title-beat-style screens before the demo is a dead spot. Cut the interlude. See Hard preferences §14.


