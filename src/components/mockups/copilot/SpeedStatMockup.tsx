import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { brand } from '../../../brand';

const BEFORE_SECONDS = 372; // 6m 12s
const AFTER_SECONDS = 54; //  0m 54s

const formatTime = (s: number) => {
  const m = Math.floor(s / 60);
  const sec = Math.max(0, Math.floor(s - m * 60));
  return `${m}m ${sec.toString().padStart(2, '0')}s`;
};

export const SpeedStatMockup: React.FC<{
  delayFrames?: number;
  contentStartFrame?: number;
}> = ({ delayFrames = 0, contentStartFrame = 0 }) => {
  const rawFrame = useCurrentFrame();
  const frame = rawFrame - delayFrames;
  const c = contentStartFrame;

  const T = {
    cardEnter: 0,
    header: 8 + c,
    beforeIn: 24 + c,
    arrowIn: 60 + c,
    afterIn: 80 + c,
    countdownStart: 90 + c,
    countdownEnd: 150 + c,
    barAnimateStart: 90 + c,
    barAnimateEnd: 150 + c,
    chipIn: 170 + c,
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

  const headerOpacity = interpolate(
    frame,
    [T.header, T.header + 12],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const beforeOpacity = interpolate(
    frame,
    [T.beforeIn, T.beforeIn + 14],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const beforeY = interpolate(
    frame,
    [T.beforeIn, T.beforeIn + 16],
    [12, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const arrowOpacity = interpolate(
    frame,
    [T.arrowIn, T.arrowIn + 12],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const arrowDash = interpolate(
    frame,
    [T.arrowIn, T.arrowIn + 24],
    [120, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const afterOpacity = interpolate(
    frame,
    [T.afterIn, T.afterIn + 14],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const afterY = interpolate(
    frame,
    [T.afterIn, T.afterIn + 16],
    [12, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  // Number ticker: counts down from BEFORE to AFTER
  const tickerSeconds = interpolate(
    frame,
    [T.countdownStart, T.countdownEnd],
    [BEFORE_SECONDS, AFTER_SECONDS],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  // Bar heights: before stays at full, after shrinks during animation.
  const BAR_MAX = 180;
  const BAR_MIN = (AFTER_SECONDS / BEFORE_SECONDS) * BAR_MAX; // ~26
  const afterBarHeight = interpolate(
    frame,
    [T.barAnimateStart, T.barAnimateEnd],
    [BAR_MAX, BAR_MIN],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const chipOpacity = interpolate(
    frame,
    [T.chipIn, T.chipIn + 14],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const chipScale = interpolate(
    frame,
    [T.chipIn, T.chipIn + 18],
    [0.85, 1],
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
          padding: 48,
          boxShadow: '0 12px 40px rgba(31, 42, 68, 0.12)',
          width: 820,
          minHeight: 540,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 28,
        }}
      >
        <div
          style={{
            opacity: headerOpacity,
            fontFamily: brand.fonts.sans,
            fontSize: 16,
            letterSpacing: 2,
            color: '#8a8377',
            fontWeight: 700,
          }}
        >
          AVERAGE HANDLE TIME
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            gap: 24,
          }}
        >
          {/* BEFORE block */}
          <StatBlock
            label="BEFORE"
            labelColor="#8a8377"
            value={formatTime(BEFORE_SECONDS)}
            valueColor="#8a8377"
            barHeight={BAR_MAX}
            barColor="#cfc4ad"
            opacity={beforeOpacity}
            translateY={beforeY}
          />

          {/* Arrow */}
          <svg
            width="120"
            height="40"
            viewBox="0 0 120 40"
            style={{
              opacity: arrowOpacity,
              flexShrink: 0,
              marginTop: 24,
            }}
          >
            <line
              x1="0"
              y1="20"
              x2="100"
              y2="20"
              stroke={brand.colors.vermilion}
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="120"
              strokeDashoffset={arrowDash}
            />
            <path
              d="M100 12 L116 20 L100 28 Z"
              fill={brand.colors.vermilion}
              opacity={arrowDash < 30 ? 1 : 0}
            />
          </svg>

          {/* AFTER block */}
          <StatBlock
            label="AFTER"
            labelColor={brand.colors.vermilion}
            value={formatTime(tickerSeconds)}
            valueColor={brand.colors.vermilion}
            barHeight={afterBarHeight}
            barColor={brand.colors.vermilion}
            opacity={afterOpacity}
            translateY={afterY}
            highlight
          />
        </div>

        {/* Speed chip */}
        <div
          style={{
            opacity: chipOpacity,
            transform: `scale(${chipScale})`,
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            padding: '16px 32px',
            borderRadius: 999,
            backgroundColor: brand.colors.vermilion,
            fontFamily: brand.fonts.serif,
            fontSize: 38,
            fontWeight: 600,
            color: brand.colors.paper,
            marginTop: 4,
          }}
        >
          <BoltIcon />
          6× faster
        </div>
      </div>
    </div>
  );
};

const StatBlock: React.FC<{
  label: string;
  labelColor: string;
  value: string;
  valueColor: string;
  barHeight: number;
  barColor: string;
  opacity: number;
  translateY: number;
  highlight?: boolean;
}> = ({
  label,
  labelColor,
  value,
  valueColor,
  barHeight,
  barColor,
  opacity,
  translateY,
  highlight,
}) => (
  <div
    style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 16,
      opacity,
      transform: `translateY(${translateY}px)`,
    }}
  >
    <div
      style={{
        fontFamily: brand.fonts.sans,
        fontSize: 14,
        letterSpacing: 1.5,
        color: labelColor,
        fontWeight: 700,
      }}
    >
      {label}
    </div>
    <div
      style={{
        fontFamily: brand.fonts.serif,
        fontSize: highlight ? 78 : 64,
        fontWeight: 600,
        color: valueColor,
        lineHeight: 1,
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {value}
    </div>
    <div
      style={{
        width: 110,
        height: 200,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          width: '100%',
          height: barHeight,
          borderRadius: 8,
          backgroundColor: barColor,
        }}
      />
    </div>
  </div>
);

const BoltIcon: React.FC = () => (
  <svg width="22" height="28" viewBox="0 0 24 28" fill="none">
    <path
      d="M14 1 L4 16 H11 L9 27 L20 11 H13 Z"
      fill={brand.colors.paper}
    />
  </svg>
);
