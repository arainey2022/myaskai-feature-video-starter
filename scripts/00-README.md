# My AskAI — Feature page video scripts

18 short product-demo videos in the style of Anthropic launch films: simple, animated, no real screen-recordings. Built for Re-motion (React-based motion graphics).

---

## Brand & motion system (apply to every script)

**Colour palette**
- Primary action / accent: `#EA3609` (Acid orange-red) — used for AI agent presence, highlights, button fills, motion lines
- Heading text: `#1A1A1A`
- Body / secondary text: `#525252`
- Canvas background: `#FFFFFF`
- Light surface (cards, helpdesk panels): `#F9F9F9` with 1px `#E4E4E4` border, 16–20px corner radius
- Subtle highlight tint (for accents/glows): `#FFE6DE` (10% orange)

**Typography**
- Headlines / on-screen text: **Geist** SemiBold/Medium, tight tracking
- Body callouts: **Geist** Regular
- Optional display moments (hero word, big number): **Acid Normal** for personality

**Motion conventions**
- Default ease: `easeOutCubic` for entries, `easeInOutQuart` for transitions, ~280–500ms
- No bounce, no spring overshoot — calm, confident, clean
- Elements slide in 8–16px while fading from 0 → 100%
- Hold final frames 600–900ms before transitioning
- All audio cues subtle: soft "tick" for state changes, faint whoosh on slide transitions, no music swells

**Visual vocabulary (reusable building blocks)**
- **AI orb / dot** — 12px circle in `#EA3609`, with a soft glow ring at 30% opacity. Acts as the AI "presence" in every script.
- **Customer bubble** — rounded rectangle, `#F9F9F9` fill, `#1A1A1A` text, left-aligned avatar in muted gray.
- **AI bubble** — rounded rectangle, white fill with 1px `#EA3609` border (or `#FFE6DE` fill), left-aligned with the orange orb avatar.
- **Helpdesk frame** — wireframe rectangle representing Zendesk/Intercom/Gorgias etc. Top bar has 3 dots (traffic lights), a logo placeholder. Inside: ticket list rail on left, conversation pane on right.
- **Knowledge card** — small rectangle with a doc icon, title line, two body lines (placeholder). Stacks of these = the knowledge base.
- **Connection line** — thin orange stroke (`#EA3609`, 2px) animated with `strokeDashoffset` to draw the link between elements.
- **Logo grid** — for showing integrations: greyscale logos at 30% opacity, the relevant one snaps to 100% in colour when called out.

**Standard structure for every video (≤60s)**
1. **Hook (3–5s)** — Problem stated visually or text-only.
2. **Reveal (5–8s)** — Feature name appears with an iconic motion.
3. **Demonstration (25–35s)** — 2–3 short beats showing the feature working, focused on benefit not UI.
4. **Outcome (8–12s)** — The result: number, satisfied customer, agent freed up, etc.
5. **Sign-off (3–5s)** — My AskAI logo + feature name + URL.

**Sign-off card spec (used in every video)**
- White background. Centred:
  - Small My AskAI wordmark/logo (top centre or bottom)
  - Feature name in Geist SemiBold 56px, `#1A1A1A`
  - One-line tagline in Geist Regular 22px, `#525252`
  - URL `myaskai.com/[slug]` in Geist Regular 18px, `#EA3609`
- Hold 2.5s.

---

## Files in this folder

| # | Slug | Feature |
|---|------|---------|
| 01 | `tasks-and-tools` | Tasks & Tools |
| 02 | `copilot-internal-note-reply` | Copilot & Draft Replies |
| 03 | `insights` | Insights |
| 04 | `guidance` | Guidance |
| 05 | `tagging` | Tagging |
| 06 | `self-learning` | Self-Learning |
| 07 | `knowledge` | Knowledge |
| 08 | `live-translation` | Live Translation |
| 09 | `user-data` | User Data |
| 10 | `testing-and-qa` | Testing & QA |
| 11 | `multilingual-customer-support` | Multi-lingual Support |
| 12 | `chatbot-to-human-handoff` | Intelligent Escalation |
| 13 | `train-on-historic-tickets` | Ticket Training |
| 14 | `image-reading` | Image Reading |
| 15 | `shopify-integration` | Shopify |
| 16 | `multibrand` | Multibrand |
| 17 | `helpdesk-integrations` | Helpdesk Integrations |
| 18 | `security` | Security |
