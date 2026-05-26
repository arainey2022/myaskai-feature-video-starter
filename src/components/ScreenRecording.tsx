import React from 'react';
import { OffthreadVideo, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { brand } from '../brand';

export const ScreenRecording: React.FC<{
  src: string;
  tilt?: number;
  bg?: 'cream' | 'navy' | 'vermilion' | 'berry';
  playbackRate?: number;
  fullBleed?: boolean;
}> = ({ src, tilt = 0, bg = 'cream', playbackRate = 1, fullBleed = false }) => {
  const frame = useCurrentFrame();
  const videoSrc = src.replace(/^\/public\//, '');

  const opacity = interpolate(frame, [0, 12], [0, 1], {
    extrapolateRight: 'clamp',
  });
  const scale = interpolate(frame, [0, 15], [0.95, 1], {
    extrapolateRight: 'clamp',
  });

  const bgColors: Record<string, string> = {
    cream: brand.colors.cream,
    navy: brand.colors.navy,
    vermilion: brand.colors.vermilion,
    berry: brand.colors.berry,
  };

  if (fullBleed) {
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          opacity,
          overflow: 'hidden',
        }}
      >
        <OffthreadVideo
          src={staticFile(videoSrc)}
          playbackRate={playbackRate}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      </div>
    );
  }

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: bgColors[bg] || brand.colors.cream,
      }}
    >
      <div
        style={{
          opacity,
          transform: `scale(${scale}) perspective(1200px) rotateY(${tilt}deg)`,
          borderRadius: 16,
          overflow: 'hidden',
          boxShadow: '0 25px 80px rgba(0,0,0,0.18)',
          maxWidth: '85%',
          maxHeight: '85%',
        }}
      >
        <OffthreadVideo
          src={staticFile(videoSrc)}
          playbackRate={playbackRate}
          style={{
            width: '100%',
            height: '100%',
            display: 'block',
          }}
        />
      </div>
    </div>
  );
};
