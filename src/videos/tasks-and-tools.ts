import type { FeatureVideoInput } from '../FeatureVideo';

export const tasksAndToolsProps: FeatureVideoInput = {
  featureName: 'Tasks & Tools',
  featureLogoSrc: '/public/logo/myaskai-bubble.png',
  headline: 'Make your AI *finish* the job',
  tagline: 'AI that finishes the job — not just answers it.',
  beats: [
    {
      // Scene 1 — The dead-end. Generic chatbot replies with a help article instead of acting.
      layout: 'chat-only',
      chat: [
        { role: 'user', text: 'I want to cancel my subscription.' },
        {
          role: 'ai',
          text: "Here’s a help article on cancellations →",
        },
      ],
      typewriter: true,
      aiResponseDelay: 8,
      durationFrames: 180,
      chatFontSize: 36,
      overlayScale: 1.25,
      caption: 'Most AI agents send a link, then stop.',
    },
    {
      // Scene 3 — From SOP to AI task. Plain-English SOP morphs into a 3-step workflow.
      layout: 'chat-plus-mockup',
      mockup: 'sop',
      chat: [
        {
          role: 'ai',
          text: 'Take any SOP. Hand it to your AI in plain English.',
        },
      ],
      typewriter: true,
      transitionVerb: 'Starting with the SOP…',
      transitionVerbDuration: 60,
      transitionVerbPulse: true,
      durationFrames: 440,
      mockupSlideStart: 80,
      screenScale: 1.4,
      chatFontSize: 42,
    },
    {
      // Scene 4 — Calling the API. AI orb hits POST /cancel-subscription, green check returns.
      layout: 'chat-plus-mockup',
      mockup: 'api',
      chat: [
        {
          role: 'ai',
          text: 'Then it calls your APIs.',
        },
      ],
      typewriter: true,
      transitionVerb: 'Connect your APIs…',
      transitionVerbDuration: 66,
      transitionVerbPulse: true,
      durationFrames: 435, // +18 frames (0.6s) initial tail + 15 more (0.5s) hold
      mockupSlideStart: 60,
      screenScale: 1.4,
      chatFontSize: 42,
    },
    {
      // Scene 5 — Triggers, test mode, handover. Three guardrail cards fan in.
      layout: 'chat-plus-mockup',
      mockup: 'triggers',
      chat: [
        { role: 'ai', text: 'Three guardrails keep you safe:' },
      ],
      typewriter: true,
      durationFrames: 330,
      mockupSlideStart: 50,
      screenScale: 1.1, // shrunk so the right-most "Handover" card clears the edge
      chatFontSize: 42,
    },
    {
      // Scene 6 — The outcome. Stack of resolved tickets ticks in, counter reaches 138.
      layout: 'chat-plus-mockup',
      mockup: 'outcome',
      chat: [
        { role: 'ai', text: 'And the result?' },
      ],
      typewriter: true,
      transitionVerb: 'Resolved automatically…',
      transitionVerbDuration: 60,
      transitionVerbPulse: true,
      durationFrames: 330,
      mockupSlideStart: 46,
      screenScale: 1.4,
      chatFontSize: 42,
    },
  ],
  // Scene 2 from the script — feature reveal between the dead-end and the SOP demo.
  interlude: {
    afterBeat: 0,
    text: 'Real AI agents *act*',
    bg: 'vermilion',
  },
  // Mid-video chapter break before the guardrails segment.
  interlude2: {
    afterBeat: 2,
    text: 'You stay in *control*',
    bg: 'vermilion',
  },
  subBrand: 'From conversation to completion',
};
