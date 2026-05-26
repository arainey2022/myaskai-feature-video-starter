import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { brand } from '../../../brand';
import { BrandSpark } from '../../BrandSpark';

// Each endpoint corresponds to a conversation stage. The agent says one short line
// before hitting the endpoint, then a confirmation line after the response returns.
type Stage = {
  endpoint: string;
  before: string; // agent message that appears as the call is made
  after: string; // agent message that appears once the response returns
};

const STAGES: Stage[] = [
  {
    endpoint: 'GET /customer',
    before: 'Looking up your account…',
    after: 'Confirmed: Premium plan since 2024.',
  },
  {
    endpoint: 'POST /cancel-subscription',
    before: 'Cancelling your Premium plan…',
    after: 'Done. You won’t be billed again.',
  },
  {
    endpoint: 'POST /confirm-email',
    before: 'Sending confirmation email…',
    after: 'Email on its way to you.',
  },
];

// Each stage gets a 80-frame slot relative to the contentStart base. Within each slot:
//   +0   : `before` message fades in
//   +14  : outbound dot starts travelling toward the endpoint
//   +44  : outbound arrives, endpoint highlights
//   +50  : response dot starts travelling back
//   +74  : response complete; `after` message replaces `before`
const STAGE_LEN = 80;
const SUB = {
  beforeAt: 0,
  outboundStart: 14,
  outboundEnd: 44,
  hit: 44,
  responseStart: 50,
  responseEnd: 74,
  afterAt: 74,
};

