# My AskAI Feature Video — Remotion Spec

This is a complete spec to hand to Remotion (with Claude Code, Cursor, or another agent) so that, given a single feature description as input, it generates a 35–80 second feature-launch video in the format pioneered by Anthropic's Claude product videos — but rendered with the My AskAI brand.

The goal: paste this whole document in as the system prompt / spec, then provide a feature-input JSON. The agent writes the Remotion composition.

---

## 1. Source format we are imitating (de-branded)

The Claude product video formula has six structural elements. We adopt all of them and replace the brand-specific bits:

1. **Cold open: connector / feature reveal card.** A single rounded card centred on a solid colour block, showing the feature's logo and an iOS-style toggle flicking from off to on. Holds ~2s.
2. **Title beat.** A serif headline in italic-emphasis style on a solid colour block ("Claude now connects with Blender" → adapted for our feature).
3. **Demo loop.** Cuts between (a) a chat / prompt panel, (b) the actual product UI doing the thing, (c) optional cinematic / contextual b-roll, (d) the result. Each beat holds 2–4s. One idea per beat.
4. **Tonal interlude.** A second short title beat on a solid colour block, with one word in italic for emphasis ("Save time on *repetitive tasks*"). Used to chapter-break a longer demo.
5. **Loading-verb transitions.** Between beats, the screen briefly fills with an italic verb + ellipsis + spinning brand mark ("Drafting…", "Searching…"). Typographic only. ~0.6s each.
6. **End card.** Tagline frame on dark background → cut to brand mark on dark → cut to brand mark + wordmark on dark. ~3s total.

Anthropic uses no voiceover, no presenter, music for mood only. **We do the same.** Type and product carry the story. Designed for autoplay-muted social feeds.

---

## 2. My AskAI brand tokens

These replace the equivalent Anthropic tokens. Use them exactly.

```ts
// remotion/brand.ts
export const brand = {
  colors: {
    // Surfaces
    cream:      '#FBF7EF',  // warm off-white — equivalent of Anthropic's chat surface
    vermilion:  '#E64917',  // primary red-orange — equivalent of Anthropic's clay
    berry:      '#A8336A',  // deep magenta — secondary surface for tonal interludes
    navy:       '#1F2A44',  // dark slate / near-black — used for end cards and dark moments
    ink:        '#1F2A44',  // body text on cream
    paper:      '#FFFFFF',  // pure white — used sparingly for product UI surfaces
  },
  fonts: {
    // Headlines & taglines: humanist serif with an italic. Free pairing that matches the
    // hand-drawn marker feel of the myAskAI wordmark:
    serif:        'Source Serif 4',     // alt: 'GT Sectra', 'Tiempos Headline'
    serifItalic:  'Source Serif 4 Italic',
    // Body & UI: humanist sans
    sans:         'Inter',              // alt: 'Söhne', 'GT America'
    // Code (rare — only Code-style features)
    mono:         'JetBrains Mono',
  },
  // The mark — equivalent of Anthropic's ✦ burst. We use the sparkle from the myAskAI
  // speech-bubble logo (the chunky 4-point star / sparkle). Use as:
  //   - logo stamp on end card
  //   - inline punctuation next to chat bubbles
  //   - spinner glyph in loading-verb transitions
  // Provide as SVG component <BrandSpark size={...} color={...} />
  mark: {
    color: '#E64917',
    // sparkle SVG path — 4-point puffy star (stylised to match logo):
    svgPath:
      'M50 0 L58 35 L100 50 L58 65 L50 100 L42 65 L0 50 L42 35 Z',
  },
  // Hand-drawn marker texture is core to the brand. Use as a subtle multiply-blend overlay
  // on solid colour blocks (vermilion, berry) at 8–12% opacity. Texture file lives at:
  //   /public/textures/red-marker.png
  //   /public/textures/cream-marker.png
  texture: {
    opacity: 0.10,
    blendMode: 'multiply',
  },
  // Logo
  logo: {
    full:  '/public/logo/myaskai-wordmark.svg',     // bubble + "myAskAI"
    mark:  '/public/logo/myaskai-bubble.svg',       // just the bubble
    spark: '/public/logo/myaskai-sparkle.svg',      // just the sparkle
  },
};
```

