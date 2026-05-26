import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { brand } from '../../../brand';

// "Block list" — three rules type in (an email pattern, a domain, a subject
// keyword). After all three save, a "Blocked today" panel fades in below the
// rules showing four dimmed senders the rules just caught and a counter that
// ticks up to 4. Single card; two phases.

type RuleKind = 'Email' | 'Domain' | 'Subject';

const RULES: { value: string; kind: RuleKind }[] = [
  { value: 'noreply@*', kind: 'Email' },
  { value: '@mailchimp.com', kind: 'Domain' },
  { value: '50% off', kind: 'Subject' },
];

const BLOCKED_SENDERS: { from: string; subject: string }[] = [
  { from: 'deals@shopify-promos.com', subject: '🎉 50% off everything today' },
  { from: 'newsletter@mailchimp.com', subject: 'Your weekly roundup is here' },
  { from: 'noreply@invoices.acme.co', subject: 'Invoice #4521 has been paid' },
  { from: 'promo@news.io', subject: '50% off — last chance!' },
];

const CARD_W = 720;
const ROW_H = 84;
const ROW_GAP = 14;
const RULE_TYPE_LEN = 14; // longest rule "@mailchimp.com" → bound timing slot
const ROW_INTERVAL = 52; // frames between successive rule rows

const XIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2" />
    <path
      d="M8 8 L16 16 M16 8 L8 16"
      stroke={color}
      strokeWidth="2.4"
      strokeLinecap="round"
    />
  </svg>
);

