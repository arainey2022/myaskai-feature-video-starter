import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { brand } from '../../../brand';

const SOP_LINES = [
  '1. Verify the customer’s identity',
  '2. Check the cancellation is eligible',
  '3. Cancel the plan and confirm by email',
];

const PILLS = ['Verify customer', 'Check eligibility', 'Cancel & confirm'];

export const SOPMockup: React.FC<{ delayFrames?: number; contentStartFrame?: number }> = ({ delayFrames = 0, contentStartFrame = 0 }) => {
  const rawFrame = useCurrentFrame();
  const frame = rawFrame - delayFrames;
  const c = contentStartFrame;
  const TIMELINE = {
    cardEnter: 0,
    line1: 18 + c,
    line2: 32 + c,
    line3: 46 + c,
    beamStart: 70 + c,
    beamEnd: 110 + c,
    morph: 110 + c,
    pillsIn: 122 + c,
    linesIn: 138 + c,
    pulse1: 168 + c,
    pulse2: 188 + c,
    pulse3: 208 + c,
  };

  const cardOpacity = interpolate(frame, [TIMELINE.cardEnter, TIMELINE.cardEnter + 8], [0, 1], {
    extrapolateRight: 'clamp',
    extrapolateLeft: 'clamp',
  });
  const cardTranslate = interpolate(frame, [TIMELINE.cardEnter, TIMELINE.cardEnter + 8], [12, 0], {
    extrapolateRight: 'clamp',
    extrapolateLeft: 'clamp',
  });

  // SOP bullet line opacities — appear in sequence then fade out as the morph begins
  const lineOpacity = (start: number) =>
    interpolate(
      frame,
      [start, start + 8, TIMELINE.morph - 4, TIMELINE.morph + 8],
      [0, 1, 1, 0],
      { extrapolateRight: 'clamp', extrapolateLeft: 'clamp' },
    );

  // Beam scans top → bottom across the card while the lines are still visible
  const beamY = interpolate(frame, [TIMELINE.beamStart, TIMELINE.beamEnd], [-40, 360], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const beamOpacity = interpolate(
    frame,
    [TIMELINE.beamStart, TIMELINE.beamStart + 6, TIMELINE.beamEnd - 6, TIMELINE.beamEnd],
    [0, 0.7, 0.7, 0],
    { extrapolateRight: 'clamp', extrapolateLeft: 'clamp' },
  );

  // After the morph, the SOP card region shrinks to make space for pills
  const pillsOpacity = interpolate(frame, [TIMELINE.pillsIn, TIMELINE.pillsIn + 12], [0, 1], {
    extrapolateRight: 'clamp',
    extrapolateLeft: 'clamp',
  });
  const pillsTranslate = interpolate(frame, [TIMELINE.pillsIn, TIMELINE.pillsIn + 14], [10, 0], {
    extrapolateRight: 'clamp',
    extrapolateLeft: 'clamp',
  });

  // Connector line draws across after pills appear
  const lineProgress = interpolate(frame, [TIMELINE.linesIn, TIMELINE.linesIn + 18], [0, 1], {
    extrapolateRight: 'clamp',
    extrapolateLeft: 'clamp',
  });

  // Pulse ring per-pill — short bloom that fades
  const pulse = (start: number) =>
    interpolate(frame, [start, start + 12, start + 24], [0, 1, 0], {
      extrapolateRight: 'clamp',
      extrapolateLeft: 'clamp',
    });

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
          width: 860,
          minHeight: 240,
          display: 'flex',
          flexDirection: 'column',
          gap: 22,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            fontFamily: brand.fonts.sans,
            fontSize: 16,
            letterSpacing: 1.5,
            color: '#8a8377',
            fontWeight: 700,
          }}
        >
          SOP · CANCEL SUBSCRIPTION
        </div>

        {/* SOP bullet lines (visible during scan, fade out at morph) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {SOP_LINES.map((line, i) => {
            const start = i === 0 ? TIMELINE.line1 : i === 1 ? TIMELINE.line2 : TIMELINE.line3;
            return (
              <div
                key={i}
                style={{
                  opacity: lineOpacity(start),
                  fontFamily: brand.fonts.sans,
                  fontSize: 28,
                  color: brand.colors.ink,
                  lineHeight: 1.4,
                }}
              >
                {line}
              </div>
            );
          })}
        </div>

        {/* Scanning beam */}
        {frame >= TIMELINE.beamStart && frame <= TIMELINE.beamEnd && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: beamY,
              height: 6,
              background: `linear-gradient(180deg, transparent 0%, ${brand.colors.vermilion} 50%, transparent 100%)`,
              opacity: beamOpacity,
              filter: 'blur(2px)',
              pointerEvents: 'none',
            }}
          />
        )}

        {/* Pill flow */}
        {frame >= TIMELINE.pillsIn && (
          <div
            style={{
              position: 'absolute',
              left: 36,
              right: 36,
              top: 140,
              opacity: pillsOpacity,
              transform: `translateY(${pillsTranslate}px)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
            }}
          >
            {PILLS.map((label, i) => {
              const pulseStart = i === 0 ? TIMELINE.pulse1 : i === 1 ? TIMELINE.pulse2 : TIMELINE.pulse3;
              const ringOp = pulse(pulseStart);
              return (
                <React.Fragment key={i}>
                  <div
                    style={{
                      position: 'relative',
                      flex: '0 0 auto',
                      backgroundColor: brand.colors.cream,
                      border: `2px solid ${brand.colors.vermilion}`,
                      borderRadius: 999,
                      padding: '14px 22px',
                      fontFamily: brand.fonts.sans,
                      fontSize: 20,
                      fontWeight: 600,
                      color: brand.colors.ink,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {label}
                    {/* pulse ring */}
                    <div
                      style={{
                        position: 'absolute',
                        inset: -6,
                        borderRadius: 999,
                        border: `3px solid ${brand.colors.vermilion}`,
                        opacity: ringOp * 0.6,
                        transform: `scale(${1 + ringOp * 0.15})`,
                        pointerEvents: 'none',
                      }}
                    />
                  </div>
                  {i < PILLS.length - 1 && (
                    <div
                      style={{
                        flex: 1,
                        height: 2,
                        background: `linear-gradient(90deg, ${brand.colors.vermilion} ${lineProgress * 100}%, #E8E4DC ${lineProgress * 100}%)`,
                        position: 'relative',
                      }}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
};
