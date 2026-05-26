import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { brand } from '../brand';
import { ChatPanel, type ChatBubble } from './ChatPanel';
import { ScreenRecording } from './ScreenRecording';
import { TextureOverlay } from './TextureOverlay';
import { SOPMockup } from './mockups/tasks-and-tools/SOPMockup';
import { APIMockup } from './mockups/tasks-and-tools/APIMockup';
import { TriggersCardsMockup } from './mockups/tasks-and-tools/TriggersCardsMockup';
import { OutcomeStackMockup } from './mockups/tasks-and-tools/OutcomeStackMockup';
import { CopilotDraftMockup } from './mockups/copilot/CopilotDraftMockup';
import { NotesModeMockup } from './mockups/copilot/NotesModeMockup';
import { SpeedStatMockup } from './mockups/copilot/SpeedStatMockup';
import { CopilotOutcomeMockup } from './mockups/copilot/CopilotOutcomeMockup';
import { AutoTaggingMockup } from './mockups/tagging/AutoTaggingMockup';
import { TagRoutingMockup } from './mockups/tagging/TagRoutingMockup';
import { TagTrendsMockup } from './mockups/tagging/TagTrendsMockup';
import { InsightsThemesMockup } from './mockups/insights/InsightsThemesMockup';
import { InsightsTrendsMockup } from './mockups/insights/InsightsTrendsMockup';
import { InsightsDigestMockup } from './mockups/insights/InsightsDigestMockup';
import { SpamBlockListMockup } from './mockups/spam-blocking/SpamBlockListMockup';

type MockupId =
  | 'sop'
  | 'api'
  | 'triggers'
  | 'outcome'
  | 'copilot-draft'
  | 'notes-mode'
  | 'speed-stat'
  | 'copilot-outcome'
  | 'auto-tagging'
  | 'tag-routing'
  | 'tag-trends'
  | 'insights-themes'
  | 'insights-trends'
  | 'insights-digest'
  | 'spam-block-list';

type MockupProps = { delayFrames?: number; contentStartFrame?: number };

const MOCKUPS: Record<MockupId, React.FC<MockupProps>> = {
  sop: SOPMockup,
  api: APIMockup,
  triggers: TriggersCardsMockup,
  outcome: OutcomeStackMockup,
  'copilot-draft': CopilotDraftMockup,
  'notes-mode': NotesModeMockup,
  'speed-stat': SpeedStatMockup,
  'copilot-outcome': CopilotOutcomeMockup,
  'auto-tagging': AutoTaggingMockup,
  'tag-routing': TagRoutingMockup,
  'tag-trends': TagTrendsMockup,
  'insights-themes': InsightsThemesMockup,
  'insights-trends': InsightsTrendsMockup,
  'insights-digest': InsightsDigestMockup,
  'spam-block-list': SpamBlockListMockup,
};

type Layout =
  | 'chat-only'
  | 'chat-plus-screen'
  | 'chat-plus-mockup'
  | 'screen-only'
  | 'screen-with-overlay'
  | 'broll-with-overlay';

