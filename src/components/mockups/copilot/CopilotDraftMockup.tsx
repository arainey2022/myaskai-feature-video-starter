import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { brand } from '../../../brand';

const CUSTOMER_MSG =
  "What's your refund policy? I bought something last week and want to return it.";

const REPLY_TEXT =
  "Yes — anything bought in the last 30 days qualifies. Share your order number and I'll get it sorted.";

export const CopilotDraftMockup: React.FC<{
  delayFrames?: number;
  contentStartFrame?: number;
}> = ({ delayFrames = 0, contentStartFrame = 0 }) => {
  const rawFrame = useCurrentFrame();
  const frame = rawFrame - delayFrames;
  const c = contentStartFrame;

  const T = {
    cardEnter: 0,
    customerIn: 8 + c,
    cursorAppear: 26 + c,
    cursorArrive: 50 + c,
    buttonClick: 56 + c,
    chip1In: 70 + c,        // "Looking up account"
    chip1Resolve: 96 + c,   // → "Found subscription · Cancelled Apr 24"
    chip2In: 110 + c,       // "Searching knowledge base"
    chip2Resolve: 136 + c,  // → "Found: Refund policy"
    draftHeaderIn: 148 + c,
    draftTypeStart: 158 + c,
    draftTypeEnd: 158 + c + REPLY_TEXT.length, // 1 cpf
    cursorToUseDraft: 0,    // computed below
    useDraftClick: 0,
    actionsIn: 0,
  };
  T.actionsIn = T.draftTypeEnd + 6;
  T.cursorToUseDraft = T.actionsIn + 8;
  T.useDraftClick = T.cursorToUseDraft + 24;

  // Card entrance
  const cardOpacity = interpolate(
    frame,
    [T.cardEnter, T.cardEnter + 8],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const cardTranslate = interpolate(
    frame,
    [T.cardEnter, T.cardEnter + 8],
    [12, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  // Customer message reveal
  const customerOpacity = interpolate(
    frame,
    [T.customerIn, T.customerIn + 12],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const customerY = interpolate(
    frame,
    [T.customerIn, T.customerIn + 14],
    [8, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  // Cursor animation: idle → button → after click move down to "Use draft" (later)
  // Coordinates are inside the card (820 wide, padding 36).
  const BUTTON_X = 624;
  const BUTTON_Y = 226;
  const USE_DRAFT_X = 96;
  const USE_DRAFT_Y = 596;

  const cursorX = interpolate(
    frame,
    [
      T.cursorAppear,
      T.cursorArrive,
      T.buttonClick + 8,
      T.buttonClick + 22,
      T.cursorToUseDraft,
      T.cursorToUseDraft + 18,
    ],
    [BUTTON_X + 110, BUTTON_X, BUTTON_X, BUTTON_X + 200, BUTTON_X + 200, USE_DRAFT_X],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const cursorY = interpolate(
    frame,
    [
      T.cursorAppear,
      T.cursorArrive,
      T.buttonClick + 8,
      T.buttonClick + 22,
      T.cursorToUseDraft,
      T.cursorToUseDraft + 18,
    ],
    [BUTTON_Y + 70, BUTTON_Y, BUTTON_Y, BUTTON_Y + 60, BUTTON_Y + 60, USE_DRAFT_Y],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const cursorOpacity = interpolate(
    frame,
    [T.cursorAppear, T.cursorAppear + 8],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const cursorPress =
    (frame >= T.buttonClick && frame < T.buttonClick + 4) ||
    (frame >= T.useDraftClick && frame < T.useDraftClick + 4)
      ? 0.85
      : 1;

  // Generate-reply button: pre-click (white w/ vermilion border) → clicked (filled vermilion briefly)
  const buttonFillOpacity = interpolate(
    frame,
    [T.buttonClick, T.buttonClick + 6, T.chip1In, T.chip1In + 8],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  // After research starts the button label changes to "Researching…"
  const buttonReadyOpacity = interpolate(
    frame,
    [T.buttonClick, T.buttonClick + 6],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const buttonResearchingOpacity = interpolate(
    frame,
    [T.buttonClick + 8, T.buttonClick + 18, T.draftHeaderIn, T.draftHeaderIn + 10],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  // Once draft is in, replace button with "Drafted" badge
  const buttonDraftedOpacity = interpolate(
    frame,
    [T.draftHeaderIn, T.draftHeaderIn + 10],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  // Chip animations — each chip has a "looking" state then morphs to a "found" state.
  const chipBlock = (
    inFrame: number,
    resolveFrame: number,
    looking: string,
    found: string,
  ) => {
    const blockOpacity = interpolate(
      frame,
      [inFrame, inFrame + 12],
      [0, 1],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
    );
    const blockY = interpolate(
      frame,
      [inFrame, inFrame + 12],
      [8, 0],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
    );
    const lookingOpacity = interpolate(
      frame,
      [resolveFrame, resolveFrame + 8],
      [1, 0],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
    );
    const foundOpacity = interpolate(
      frame,
      [resolveFrame, resolveFrame + 8],
      [0, 1],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
    );
    const dotPulse = 1 + 0.3 * Math.sin(((frame - inFrame) / 8) * Math.PI);
    return { blockOpacity, blockY, lookingOpacity, foundOpacity, dotPulse, looking, found };
  };

  const chip1 = chipBlock(
    T.chip1In,
    T.chip1Resolve,
    'Searching your knowledge…',
    'Found: Refund policy',
  );
  const chip2 = chipBlock(
    T.chip2In,
    T.chip2Resolve,
    'Applying your tone of voice…',
    'Matched team voice',
  );

  // Draft reveal
  const draftHeaderOpacity = interpolate(
    frame,
    [T.draftHeaderIn, T.draftHeaderIn + 10],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const draftChars = Math.max(
    0,
    Math.min(REPLY_TEXT.length, frame - T.draftTypeStart),
  );
  const draftVisible = REPLY_TEXT.slice(0, draftChars);
  const draftCaret = frame >= T.draftTypeStart && frame < T.draftTypeEnd + 6;

  // Action buttons (Use draft / Edit) appear after typing
  const actionsOpacity = interpolate(
    frame,
    [T.actionsIn, T.actionsIn + 12],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const actionsY = interpolate(
    frame,
    [T.actionsIn, T.actionsIn + 14],
    [8, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  // Use-draft button glows / fills on click
  const useDraftFill = interpolate(
    frame,
    [T.useDraftClick, T.useDraftClick + 6],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          position: 'relative',
          opacity: cardOpacity,
          transform: `translateY(${cardTranslate}px)`,
          backgroundColor: brand.colors.paper,
          borderRadius: 20,
          padding: 36,
          boxShadow: '0 12px 40px rgba(31, 42, 68, 0.12)',
          width: 820,
          minHeight: 660,
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
          overflow: 'hidden',
        }}
      >
        {/* Header eyebrow */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontFamily: brand.fonts.sans,
            fontSize: 14,
            letterSpacing: 1.5,
            color: '#8a8377',
            fontWeight: 700,
          }}
        >
          <span>INBOX · RETURNS</span>
          <span style={{ color: brand.colors.vermilion }}>COPILOT</span>
        </div>

        {/* Customer message */}
        <div
          style={{
            opacity: customerOpacity,
            transform: `translateY(${customerY}px)`,
            backgroundColor: brand.colors.cream,
            borderRadius: 14,
            padding: '20px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              fontFamily: brand.fonts.sans,
              fontSize: 16,
              color: '#5a544a',
              fontWeight: 600,
            }}
          >
            <span
              style={{
                width: 28,
                height: 28,
                borderRadius: 999,
                backgroundColor: '#cdb88e',
                color: brand.colors.paper,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              MR
            </span>
            <span>Maya Reyes</span>
            <span style={{ color: '#a89e8c', fontWeight: 500 }}>· 2m ago</span>
          </div>
          <div
            style={{
              fontFamily: brand.fonts.sans,
              fontSize: 22,
              color: brand.colors.ink,
              lineHeight: 1.5,
            }}
          >
            {CUSTOMER_MSG}
          </div>
        </div>

        {/* Generate-reply button (pre-click + states layered) */}
        <div style={{ position: 'relative', height: 64 }}>
          {/* Ready state */}
          <div
            style={{
              position: 'absolute',
              right: 0,
              top: 0,
              opacity: buttonReadyOpacity,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '14px 24px',
              borderRadius: 12,
              backgroundColor: brand.colors.paper,
              border: `2px solid ${brand.colors.vermilion}`,
              fontFamily: brand.fonts.sans,
              fontSize: 18,
              fontWeight: 600,
              color: brand.colors.vermilion,
            }}
          >
            <SparkIcon />
            Generate reply
          </div>
          {/* Click flash overlay */}
          <div
            style={{
              position: 'absolute',
              right: 0,
              top: 0,
              opacity: buttonFillOpacity * 0.85,
              padding: '14px 24px',
              borderRadius: 12,
              backgroundColor: brand.colors.vermilion,
              border: `2px solid ${brand.colors.vermilion}`,
              fontFamily: brand.fonts.sans,
              fontSize: 18,
              fontWeight: 600,
              color: brand.colors.paper,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              pointerEvents: 'none',
            }}
          >
            <SparkIcon color={brand.colors.paper} />
            Generate reply
          </div>
          {/* Researching */}
          <div
            style={{
              position: 'absolute',
              right: 0,
              top: 0,
              opacity: buttonResearchingOpacity,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '14px 24px',
              borderRadius: 12,
              backgroundColor: 'rgba(230, 73, 23, 0.08)',
              border: `2px solid ${brand.colors.vermilion}`,
              fontFamily: brand.fonts.sans,
              fontSize: 18,
              fontWeight: 600,
              color: brand.colors.vermilion,
            }}
          >
            <SparkIcon />
            Researching…
          </div>
          {/* Drafted */}
          <div
            style={{
              position: 'absolute',
              right: 0,
              top: 0,
              opacity: buttonDraftedOpacity,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '14px 24px',
              borderRadius: 12,
              backgroundColor: brand.colors.vermilion,
              border: `2px solid ${brand.colors.vermilion}`,
              fontFamily: brand.fonts.sans,
              fontSize: 18,
              fontWeight: 600,
              color: brand.colors.paper,
            }}
          >
            <SparkIcon color={brand.colors.paper} />
            Drafted
          </div>
        </div>

        {/* Research chips */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {frame >= T.chip1In && (
            <ResearchChip data={chip1} dotColor={brand.colors.vermilion} />
          )}
          {frame >= T.chip2In && (
            <ResearchChip data={chip2} dotColor={brand.colors.vermilion} />
          )}
        </div>

        {/* Drafted reply */}
        {frame >= T.draftHeaderIn && (
          <div
            style={{
              marginTop: 4,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <div
              style={{
                opacity: draftHeaderOpacity,
                fontFamily: brand.fonts.sans,
                fontSize: 14,
                letterSpacing: 1.5,
                color: brand.colors.vermilion,
                fontWeight: 700,
              }}
            >
              DRAFTED REPLY · READY TO SEND
            </div>
            <div
              style={{
                fontFamily: brand.fonts.sans,
                fontSize: 30,
                color: brand.colors.ink,
                lineHeight: 1.45,
                minHeight: 90,
              }}
            >
              {draftVisible}
              {draftCaret && (
                <span
                  style={{
                    display: 'inline-block',
                    width: 2,
                    height: 28,
                    backgroundColor: brand.colors.vermilion,
                    marginLeft: 2,
                    transform: 'translateY(4px)',
                    opacity: Math.floor(frame / 6) % 2 === 0 ? 1 : 0.2,
                  }}
                />
              )}
            </div>

            {/* Action row */}
            {frame >= T.actionsIn && (
              <div
                style={{
                  opacity: actionsOpacity,
                  transform: `translateY(${actionsY}px)`,
                  display: 'flex',
                  gap: 12,
                  marginTop: 6,
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    padding: '12px 22px',
                    borderRadius: 10,
                    border: `2px solid ${brand.colors.vermilion}`,
                    backgroundColor: brand.colors.paper,
                    fontFamily: brand.fonts.sans,
                    fontSize: 17,
                    fontWeight: 600,
                    color: brand.colors.vermilion,
                    overflow: 'hidden',
                  }}
                >
                  Use draft
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      backgroundColor: brand.colors.vermilion,
                      opacity: useDraftFill,
                      pointerEvents: 'none',
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: brand.colors.paper,
                      opacity: useDraftFill,
                      pointerEvents: 'none',
                      fontFamily: brand.fonts.sans,
                      fontSize: 17,
                      fontWeight: 600,
                    }}
                  >
                    Use draft
                  </div>
                </div>
                <div
                  style={{
                    padding: '12px 22px',
                    borderRadius: 10,
                    border: `2px solid #d8d2c7`,
                    backgroundColor: brand.colors.paper,
                    fontFamily: brand.fonts.sans,
                    fontSize: 17,
                    fontWeight: 600,
                    color: '#7a6f5e',
                  }}
                >
                  Edit
                </div>
              </div>
            )}
          </div>
        )}

        {/* Cursor */}
        <div
          style={{
            position: 'absolute',
            left: cursorX,
            top: cursorY,
            transform: `scale(${cursorPress})`,
            transformOrigin: 'top left',
            opacity: cursorOpacity,
            pointerEvents: 'none',
          }}
        >
          <svg width="32" height="32" viewBox="0 0 24 24">
            <path
              d="M3 2 L3 18 L7.5 14 L10.2 20 L13 18.8 L10.4 13 L16 13 Z"
              fill={brand.colors.ink}
              stroke={brand.colors.paper}
              strokeWidth="1"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </div>
  );
};

const SparkIcon: React.FC<{ color?: string }> = ({
  color = brand.colors.vermilion,
}) => (
  <svg width="18" height="18" viewBox="0 0 100 100">
    <path d={brand.mark.svgPath} fill={color} />
  </svg>
);

const ResearchChip: React.FC<{
  data: {
    blockOpacity: number;
    blockY: number;
    lookingOpacity: number;
    foundOpacity: number;
    dotPulse: number;
    looking: string;
    found: string;
  };
  dotColor: string;
}> = ({ data, dotColor }) => (
  <div
    style={{
      opacity: data.blockOpacity,
      transform: `translateY(${data.blockY}px)`,
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      padding: '12px 18px',
      borderRadius: 10,
      backgroundColor: brand.colors.cream,
      border: `1.5px solid #eadfca`,
      fontFamily: brand.fonts.sans,
      fontSize: 18,
      fontWeight: 500,
      color: brand.colors.ink,
      position: 'relative',
      minHeight: 32,
    }}
  >
    {/* Looking state — spinning dot */}
    <div
      style={{
        position: 'absolute',
        left: 18,
        top: 0,
        bottom: 0,
        right: 18,
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        opacity: data.lookingOpacity,
      }}
    >
      <div
        style={{
          width: 12,
          height: 12,
          borderRadius: 999,
          backgroundColor: dotColor,
          transform: `scale(${data.dotPulse})`,
          boxShadow: `0 0 10px ${dotColor}`,
        }}
      />
      <span style={{ color: '#7a6f5e', fontStyle: 'italic' }}>{data.looking}</span>
    </div>
    {/* Found state — checkmark */}
    <div
      style={{
        position: 'absolute',
        left: 18,
        top: 0,
        bottom: 0,
        right: 18,
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        opacity: data.foundOpacity,
      }}
    >
      <span
        style={{
          width: 22,
          height: 22,
          borderRadius: 999,
          backgroundColor: dotColor,
          color: brand.colors.paper,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 14,
          fontWeight: 700,
          flexShrink: 0,
        }}
      >
        ✓
      </span>
      <span style={{ color: brand.colors.ink, fontWeight: 600 }}>{data.found}</span>
    </div>
  </div>
);
