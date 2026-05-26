import React from 'react';
import { brand } from '../brand';

export const BrandSpark: React.FC<{
  size: number;
  color?: string;
  rotation?: number;
}> = ({ size, color = brand.mark.color, rotation = 0 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      style={{ transform: `rotate(${rotation}deg)` }}
    >
      <path d={brand.mark.svgPath} fill={color} />
    </svg>
  );
};
