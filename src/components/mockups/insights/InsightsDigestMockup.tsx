import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { brand } from '../../../brand';

// Weekly digest card — sequential reveal of header, then a per-topic AI
// resolution table (so you can see at a glance where the agent is performing
// well and where it needs work), a summary line that calls out the weakest
// topic, and a "delivered every Monday" footer.

type Status = 'strong' | 'mid' | 'weak';
const RESOLUTION: { label: string; pct: number; status: Status }[] = [
  { label: 'Refund delays', pct: 32, status: 'weak' },
  { label: 'Subscription cancels', pct: 58, status: 'mid' },
  { label: 'Shipping confusion', pct: 74, status: 'mid' },
  { label: 'Login issues', pct: 87, status: 'strong' },
  { label: 'Discount enquiries', pct: 92, status: 'strong' },
];

const COLORS: Record<Status, string> = {
  strong: '#5a8f60',
  mid: '#C98A3D',
  weak: brand.colors.vermilion,
};
const LABELS: Record<Status, string> = {
  strong: 'Strong',
  mid: 'OK',
  weak: 'Needs work',
};

export const InsightsDigestMockup: React.FC<{
  delayFrames?: number;
  contentStartFrame?: number;
}> = ({ delayFrames = 0, contentStartFrame = 0 }) => {
  const rawFrame = useCurrentFrame();
  const frame = rawFrame - delayFrames;
  const c = contentStartFrame;

  const T = {
    cardEnter: 0,
    headerIn: 10 + c,
    tableLabelIn: 44 + c,
    row0In: 60 + c,
    row1In: 80 + c,
    row2In: 100 + c,
    row3In: 120 + c,
    row4In: 140 + c,
    summaryIn: 178 + c,
    footerIn: 218 + c,
  };

  const cardOp = interpolate(frame, [0, 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cardY = interpolate(frame, [0, 8], [12, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const fade = (start: number, dy = 8) => {
    const op = interpolate(frame, [start, start + 14], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const ty = interpolate(frame, [start, start + 14], [dy, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    return { opacity: op, transform: `translateY(${ty}px)` };
  };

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
          padding: '32px 36px',
          boxShadow: '0 12px 40px rgba(31, 42, 68, 0.12)',
          width: 820,
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        {/* Header */}
        <div style={fade(T.headerIn)}>
          <div
            style={{
              fontFamily: brand.fonts.sans,
              fontSize: 14,
              letterSpacing: 1.5,
              color: '#8a8377',
              fontWeight: 700,
              marginBottom: 6,
            }}
          >
            WEEKLY DIGEST · MAR 17
          </div>
          <div
            style={{
              fontFamily: brand.fonts.serif,
              fontStyle: 'italic',
              fontSize: 36,
              fontWeight: 600,
              color: brand.colors.ink,
              lineHeight: 1.2,
            }}
          >
            AI resolution by <span style={{ color: brand.colors.vermilion }}>topic</span>
          </div>
        </div>

        {/* Resolution table */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div
            style={{
              ...fade(T.tableLabelIn, 6),
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontFamily: brand.fonts.sans,
              fontSize: 13,
              letterSpacing: 1.2,
              color: '#8a8377',
              fontWeight: 700,
              padding: '0 4px 4px 4px',
              borderBottom: '1px solid #EFEAE0',
            }}
          >
            <div>TOPIC</div>
            <div style={{ display: 'flex', gap: 24 }}>
              <div>RESOLVED BY AI</div>
              <div style={{ width: 110, textAlign: 'right' }}>STATUS</div>
            </div>
          </div>

          {RESOLUTION.map((r, i) => {
            const start =
              i === 0
                ? T.row0In
                : i === 1
                  ? T.row1In
                  : i === 2
                    ? T.row2In
                    : i === 3
                      ? T.row3In
                      : T.row4In;
            const op = interpolate(frame, [start, start + 14], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const ty = interpolate(frame, [start, start + 14], [10, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const barProgress = interpolate(
              frame,
              [start + 8, start + 26],
              [0, r.pct / 100],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
            );

            const color = COLORS[r.status];

            return (
              <div
                key={r.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 18,
                  padding: '12px 14px',
                  borderRadius: 12,
                  backgroundColor: '#FBF7EF',
                  opacity: op,
                  transform: `translateY(${ty}px)`,
                }}
              >
                <div
                  style={{
                    flex: '0 0 240px',
                    fontFamily: brand.fonts.sans,
                    fontSize: 22,
                    fontWeight: 600,
                    color: brand.colors.ink,
                  }}
                >
                  {r.label}
                </div>

                <div
                  style={{
                    flex: 1,
                    height: 12,
                    borderRadius: 999,
                    backgroundColor: '#F2EBDB',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${barProgress * 100}%`,
                      height: '100%',
                      backgroundColor: color,
                      borderRadius: 999,
                    }}
                  />
                </div>

                <div
                  style={{
                    flex: '0 0 64px',
                    textAlign: 'right',
                    fontFamily: brand.fonts.sans,
                    fontSize: 22,
                    fontWeight: 700,
                    color: brand.colors.ink,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {r.pct}%
                </div>

                <div
                  style={{
                    flex: '0 0 110px',
                    display: 'flex',
                    justifyContent: 'flex-end',
                  }}
                >
                  <div
                    style={{
                      padding: '5px 10px',
                      borderRadius: 999,
                      border: `1.5px solid ${color}`,
                      color,
                      fontFamily: brand.fonts.sans,
                      fontSize: 13,
                      fontWeight: 700,
                      letterSpacing: 0.4,
                    }}
                  >
                    {LABELS[r.status]}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary callout */}
        <div
          style={{
            ...fade(T.summaryIn),
            fontFamily: brand.fonts.serif,
            fontStyle: 'italic',
            fontSize: 22,
            color: '#5a544a',
            lineHeight: 1.4,
            padding: '0 4px',
          }}
        >
          Refund delays need work — only 1 in 3 are resolved without a human.
        </div>

        {/* Footer */}
        <div
          style={{
            ...fade(T.footerIn),
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontFamily: brand.fonts.sans,
            fontSize: 14,
            color: '#8a8377',
            fontWeight: 500,
            paddingTop: 4,
            borderTop: '1px solid #EFEAE0',
          }}
        >
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: 999,
              backgroundColor: brand.colors.vermilion,
            }}
          />
          Delivered every Monday at 9am
        </div>
      </div>
    </div>
  );
};