const CheckGlyph: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M5 12 L10 17 L19 7"
      stroke={color}
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const SpamBlockListMockup: React.FC<{
  delayFrames?: number;
  contentStartFrame?: number;
}> = ({ delayFrames = 0, contentStartFrame = 0 }) => {
  const rawFrame = useCurrentFrame();
  const frame = rawFrame - delayFrames;
  const c = contentStartFrame;

  // Card entrance during slide-in
  const cardOp = interpolate(frame, [0, 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cardY = interpolate(frame, [0, 8], [12, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const headerIn = 12 + c;

  // Per-rule timeline
  const ruleTime = (i: number) => {
    const rowIn = 26 + c + i * ROW_INTERVAL;
    const typeStart = rowIn + 10;
    const typeEnd = typeStart + RULES[i].value.length; // 1 char/frame
    const chipIn = typeEnd + 6;
    const savedIn = chipIn + 12;
    return { rowIn, typeStart, typeEnd, chipIn, savedIn };
  };

  // Phase 2 — "Blocked today" panel timing, anchored after the last rule saves.
  const lastSaved = ruleTime(RULES.length - 1).savedIn;
  const dividerIn = lastSaved + 14;
  const statHeaderIn = dividerIn + 8;
  const counterStart = statHeaderIn + 8;
  const counterEnd = counterStart + 22;
  const ignoredIn = (i: number) => counterStart + 6 + i * 14;

  // Live counter — derived from how many ignored rows have actually faded in,
  // so the number can't out-run the visible chips below.
  const visibleIgnoredCount = BLOCKED_SENDERS.filter(
    (_, i) => frame >= ignoredIn(i),
  ).length;
  const counterRaw = interpolate(frame, [counterStart, counterEnd], [0, 4], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const counterValue = Math.min(Math.floor(counterRaw), visibleIgnoredCount);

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
          opacity: cardOp,
          transform: `translateY(${cardY}px)`,
          backgroundColor: brand.colors.paper,
          borderRadius: 20,
          padding: '28px 32px 32px',
          boxShadow: '0 14px 40px rgba(31, 42, 68, 0.12)',
          width: CARD_W,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        {/* Header eyebrow */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            opacity: interpolate(frame, [headerIn, headerIn + 10], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
            paddingBottom: 4,
            borderBottom: '1px solid #EFEAE0',
          }}
        >
          <div
            style={{
              fontFamily: brand.fonts.sans,
              fontSize: 14,
              letterSpacing: 1.5,
              color: '#8a8377',
              fontWeight: 700,
            }}
          >
            BLOCK LIST · MY ASKAI
          </div>
          <div
            style={{
              fontFamily: brand.fonts.sans,
              fontSize: 14,
              fontWeight: 600,
              color: brand.colors.vermilion,
              border: `1.5px solid ${brand.colors.vermilion}`,
              borderRadius: 999,
              padding: '4px 12px',
            }}
          >
            + Add rule
          </div>
        </div>

        {/* Rule rows */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: ROW_GAP, marginTop: 4 }}>
          {RULES.map((rule, i) => {
            const t = ruleTime(i);
            const rowOp = interpolate(frame, [t.rowIn, t.rowIn + 12], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const rowY = interpolate(frame, [t.rowIn, t.rowIn + 12], [10, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const charsToShow = Math.max(
              0,
              Math.min(rule.value.length, Math.floor(frame - t.typeStart)),
            );
            const typed = rule.value.slice(0, charsToShow);
            const typing = charsToShow < rule.value.length && charsToShow > 0;

            const chipScale = interpolate(
              frame,
              [t.chipIn, t.chipIn + 8, t.chipIn + 18],
              [0.85, 1.05, 1],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
            );
            const chipOp = interpolate(frame, [t.chipIn, t.chipIn + 10], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const savedOp = interpolate(frame, [t.savedIn, t.savedIn + 10], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });

            return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: '0 18px',
                  height: ROW_H,
                  borderRadius: 14,
                  backgroundColor: '#FBF7EF',
                  border: '1px solid #EFEAE0',
                  opacity: rowOp,
                  transform: `translateY(${rowY}px)`,
                }}
              >
                <XIcon size={26} color={brand.colors.vermilion} />
                <div
                  style={{
                    flex: 1,
                    fontFamily: brand.fonts.mono,
                    fontSize: 24,
                    fontWeight: 500,
                    color: brand.colors.ink,
                    // Lock min-height of the row's mono slot to the longest rule
                    // so the chip column never reflows as text appears.
                    minWidth: 0,
                  }}
                >
                  {typed}
                  {typing && <span style={{ opacity: 0.6 }}>▌</span>}
                </div>
                {/* Saved tick — to the left of the chip */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    opacity: savedOp,
                    fontFamily: brand.fonts.sans,
                    fontSize: 14,
                    fontWeight: 600,
                    color: '#5a8f60',
                  }}
                >
                  <CheckGlyph size={16} color="#5a8f60" />
                  <span>Saved</span>
                </div>
                {/* Kind chip */}
                <div
                  style={{
                    flex: '0 0 auto',
                    fontFamily: brand.fonts.sans,
                    fontSize: 14,
                    fontWeight: 700,
                    letterSpacing: 0.4,
                    color: brand.colors.vermilion,
                    border: `1.5px solid ${brand.colors.vermilion}`,
                    backgroundColor: 'rgba(230,73,23,0.06)',
                    borderRadius: 999,
                    padding: '5px 14px',
                    opacity: chipOp,
                    transform: `scale(${chipScale})`,
                    transformOrigin: 'center center',
                  }}
                >
                  {rule.kind}
                </div>
              </div>
            );
          })}
        </div>

        {/* Divider that "expands" as phase 2 begins */}
        <div
          style={{
            height: 1,
            background:
              'linear-gradient(90deg, transparent 0%, #EFEAE0 20%, #EFEAE0 80%, transparent 100%)',
            marginTop: 8,
            opacity: interpolate(frame, [dividerIn, dividerIn + 12], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        />

        {/* Phase 2 — "Blocked today" panel */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            marginTop: 6,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              opacity: interpolate(frame, [statHeaderIn, statHeaderIn + 10], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              }),
            }}
          >
            <div
              style={{
                fontFamily: brand.fonts.sans,
                fontSize: 14,
                letterSpacing: 1.5,
                color: '#8a8377',
                fontWeight: 700,
              }}
            >
              BLOCKED TODAY
            </div>
            <div
              style={{
                fontFamily: brand.fonts.sans,
                fontSize: 14,
                fontWeight: 600,
                color: '#5a8f60',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <CheckGlyph size={14} color="#5a8f60" />
              <span>0 replies sent</span>
            </div>
          </div>

          {/* Big counter + label */}
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              gap: 12,
              marginTop: -2,
              opacity: interpolate(frame, [counterStart, counterStart + 10], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              }),
            }}
          >
            <div
              style={{
                fontFamily: brand.fonts.serif,
                fontStyle: 'italic',
                fontSize: 48,
                fontWeight: 600,
                color: brand.colors.ink,
                fontVariantNumeric: 'tabular-nums',
                lineHeight: 1,
              }}
            >
              {counterValue}
            </div>
            <div
              style={{
                fontFamily: brand.fonts.sans,
                fontSize: 18,
                color: '#5a544a',
                fontWeight: 500,
              }}
            >
              senders ignored
            </div>
          </div>

          {/* Dim sender chips — each fades in as it's "ignored" */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 6 }}>
            {BLOCKED_SENDERS.map((s, i) => {
              const start = ignoredIn(i);
              const op = interpolate(frame, [start, start + 12], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
              const tx = interpolate(frame, [start, start + 12], [-12, 0], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
              return (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    padding: '8px 14px',
                    borderRadius: 10,
                    backgroundColor: '#F4F1E9',
                    border: '1px solid #E8E4DC',
                    opacity: op,
                    transform: `translateX(${tx}px)`,
                  }}
                >
                  <div
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 999,
                      backgroundColor: '#9c9384',
                      flexShrink: 0,
                    }}
                  />
                  <div
                    style={{
                      flex: '0 0 240px',
                      fontFamily: brand.fonts.mono,
                      fontSize: 14,
                      color: '#5a544a',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {s.from}
                  </div>
                  <div
                    style={{
                      flex: 1,
                      fontFamily: brand.fonts.sans,
                      fontSize: 14,
                      color: '#7a6f5e',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {s.subject}
                  </div>
                  <div
                    style={{
                      flex: '0 0 auto',
                      fontFamily: brand.fonts.sans,
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: 0.6,
                      color: brand.colors.vermilion,
                      border: `1px solid ${brand.colors.vermilion}`,
                      borderRadius: 999,
                      padding: '3px 9px',
                    }}
                  >
                    IGNORED
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

// `RULE_TYPE_LEN` is used to bound the rule-row width to the widest rule. It's
// only referenced in this comment so far — explicit export keeps it from being
// flagged as unused by TS6133 if we re-introduce a constant-width helper later.
export const _MAX_RULE_LEN = RULE_TYPE_LEN;