export const DemoBeat: React.FC<{
  layout: Layout;
  chat?: ChatBubble[];
  screen?: { src: string; tilt?: number };
  broll?: { src: string };
  duration: number;
  screenScale?: number;
  chatFontSize?: number;
  typewriter?: boolean;
  overlayScale?: number;
  thinkingWords?: string[];
  thinkingDuration?: number;
  aiHighlightPrefix?: string;
  panelWidthScale?: number;
  aiResponseDelay?: number;
  aiStagedText?: { segments: string[]; segmentDelays?: number[] };
  mockup?: MockupId;
  mockupSlideStart?: number;
  caption?: string;
  // When true on chat-plus-mockup, the chat stays visible and the mockup stays
  // anchored in the right column — no fade-out, no centre-shift, no extra scale.
  // Use this when the chat needs to render the answer that follows the mockup
  // animation (e.g. user question → mockup lookup → AI reply).
  mockupStaysRight?: boolean;
}> = ({ layout, chat, screen, broll, duration, screenScale = 1, chatFontSize, typewriter = false, overlayScale = 1, thinkingWords, thinkingDuration, aiHighlightPrefix, panelWidthScale, aiResponseDelay, aiStagedText, mockup = 'sop', mockupSlideStart, caption, mockupStaysRight = false }) => {
  const frame = useCurrentFrame();

  if (layout === 'chat-only') {
    // Fade chat content out in the final 9 frames so the cut to the next scene is smooth
    const contentOpacity = interpolate(
      frame,
      [duration - 9, duration],
      [1, 0],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
    );
    // Caption fades in early then holds; fades out with the rest at the tail.
    const captionOpacity = interpolate(
      frame,
      [12, 30],
      [0, 1],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
    );

    return (
      <AbsoluteFill
        style={{
          backgroundColor: brand.colors.cream,
          alignItems: 'center',
          paddingTop: caption ? 120 : 240, // tighten when a caption sits above
        }}
      >
        <TextureOverlay variant="cream" />
        {caption && (
          <div
            style={{
              opacity: captionOpacity * contentOpacity,
              fontFamily: brand.fonts.serif,
              fontStyle: 'italic',
              fontSize: 36,
              color: '#7a6f5e',
              textAlign: 'center',
              maxWidth: 1100,
              marginBottom: 36,
              padding: '0 60px',
              lineHeight: 1.3,
            }}
          >
            {caption}
          </div>
        )}
        <div
          style={{
            transform: `scale(${overlayScale})`,
            transformOrigin: 'top center',
            opacity: contentOpacity,
          }}
        >
          {chat && (
            <ChatPanel
              chat={chat}
              startFrame={6}
              typewriter={typewriter}
              fontSize={chatFontSize}
              thinkingWords={thinkingWords}
              thinkingDuration={thinkingDuration}
              aiHighlightPrefix={aiHighlightPrefix}
              panelWidthScale={panelWidthScale}
              aiResponseDelay={aiResponseDelay}
              aiStagedText={aiStagedText}
            />
          )}
        </div>
      </AbsoluteFill>
    );
  }

  if (layout === 'chat-plus-mockup') {
    // Chat (with staged text) finishes typing first, then the mockup slides in from the right.
    // Default tuned for the Guidance video; pass `mockupSlideStart` per beat to override.
    const slideStart = mockupSlideStart ?? 104;
    const slideEnd = slideStart + 20;
    const Mockup = MOCKUPS[mockup];
    const mockupTranslate = interpolate(frame, [slideStart, slideEnd], [1100, 0], {
      extrapolateRight: 'clamp',
      extrapolateLeft: 'clamp',
    });
    const mockupOpacity = interpolate(frame, [slideStart, slideEnd], [0, 1], {
      extrapolateRight: 'clamp',
      extrapolateLeft: 'clamp',
    });

    // After the "+ Add new guidance" button is clicked (mockup TIMELINE.addClick=42 → beat
    // frame slideEnd + 42 = 166), the chat fades out and the mockup shifts toward the centre
    // of the screen and scales up slightly.
    const layoutShiftStart = slideEnd + 44; // 168, just after the click animation
    const layoutShiftEnd = layoutShiftStart + 24; // 192
    const chatFadeOut = mockupStaysRight
      ? 1
      : interpolate(
          frame,
          [layoutShiftStart, layoutShiftEnd],
          [1, 0],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
        );
    // Mockup column is centred at 70% of screen width (right column). To reach screen centre
    // (50%), translate left by 20% of 1920 = 384px.
    const mockupCenterShift = mockupStaysRight
      ? 0
      : interpolate(
          frame,
          [layoutShiftStart, layoutShiftEnd],
          [0, -384],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
        );
    const mockupExtraScale = mockupStaysRight
      ? 1
      : interpolate(
          frame,
          [layoutShiftStart, layoutShiftEnd],
          [1, 1.12],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
        );

    return (
      <AbsoluteFill style={{ backgroundColor: brand.colors.cream }}>
        <TextureOverlay variant="cream" />
        <div style={{ display: 'flex', width: '100%', height: '100%' }}>
          <div
            style={{
              flex: '0 0 40%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '40px 20px 40px 60px',
              opacity: chatFadeOut,
            }}
          >
            {chat && (
              <ChatPanel
                chat={chat}
                startFrame={6}
                fontSize={chatFontSize}
                typewriter={typewriter}
                aiStagedText={aiStagedText}
                aiResponseDelay={aiResponseDelay}
                thinkingWords={thinkingWords}
                thinkingDuration={thinkingDuration}
                aiHighlightPrefix={aiHighlightPrefix}
                panelWidthScale={panelWidthScale}
              />
            )}
          </div>
          <div
            style={{
              flex: '0 0 60%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `translateX(${mockupTranslate + mockupCenterShift}px) scale(${screenScale * mockupExtraScale})`,
              transformOrigin: 'center center',
              opacity: mockupOpacity,
            }}
          >
            <Mockup
              delayFrames={slideEnd}
              contentStartFrame={layoutShiftEnd - slideEnd}
            />
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  if (layout === 'chat-plus-screen') {
    return (
      <AbsoluteFill style={{ backgroundColor: brand.colors.cream }}>
        <TextureOverlay variant="cream" />
        <div
          style={{
            display: 'flex',
            width: '100%',
            height: '100%',
          }}
        >
          {/* Chat left */}
          <div
            style={{
              flex: '0 0 40%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '40px 20px 40px 60px',
            }}
          >
            {chat && <ChatPanel chat={chat} startFrame={18} fontSize={chatFontSize} typewriter={typewriter} />}
          </div>
          {/* Screen right */}
          <div
            style={{
              flex: '0 0 60%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${screenScale})`,
              transformOrigin: 'center center',
            }}
          >
            {screen && (
              <ScreenRecording
                src={screen.src}
                tilt={screen.tilt ?? 0}
              />
            )}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  if (layout === 'screen-only') {
    return (
      <AbsoluteFill style={{ backgroundColor: brand.colors.cream }}>
        {screen && (
          <ScreenRecording
            src={screen.src}
            tilt={screen.tilt ?? 0}
          />
        )}
      </AbsoluteFill>
    );
  }

  if (layout === 'screen-with-overlay' || layout === 'broll-with-overlay') {
    const mediaSrc = layout === 'screen-with-overlay' ? screen?.src : broll?.src;
    const tilt = layout === 'screen-with-overlay' ? (screen?.tilt ?? 0) : 0;

    const chatOpacity = interpolate(frame, [12, 22], [0, 1], {
      extrapolateRight: 'clamp',
      extrapolateLeft: 'clamp',
    });

    return (
      <AbsoluteFill style={{ backgroundColor: brand.colors.cream }}>
        <TextureOverlay variant="cream" />
        <div
          style={{
            display: 'flex',
            width: '100%',
            height: '100%',
            alignItems: 'center',
            transform: `scale(${overlayScale})`,
            transformOrigin: 'center center',
          }}
        >
          {/* Screen left (edit #8: swapped sides) */}
          <div
            style={{
              flex: '0 0 45%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '40px 20px 40px 60px',
            }}
          >
            {mediaSrc && (
              <ScreenRecording src={mediaSrc} tilt={tilt} />
            )}
          </div>
          {/* Chat right */}
          <div
            style={{
              flex: '0 0 55%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '40px 60px 40px 20px',
              opacity: chatOpacity,
            }}
          >
            {chat && <ChatPanel chat={chat} startFrame={16} typewriter={typewriter} />}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // Fallback
  return (
    <AbsoluteFill style={{ backgroundColor: brand.colors.cream }} />
  );
};
