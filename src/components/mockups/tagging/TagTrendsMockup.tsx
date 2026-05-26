import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { brand } from '../../../brand';

// 8 weeks, 5 stacked categories. Shipping spikes at W6–W7.
const WEEKS = 8;
const SERIES = [
  { key: 'bug', label: '#bug', color: '#FBD6C9', values: [3, 4, 3, 4, 4, 5, 5, 6] },
  { key: 'pricing', label: '#pricing', color: '#F8B49C', values: [4, 5, 4, 5, 5, 6, 6, 7] },
  { key: 'login', label: '#login', color: '#F5916F', values: [6, 7, 6, 8, 7, 9, 8, 9] },
  { key: 'refund', label: '#refund', color: '#F26B3F', values: [8, 9, 7, 10, 9, 11, 10, 11] },
  { key: 'shipping', label: '#shipping', color: brand.colors.vermilion, values: [5, 6, 5, 7, 6, 18, 22, 19] },
];

export const TagTrendsMockup: React.FC<{ delayFrames?: number; contentStartFrame?: number }> = ({
  delayFrames = 0,
  contentStartFrame = 0,
}) => {
  const rawFrame = useCurrentFrame();
  const frame = rawFrame - delayFrames;
  const c = contentStartFrame;

  const TIMELINE = {
    cardEnter: 0,
    axesIn: 8 + c,
    drawStart: 24 + c,
    drawEnd: 24 + c + 90,
    flagIn: 24 + c + 80,
  };

  const cardOp = interpolate(frame, [0, 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cardY = interpolate(frame, [0, 8], [12, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const axesOpacity = interpolate(
    frame,
    [TIMELINE.axesIn, TIMELINE.axesIn + 14],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const drawProgress = interpolate(
    frame,
    [TIMELINE.drawStart, TIMELINE.drawEnd],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const flagOp = interpolate(
    frame,
    [TIMELINE.flagIn, TIMELINE.flagIn + 14],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const flagY = interpolate(
    frame,
    [TIMELINE.flagIn, TIMELINE.flagIn + 16],
    [10, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  // Geometry
  const W = 820;
  const H = 380;
  const PAD_L = 60;
  const PAD_R = 40;
  const PAD_T = 30;
  const PAD_B = 50;
  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_T - PAD_B;

  // Find max stacked total to scale Y
  const totals: number[] = [];
  for (let w = 0; w < WEEKS; w++) {
    let t = 0;
    for (const s of SERIES) t += s.values[w];
    totals.push(t);
  }
  const yMax = Math.max(...totals) * 1.05;

  const x = (week: number) => PAD_L + (week / (WEEKS - 1)) * plotW;
  const y = (val: number) => PAD_T + (1 - val / yMax) * plotH;

  // Build polygons per series (stacked). cumBelow[w] is the cumulative total of series rendered before this one.
  const cumBelow: number[] = new Array(WEEKS).fill(0);
  const polygons = SERIES.map((s) => {
    const topPoints: string[] = [];
    const bottomPoints: string[] = [];
    for (let w = 0; w < WEEKS; w++) {
      const top = cumBelow[w] + s.values[w];
      topPoints.push(`${x(w)},${y(top)}`);
      bottomPoints.unshift(`${x(w)},${y(cumBelow[w])}`);
    }
    // Update cumBelow for next series
    for (let w = 0; w < WEEKS; w++) cumBelow[w] += s.values[w];
    return {
      ...s,
      points: [...topPoints, ...bottomPoints].join(' '),
    };
  });

  // Y-axis ticks
  const yTicks = [0, 25, 50, 75];

  // Shipping spike anchor (W6, index 5) — top of shipping at that week
  // Compute cumulative through to top of shipping at W6
  const spikeIndex = 6; // W7
  let spikeTop = 0;
  for (const s of SERIES) spikeTop += s.values[spikeIndex];
  const flagAnchorX = x(spikeIndex);
  const flagAnchorY = y(spikeTop);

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
            TAG VOLUME · LAST 8 WEEKS
          </div>
          <div
            style={{
              fontFamily: brand.fonts.sans,
              fontSize: 14,
              color: '#8a8377',
              fontWeight: 600,
            }}
          >
            My AskAI · live trends
          </div>
        </div>

        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          {/* Grid + axis labels */}
          <g opacity={axesOpacity}>
            {yTicks.map((t) => (
              <g key={t}>
                <line
                  x1={PAD_L}
                  x2={W - PAD_R}
                  y1={y(t)}
                  y2={y(t)}
                  stroke="#EFEAE0"
                  strokeWidth={1}
                />
                <text
                  x={PAD_L - 12}
                  y={y(t) + 4}
                  fontFamily={brand.fonts.sans}
                  fontSize={13}
                  fill="#8a8377"
                  textAnchor="end"
                >
                  {t}
                </text>
              </g>
            ))}
            {Array.from({ length: WEEKS }).map((_, w) => (
              <text
                key={w}
                x={x(w)}
                y={H - PAD_B + 22}
                fontFamily={brand.fonts.sans}
                fontSize={13}
                fill="#8a8377"
                textAnchor="middle"
              >
                W{w + 1}
              </text>
            ))}
            <line
              x1={PAD_L}
              x2={W - PAD_R}
              y1={H - PAD_B}
              y2={H - PAD_B}
              stroke="#D7D2C7"
              strokeWidth={1.5}
            />
          </g>

          {/* Stacked area polygons, clipped left→right */}
          <defs>
            <clipPath id="trends-clip">
              <rect
                x={PAD_L}
                y={PAD_T}
                width={plotW * drawProgress}
                height={plotH}
              />
            </clipPath>
          </defs>
          {polygons.map((p) => (
            <polygon
              key={p.key}
              points={p.points}
              fill={p.color}
              clipPath="url(#trends-clip)"
              opacity={p.key === 'shipping' ? 1 : 0.92}
            />
          ))}

          {/* Spike marker dot */}
          <circle
            cx={flagAnchorX}
            cy={flagAnchorY}
            r={drawProgress > 0.85 ? 6 : 0}
            fill={brand.colors.vermilion}
            stroke={brand.colors.paper}
            strokeWidth={2}
          />
        </svg>

        {/* Spike flag callout */}
        <div
          style={{
            position: 'absolute',
            left: 32 + flagAnchorX - 90,
            top: 28 + 14 + flagAnchorY - 70,
            opacity: flagOp,
            transform: `translateY(${flagY}px)`,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 12px',
            borderRadius: 10,
            backgroundColor: brand.colors.navy,
            color: brand.colors.paper,
            fontFamily: brand.fonts.sans,
            fontSize: 14,
            fontWeight: 600,
            boxShadow: '0 8px 24px rgba(31, 42, 68, 0.25)',
            whiteSpace: 'nowrap',
          }}
        >
          <span style={{ color: brand.colors.vermilion, fontWeight: 700 }}>
            ↑ #shipping
          </span>
          <span style={{ opacity: 0.85 }}>spotted</span>
        </div>

        {/* Legend */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 18,
            marginTop: 4,
            opacity: axesOpacity,
          }}
        >
          {[...SERIES].reverse().map((s) => (
            <div
              key={s.key}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontFamily: brand.fonts.sans,
                fontSize: 14,
                color: '#5a544a',
                fontWeight: 500,
              }}
            >
              <div
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 4,
                  backgroundColor: s.color,
                }}
              />
              {s.label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
