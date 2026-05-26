import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { brand } from '../brand';
import { TextureOverlay } from './TextureOverlay';

type BgColor = 'vermilion' | 'berry' | 'navy' | 'cream';

const bgMap: Record<BgColor, string> = {
  vermilion: brand.colors.vermilion,
  berry: brand.colors.berry,
  navy: brand.colors.navy,
  cream: brand.colors.cream,
};

const textColorMap: Record<BgColor, string> = {
  vermilion: brand.colors.paper,
  berry: brand.colors.paper,
  navy: brand.colors.paper,
  cream: brand.colors.ink,
};

const textureVariantMap: Record<BgColor, 'red' | 'cream'> = {
  vermilion: 'red',
  berry: 'red',
  navy: 'red',
  cream: 'cream',
};

export const TitleBeat: React.FC<{
  text: string;
  bg?: BgColor;
  align?: 'center' | 'left';
}> = ({ text, bg = 'vermilion', align = 'center' }) => {
  const frame = useCurrentFrame();
  const bgColor = bgMap[bg];
  const textColor = textColorMap[bg];
  // Parse *word* for italic
  const segments = parseItalicMarkup(text);

  // Tokenise into "visual words" — whitespace-separated tokens that can contain
  // mixed italic / non-italic runs (so e.g. "*works*." renders as one inseparable
  // span rather than two flex children with a gap between "works" and ".").
  const tokens: { italic: boolean; text: string }[][] = [];
  let current: { italic: boolean; text: string }[] = [];
  for (const seg of segments) {
    let i = 0;
    while (i < seg.text.length) {
      if (/\s/.test(seg.text[i])) {
        if (current.length > 0) {
          tokens.push(current);
          current = [];
        }
        i++;
      } else {
        let j = i;
        while (j < seg.text.length && !/\s/.test(seg.text[j])) j++;
        current.push({ italic: seg.italic, text: seg.text.slice(i, j) });
        i = j;
      }
    }
  }
  if (current.length > 0) tokens.push(current);

  const framePerWord = 3;
  const totalRevealFrames = 12;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bgColor,
        justifyContent: 'center',
        alignItems: align === 'center' ? 'center' : 'flex-start',
        padding: '0 160px',
      }}
    >
      <TextureOverlay variant={textureVariantMap[bg]} />

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0 18px',
          justifyContent: align === 'center' ? 'center' : 'flex-start',
          maxWidth: 1200,
        }}
      >
        {tokens.map((token, i) => {
          const wordStart = i * framePerWord;
          const opacity = interpolate(
            frame,
            [wordStart, wordStart + totalRevealFrames],
            [0, 1],
            { extrapolateRight: 'clamp', extrapolateLeft: 'clamp' },
          );
          const y = interpolate(
            frame,
            [wordStart, wordStart + totalRevealFrames],
            [20, 0],
            { extrapolateRight: 'clamp', extrapolateLeft: 'clamp' },
          );

          return (
            <span
              key={i}
              style={{
                fontFamily: brand.fonts.serif,
                fontSize: 72,
                fontWeight: 400,
                color: textColor,
                opacity,
                transform: `translateY(${y}px)`,
                lineHeight: 1.2,
                display: 'inline-block',
              }}
            >
              {token.map((run, j) => (
                <span
                  key={j}
                  style={{
                    fontStyle: run.italic ? 'italic' : 'normal',
                  }}
                >
                  {run.text}
                </span>
              ))}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

function parseItalicMarkup(
  text: string,
): { text: string; italic: boolean }[] {
  const parts: { text: string; italic: boolean }[] = [];
  const regex = /\*([^*]+)\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ text: text.slice(lastIndex, match.index), italic: false });
    }
    parts.push({ text: match[1], italic: true });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push({ text: text.slice(lastIndex), italic: false });
  }

  return parts;
}
