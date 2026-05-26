import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { brand } from '../../../brand';

// "Top topics, ranked by volume" — a card with a live counter that ticks up to
// 2,341 conversations analyzed. While the counter ticks, a stack of real
// ticket lines streams past behind a scan beam (suggesting the AI is reading
// each one). Then the inbox fades out and the 5 topic rows fade in one-by-one
// with a volume count and a trend arrow. The top row (Refund delays) pulses
// at the end to draw the eye to the biggest mover.

type Trend = 'up' | 'down' | 'flat';
const TOPICS: { label: string; count: number; delta: string; trend: Trend }[] = [
  { label: 'Refund delays', count: 142, delta: '+38%', trend: 'up' },
  { label: 'Login issues', count: 98, delta: '+2%', trend: 'flat' },
  { label: 'Subscription cancels', count: 76, delta: '-8%', trend: 'down' },
  { label: 'Shipping confusion', count: 54, delta: '+12%', trend: 'up' },
  { label: 'Discount enquiries', count: 42, delta: '+1%', trend: 'flat' },
];

// Ticket lines that stream past the scan beam — feels like real inbox content.
const SCAN_TICKETS: { subject: string; sender: string }[] = [
  { subject: "Where's my refund? It's been 12 days", sender: 'Anna K.' },
  { subject: 'Tracking still says "in transit" since Mon', sender: 'Mark P.' },
  { subject: "Can't log in — reset email never arrives", sender: 'Sara Y.' },
  { subject: 'Charged twice for the Pro plan', sender: 'Tom L.' },
  { subject: 'Cancel my subscription before renewal', sender: 'Jamie R.' },
  { subject: 'Discount code SPRING25 not applying', sender: 'Lina F.' },
  { subject: 'My order arrived damaged', sender: 'Owen B.' },
  { subject: 'How do I change my billing email?', sender: 'Priya S.' },
  { subject: 'Refund still pending after 2 weeks', sender: 'Diego A.' },
  { subject: "Login button doesn't work on Safari", sender: 'Ren H.' },
  { subject: 'Wrong size delivered — need exchange', sender: 'Mia C.' },
  { subject: 'When will my order ship?', sender: 'Felix W.' },
];

const TOTAL = 2341;
const CARD_W = 820;
const ROW_GAP = 28; // frames between row reveals
const TICKET_ROW_H = 44;
const TICKETS_VISIBLE = 5;
const VIEWPORT_H = TICKET_ROW_H * TICKETS_VISIBLE; // 220

