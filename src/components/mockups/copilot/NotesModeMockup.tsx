import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { brand } from '../../../brand';

type Pair = {
  customer: string;
  whisper: string;
};

const PAIRS: Pair[] = [
  {
    customer: "Hi, my premium plan isn't showing the analytics dashboard.",
    whisper:
      'Plan upgraded yesterday. Analytics activates within 24h — no action needed.',
  },
  {
    customer: 'I tried logging out and back in, still nothing.',
    whisper: 'Hard refresh + clear cache. KB: "Plan changes not reflecting".',
  },
  {
    customer: 'Should I cancel and resubscribe?',
    whisper:
      'No — that resets their billing cycle. Wait <2h, then it appears.',
  },
];

export const NotesModeMockup: React.FC<{
  delayFrames?: number;
  contentStartFrame?: number;
}> = ({ delayFrames = 0, contentStartFrame = 0 }) => {
  const rawFrame = useCurrentFrame();
  const frame = rawFrame - delayFrames;
  const c = contentStartFrame;

  const STAGGER = 70;
  const WHISPER_OFFSET = 28;

  const T = {
    cardEnter: 0,
    msgIn: (i: number) => 10 + c + i * STAGGER,
    whisperIn: (i: number) => 10 + c + i * STAGGER + WHISPER_OFFSET,
  };

  const cardOpacity = interpolate(
    frame,
    [T.cardEnter, T.cardEnter + 8],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const cardTranslate = interpolate(
    frame,
    [T.cardEnter, T.cardEnter + 8],
    [12, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          position: 'relative',
          opacity: cardOpacity,
          transform: `translateY(${cardTranslate}px)`,
          backgroundColor: brand.colors.paper,
          borderRadius: 20,
          padding: 36,
          boxShadow: '0 12px 40px rgba(31, 42, 68, 0.12)',
          width: 820,
          minHeight: 660,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontFamily: brand.fonts.sans,
            fontSize: 14,
            letterSpacing: 1.5,
            fontWeight: 700,
          }}
        >
          <span style={{ color: '#8a8377' }}>INBOX · MAYA REYES</span>
          <span
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              color: brand.colors.vermilion,
            }}
          >
            <LockIcon />
            NOTES MODE — AGENT ONLY
          </span>
        </div>

        {/* Message + whisper pairs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {PAIRS.map((pair, i) => {
            const msgOpacity = interpolate(
              frame,
              [T.msgIn(i), T.msgIn(i) + 12],
              [0, 1],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
            );
            const msgY = interpolate(
              frame,
              [T.msgIn(i), T.msgIn(i) + 14],
              [10, 0],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
            );
            const whisperOpacity = interpolate(
              frame,
              [T.whisperIn(i), T.whisperIn(i) + 14],
              [0, 1],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
            );
            const whisperY = interpolate(
              frame,
              [T.whisperIn(i), T.whisperIn(i) + 16],
              [12, 0],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
            );

            return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                {/* Customer message */}
                <div
                  style={{
                    opacity: msgOpacity,
                    transform: `translateY(${msgY}px)`,
                    backgroundColor: brand.colors.cream,
                    borderRadius: 14,
                    padding: '16px 22px',
                    alignSelf: 'flex-start',
                    maxWidth: '82%',
                    fontFamily: brand.fonts.sans,
                    fontSize: 22,
                    color: brand.colors.ink,
                    lineHeight: 1.4,
                  }}
                >
                  {pair.customer}
                </div>

                {/* AI whisper — agent-only */}
                <div
                  style={{
                    opacity: whisperOpacity,
                    transform: `translateY(${whisperY}px)`,
                    alignSelf: 'flex-start',
                    marginLeft: 32,
                    maxWidth: '78%',
                    backgroundColor: 'rgba(230, 73, 23, 0.08)',
                    borderLeft: `3px solid ${brand.colors.vermilion}`,
                    borderRadius: '4px 12px 12px 4px',
                    padding: '12px 18px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      fontFamily: brand.fonts.sans,
                      fontSize: 13,
                      letterSpacing: 1.2,
                      fontWeight: 700,
                      color: brand.colors.vermilion,
                    }}
                  >
                    <SparkIcon />
                    COPILOT NOTE · ONLY YOU SEE THIS
                  </div>
                  <div
                    style={{
                      fontFamily: brand.fonts.sans,
                      fontSize: 21,
                      color: brand.colors.ink,
                      lineHeight: 1.45,
                    }}
                  >
                    {pair.whisper}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const SparkIcon: React.FC = () => (
  <svg width="14" height="14" viewBox="0 0 100 100">
    <path d={brand.mark.svgPath} fill={brand.colors.vermilion} />
  </svg>
);

const LockIcon: React.FC = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
    <rect
      x="5"
      y="11"
      width="14"
      height="9"
      rx="1.5"
      stroke={brand.colors.vermilion}
      strokeWidth="2.4"
    />
    <path
      d="M8 11 V8 a4 4 0 0 1 8 0 V11"
      stroke={brand.colors.vermilion}
      strokeWidth="2.4"
      fill="none"
      strokeLinecap="round"
    />
  </svg>
);