**Key brand rule the format depends on:** the marker-style texture overlay. Anthropic's solid colour blocks are flat; ours should always have the subtle hand-drawn texture. This is what stops our videos looking like a Claude clone.

---

## 3. Composition & motion spec

```ts
// remotion/spec.ts
export const composition = {
  width: 1920,
  height: 1080,        // 16:9. Twitter happily takes 1920x1080 too.
  fps: 30,             // 30fps for narrative beats. Override to 60 inside ScreenRecording.
  defaultDurationInFrames: 1800,  // 60s. Per-feature spec sets actual length.
};

export const motion = {
  // Holds (duration of each static beat)
  hold: {
    revealCard:  60,   // 2.0s
    titleBeat:   75,   // 2.5s
    demoBeat:    72,   // 2.4s — long enough to read a chat bubble
    interlude:   75,   // 2.5s
    loadingVerb: 18,   // 0.6s
    endTagline:  60,   // 2.0s
    endMark:     30,   // 1.0s
    endLockup:   45,   // 1.5s
  },
  // Eases — calm, deliberate. Never bouncy.
  ease: {
    in:  'cubic-bezier(0.32, 0.72, 0.36, 1.00)',
    out: 'cubic-bezier(0.65, 0.00, 0.35, 1.00)',
  },
  // Crossfades between beats
  fadeFrames: 9,       // 0.3s
};
```

**Pacing rule: one idea per beat.** If a beat needs two things explained, split it.

---

## 4. Component library Remotion needs to build

These are the reusable blocks. A feature video is just a `<Sequence>` of them.

### `<RevealCard>`
The cold-open. A rounded card on a solid colour block (defaults to vermilion with marker texture).

Props: `featureLogo`, `featureName`, `toggleAnimatesAt` (frame). At `toggleAnimatesAt`, the iOS-style toggle slides from grey/off to vermilion/on with a soft ease.

### `<TitleBeat>`
A centred serif headline on a solid colour block. Supports a single italic word for emphasis.

Props: `text` (string with `*word*` markup for italic), `bg` ('vermilion' | 'berry' | 'navy' | 'cream'), `align` ('center' default).

Animation: words fade up in sequence, ~3 frames apart, on a 12-frame total reveal.

### `<DemoBeat>`
The workhorse. A flexible split-pane block that combines up to three sub-elements. Choose a layout per beat:

