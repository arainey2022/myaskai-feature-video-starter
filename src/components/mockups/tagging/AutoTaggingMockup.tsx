import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { brand } from '../../../brand';

// Five tickets land one after another. Each row: subject + sender on the left,
// orange dot pulses, then 1–2 tag chips snap in on the right with an "Auto" pill.
const TICKETS = [
  { subject: "Where's my order #4471?", sender: 'Anna K.', tags: ['#shipping'] },
  { subject: 'Refund request for #4382', sender: 'Mark P.', tags: ['#refund'] },
  { subject: "Login button doesn't work", sender: 'Sara Y.', tags: ['#bug', '#login'] },
  { subject: 'How much is the Pro plan?', sender: 'Tom L.', tags: ['#pricing'] },
  { subject: 'Cancel my subscription', sender: 'Jamie R.', tags: ['#cancellation'] },
];

const ROW_GAP = 40; // frames between row activations
const CARD_W = 760;

export const AutoTaggingMockup: React.FC<{ delayFrames?: number; contentStartFrame?: number }> = ({
  delayFrames = 0,
  contentStartFrame = 0,
}) => {
  const rawFrame = useCurrentFrame();
  const frame = rawFrame - delayFrames;
  const c = contentStartFrame;

  const cardOpacity = interpolate(frame, [0, 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cardTranslate = interpolate(frame, [0, 8], [12, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const rowAppear = (i: number) => i * ROW_GAP + c;
  const dotPulse = (i: number) => i * ROW_GAP + 18 + c;
  const chipsAppear = (i: number) => i * ROW_GAP + 26 + c;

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
          padding: '28px 32px',
          boxShadow: '0 12px 40px rgba(31, 42, 68, 0.12)',
          width: CARD_W,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 8,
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
            INBOX · LIVE
          </div>
          <div
            style={{
              fontFamily: brand.fonts.sans,
              fontSize: 14,
              color: '#8a8377',
              fontWeight: 600,
            }}
          >
            My AskAI · auto-tagging on
          </div>
        </div>

        {TICKETS.map((ticket, i) => {
          const rowOp = interpolate(frame, [rowAppear(i), rowAppear(i) + 12], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const rowY = interpolate(frame, [rowAppear(i), rowAppear(i) + 12], [10, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });

          // Dot pulse: scale up briefly then settle
          const dotScale = interpolate(
            frame,
            [dotPulse(i), dotPulse(i) + 6, dotPulse(i) + 16],
            [0.6, 1.4, 1],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
          );
          const dotHaloScale = interpolate(
            frame,
            [dotPulse(i), dotPulse(i) + 14],
            [0.8, 2.2],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
          );
          const dotHaloOp = interpolate(
            frame,
            [dotPulse(i), dotPulse(i) + 14],
            [0.5, 0],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
          );

          const chipsOp = interpolate(
            frame,
            [chipsAppear(i), chipsAppear(i) + 12],
            [0, 1],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
          );
          const chipsX = interpolate(
            frame,
            [chipsAppear(i), chipsAppear(i) + 14],
            [10, 0],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
          );

          return (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '14px 16px',
                borderRadius: 14,
                backgroundColor: '#FBF7EF',
                opacity: rowOp,
                transform: `translateY(${rowY}px)`,
              }}
            >
              {/* Pulse dot */}
              <div
                style={{
                  position: 'relative',
                  width: 14,
                  height: 14,
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: 999,
                    backgroundColor: brand.colors.vermilion,
                    transform: `scale(${dotHaloScale})`,
                    opacity: dotHaloOp,
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: 999,
                    backgroundColor: brand.colors.vermilion,
                    transform: `scale(${dotScale})`,
                  }}
                />
              </div>

              {/* Subject + sender */}
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                  minWidth: 0,
                }}
              >
                <div
                  style={{
                    fontFamily: brand.fonts.sans,
                    fontSize: 22,
                    fontWeight: 600,
                    color: brand.colors.ink,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {ticket.subject}
                </div>
                <div
                  style={{
                    fontFamily: brand.fonts.sans,
                    fontSize: 14,
                    color: '#8a8377',
                    fontWeight: 500,
                  }}
                >
                  {ticket.sender}
                </div>
              </div>

              {/* Chips + Auto pill */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  opacity: chipsOp,
                  transform: `translateX(${chipsX}px)`,
                }}
              >
                {ticket.tags.map((tag) => (
                  <div
                    key={tag}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 999,
                      border: `1.5px solid ${brand.colors.vermilion}`,
                      backgroundColor: brand.colors.paper,
                      color: brand.colors.vermilion,
                      fontFamily: brand.fonts.sans,
                      fontSize: 16,
                      fontWeight: 600,
                    }}
                  >
                    {tag}
                  </div>
                ))}
                <div
                  style={{
                    padding: '6px 10px',
                    borderRadius: 999,
                    backgroundColor: brand.colors.vermilion,
                    color: brand.colors.paper,
                    fontFamily: brand.fonts.sans,
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: 1,
                  }}
                >
                  AUTO
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
