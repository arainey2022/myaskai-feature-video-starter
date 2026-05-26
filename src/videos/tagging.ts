import type { FeatureVideoInput } from '../FeatureVideo';

export const taggingProps: FeatureVideoInput = {
  featureName: 'Tagging',
  // No custom feature icon yet — re-use the brand bubble (same approach as self-learning).
  featureLogoSrc: '/public/logo/myaskai-bubble.png',
  headline: 'My AskAI now *tags* every ticket',
  tagline: 'Automatically categorize every conversation.',
  beats: [
    {
      // Scene 1 — The drudgery. Manager-y question that depends on good tags;
      // generic AI admits the data isn't there.
      layout: 'chat-only',
      chat: [
        { role: 'user', text: 'Which categories are spiking this week?' },
        { role: 'ai', text: "I can't tell — most tickets aren't tagged." },
      ],
      typewriter: true,
      aiResponseDelay: 8,
      durationFrames: 168,
      chatFontSize: 36,
      overlayScale: 1.25,
      caption: 'Tagging is the chore no one finishes — and the data no one trusts.',
    },
    {
      // Scenes 2+3 — Reveal + AI tags every ticket. Five tickets land in sequence,
      // each gets a pulsing dot then 1–2 chips snap in with an "AUTO" pill.
      layout: 'chat-plus-mockup',
      mockup: 'auto-tagging',
      chat: [
        { role: 'ai', text: 'Every conversation tagged the moment it lands.' },
      ],
      typewriter: true,
      transitionVerb: 'Tagging automatically…',
      transitionVerbDuration: 60,
      transitionVerbPulse: true,
      durationFrames: 440,
      mockupSlideStart: 70,
      screenScale: 1.05,
      chatFontSize: 40,
    },
    {
      // Scene 4 — Routing & control. Two tags branch to AI vs human destinations.
      layout: 'chat-plus-mockup',
      mockup: 'tag-routing',
      chat: [
        { role: 'ai', text: 'Route by tag. Block by tag.' },
      ],
      typewriter: true,
      durationFrames: 340,
      mockupSlideStart: 50,
      screenScale: 1.1,
      chatFontSize: 42,
    },
    {
      // Scene 5 — Trends. Stacked-area chart over 8 weeks, shipping spikes at W6–W7.
      layout: 'chat-plus-mockup',
      mockup: 'tag-trends',
      chat: [
        { role: 'ai', text: 'Reliable tags. Reliable reports.' },
      ],
      typewriter: true,
      transitionVerb: 'Spotting trends…',
      transitionVerbDuration: 60,
      transitionVerbPulse: true,
      durationFrames: 360,
      mockupSlideStart: 56,
      screenScale: 1.1,
      chatFontSize: 42,
    },
  ],
  // Tonal interlude after the auto-tagging reveal, before routing & control.
  interlude: {
    afterBeat: 1,
    text: 'Now you stay in *control*',
    bg: 'vermilion',
  },
  subBrand: 'Reliable tags. Reliable reports.',
};
