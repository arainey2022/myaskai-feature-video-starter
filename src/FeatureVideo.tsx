import React from 'react';
import { Audio, Sequence, staticFile } from 'remotion';
import { z } from 'zod';
import { motion } from './spec';
import { RevealCard } from './components/RevealCard';
import { TitleBeat } from './components/TitleBeat';
import { LoadingVerb } from './components/LoadingVerb';
import { DemoBeat } from './components/DemoBeat';
import { EndCard } from './components/EndCard';

const chatBubbleSchema = z.object({
  role: z.enum(['user', 'ai']),
  text: z.string(),
});

const beatSchema = z.object({
  layout: z.enum([
    'chat-only',
    'chat-plus-screen',
    'chat-plus-mockup',
    'screen-only',
    'screen-with-overlay',
    'broll-with-overlay',
  ]),
  chat: z.array(chatBubbleSchema).optional(),
  screen: z
    .object({ src: z.string(), tilt: z.number().optional() })
    .optional(),
  broll: z.object({ src: z.string() }).optional(),
  transitionVerb: z.string().optional(),
  transitionVerbDuration: z.number().optional(),
  transitionVerbZoomExit: z.boolean().optional(),
  transitionVerbPulse: z.boolean().optional(),
  durationFrames: z.number().optional(),
  screenScale: z.number().optional(),
  chatFontSize: z.number().optional(),
  typewriter: z.boolean().optional(),
  overlayScale: z.number().optional(),
  thinkingWords: z.array(z.string()).optional(),
  thinkingDuration: z.number().optional(),
  aiHighlightPrefix: z.string().optional(),
  panelWidthScale: z.number().optional(),
  aiResponseDelay: z.number().optional(),
  aiStagedText: z
    .object({
      segments: z.array(z.string()),
      segmentDelays: z.array(z.number()).optional(),
    })
    .optional(),
  // Which mockup to show on `chat-plus-mockup` layouts. Defaults to 'sop' when
  // the field is omitted on a beat.
  mockup: z
    .enum([
      'sop',
      'api',
      'triggers',
      'outcome',
      'copilot-draft',
      'notes-mode',
      'speed-stat',
      'copilot-outcome',
      'auto-tagging',
      'tag-routing',
      'tag-trends',
      'insights-themes',
      'insights-trends',
      'insights-digest',
      'spam-block-list',
    ])
    .optional(),
  // Frame at which the mockup slides in. Tune per-beat so it lands just after
  // the chat finishes typing. Default 104 matches the Guidance video timing.
  mockupSlideStart: z.number().optional(),
  // Optional italic-serif caption rendered above the chat on `chat-only` beats —
  // useful as a visual stand-in for voiceover narration.
  caption: z.string().optional(),
  // When true on chat-plus-mockup, chat stays visible and mockup stays anchored
  // in the right column — used when the chat needs to render an answer that
  // follows the mockup animation (question → mockup → AI reply).
  mockupStaysRight: z.boolean().optional(),
});

const interludeSchema = z.object({
  afterBeat: z.number(),
  text: z.string(),
  bg: z.string().optional(),
});

export const featureVideoSchema = z.object({
  featureName: z.string(),
  featureLogoSrc: z.string(),
  headline: z.string(),
  tagline: z.string(),
  beats: z.array(beatSchema),
  interlude: interludeSchema.optional(),
  interlude2: interludeSchema.optional(),
  subBrand: z.string().optional(),
});

export type FeatureVideoInput = z.infer<typeof featureVideoSchema>;

export function calculateDuration(props: FeatureVideoInput): number {
  const { hold } = motion;
  let total = hold.revealCard + hold.titleBeat;

  for (let i = 0; i < props.beats.length; i++) {
    const beat = props.beats[i];
    if (beat.transitionVerb) {
      total += beat.transitionVerbDuration ?? hold.loadingVerb;
    }
    total += beat.durationFrames ?? hold.demoBeat;

    if (props.interlude && props.interlude.afterBeat === i) {
      total += hold.interlude;
    }
    if (props.interlude2 && props.interlude2.afterBeat === i) {
      total += hold.interlude;
    }
  }

  // endMark removed (sparkle-alone scene cut — edit #10)
  total += hold.endTagline + hold.endLockup;
  return total;
}

