import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { brand } from '../../../brand';

const ITEMS = [
  'Looks up account details',
  'Searches your knowledge',
  'Drafts the full reply',
  'Agent always approves',
];

export const CopilotOutcomeMockup: React.FC<{
  delayFrames?: number;
  contentStartFrame?: number;
}> = ({ delayFrames = 0, contentStartFrame = 0 }) => {
  const rawFrame = useCurrentFrame();
  const frame = rawFrame - delayFrames;
  const c = contentStartFrame;

  const TIMELINE = {
    cardEnter: 0,
    starts: [14 + c, 36 + c, 58 + c, 80 + c],
  };

  const cardOpacity = interpolate(
    frame,
    [TIMELINE.cardEnter, TIMELINE.cardEnter + 8],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const cardTranslate = interpolate(
    frame,
    [TIMELINE.cardEnter, TIMELINE.cardEnter + 8],
    [12, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const itemAnim = (start: number) => ({
    opacity: interpolate(frame, [start, start + 14], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
    translate: interpolate(frame, [start, start + 16], [12, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
    check: interpolate(frame, [start + 6, start + 18], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
    halo: interpolate(frame, [start + 6, start + 18, start + 30], [0, 1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  });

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
          padding: '40px 44px',
          boxShadow: '0 12px 40px rgba(31, 42, 68, 0.12)',
          width: 720,
          display: 'flex',
          flexDirection: 'column',
          gap: 22,
        }}
      >
        <div
          style={{
            fontFamily: brand.fonts.sans,
            fontSize: 14,
            letterSpacing: 1.5,
            color: '#8a8377',
            fontWeight: 700,
          }}
        >
          WHAT COPILOT DOES
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
          {ITEMS.map((label, i) => {
            const a = itemAnim(TIMELINE.starts[i]);
            return (
              <div
                key={i}
                style={{
                  opacity: a.opacity,
                  transform: `translateY(${a.translate}px)`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 18,
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    width: 40,
                    height: 40,
                    borderRadius: 999,
                    backgroundColor: brand.colors.vermilion,
                    color: brand.colors.paper,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: brand.fonts.sans,
                    fontSize: 20,
                    fontWeight: 700,
                    transform: `scale(${a.check})`,
                  }}
                >
                  ✓
                  <div
                    style={{
                      position: 'absolute',
                      inset: -6,
                      borderRadius: 999,
                      border: `3px solid ${brand.colors.vermilion}`,
                      opacity: a.halo * 0.5,
                      transform: `scale(${1 + a.halo * 0.2})`,
                      pointerEvents: 'none',
                    }}
                  />
                </div>
                <div
                  style={{
                    fontFamily: brand.fonts.sans,
                    fontSize: 28,
                    fontWeight: 600,
                    color: brand.colors.ink,
                  }}
                >
                  {label}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
