import type { FeatureVideoInput } from '../FeatureVideo';

// Spam Blocking — short feature video (~32s)
//
// Structure:
//   Reveal (80) → Headline (75)
//   Beat 0 chat-only "before"             180
//   Verb "Telling the AI what to ignore…"  60
//   Beat 1 chat-plus-mockup spam-block-list 460
//   EndCard                                120
//   ≈ 975 frames @ 30fps ≈ 32.5s
//
// Beat 1 mockup runs two phases inside one card: 3 rules type in, then a
// "BLOCKED TODAY" stat panel fades in below them with a counter and 4 dim
// sender chips. Tells the rules-define + rules-work story in one beat.

export const spamBlockingProps: FeatureVideoInput = {
  featureName: 'Spam Blocking',
  // No custom feature icon yet — fall back to the brand bubble.
  featureLogoSrc: '/public/logo/myaskai-bubble.png',
  headline: 'Stop your AI replying to *spam*',
  tagline: 'Silent on the noise. Sharp on the real ones.',
  beats: [
    {
      // Beat 0 — "before". The AI cheerfully replies to a promo email.
      layout: 'chat-only',
      chat: [
        {
          role: 'user',
          text: '50% off everything today only — click here to grab the deal before it ends!',
        },
        {
          role: 'ai',
          text: "Thanks for sharing! Could you tell me which products are included in the 50% off?",
        },
      ],
      typewriter: true,
      aiResponseDelay: 8,
      durationFrames: 180,
      chatFontSize: 36,
      caption: 'Most AI agents reply to every email — newsletters and all.',
    },
    {
      // Beat 1 — the block list. Three rules type in, then a "Blocked today"
      // panel fades in below showing four senders the rules just caught.
      layout: 'chat-plus-mockup',
      mockup: 'spam-block-list',
      chat: [
        {
          role: 'ai',
          text: 'Block by address, domain, or subject.',
        },
      ],
      typewriter: true,
      aiResponseDelay: 8,
      transitionVerb: 'Telling the AI what to *ignore*…',
      transitionVerbDuration: 60,
      transitionVerbPulse: true,
      // Chat: bubbleStart 14, typeEnd 14+10+38=62 → slide-in at 70 is clean.
      // Mockup last event = ignoredIn(3) + 12 ≈ counterStart + 6 + 3*14 + 12
      //   ≈ (statHeaderIn + 8) + 60 ≈ (lastSaved+22) + 60 ≈ 244+c
      //   c = 68, slideEnd = 90 → real-time end ≈ 90 + 68 + 244 = 402, +30 tail ≈ 432.
      durationFrames: 460,
      mockupSlideStart: 70,
      screenScale: 1.05,
      chatFontSize: 42,
    },
  ],
  subBrand: 'for customer-facing inboxes',
};
