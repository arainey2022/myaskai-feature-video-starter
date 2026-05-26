import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { brand } from '../../../brand';

// Branded SVG icons drawn in the vermilion palette — emoji-free per brand request.
const TriggerIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
    {/* Lightning bolt: simple, instantly readable for "trigger / fire when" */}
    <path
      d="M18 2 L7 18 H14 L12 30 L25 12 H18 L20 2 Z"
      fill={color}
      stroke={color}
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </svg>
);

const TestIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
    {/* Beaker / flask outline */}
    <path
      d="M11 3 H21 M13 3 V12 L7 25 a3 3 0 0 0 2.7 4 H22.3 a3 3 0 0 0 2.7 -4 L19 12 V3"
      stroke={color}
      strokeWidth="2.4"
      strokeLinejoin="round"
      strokeLinecap="round"
    />
    {/* Liquid */}
    <path
      d="M9 22 L23 22 L22.3 23.5 a3 3 0 0 1 -2.6 1.5 H12.3 a3 3 0 0 1 -2.6 -1.5 Z"
      fill={color}
    />
  </svg>
);

const HandoverIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
    {/* Two-person handoff: left avatar passes a pill to right avatar */}
    <circle cx="7" cy="9" r="3.2" stroke={color} strokeWidth="2.4" />
    <path
      d="M2 26 c0 -4 2.5 -7 5 -7 c2.5 0 5 3 5 7"
      stroke={color}
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <circle cx="25" cy="9" r="3.2" stroke={color} strokeWidth="2.4" />
    <path
      d="M20 26 c0 -4 2.5 -7 5 -7 c2.5 0 5 3 5 7"
      stroke={color}
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    {/* Arrow between them */}
    <path
      d="M13 14 H19 M17 12 L19 14 L17 16"
      stroke={color}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </svg>
);

const CARDS = [
  {
    Icon: TriggerIcon,
    title: 'Trigger',
    body: 'Runs only when your conditions are met.',
  },
  {
    Icon: TestIcon,
    title: 'Test mode',
    body: 'Try the workflow safely before it goes live.',
  },
  {
    Icon: HandoverIcon,
    title: 'Handover',
    body: 'Escalates the edge cases to your team.',
  },
];

export const TriggersCardsMockup: React.FC<{ delayFrames?: number; contentStartFrame?: number }> = ({ delayFrames = 0, contentStartFrame = 0 }) => {
  const rawFrame = useCurrentFrame();
  const frame = rawFrame - delayFrames;
  // Cards animate in immediately during the slide; dot motion waits for centring.
  const c = contentStartFrame;
  const TIMELINE = {
    card1In: 0,
    card2In: 8,
    card3In: 16,
    dot1: 60 + c,
    dot2: 90 + c,
    dot3: 120 + c,
  };

  const cardOp = (start: number) =>
    interpolate(frame, [start, start + 14], [0, 1], {
      extrapolateRight: 'clamp',
      extrapolateLeft: 'clamp',
    });
  const cardY = (start: number) =>
    interpolate(frame, [start, start + 14], [16, 0], {
      extrapolateRight: 'clamp',
      extrapolateLeft: 'clamp',
    });

  const dotProgress = (start: number) =>
    interpolate(frame, [start, start + 18], [0, 1], {
      extrapolateRight: 'clamp',
      extrapolateLeft: 'clamp',
    });

  const cardWidth = 275; // +25% over previous 220
  const gap = 30;
  const totalWidth = cardWidth * 3 + gap * 2; // 885
  const cardCenterX = (i: number) => cardWidth / 2 + i * (cardWidth + gap);

  // Dot moves continuously between card centres
  const dotX = (() => {
    if (frame < TIMELINE.dot1) return cardCenterX(0);
    if (frame < TIMELINE.dot2) {
      const p = dotProgress(TIMELINE.dot1);
      return cardCenterX(0) + (cardCenterX(1) - cardCenterX(0)) * p;
    }
    if (frame < TIMELINE.dot3) {
      const p = dotProgress(TIMELINE.dot2);
      return cardCenterX(1) + (cardCenterX(2) - cardCenterX(1)) * p;
    }
    return cardCenterX(2);
  })();

  // Soft vertical bob on the dot
  const dotY = 8 + Math.sin((frame / 12) * Math.PI) * 4;

  // Active card index — body text appears only on the selected card.
  // Before dot1, no card is "selected" yet so all bodies stay hidden.
  const activeIndex =
    frame >= TIMELINE.dot3 ? 2 : frame >= TIMELINE.dot2 ? 1 : frame >= TIMELINE.dot1 ? 0 : -1;

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div
        style={{
          position: 'relative',
          width: totalWidth,
          minHeight: 360,
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        {/* Cards row */}
        <div style={{ position: 'relative', display: 'flex', gap, justifyContent: 'center' }}>
          {/* Orange travelling dot above the cards */}
          <div
            style={{
              position: 'absolute',
              left: `calc(50% - ${totalWidth / 2}px + ${dotX}px - 8px)`,
              top: dotY,
              width: 16,
              height: 16,
              borderRadius: 999,
              backgroundColor: brand.colors.vermilion,
              boxShadow: `0 0 14px ${brand.colors.vermilion}`,
              opacity: frame >= TIMELINE.dot1 ? 1 : 0,
            }}
          />
          {CARDS.map((card, i) => {
            const start = i === 0 ? TIMELINE.card1In : i === 1 ? TIMELINE.card2In : TIMELINE.card3In;
            const isActive = i === activeIndex;
            // Body fades in only when this tile becomes the selected one
            const bodySelectedAt =
              i === 0 ? TIMELINE.dot1 : i === 1 ? TIMELINE.dot2 : TIMELINE.dot3;
            const bodyOpacity = interpolate(
              frame,
              [bodySelectedAt, bodySelectedAt + 12],
              [0, 1],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
            );
            const Icon = card.Icon;
            return (
              <div
                key={i}
                style={{
                  width: cardWidth,
                  opacity: cardOp(start),
                  transform: `translateY(${cardY(start)}px)`,
                  marginTop: 36,
                  backgroundColor: brand.colors.paper,
                  borderRadius: 20,
                  padding: '30px 28px',
                  boxShadow: isActive
                    ? `0 14px 40px rgba(230, 73, 23, 0.22)`
                    : '0 8px 24px rgba(31, 42, 68, 0.08)',
                  border: `2px solid ${isActive ? brand.colors.vermilion : '#E8E4DC'}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                  minHeight: 250,
                }}
              >
                <Icon size={45} color={brand.colors.vermilion} />
                <div
                  style={{
                    fontFamily: brand.fonts.sans,
                    fontSize: 28,
                    fontWeight: 700,
                    color: brand.colors.ink,
                  }}
                >
                  {card.title}
                </div>
                <div
                  style={{
                    fontFamily: brand.fonts.sans,
                    fontSize: 20,
                    color: '#5a544a',
                    lineHeight: 1.4,
                    opacity: bodyOpacity,
                  }}
                >
                  {card.body}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
