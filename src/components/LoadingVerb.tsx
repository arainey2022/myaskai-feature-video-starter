import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { brand } from '../brand';
import { BrandSpark } from './BrandSpark';

export const LoadingVerb: React.FC<{
  verb: string;
  durationInFrames: number;
  zoomExit?: boolean;
  pulse?: boolean;
}> = ({ verb, durationInFrames, zoomExit = false, pulse = false }) => {
  const frame = useCurrentFrame();

  // Content fades in, background is always visible
  const contentOpacity = interpolate(frame, [0, 6], [0, 1], {
    extrapolateRight: 'clamp',
  });

  // Slow rotation for the sparkle (50% faster: 90deg → 135deg over duration)
  const rotation = interpolate(frame, [0, durationInFrames], [0, 135], {
    extrapolateRight: 'clamp',
  });

  // Optional thinking pulse on the verb text
  const pulsePeriod = 36; // 1.2s sine cycle
  const pulseOpacity = pulse
    ? 0.4 + 0.6 * (Math.sin((frame * 2 * Math.PI) / pulsePeriod - Math.PI / 2) + 1) / 2
    : 1;

  // Zoom-in exit: scale up in last 9 frames
  const exitStart = durationInFrames - 9;
  const exitScale = zoomExit
    ? interpolate(frame, [exitStart, durationInFrames], [1, 1.3], {
        extrapolateRight: 'clamp',
        extrapolateLeft: 'clamp',
      })
    : 1;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: brand.colors.cream,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 24,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 24,
          opacity: contentOpacity,
          transform: `scale(${exitScale})`,
        }}
      >
        <BrandSpark size={80} rotation={rotation} />
        <div
          style={{
            fontFamily: brand.fonts.serif,
            fontStyle: 'italic',
            fontSize: 63,
            fontWeight: 400,
            color: brand.colors.ink,
            opacity: pulseOpacity,
          }}
        >
          {/* Strip any *word* markup — verbs render as plain italic, no bold emphasis. */}
          {verb.replace(/\*/g, '')}
        </div>
      </div>
    </AbsoluteFill>
  );
};
