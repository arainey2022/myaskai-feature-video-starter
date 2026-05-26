import React from 'react';
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { brand } from '../brand';
import { motion } from '../spec';
import { TitleBeat } from './TitleBeat';
import { TextureOverlay } from './TextureOverlay';

export const EndCard: React.FC<{
  tagline: string;
  subBrand?: string;
}> = ({ tagline, subBrand }) => {
  const { endTagline, endLockup } = motion.hold;

  return (
    <>
      {/* Beat 1: Tagline on cream */}
      <Sequence from={0} durationInFrames={endTagline}>
        <TitleBeat text={tagline} bg="cream" />
      </Sequence>

      {/* Beat 2: Logo + wordmark (sparkle-alone removed — edit #10) */}
      <Sequence from={endTagline} durationInFrames={endLockup}>
        <LogoWithWordmark subBrand={subBrand} />
      </Sequence>
    </>
  );
};

const LogoWithWordmark: React.FC<{ subBrand?: string }> = ({ subBrand }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 12], [0, 1], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: brand.colors.cream,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 24,
      }}
    >
      <TextureOverlay variant="cream" />
      <div
        style={{
          opacity,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 40,
        }}
      >
        <Img
          src={staticFile(brand.logo.full)}
          style={{ height: 180 }}
        />
        {subBrand && (
          <div
            style={{
              fontFamily: brand.fonts.sans,
              fontSize: 48,
              color: brand.colors.ink,
              letterSpacing: 2,
              textTransform: 'uppercase',
              opacity: 0.6,
            }}
          >
            {subBrand}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