export const FeatureVideo: React.FC<FeatureVideoInput> = (props) => {
  const { hold } = motion;
  const sequences: React.ReactElement[] = [];
  let currentFrame = 0;

  // 0. Background music — plays for the full composition with fade in/out
  const totalFrames = calculateDuration(props);
  sequences.push(
    <Sequence key="bg-music" from={0} durationInFrames={totalFrames}>
      <Audio
        src={staticFile('audio/ikoliks_aj-soft-background-music-432715.mp3')}
        volume={(f) => {
          const fadeIn = Math.min(1, f / 15);
          const fadeOut = Math.min(1, (totalFrames - f) / 30);
          return 0.4 * Math.min(fadeIn, fadeOut);
        }}
      />
    </Sequence>,
  );

  // 1. Reveal Card
  sequences.push(
    <Sequence key="reveal" from={currentFrame} durationInFrames={hold.revealCard}>
      <RevealCard
        featureLogo={props.featureLogoSrc}
        featureName={props.featureName}
      />
    </Sequence>,
  );
  currentFrame += hold.revealCard;

  // 2. Title Beat (headline)
  sequences.push(
    <Sequence key="headline" from={currentFrame} durationInFrames={hold.titleBeat}>
      <TitleBeat text={props.headline} bg="vermilion" />
    </Sequence>,
  );
  currentFrame += hold.titleBeat;

  // 3. Beats with verbs and interludes
  for (let i = 0; i < props.beats.length; i++) {
    const beat = props.beats[i];

    // Transition verb before the beat
    if (beat.transitionVerb) {
      const verbDuration = beat.transitionVerbDuration ?? hold.loadingVerb;
      sequences.push(
        <Sequence
          key={`verb-${i}`}
          from={currentFrame}
          durationInFrames={verbDuration}
        >
          <LoadingVerb
            verb={beat.transitionVerb}
            durationInFrames={verbDuration}
            zoomExit={beat.transitionVerbZoomExit}
            pulse={beat.transitionVerbPulse}
          />
        </Sequence>,
      );
      currentFrame += verbDuration;
    }

    // The demo beat
    const beatDuration = beat.durationFrames ?? hold.demoBeat;
    sequences.push(
      <Sequence
        key={`beat-${i}`}
        from={currentFrame}
        durationInFrames={beatDuration}
      >
        <DemoBeat
          layout={beat.layout}
          chat={beat.chat}
          screen={beat.screen}
          broll={beat.broll}
          duration={beatDuration}
          screenScale={beat.screenScale}
          chatFontSize={beat.chatFontSize}
          typewriter={beat.typewriter}
          overlayScale={beat.overlayScale}
          thinkingWords={beat.thinkingWords}
          thinkingDuration={beat.thinkingDuration}
          aiHighlightPrefix={beat.aiHighlightPrefix}
          panelWidthScale={beat.panelWidthScale}
          aiResponseDelay={beat.aiResponseDelay}
          aiStagedText={beat.aiStagedText}
          mockup={beat.mockup}
          mockupSlideStart={beat.mockupSlideStart}
          caption={beat.caption}
          mockupStaysRight={beat.mockupStaysRight}
        />
      </Sequence>,
    );
    currentFrame += beatDuration;

    // Interlude after this beat?
    if (props.interlude && props.interlude.afterBeat === i) {
      sequences.push(
        <Sequence
          key={`interlude-${i}`}
          from={currentFrame}
          durationInFrames={hold.interlude}
        >
          <TitleBeat
            text={props.interlude.text}
            bg={(props.interlude.bg as 'vermilion' | 'berry' | 'navy' | 'cream') || 'berry'}
          />
        </Sequence>,
      );
      currentFrame += hold.interlude;
    }
    if (props.interlude2 && props.interlude2.afterBeat === i) {
      sequences.push(
        <Sequence
          key={`interlude2-${i}`}
          from={currentFrame}
          durationInFrames={hold.interlude}
        >
          <TitleBeat
            text={props.interlude2.text}
            bg={(props.interlude2.bg as 'vermilion' | 'berry' | 'navy' | 'cream') || 'berry'}
          />
        </Sequence>,
      );
      currentFrame += hold.interlude;
    }
  }

  // 4. End Card (sparkle-alone removed)
  const endDuration = hold.endTagline + hold.endLockup;
  sequences.push(
    <Sequence key="endcard" from={currentFrame} durationInFrames={endDuration}>
      <EndCard tagline={props.tagline} subBrand={props.subBrand} />
    </Sequence>,
  );

  return <>{sequences}</>;
};
