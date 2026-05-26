import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { brand } from '../../../brand';

const TICKETS = [
  { tag: 'Refund', body: 'Order #4821 — refund processed' },
  { tag: 'Cancellation', body: 'Premium plan — cancelled & confirmed' },
  { tag: 'Account update', body: 'Email changed for j.lin@acme.co' },
  { tag: 'Refund', body: 'Order #4837 — refund processed' },
];

export const OutcomeStackMockup: React.FC<{ delayFrames?: number; contentStartFrame?: number }> = ({ delayFrames = 0, contentStartFrame = 0 }) => {
  const rawFrame = useCurrentFrame();
  const frame = rawFrame - delayFrames;
  const c = contentStartFrame;
  const TIMELINE = {
    cardEnter: 0,
    ticket1: 18 + c,
    ticket2: 34 + c,
    ticket3: 50 + c,
    ticket4: 66 + c,
  };

  const cardOpacity = interpolate(frame, [TIMELINE.cardEnter, TIMELINE.cardEnter + 8], [0, 1], {
    extrapolateRight: 'clamp',
    extrapolateLeft: 'clamp',
  });
  const cardTranslate = interpolate(frame, [TIMELINE.cardEnter, TIMELINE.cardEnter + 8], [12, 0], {
    extrapolateRight: 'clamp',
    extrapolateLeft: 'clamp',
  });

  const ticketIn = (start: number) => ({
    opacity: interpolate(frame, [start, start + 10], [0, 1], {
      extrapolateRight: 'clamp',
      extrapolateLeft: 'clamp',
    }),
    translate: interpolate(frame, [start, start + 12], [10, 0], {
      extrapolateRight: 'clamp',
      extrapolateLeft: 'clamp',
    }),
    check: interpolate(frame, [start + 6, start + 14], [0, 1], {
      extrapolateRight: 'clamp',
      extrapolateLeft: 'clamp',
    }),
  });

  const starts = [TIMELINE.ticket1, TIMELINE.ticket2, TIMELINE.ticket3, TIMELINE.ticket4];

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div
        style={{
          position: 'relative',
          opacity: cardOpacity,
          transform: `translateY(${cardTranslate}px)`,
          backgroundColor: brand.colors.paper,
          borderRadius: 16,
          padding: '28px 36px 28px 36px',
          boxShadow: '0 12px 40px rgba(31, 42, 68, 0.12)',
          width: 760,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <div
          style={{
            fontFamily: brand.fonts.sans,
            fontSize: 13,
            letterSpacing: 1.5,
            color: '#8a8377',
            fontWeight: 700,
          }}
        >
          RESOLVED AUTOMATICALLY · TODAY
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {TICKETS.map((t, i) => {
            const anim = ticketIn(starts[i]);
            return (
              <div
                key={i}
                style={{
                  opacity: anim.opacity,
                  transform: `translateY(${anim.translate}px)`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: '14px 18px',
                  border: '1.5px solid #E8E4DC',
                  borderRadius: 12,
                  backgroundColor: brand.colors.cream,
                }}
              >
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 999,
                    backgroundColor: '#5a8f60',
                    color: brand.colors.paper,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: brand.fonts.sans,
                    fontWeight: 700,
                    fontSize: 16,
                    transform: `scale(${anim.check})`,
                  }}
                >
                  ✓
                </div>
                <div
                  style={{
                    fontFamily: brand.fonts.sans,
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: 1.1,
                    textTransform: 'uppercase',
                    color: brand.colors.vermilion,
                    backgroundColor: 'rgba(230, 73, 23, 0.10)',
                    padding: '4px 10px',
                    borderRadius: 999,
                  }}
                >
                  {t.tag}
                </div>
                <div
                  style={{
                    fontFamily: brand.fonts.sans,
                    fontSize: 18,
                    color: brand.colors.ink,
                    flex: 1,
                  }}
                >
                  {t.body}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
