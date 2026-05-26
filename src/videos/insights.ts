import type { FeatureVideoInput } from '../FeatureVideo';

export const insightsProps: FeatureVideoInput = {
  featureName: 'Insights',
  // No custom feature icon yet — re-use the brand bubble.
  featureLogoSrc: '/public/logo/myaskai-bubble.png',
  headline: 'Turn conversations into *insights*',
  tagline: 'Know what your customers really want.',
  beats: [
    {
      // Scene 1 — The blind manager. Asks the obvious question; generic AI
      // can't answer because nobody's read the conversations.
      layout: 'chat-only',
      chat: [
        { role: 'user', text: "What's been driving tickets this week?" },
        {
          role: 'ai',
          text: "I'd have to read all 2,341 conversations to know.",
        },
      ],
      typewriter: true,
      aiResponseDelay: 8,
      durationFrames: 192,
      chatFontSize: 36,
      overlayScale: 1.2,
      caption: "The answers are buried in your conversations — and nobody's reading.",
    },
    {
      // Scene 2 — Topics ranked by volume. Counter ticks up to 2,341, scan
      // beam sweeps over real ticket lines, then 5 topics fade in with bars
      // + trend chips.
      layout: 'chat-plus-mockup',
      mockup: 'insights-themes',
      chat: [
        { role: 'ai', text: 'Top topics, ranked by volume.' },
      ],
      typewriter: true,
      transitionVerb: 'Reading every conversation…',
      transitionVerbDuration: 60,
      transitionVerbPulse: true,
      // c=68. Streaming inbox runs 8→90 (c-relative); rows start 100+c.
      // Last event: spike pulse done = 100+5*28+14+30 +c = 284+c. slideEnd 70+20=90.
      // Beat ≥ 90 + 284 + 30 hold ≈ 404 in component frame → 90+352 = 442 + 30 = 472.
      durationFrames: 480,
      mockupSlideStart: 70,
      screenScale: 1.05,
      chatFontSize: 42,
    },
    {
      // Scene 3 — Trends. Stacked-area chart with refund-delays spike + flag.
      layout: 'chat-plus-mockup',
      mockup: 'insights-trends',
      chat: [
        { role: 'ai', text: 'Catch what\'s growing. Spot what\'s slipping.' },
      ],
      typewriter: true,
      transitionVerb: 'Spotting *trends*…',
      transitionVerbDuration: 60,
      transitionVerbPulse: true,
      // c=68. Last event: flagIn+14 = 24+68+80+14 = 186+c worst case. slideEnd 60+20=80.
      // Beat ≥ 80 + 68 + 186 + 30 hold ≈ 364 → 380.
      durationFrames: 380,
      mockupSlideStart: 60,
      screenScale: 1.05,
      chatFontSize: 42,
    },
    {
      // Scene 4 — Weekly digest. Sequential reveal of each section.
      layout: 'chat-plus-mockup',
      mockup: 'insights-digest',
      chat: [
        { role: 'ai', text: 'Your weekly insights — on autopilot.' },
      ],
      typewriter: true,
      transitionVerb: 'Summarizing the week…',
      transitionVerbDuration: 60,
      transitionVerbPulse: true,
      // c=68. Last event: footerIn+14 = 218+c+14 = 232+c → 300. slideEnd 56+20=76.
      // Beat ≥ 76 + 300 + 30 hold ≈ 406 → 440.
      durationFrames: 440,
      mockupSlideStart: 56,
      screenScale: 1.1,
      chatFontSize: 42,
    },
  ],
  // Tonal interlude — feature reveal between the dead-end and the demo.
  interlude: {
    afterBeat: 0,
    text: 'Every conversation has *signal*',
    bg: 'vermilion',
  },
  subBrand: 'From conversations to action',
};
