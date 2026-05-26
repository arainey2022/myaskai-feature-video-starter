import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { brand } from '../brand';
import { TextureOverlay } from './TextureOverlay';

export const RevealCard: React.FC<{
  featureLogo: string;
  featureName: string;
  toggleAnimatesAt?: number;
}> = ({ featureLogo, featureName, toggleAnimatesAt = 30 }) => {
  const frame = useCurrentFrame();

  // Card scale-in — starts at 1.275 and settles to 1.5 (50% bigger than original)
  const cardScale = interpolate(frame, [0, 15], [1.275, 1.5], {
    extrapolateRight: 'clamp',
    extrapolateLeft: 'clamp',
  });
  const cardOpacity = interpolate(frame, [0, 12], [0, 1], {
    extrapolateRight: 'clamp',
  });
  // Fade the card out at the tail (frames 60–72), then hold ~0.25s on vermilion before next scene
  const exitOpacity = interpolate(frame, [60, 72], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Toggle animation
  const toggleProgress = interpolate(
    frame,
    [toggleAnimatesAt, toggleAnimatesAt + 12],
    [0, 1],
    { extrapolateRight: 'clamp', extrapolateLeft: 'clamp' },
  );

  const logoSrc = featureLogo.replace(/^\/public\//, '');

  return (
    <AbsoluteFill
      style={{
        backgroundColor: brand.colors.vermilion,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <TextureOverlay variant="red" />

      <div
        style={{
          opacity: cardOpacity * exitOpacity,
          transform: `scale(${cardScale})`,
          backgroundColor: brand.colors.paper,
          borderRadius: 32,
          padding: '60px 80px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 32,
          boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
        }}
      >
        <Img
          src={staticFile(logoSrc)}
          style={{ width: 120, height: 120, borderRadius: 24 }}
        />

        <div
          style={{
            fontFamily: brand.fonts.sans,
            fontSize: 32,
            fontWeight: 600,
            color: brand.colors.ink,
          }}
        >
          {featureName}
        </div>

        {/* iOS-style toggle */}
        <div
          style={{
            width: 80,
            height: 44,
            borderRadius: 22,
            backgroundColor: interpolateColor(toggleProgress),
            position: 'relative',
            transition: 'none',
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: '#FFFFFF',
              position: 'absolute',
              top: 4,
              left: 4 + toggleProgress * 36,
              boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

function interpolateColor(t: number): string {
  const r = Math.round(200 + t * (230 - 200));
  const g = Math.round(200 + t * (73 - 200));
  const b = Math.round(200 + t * (23 - 200));
  return `rgb(${r},${g},${b})`;
}
