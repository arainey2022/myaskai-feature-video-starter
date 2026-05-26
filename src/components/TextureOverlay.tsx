import React from 'react';
import { Img, staticFile } from 'remotion';
import { brand } from '../brand';

export const TextureOverlay: React.FC<{
  variant?: 'red' | 'cream';
}> = ({ variant = 'red' }) => {
  const src =
    variant === 'red'
      ? staticFile('textures/red-marker.png')
      : staticFile('textures/cream-marker.png');

  return (
    <Img
      src={src}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        opacity: brand.texture.opacity,
        mixBlendMode: brand.texture.blendMode,
        pointerEvents: 'none',
      }}
    />
  );
};
