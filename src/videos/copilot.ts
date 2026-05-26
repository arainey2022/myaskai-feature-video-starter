import type { FeatureVideoInput } from '../FeatureVideo';

export const copilotProps: FeatureVideoInput = {
  featureName: 'Copilot',
  featureLogoSrc: '/public/logo/myaskai-bubble.png',
  headline: 'Your AI writes the *response*',
  tagline: 'Drafts ready in one click. Agents stay in control.',
  beats: [
    {
      // Scene 1 — The "before" world. Customer asks a knowledge-based question.
      layout: 'chat-only',
      chat: [
        {
          role: 'user',
          text:
            "What's your refund policy? I bought something last week and want to return it.",
        },
      ],
      durationFrames: 180,
      chatFontSize: 36,
      overlayScale: 1.1,
      caption:
        'Read the message. Search the docs. Match the tone. Type the reply. Repeat all day.',
    },
    {
      // Scene 2 — Copilot draft. Knowledge → tone → drafted reply.
      layout: 'chat-plus-mockup',
      mockup: 'copilot-draft',
      chat: [
        { role: 'ai', text: 'Knowledge searched. Tone matched. Reply drafted.' },
      ],
      typewriter: true,
      transitionVerb: 'Drafting for your agent…',
      transitionVerbDuration: 60,
      transitionVerbPulse: true,
      // c=68. Last mockup event ≈ 370 (useDraftClick + 4 press). +30 hold.
      durationFrames: 510,
      mockupSlideStart: 80,
      screenScale: 1.05,
      chatFontSize: 38,
    },
    {
      // Scene 3 — Notes mode. Inline AI suggestions under each customer message, agent-only.
      layout: 'chat-plus-mockup',
      mockup: 'notes-mode',
      chat: [
        { role: 'ai', text: 'See responses inline.' },
      ],
      typewriter: true,
      durationFrames: 460,
      mockupSlideStart: 70,
      screenScale: 1.05,
      chatFontSize: 40,
    },
    {
      // Scene 4 — Speed stat. AHT 6m 12s → 0m 54s. 6× faster chip.
      layout: 'chat-plus-mockup',
      mockup: 'speed-stat',
      chat: [
        { role: 'ai', text: '6× faster handle times. Same quality.' },
      ],
      typewriter: true,
      transitionVerb: 'Every reply gets faster…',
      transitionVerbDuration: 60,
      transitionVerbPulse: true,
      durationFrames: 380,
      mockupSlideStart: 70,
      screenScale: 1.15,
      chatFontSize: 42,
    },
    {
      // Scene 5 — Outcome checklist. What Copilot does, ticking on.
      layout: 'chat-plus-mockup',
      mockup: 'copilot-outcome',
      chat: [{ role: 'ai', text: 'Your team, supercharged.' }],
      typewriter: true,
      durationFrames: 320,
      mockupSlideStart: 50,
      screenScale: 1.46,
      chatFontSize: 42,
    },
  ],
  // Tonal interlude after the Copilot-draft reveal, before the notes-mode shift.
  interlude: {
    afterBeat: 1,
    text: 'Or generate *knowledge* only your agents see',
    bg: 'vermilion',
  },
  subBrand: 'Your support copilot',
};
