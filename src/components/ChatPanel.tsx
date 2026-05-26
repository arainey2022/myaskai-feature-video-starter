import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { brand } from '../brand';
import { BrandSpark } from './BrandSpark';

export type ChatBubble = {
  role: 'user' | 'ai';
  text: string;
};

export const ChatPanel: React.FC<{
  chat: ChatBubble[];
  startFrame?: number;
  compact?: boolean;
  fontSize?: number;
  typewriter?: boolean;
  thinkingWords?: string[];
  thinkingDuration?: number;
  aiHighlightPrefix?: string;
  panelWidthScale?: number;
  aiResponseDelay?: number;
  aiStagedText?: { segments: string[]; segmentDelays?: number[] };
}> = ({ chat, startFrame = 0, compact = false, fontSize, typewriter = false, thinkingWords, thinkingDuration = 0, aiHighlightPrefix, panelWidthScale = 1, aiResponseDelay = 0, aiStagedText }) => {
  const frame = useCurrentFrame();

  const bubbleDelay = 12;
  const baseFontSize = fontSize ?? (compact ? 20 : 24);

  // Thinking phase inserts before the first AI bubble after a user bubble
  const firstAiIndex = chat.findIndex((b) => b.role === 'ai');
  const hasThinking = !!thinkingWords && thinkingWords.length > 0 && thinkingDuration > 0 && firstAiIndex > 0;
  const thinkingStartFrame = hasThinking
    ? startFrame + firstAiIndex * bubbleDelay + aiResponseDelay
    : 0;
  const thinkingEndFrame = thinkingStartFrame + thinkingDuration;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: compact ? 16 : 20,
        width: '100%',
        maxWidth: (compact ? 600 : 700) * panelWidthScale,
        padding: compact ? '20px' : '40px',
      }}
    >
      {chat.map((bubble, i) => {
        const isUser = bubble.role === 'user';
        const aiOffset = !isUser ? aiResponseDelay : 0;
        const offset = (hasThinking && i >= firstAiIndex ? thinkingDuration : 0) + aiOffset;
        const bubbleStart = startFrame + i * bubbleDelay + offset;
        const opacity = interpolate(
          frame,
          [bubbleStart, bubbleStart + 10],
          [0, 1],
          { extrapolateRight: 'clamp', extrapolateLeft: 'clamp' },
        );
        const y = interpolate(
          frame,
          [bubbleStart, bubbleStart + 10],
          [12, 0],
          { extrapolateRight: 'clamp', extrapolateLeft: 'clamp' },
        );

        // Typewriter: reveal characters over time for AI bubbles. Supports staged text where the
        // bubble builds up across segments separated by short pauses.
        let displayText = bubble.text;
        const isFirstAi = !isUser && i === firstAiIndex;
        if (!isUser && aiStagedText && isFirstAi) {
          const charsPerFrame = 1; // smooth: 1 char/frame
          const segments = aiStagedText.segments;
          const delays = aiStagedText.segmentDelays ?? [];
          let cursor = bubbleStart + 10;
          let acc = '';
          let typing = false;
          for (let s = 0; s < segments.length; s++) {
            const seg = segments[s];
            const elapsedSeg = Math.max(0, frame - cursor);
            const segChars = typewriter
              ? Math.min(seg.length, Math.floor(elapsedSeg * charsPerFrame))
              : (frame >= cursor ? seg.length : 0);
            acc += seg.slice(0, segChars);
            if (segChars < seg.length) {
              typing = segChars > 0 && typewriter;
              break;
            }
            const segFrames = typewriter ? Math.ceil(seg.length / charsPerFrame) : 0;
            cursor += segFrames + (delays[s] ?? 15);
          }
          displayText = acc;
          if (typing) displayText += '\u258C';
        } else if (typewriter && !isUser) {
          const charsPerFrame = 1; // smooth: 1 char/frame
          const typeStart = bubbleStart + 10; // start typing after bubble fades in
          const elapsed = Math.max(0, frame - typeStart);
          const charsToShow = Math.floor(elapsed * charsPerFrame);
          displayText = bubble.text.slice(0, charsToShow);
          if (charsToShow < bubble.text.length && displayText.length > 0) {
            displayText += '\u258C'; // blinking cursor character
          }
        }

        // When a thinking phase is active, hide AI bubbles from layout until they start fading in,
        // so the AI response replaces the thinking indicator instead of leaving a gap below it.
        const hiddenForThinking = hasThinking && !isUser && frame < bubbleStart;

        return (
          <React.Fragment key={i}>
            {hasThinking && i === firstAiIndex && (
              <ThinkingIndicator
                frame={frame}
                startFrame={thinkingStartFrame}
                endFrame={thinkingEndFrame}
                words={thinkingWords!}
                fontSize={baseFontSize}
              />
            )}
            <div
              style={{
                opacity,
                transform: `translateY(${y}px)`,
                display: hiddenForThinking ? 'none' : 'flex',
                alignItems: 'flex-start',
                gap: 12,
                alignSelf: isUser ? 'flex-end' : 'flex-start',
                flexDirection: isUser ? 'row-reverse' : 'row',
              }}
            >
              {!isUser && (
                <div style={{ paddingTop: 16, lineHeight: 0 }}>
                  <BrandSpark size={24} />
                </div>
              )}
              <div
                style={{
                  backgroundColor: isUser ? brand.colors.paper : brand.colors.cream,
                  color: brand.colors.ink,
                  fontFamily: brand.fonts.sans,
                  fontSize: baseFontSize,
                  lineHeight: 1.5,
                  padding: '16px 24px',
                  borderRadius: 20,
                  maxWidth: 520 * panelWidthScale,
                  whiteSpace: 'pre-line',
                  boxShadow: isUser
                    ? '0 2px 8px rgba(0,0,0,0.06)'
                    : 'none',
                  border: isUser ? '1px solid #E8E4DC' : 'none',
                }}
              >
                {(() => {
                  const visibleNode =
                    !isUser && aiHighlightPrefix && displayText.startsWith(aiHighlightPrefix) ? (
                      <HighlightedPrefix
                        prefix={aiHighlightPrefix}
                        rest={displayText.slice(aiHighlightPrefix.length)}
                        typewriter={typewriter}
                        bubbleStart={bubbleStart}
                        frame={frame}
                        fullTextLength={bubble.text.length}
                      />
                    ) : (
                      displayText
                    );

                  // Reserve the bubble's final size with a hidden full-text ghost layered
                  // underneath the visible typewriter. The bubble's height is fixed from
                  // frame 0 so the user-bubble above never jumps when the AI text wraps.
                  const isAnimatedAi = !isUser && (typewriter || !!aiStagedText);
                  if (!isAnimatedAi) return visibleNode;
                  return (
                    <span style={{ display: 'inline-grid' }}>
                      <span
                        style={{
                          gridArea: '1 / 1',
                          visibility: 'hidden',
                          whiteSpace: 'pre-line',
                        }}
                        aria-hidden
                      >
                        {bubble.text}
                      </span>
                      <span style={{ gridArea: '1 / 1', whiteSpace: 'pre-line' }}>
                        {visibleNode}
                      </span>
                    </span>
                  );
                })()}
              </div>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

const HighlightedPrefix: React.FC<{
  prefix: string;
  rest: string;
  typewriter: boolean;
  bubbleStart: number;
  frame: number;
  fullTextLength: number;
}> = ({ prefix, rest, typewriter, bubbleStart, frame, fullTextLength }) => {
  // Animate the highlight only once the entire AI message has finished typing.
  const charsPerFrame = 1; // smooth: 1 char/frame, must match ChatPanel typewriter
  const fullTextDoneFrame = typewriter
    ? bubbleStart + 10 + Math.ceil(fullTextLength / charsPerFrame)
    : bubbleStart + 10;
  const start = fullTextDoneFrame + 4;
  const end = start + 20;
  const progress = interpolate(frame, [start, end], [0, 1], {
    extrapolateRight: 'clamp',
    extrapolateLeft: 'clamp',
  });

  return (
    <>
      <span style={{ position: 'relative', display: 'inline-block' }}>
        <span
          style={{
            position: 'absolute',
            left: '-2px',
            top: '8%',
            bottom: '4%',
            width: `calc(${progress * 100}% + 4px)`,
            backgroundColor: 'rgba(230, 73, 23, 0.28)',
            borderRadius: 3,
            zIndex: 0,
          }}
        />
        <span style={{ position: 'relative', zIndex: 1 }}>{prefix}</span>
      </span>
      {rest}
    </>
  );
};

const ThinkingIndicator: React.FC<{
  frame: number;
  startFrame: number;
  endFrame: number;
  words: string[];
  fontSize: number;
}> = ({ frame, startFrame, endFrame, words, fontSize }) => {
  // Once the thinking phase has ended, unmount so the AI bubble takes its place in the layout
  if (frame >= endFrame || frame < startFrame) {
    return null;
  }

  const total = endFrame - startFrame;
  const slot = total / words.length;
  const local = frame - startFrame;

  // Container fade in/out at the boundaries of the thinking phase
  const containerOpacity = interpolate(
    frame,
    [startFrame, startFrame + 6, endFrame - 6, endFrame],
    [0, 1, 1, 0],
    { extrapolateRight: 'clamp', extrapolateLeft: 'clamp' },
  );

  // Sparkle rotation across the thinking phase
  const rotation = interpolate(frame, [startFrame, endFrame], [0, 270], {
    extrapolateRight: 'clamp',
    extrapolateLeft: 'clamp',
  });

  // Pick the active word and fade per-word (in first 25% / out last 25%)
  const idx = Math.min(words.length - 1, Math.max(0, Math.floor(local / slot)));
  const wordLocal = local - idx * slot;
  const wordOpacity = interpolate(
    wordLocal,
    [0, slot * 0.25, slot * 0.75, slot],
    [0, 1, 1, 0],
    { extrapolateRight: 'clamp', extrapolateLeft: 'clamp' },
  );

  return (
    <div
      style={{
        opacity: containerOpacity,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        alignSelf: 'flex-start',
      }}
    >
      <BrandSpark size={24} rotation={rotation} />
      <div
        style={{
          fontFamily: brand.fonts.serif,
          fontStyle: 'italic',
          fontSize,
          color: brand.colors.ink,
          opacity: wordOpacity,
          padding: '16px 24px',
        }}
      >
        {words[idx]}…
      </div>
    </div>
  );
};