export const InsightsThemesMockup: React.FC<{
  delayFrames?: number;
  contentStartFrame?: number;
}> = ({ delayFrames = 0, contentStartFrame = 0 }) => {
  const rawFrame = useCurrentFrame();
  const frame = rawFrame - delayFrames;
  const c = contentStartFrame;

  const TIMELINE = {
    cardEnter: 0,
    counterStart: 8 + c,
    counterEnd: 60 + c,
    scanStart: 8 + c,
    scanEnd: 90 + c,
    inboxFadeOut: 90 + c,
    rowsStart: 100 + c,
    spikePulse: 100 + c + ROW_GAP * 5 + 14,
  };

  const cardOp = interpolate(frame, [0, 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cardY = interpolate(frame, [0, 8], [12, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Counter ticks up
  const counterProgress = interpolate(
    frame,
    [TIMELINE.counterStart, TIMELINE.counterEnd],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const counterValue = Math.floor(counterProgress * TOTAL);

  // Streaming inbox — tickets scroll up past the scan beam.
  // Each ticket spends ~14 frames being highlighted as the beam passes through it.
  const scrollProgress = interpolate(
    frame,
    [TIMELINE.scanStart, TIMELINE.scanEnd],
    [0, SCAN_TICKETS.length - TICKETS_VISIBLE],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const scrollY = scrollProgress * TICKET_ROW_H;

  // Beam sits roughly in the middle of the viewport, slightly oscillating.
  const beamY = VIEWPORT_H * 0.45 + Math.sin((frame - TIMELINE.scanStart) * 0.18) * 18;
  const beamOpacity = interpolate(
    frame,
    [TIMELINE.scanStart, TIMELINE.scanStart + 8, TIMELINE.scanEnd - 6, TIMELINE.scanEnd],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const inboxOp = interpolate(
    frame,
    [TIMELINE.scanStart, TIMELINE.scanStart + 8, TIMELINE.inboxFadeOut, TIMELINE.inboxFadeOut + 10],
    [0, 1, 1, 0],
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
          opacity: cardOp,
          transform: `translateY(${cardY}px)`,
          backgroundColor: brand.colors.paper,
          borderRadius: 20,
          padding: '28px 32px',
          boxShadow: '0 12px 40px rgba(31, 42, 68, 0.12)',
          width: CARD_W,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          overflow: 'hidden',
        }}
      >
        {/* Header */}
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
            TOP TOPICS · LAST 7 DAYS
          </div>
          <div
            style={{
              fontFamily: brand.fonts.sans,
              fontSize: 14,
              color: '#8a8377',
              fontWeight: 600,
            }}
          >
            My AskAI · Insights
          </div>
        </div>

        {/* Live counter row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            gap: 12,
            paddingBottom: 6,
            borderBottom: '1px solid #EFEAE0',
          }}
        >
          <div
            style={{
              fontFamily: brand.fonts.serif,
              fontStyle: 'italic',
              fontSize: 44,
              fontWeight: 600,
              color: brand.colors.ink,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {counterValue.toLocaleString()}
          </div>
          <div
            style={{
              fontFamily: brand.fonts.sans,
              fontSize: 18,
              color: '#5a544a',
              fontWeight: 500,
            }}
          >
            conversations analyzed
          </div>
        </div>

        {/* Stage area — fixed height, holds either the streaming inbox or the topic rows */}
        <div
          style={{
            position: 'relative',
            height: VIEWPORT_H + 60,
            marginTop: 4,
          }}
        >
          {/* Streaming inbox */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              opacity: inboxOp,
              overflow: 'hidden',
              borderRadius: 10,
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: -scrollY,
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {SCAN_TICKETS.map((t, i) => {
                // Determine if this row is currently within the beam band.
                const rowCentreY = i * TICKET_ROW_H + TICKET_ROW_H / 2 - scrollY;
                const distFromBeam = Math.abs(rowCentreY - beamY);
                const beamProx = Math.max(0, 1 - distFromBeam / 30); // 0..1
                return (
                  <div
                    key={i}
                    style={{
                      height: TICKET_ROW_H,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: '0 14px',
                      fontFamily: brand.fonts.sans,
                    }}
                  >
                    <div
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: 999,
                        backgroundColor: brand.colors.vermilion,
                        opacity: 0.3 + beamProx * 0.7,
                        flexShrink: 0,
                      }}
                    />
                    <div
                      style={{
                        flex: 1,
                        fontSize: 18,
                        fontWeight: 600,
                        color: brand.colors.ink,
                        opacity: 0.45 + beamProx * 0.55,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {t.subject}
                    </div>
                    <div
                      style={{
                        flex: '0 0 90px',
                        textAlign: 'right',
                        fontSize: 14,
                        color: '#8a8377',
                        fontWeight: 500,
                        opacity: 0.45 + beamProx * 0.4,
                      }}
                    >
                      {t.sender}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Scan beam (vermilion glow) */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: beamY - 22,
                height: 44,
                background:
                  'linear-gradient(180deg, rgba(230,73,23,0) 0%, rgba(230,73,23,0.22) 50%, rgba(230,73,23,0) 100%)',
                opacity: beamOpacity,
                pointerEvents: 'none',
              }}
            />
            {/* Beam centre line */}
            <div
              style={{
                position: 'absolute',
                left: 8,
                right: 8,
                top: beamY,
                height: 2,
                backgroundColor: brand.colors.vermilion,
                opacity: beamOpacity * 0.35,
                pointerEvents: 'none',
              }}
            />

            {/* Top + bottom fade masks so tickets fade in/out at the viewport edges */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 0,
                height: 28,
                background:
                  'linear-gradient(180deg, rgba(255,255,255,1), rgba(255,255,255,0))',
                pointerEvents: 'none',
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                height: 28,
                background:
                  'linear-gradient(0deg, rgba(255,255,255,1), rgba(255,255,255,0))',
                pointerEvents: 'none',
              }}
            />
          </div>

          {/* Topic rows */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            {TOPICS.map((t, i) => {
              const start = TIMELINE.rowsStart + i * ROW_GAP;
              const op = interpolate(frame, [start, start + 14], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
              const ty = interpolate(frame, [start, start + 14], [10, 0], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });

              const isSpike = i === 0;
              const pulseScale = isSpike
                ? interpolate(
                    frame,
                    [TIMELINE.spikePulse, TIMELINE.spikePulse + 8, TIMELINE.spikePulse + 22],
                    [1, 1.025, 1],
                    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
                  )
                : 1;
              const pulseBorderOp = isSpike
                ? interpolate(
                    frame,
                    [TIMELINE.spikePulse, TIMELINE.spikePulse + 10, TIMELINE.spikePulse + 30],
                    [0, 1, 1],
                    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
                  )
                : 0;

              const maxCount = TOPICS[0].count;
              const barProgress = interpolate(
                frame,
                [start + 8, start + 26],
                [0, t.count / maxCount],
                { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
              );

              const trendColor =
                t.trend === 'up'
                  ? brand.colors.vermilion
                  : t.trend === 'down'
                    ? '#5a8f60'
                    : '#8a8377';
              const trendGlyph = t.trend === 'up' ? '↑' : t.trend === 'down' ? '↓' : '→';

              return (
                <div
                  key={t.label}
                  style={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    padding: '14px 18px',
                    borderRadius: 14,
                    backgroundColor: '#FBF7EF',
                    border: `2px solid rgba(230,73,23,${pulseBorderOp * 0.55})`,
                    opacity: op,
                    transform: `translateY(${ty}px) scale(${pulseScale})`,
                    transformOrigin: 'left center',
                  }}
                >
                  <div
                    style={{
                      flex: '0 0 280px',
                      fontFamily: brand.fonts.sans,
                      fontSize: 22,
                      fontWeight: 600,
                      color: brand.colors.ink,
                    }}
                  >
                    {t.label}
                  </div>

                  <div
                    style={{
                      flex: 1,
                      height: 14,
                      borderRadius: 999,
                      backgroundColor: '#F2EBDB',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${barProgress * 100}%`,
                        height: '100%',
                        backgroundColor: brand.colors.vermilion,
                        borderRadius: 999,
                      }}
                    />
                  </div>

                  <div
                    style={{
                      flex: '0 0 80px',
                      textAlign: 'right',
                      fontFamily: brand.fonts.sans,
                      fontSize: 22,
                      fontWeight: 700,
                      color: brand.colors.ink,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {t.count}
                  </div>

                  <div
                    style={{
                      flex: '0 0 88px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'flex-end',
                      gap: 4,
                      fontFamily: brand.fonts.sans,
                      fontSize: 16,
                      fontWeight: 700,
                      color: trendColor,
                    }}
                  >
                    <span>{trendGlyph}</span>
                    <span>{t.delta}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
