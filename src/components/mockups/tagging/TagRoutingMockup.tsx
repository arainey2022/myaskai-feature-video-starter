import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { brand } from '../../../brand';

// SVG icons drawn in vermilion (no emojis per brand rules).
const SparkleIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
    <path
      d="M50 0 L58 35 L100 50 L58 65 L50 100 L42 65 L0 50 L42 35 Z"
      fill={color}
    />
  </svg>
);

const PersonIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
    <circle cx="16" cy="11" r="5" stroke={color} strokeWidth="2.4" />
    <path
      d="M5 27 c0 -6 5 -10 11 -10 c6 0 11 4 11 10"
      stroke={color}
      strokeWidth="2.4"
      strokeLinecap="round"
    />
  </svg>
);

const ROUTES = [
  {
    tag: '#shipping',
    destination: 'AI handles it',
    via: 'auto-reply',
    branch: 'ai' as const,
  },
  {
    tag: '#legal',
    destination: 'Send to human',
    via: 'priority queue',
    branch: 'human' as const,
  },
];

export const TagRoutingMockup: React.FC<{ delayFrames?: number; contentStartFrame?: number }> = ({
  delayFrames = 0,
  contentStartFrame = 0,
}) => {
  const rawFrame = useCurrentFrame();
  const frame = rawFrame - delayFrames;
  const c = contentStartFrame;

  const TIMELINE = {
    cardEnter: 0,
    chipsIn: 16 + c,
    arrow1Start: 36 + c,
    arrow1End: 60 + c,
    dest1In: 56 + c,
    arrow2Start: 86 + c,
    arrow2End: 110 + c,
    dest2In: 106 + c,
  };

  const cardOp = interpolate(frame, [0, 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cardY = interpolate(frame, [0, 8], [12, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const chipOp = (i: number) =>
    interpolate(
      frame,
      [TIMELINE.chipsIn + i * 8, TIMELINE.chipsIn + 14 + i * 8],
      [0, 1],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
    );
  const chipX = (i: number) =>
    interpolate(
      frame,
      [TIMELINE.chipsIn + i * 8, TIMELINE.chipsIn + 16 + i * 8],
      [-10, 0],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
    );

  const arrowProgress = (start: number, end: number) =>
    interpolate(frame, [start, end], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

  const destOp = (start: number) =>
    interpolate(frame, [start, start + 14], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  const destScale = (start: number) =>
    interpolate(frame, [start, start + 14], [0.92, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

  // SVG canvas geometry — chips on the left, arrows in the middle, destinations on the right.
  const W = 820;
  const H = 360;
  const chipX0 = 30;
  const chipY = (i: number) => (i === 0 ? 78 : 234);
  const destX0 = 520;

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
          opacity: cardOp,
          transform: `translateY(${cardY}px)`,
          backgroundColor: brand.colors.paper,
          borderRadius: 20,
          padding: '28px 32px',
          boxShadow: '0 12px 40px rgba(31, 42, 68, 0.12)',
          width: W + 64,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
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
            ROUTING · BY TAG
          </div>
          <div
            style={{
              fontFamily: brand.fonts.sans,
              fontSize: 14,
              color: '#8a8377',
              fontWeight: 600,
            }}
          >
            My AskAI · rules
          </div>
        </div>

        <div style={{ position: 'relative', width: W, height: H }}>
          {/* Arrows (SVG, behind chips/destinations) */}
          <svg
            width={W}
            height={H}
            viewBox={`0 0 ${W} ${H}`}
            style={{ position: 'absolute', inset: 0 }}
          >
            {ROUTES.map((route, i) => {
              const start = i === 0 ? TIMELINE.arrow1Start : TIMELINE.arrow2Start;
              const end = i === 0 ? TIMELINE.arrow1End : TIMELINE.arrow2End;
              const prog = arrowProgress(start, end);
              const startX = chipX0 + 200; // chip end
              const startY = chipY(i) + 28; // chip vertical centre
              const endX = destX0;
              const endY = chipY(i) + 28;
              // Path length for dashoffset (straight horizontal)
              const len = endX - startX;
              const stroke = route.branch === 'ai' ? brand.colors.vermilion : '#A8A095';
              return (
                <g key={i}>
                  <line
                    x1={startX}
                    y1={startY}
                    x2={endX}
                    y2={endY}
                    stroke={stroke}
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeDasharray={len}
                    strokeDashoffset={len * (1 - prog)}
                    opacity={prog > 0 ? 1 : 0}
                  />
                  {/* Arrowhead */}
                  {prog > 0.95 && (
                    <path
                      d={`M ${endX - 10} ${endY - 7} L ${endX} ${endY} L ${endX - 10} ${endY + 7}`}
                      stroke={stroke}
                      strokeWidth={3}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {/* Tag chips (left) */}
          {ROUTES.map((route, i) => (
            <div
              key={`chip-${i}`}
              style={{
                position: 'absolute',
                left: chipX0,
                top: chipY(i),
                opacity: chipOp(i),
                transform: `translateX(${chipX(i)}px)`,
                width: 200,
                padding: '14px 18px',
                borderRadius: 14,
                backgroundColor: brand.colors.paper,
                border: `2px solid ${brand.colors.vermilion}`,
                boxShadow: '0 6px 18px rgba(31, 42, 68, 0.08)',
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
              }}
            >
              <div
                style={{
                  fontFamily: brand.fonts.sans,
                  fontSize: 24,
                  fontWeight: 700,
                  color: brand.colors.vermilion,
                }}
              >
                {route.tag}
              </div>
              <div
                style={{
                  fontFamily: brand.fonts.sans,
                  fontSize: 13,
                  color: '#8a8377',
                  fontWeight: 500,
                }}
              >
                detected by AI
              </div>
            </div>
          ))}

          {/* Destination cards (right) */}
          {ROUTES.map((route, i) => {
            const start = i === 0 ? TIMELINE.dest1In : TIMELINE.dest2In;
            const isAI = route.branch === 'ai';
            return (
              <div
                key={`dest-${i}`}
                style={{
                  position: 'absolute',
                  left: destX0,
                  top: chipY(i) - 24,
                  width: 270,
                  opacity: destOp(start),
                  transform: `scale(${destScale(start)})`,
                  transformOrigin: 'left center',
                  padding: '18px 22px',
                  borderRadius: 16,
                  backgroundColor: isAI ? '#FFF4EE' : '#F4F0E8',
                  border: `2px solid ${isAI ? brand.colors.vermilion : '#C9C2B5'}`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                }}
              >
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 999,
                    backgroundColor: brand.colors.paper,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: isAI
                      ? `0 0 16px rgba(230, 73, 23, 0.35)`
                      : '0 4px 10px rgba(31,42,68,0.08)',
                    flexShrink: 0,
                  }}
                >
                  {isAI ? (
                    <SparkleIcon size={28} color={brand.colors.vermilion} />
                  ) : (
                    <PersonIcon size={30} color="#5a544a" />
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <div
                    style={{
                      fontFamily: brand.fonts.sans,
                      fontSize: 22,
                      fontWeight: 700,
                      color: brand.colors.ink,
                    }}
                  >
                    {route.destination}
                  </div>
                  <div
                    style={{
                      fontFamily: brand.fonts.sans,
                      fontSize: 14,
                      color: '#8a8377',
                      fontWeight: 500,
                    }}
                  >
                    {route.via}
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