- `chat-only` — chat panel centred on cream
- `chat-plus-screen` — chat panel left, product screen right (most common)
- `screen-only` — full-bleed product screen, optionally tilted
- `screen-with-overlay` — product screen with chat bubbles floating over it
- `broll-with-overlay` — cinematic photo/video b-roll with chat bubbles overlaid (only for "story" videos like Anthropic's family-weekend one)

Props: `layout`, `chat` (array of bubbles), `screen` (image/video src + optional tilt angle), `broll` (image/video src), `duration` (frames).

The chat panel renders bubbles on cream paper with the My AskAI sparkle next to each AI bubble. User bubbles are dark-navy text on white; AI bubbles are dark-navy text on cream.

### `<LoadingVerb>`
The transition. Italic serif verb + ellipsis with a slowly rotating brand sparkle.

Props: `verb` (e.g. "Drafting"), `duration` (defaults to 18 frames).

A pre-built verb library lives at `remotion/verbs.ts`:

```ts
export const verbs = {
  searching:       ['Searching…', 'Looking up…', 'Finding…'],
  drafting:        ['Drafting…', 'Composing…', 'Writing…'],
  thinking:        ['Thinking…', 'Considering…', 'Reasoning…'],
  reading:         ['Reading…', 'Skimming…', 'Reviewing…'],
  crossreferencing:['Cross-referencing…', 'Checking sources…'],
  matching:        ['Matching tone…', 'Mirroring style…'],
  translating:     ['Translating…'],
  // …feature-specific verbs the per-feature spec can extend
};
```

### `<ScreenRecording>`
Wraps a video file and renders it at 60fps inside a tilted floating frame (with a soft drop shadow) or flat full-bleed.

Props: `src`, `tilt` (0 default; e.g. 6 for slight perspective), `bg` ('cream' | 'navy' | etc.), `playbackRate`.

### `<EndCard>`
The three-beat outro.

Props: `tagline` (string), `subBrand` (optional, e.g. "for Helpdesk").

Renders three sub-sequences:
1. `<TitleBeat bg="navy" text="{tagline}" />` — 60 frames
2. Brand sparkle alone, scaling in — 30 frames
3. Sparkle + "myAskAI" wordmark, optional sub-brand — 45 frames

---

## 5. The input schema (this is what generates a new video)

To create a new video, the user (or another Claude agent) provides a single JSON object matching this schema. The Remotion composition reads it and assembles the sequence.

```ts
// remotion/featureInput.ts
export type FeatureVideoInput = {
  // Required
  featureName: string;            // e.g. "Helpdesk Handoff"
  featureLogoSrc: string;         // URL or local path. iOS app icon size, 256x256+.
  headline: string;               // e.g. "myAskAI now hands off to *humans*". Use *word* for italic.
  tagline: string;                // End-card line. e.g. "Smarter handoffs. Happier customers."

  // The narrative — 3–6 demo beats
  beats: Array<{
    layout: 'chat-only' | 'chat-plus-screen' | 'screen-only' | 'screen-with-overlay' | 'broll-with-overlay';
    chat?: Array<{ role: 'user' | 'ai'; text: string }>;
    screen?: { src: string; tilt?: number };
    broll?:  { src: string };
    transitionVerb?: string;      // verb to play BEFORE this beat. Optional.
  }>;

  // Optional tonal interlude inserted between beats N and N+1
  interlude?: {
    afterBeat: number;            // 0-indexed
    text: string;                 // e.g. "Built for *helpdesk* teams"
    bg?: 'vermilion' | 'berry' | 'navy';
  };

  // Optional second interlude
  interlude2?: { afterBeat: number; text: string; bg?: string };

  // Branding overrides
  subBrand?: string;              // e.g. "for Intercom" — appears under wordmark on end card
};
```

### Worked example

```json
{
  "featureName": "Helpdesk Handoff",
  "featureLogoSrc": "/public/features/handoff-icon.png",
  "headline": "myAskAI now hands off to *humans*",
  "tagline": "Smarter handoffs. Happier customers.",
  "beats": [
    {
      "layout": "chat-plus-screen",
      "chat": [
        { "role": "user", "text": "Hey — my order didn't arrive and the tracking is stuck on 'in transit' since Monday." },
        { "role": "ai",   "text": "Sorry to hear that. Let me check your order and pull a human in if I can't resolve this." }
      ],
      "screen": { "src": "/public/screens/handoff-detect.mp4", "tilt": 0 },
      "transitionVerb": "Checking your order…"
    },
    {
      "layout": "screen-only",
      "screen": { "src": "/public/screens/handoff-summary.mp4", "tilt": 6 },
      "transitionVerb": "Summarising for the agent…"
    },
    {
      "layout": "chat-plus-screen",
      "chat": [
        { "role": "ai", "text": "I've passed this to Sarah on the support team with the full thread and tracking history. She'll be with you in under 5 minutes." }
      ],
      "screen": { "src": "/public/screens/intercom-inbox.mp4" }
    }
  ],
  "interlude": {
    "afterBeat": 1,
    "text": "Hand off when it *matters*",
    "bg": "berry"
  },
  "subBrand": "for Helpdesks"
}
```

The Remotion composition assembles this into:

```
[RevealCard 2s] → [TitleBeat headline 2.5s] → [Verb "Checking your order…" 0.6s] →
[DemoBeat 1: chat+screen 2.4s] → [Verb "Summarising…" 0.6s] → [DemoBeat 2: screen tilted 2.4s] →
[Interlude: "Hand off when it matters" 2.5s] → [DemoBeat 3: chat+screen 2.4s] → [EndCard 3s]

Total ~18s if 3 beats, scales to ~60s with 6 beats.
```

---

## 6. Hard rules for the agent generating Remotion code

1. **Never animate two things at once in the same beat.** Headline reveals first, then the screen, then the chat. Sequenced.
2. **Always include the marker texture overlay** on solid colour blocks. Without it, the look is generic.
3. **Italic emphasis appears on exactly one word per headline.** Wrap with `*word*`. Never two words, never zero.
4. **End card is identical every time.** Don't get creative. Tagline → sparkle → sparkle+wordmark.
5. **Loading verbs are italic serif on cream.** No solid-colour backgrounds for verbs.
6. **Chat bubbles use the brand sparkle, not the myAskAI logo bubble.** The bubble logo is reserved for the end card.
7. **Screen recordings should be tilted 0° or 6°. Never anything in between, never more.** Pick one per beat.
8. **No bouncy motion. No drop-bounce. No spring overshoots.** Use the easing tokens above.
9. **Music is added in post.** Render silent.
10. **Aspect ratio is 1920×1080.** If a square (1:1) version is needed for Instagram, render a separate composition that crops to centre — don't try to make one composition do both.

---

## 7. File layout the agent should create

```
remotion/
  Root.tsx                       # registers <FeatureVideo>
  Composition.tsx                # the main composition — reads FeatureVideoInput
  brand.ts                       # tokens above
  spec.ts                        # composition + motion above
  verbs.ts                       # verb library
  components/
    RevealCard.tsx
    TitleBeat.tsx
    DemoBeat.tsx
    ChatPanel.tsx                # used inside DemoBeat
    ScreenRecording.tsx
    LoadingVerb.tsx
    EndCard.tsx
    BrandSpark.tsx               # SVG sparkle
    TextureOverlay.tsx           # marker-texture multiply blend
public/
  logo/myaskai-wordmark.svg
  logo/myaskai-bubble.svg
  logo/myaskai-sparkle.svg
  textures/red-marker.png
  textures/cream-marker.png
  features/<feature-id>/         # per-feature assets live here
    icon.png
    screen-1.mp4
    screen-2.mp4
features/
  <feature-id>.json              # the FeatureVideoInput for each video
```

To render a new feature video:
```
npx remotion render Composition out/<feature-id>.mp4 --props=features/<feature-id>.json
```

---

## 8. Agent system prompt (paste this into Remotion + Claude Code)

> You are generating a feature-launch video for myAskAI using Remotion.
>
> Read `REMOTION-BRIEF.md` (this document) before doing anything. Treat sections 2 (brand tokens), 3 (motion spec), 4 (components), and 6 (hard rules) as non-negotiable.
>
> When the user gives you a `FeatureVideoInput` JSON (matching the schema in section 5), generate or update the Remotion composition so it renders that feature video. If any of the assets the input refers to are missing, list them clearly so the user can add them, and don't proceed with imaginary placeholders.
>
> If a beat is ambiguous (e.g. two ideas competing), split it into two beats and tell the user. If a headline doesn't have an italic-emphasis word, ask the user which word should be italicised — don't guess.
>
> Always render at 1920×1080, 30fps for narrative beats, with the marker texture overlay on coloured surfaces. Always end with the three-beat end card. Never add voiceover, presenter, or bouncy motion.
>
> Final deliverables: (1) the updated Remotion source under `remotion/`, (2) a rendered MP4 at `out/<feature-id>.mp4`, (3) a 3-line summary of what's in the video.

---

## 9. Hyperframes alternative

If the user runs Hyperframes instead of Remotion, the same `FeatureVideoInput` schema works as a brief. Map each section to a Hyperframes API call:

- `RevealCard` → animated overlay with logo PNG and toggle component
- `TitleBeat` / `Interlude` → title-card template with serif font
- `DemoBeat` → screen-recording layer + chat-bubble overlay layer
- `LoadingVerb` → text overlay with ellipsis animation
- `EndCard` → outro template

The brand tokens in section 2 should be set as the workspace defaults so every video inherits them.

---

## 10. First feature to ship — recommended

Pick a feature whose value is fast to demonstrate visually. Strong candidates:

- **Helpdesk handoff** (Intercom/Zendesk/Gorgias) — most visual, story has a clear human moment.
- **Custom answers** — easy to show "before / after" wrong vs right answer.
- **Guidance** — abstract; harder to do in 30s. Save for later.
- **Reporting / weekly digest** — looks great as a tilted screen recording.

Start with Helpdesk handoff. The worked example in section 5 is essentially the script.