export const APIMockup: React.FC<{ delayFrames?: number; contentStartFrame?: number }> = ({ delayFrames = 0, contentStartFrame = 0 }) => {
  const rawFrame = useCurrentFrame();
  const frame = rawFrame - delayFrames;

  // Card entrance — anchored at 0 so it animates with the slide-in
  const cardOpacity = interpolate(frame, [0, 8], [0, 1], {
    extrapolateRight: 'clamp',
    extrapolateLeft: 'clamp',
  });
  const cardTranslate = interpolate(frame, [0, 8], [12, 0], {
    extrapolateRight: 'clamp',
    extrapolateLeft: 'clamp',
  });

  const c = contentStartFrame;
  const stageStart = (i: number) => c + i * STAGE_LEN;

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div
        style={{
          position: 'relative',
          opacity: cardOpacity,
          transform: `translateY(${cardTranslate}px)`,
          backgroundColor: brand.colors.paper,
          borderRadius: 16,
          padding: 36,
          boxShadow: '0 12px 40px rgba(31, 42, 68, 0.12)',
          width: 920,
          minHeight: 480,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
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
          AI · YOUR BACKEND
        </div>

        <div style={{ display: 'flex', gap: 32, flex: 1, minHeight: 360 }}>
          <BackendAnimation frame={frame} stageStart={stageStart} />
          <AgentChatPanel frame={frame} stageStart={stageStart} />
        </div>
      </div>
    </div>
  );
};

// -- Backend animation (left column) -----------------------------------------------

// Geometry for the SVG diagram. Origin is top-left of the SVG viewBox.
const W = 500;
const H = 260;
const SPARKLE_CX = 56;
const SPARKLE_CY = H / 2; // 130
const SPARKLE_RADIUS = 44;
const ENDPOINT_LEFT_X = 240;
const ENDPOINT_WIDTH = 240;
const ENDPOINT_HEIGHT = 60;
const ENDPOINT_GAP = 18;

const endpointCY = (i: number): number =>
  SPARKLE_CY + (i - 1) * (ENDPOINT_HEIGHT + ENDPOINT_GAP);

// Path from the sparkle's right edge into the left edge of endpoint i, using only
// horizontal and vertical segments. Top/bottom branches step out of the sparkle vertically
// then run horizontally; the middle branch is a single horizontal run.
function pathFor(i: number): { d: string; length: number; segments: { len: number; from: [number, number]; to: [number, number] }[] } {
  const startX = SPARKLE_CX + SPARKLE_RADIUS - 8; // start just inside the sparkle's right edge
  const startY = SPARKLE_CY;
  const targetY = endpointCY(i);
  const targetX = ENDPOINT_LEFT_X;

  if (i === 1) {
    // Middle: pure horizontal
    return {
      d: `M ${startX} ${startY} H ${targetX}`,
      length: targetX - startX,
      segments: [
        { len: targetX - startX, from: [startX, startY], to: [targetX, startY] },
      ],
    };
  }
  // Top (i=0) or bottom (i=2): step vertically from sparkle then horizontally to endpoint
  const verticalLen = Math.abs(targetY - startY);
  const horizontalLen = targetX - startX;
  return {
    d: `M ${startX} ${startY} V ${targetY} H ${targetX}`,
    length: verticalLen + horizontalLen,
    segments: [
      { len: verticalLen, from: [startX, startY], to: [startX, targetY] },
      { len: horizontalLen, from: [startX, targetY], to: [targetX, targetY] },
    ],
  };
}

// Find the (x,y) point at a given progress (0..1) along the multi-segment path.
function pointAtProgress(
  segments: { len: number; from: [number, number]; to: [number, number] }[],
  totalLength: number,
  progress: number,
): [number, number] {
  const target = progress * totalLength;
  let walked = 0;
  for (const s of segments) {
    if (walked + s.len >= target) {
      const local = (target - walked) / s.len;
      return [
        s.from[0] + (s.to[0] - s.from[0]) * local,
        s.from[1] + (s.to[1] - s.from[1]) * local,
      ];
    }
    walked += s.len;
  }
  const last = segments[segments.length - 1];
  return last.to;
}

const BackendAnimation: React.FC<{ frame: number; stageStart: (i: number) => number }> = ({
  frame,
  stageStart,
}) => {
  return (
    <div style={{ flex: '0 0 500px', position: 'relative', height: H, alignSelf: 'center' }}>
      {/* SVG with idle dotted paths + animated outbound (orange) and response (green) overlays */}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        {/* Idle dotted base paths */}
        {STAGES.map((_, i) => {
          const p = pathFor(i);
          return (
            <path
              key={`base-${i}`}
              d={p.d}
              stroke="#E8E4DC"
              strokeWidth={2}
              strokeDasharray="4 4"
              fill="none"
            />
          );
        })}

        {/* Outbound (orange) — drawn via stroke-dashoffset */}
        {STAGES.map((_, i) => {
          const start = stageStart(i);
          const progress = interpolate(
            frame,
            [start + SUB.outboundStart, start + SUB.outboundEnd],
            [0, 1],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
          );
          const p = pathFor(i);
          return (
            <path
              key={`out-${i}`}
              d={p.d}
              stroke={brand.colors.vermilion}
              strokeWidth={2.5}
              fill="none"
              strokeDasharray={p.length}
              strokeDashoffset={p.length * (1 - progress)}
            />
          );
        })}

        {/* Response (green) — drawn after outbound completes */}
        {STAGES.map((_, i) => {
          const start = stageStart(i);
          const progress = interpolate(
            frame,
            [start + SUB.responseStart, start + SUB.responseEnd],
            [0, 1],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
          );
          const p = pathFor(i);
          // The green stroke draws in reverse direction (endpoint → sparkle).
          // We achieve that by offsetting from the *negative* side.
          return (
            <path
              key={`res-${i}`}
              d={p.d}
              stroke="#5a8f60"
              strokeWidth={2.5}
              fill="none"
              strokeDasharray={p.length}
              strokeDashoffset={-p.length * (1 - progress)}
              opacity={progress > 0 ? 1 : 0}
              transform={`translate(0, 5)`}
            />
          );
        })}

        {/* Travelling outbound dot per stage */}
        {STAGES.map((_, i) => {
          const start = stageStart(i);
          const progress = interpolate(
            frame,
            [start + SUB.outboundStart, start + SUB.outboundEnd],
            [0, 1],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
          );
          const visible = progress > 0 && progress < 1;
          const p = pathFor(i);
          const [x, y] = pointAtProgress(p.segments, p.length, progress);
          return (
            <circle
              key={`outDot-${i}`}
              cx={x}
              cy={y}
              r={6}
              fill={brand.colors.vermilion}
              opacity={visible ? 1 : 0}
              style={{ filter: 'drop-shadow(0 0 6px rgba(230,73,23,0.8))' }}
            />
          );
        })}

        {/* Endpoint highlight rectangles (drawn here so they sit beneath the endpoint divs visually) */}
      </svg>

      {/* Sparkle orb (left, vertically centred) */}
      <div
        style={{
          position: 'absolute',
          left: SPARKLE_CX - SPARKLE_RADIUS,
          top: SPARKLE_CY - SPARKLE_RADIUS,
          width: SPARKLE_RADIUS * 2,
          height: SPARKLE_RADIUS * 2,
          borderRadius: 999,
          backgroundColor: brand.colors.cream,
          border: `2px solid ${brand.colors.vermilion}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <BrandSpark size={48} />
      </div>

      {/* Endpoints (stacked, right) */}
      {STAGES.map((s, i) => {
        const start = stageStart(i);
        const targetHighlight = interpolate(
          frame,
          [start + SUB.hit, start + SUB.hit + 6, start + SUB.responseEnd, start + SUB.responseEnd + 12],
          [0, 1, 1, 0.35],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
        );
        const baseOpacity = interpolate(
          frame,
          [stageStart(0) - 14, stageStart(0)],
          [0.55, 1],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
        );
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: ENDPOINT_LEFT_X,
              top: endpointCY(i) - ENDPOINT_HEIGHT / 2,
              width: ENDPOINT_WIDTH,
              height: ENDPOINT_HEIGHT,
              border: `1.5px solid ${brand.colors.vermilion}`,
              backgroundColor: `rgba(230, 73, 23, ${0.06 + targetHighlight * 0.18})`,
              borderRadius: 10,
              padding: '0 16px',
              display: 'flex',
              alignItems: 'center',
              fontFamily: brand.fonts.mono,
              fontSize: 16,
              color: brand.colors.ink,
              fontWeight: 600,
              opacity: baseOpacity,
              transform: `scale(${1 + targetHighlight * 0.025})`,
              transformOrigin: 'left center',
            }}
          >
            {s.endpoint}
          </div>
        );
      })}
    </div>
  );
};

// -- Agent chat panel (right column) -----------------------------------------------

const AgentChatPanel: React.FC<{ frame: number; stageStart: (i: number) => number }> = ({
  frame,
  stageStart,
}) => {
  const bubbles: { text: string; appearAt: number; tone: 'thinking' | 'result' }[] = [];
  STAGES.forEach((s, i) => {
    const start = stageStart(i);
    bubbles.push({ text: s.before, appearAt: start + SUB.beforeAt, tone: 'thinking' });
    bubbles.push({ text: s.after, appearAt: start + SUB.afterAt, tone: 'result' });
  });

  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        paddingLeft: 16,
        borderLeft: `1px solid #E8E4DC`,
        minWidth: 0,
      }}
    >
      <div
        style={{
          fontFamily: brand.fonts.sans,
          fontSize: 12,
          letterSpacing: 1.2,
          color: '#8a8377',
          fontWeight: 700,
          marginBottom: 4,
        }}
      >
        AGENT
      </div>
      {bubbles.map((b, i) => {
        const opacity = interpolate(frame, [b.appearAt, b.appearAt + 10], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        const y = interpolate(frame, [b.appearAt, b.appearAt + 12], [8, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        if (frame < b.appearAt) return null;
        const isResult = b.tone === 'result';
        return (
          <div
            key={i}
            style={{
              display: 'flex',
              gap: 8,
              alignItems: 'flex-start',
              opacity,
              transform: `translateY(${y}px)`,
            }}
          >
            <div style={{ paddingTop: 6, lineHeight: 0, flex: '0 0 auto' }}>
              <BrandSpark size={14} color={isResult ? '#5a8f60' : brand.colors.vermilion} />
            </div>
            <div
              style={{
                fontFamily: brand.fonts.sans,
                fontSize: 15,
                lineHeight: 1.4,
                color: brand.colors.ink,
                fontStyle: isResult ? 'normal' : 'italic',
                fontWeight: isResult ? 500 : 400,
              }}
            >
              {b.text}
            </div>
          </div>
        );
      })}
    </div>
  );
};
