---
name: brand-updater
description: "Swap the starter kit's brand (colors, fonts, logo, mark, optional audio) from the shipped My AskAI defaults to the user's own brand. Use this skill whenever the user asks to 'update the branding', 'change colors', 'set my brand', 'use my logo', 'make this my brand', 'rebrand', 'apply my company's colors', or anything similar. Walks the user through each input one at a time (no developer knowledge required), copies their assets into the repo, archives the originals so they can revert, and updates src/brand.ts and REMOTION-BRIEF.md in lockstep. After running, the 5 included example videos re-render in the user's brand — which doubles as the QA."
---

# Brand Updater

Walk a non-technical user through swapping the starter kit's brand for their own. The 5 included example videos (Tasks-and-Tools, Copilot, Insights, Tagging, Spam Blocking) all read from `src/brand.ts`, so the moment you've finished, refreshing Remotion Studio renders every example in the user's brand. That re-render IS the QA — if it looks right, the job's done.

## Files this skill owns

| File | What you change |
|---|---|
| `src/brand.ts` | Color tokens, font names, logo path constants |
| `public/logo/myaskai-wordmark.png` | User's wordmark (overwrite — keep the filename) |
| `public/logo/myaskai-bubble.png` | User's mark / round logo (overwrite — keep the filename) |
| `public/logo/myaskai-sparkle.png` | User's sparkle / accent glyph (overwrite — keep the filename) |
| `public/logo/_archive/` | Originals get moved here so the user can revert |
| `public/audio/` | Optional swap if the user provides a track |
| `REMOTION-BRIEF.md` | Section 2 (Brand tokens) — keep in sync with `src/brand.ts` since the `feature-video` skill reads the brief |

**Filename rule.** Always keep the existing `myaskai-wordmark.png` / `myaskai-bubble.png` / `myaskai-sparkle.png` filenames even when overwriting with the user's assets. Every component import already references these paths — renaming them would break the example videos. The filenames are an internal slug, not the user's brand identity.

## Workflow

### 1. Greet and frame the conversation

Open with something like:

> "I'll walk you through making this kit your brand. I'll ask one thing at a time — colors, fonts, then your logo files. You can skip anything you don't want to change. The 5 example videos will re-render in your brand as soon as we're done."

Tell them they don't need to know any code — they'll just be answering questions and pointing at image files on their computer.

### 2. Read the current state first

Before asking questions, read these files so you know what you're changing:

- `src/brand.ts` (current color and font tokens)
- `REMOTION-BRIEF.md` section 2 (the spec the `feature-video` skill reads)
- `public/logo/` (what asset filenames exist)

This lets you show the user the current value for each input ("currently vermilion `#E64917` — what should I change it to?") rather than asking blind.

### 3. Collect inputs — one question per turn

Use the AskUserQuestion tool. Don't bundle — one question at a time so a non-technical user can answer comfortably. Offer to skip on every question.

**Brand name (text).** "What's your brand called, exactly as it should appear in chat bubbles and on the end card?" Capture the exact casing — this becomes the canonical string the `feature-video` skill uses in displayed copy. Default example: `My AskAI`.

**Primary color.** "What's your primary brand color? You can give me a hex code (like `#E64917`) or just a description (`a warm orange`) and I'll pick one." Replaces `vermilion` in `brand.ts`. This is the color that appears on the cold-open card, in your sparkle glyph, and as the highlight color.

**Secondary / accent color.** "Any secondary color you'd like to use for tonal interludes? (Optional — defaults to a deep magenta.)" Replaces `berry`.

**Surface color.** "A soft background color for chat scenes? Usually a warm off-white or pale cream. (Optional — defaults to `#FBF7EF`.)" Replaces `cream`.

**Dark color.** "A dark color for the end card. Usually a deep navy or near-black. (Optional — defaults to `#1F2A44`.)" Replaces `navy` and `ink`.

**Fonts.** Two questions, in order:
- "For headlines, do you want to keep the default humanist serif (Source Serif 4), or use your own? If your own, what's it called?"
- "For body text, do you want to keep Inter, or use your own?"

If the user names a font, check whether `@remotion/google-fonts` exports a matching package (Google Fonts catalogue). If yes, swap the imports in `src/Root.tsx` accordingly. If no, leave the import as-is and warn the user that the font won't render unless they install it themselves — offer to fall back to the default.

**Logo files.** Three questions, in order:
- "Point me at your **wordmark** — the full logo with your brand name in it. Drag the file path into chat, or paste a URL."
- "Point me at your **mark** — the small round / square version of your logo, no text."
- "Point me at a **sparkle / accent glyph** if you have one. This is the small decorative shape that sits next to AI chat bubbles in the videos. If you don't have one, I can keep the default geometric sparkle."

Accept either an absolute local path or a URL. If a URL, download it with `curl` to a temp location first. Validate each file is a PNG/JPG/SVG before copying.

**Audio (optional).** "Do you want to swap the background music track? If so, paste a path to an MP3, otherwise we'll keep the default." If skipped, leave `public/audio/` alone.

### 4. Apply the changes

Once you have the inputs, do the work in this order:

1. **Archive the originals.** `mkdir -p public/logo/_archive/` then `mv public/logo/myaskai-*.png public/logo/_archive/` only if the user is supplying new logos. If they're keeping the default logos, skip this.
2. **Copy new logos in with the existing filenames.** `cp <user-wordmark> public/logo/myaskai-wordmark.png`, repeat for `myaskai-bubble.png` and `myaskai-sparkle.png`. If the user skipped the sparkle, leave the default in place.
3. **Update `src/brand.ts`.** Use the Edit tool to replace each color, font, and (if needed) the `mark.color` hex. Preserve the file structure exactly.
4. **Update `REMOTION-BRIEF.md` section 2.** Replace the My AskAI color block with the user's tokens. Keep all other sections untouched.
5. **(If audio supplied)** copy the new file to `public/audio/`. Don't delete the old track — leave both so the user can choose.
6. **Verify the kit still compiles.** Run `npm run lint` (runs `tsc --noEmit`). If it errors, the most likely cause is a font name that doesn't match a `@remotion/google-fonts` package — roll back the font change and explain.

### 5. Hand off

Tell the user:

> "Done. Refresh Remotion Studio in your browser (Cmd+R / Ctrl+R) and you'll see all 5 example videos in your brand. If anything looks off — a color, a font, the logo size — just tell me what to change. The originals are archived at `public/logo/_archive/` if you want to revert."

Then offer the natural next step:

> "Want me to draft a script for a feature you'd like to launch? Just tell me what the feature is."

(That hands off to the `script-writer` skill.)

## Don'ts

- **Don't rename `myaskai-*.png` files.** Every component imports them by that exact path. Overwrite, don't rename.
- **Don't delete the originals.** Move them to `public/logo/_archive/` instead. Users frequently want to compare or revert.
- **Don't ask all questions at once.** One AskUserQuestion call per input. Non-technical users freeze when faced with a wall of fields.
- **Don't touch the `feature-video` skill file itself.** The brand-update should be invisible to that skill — it reads `REMOTION-BRIEF.md` and `src/brand.ts`, which you've updated.
- **Don't modify the example videos' content.** `src/videos/*.ts` and `src/components/mockups/**` contain real strings like "My AskAI" inside chat bubbles and mockup card text. Leave those alone unless the user explicitly asks for a search-and-replace pass — that's a separate, opt-in step. The examples are reference material and look intentional with the original brand still visible inside them.

## Optional: full search-and-replace of the brand name inside example copy

If the user explicitly asks to also replace "My AskAI" wherever it appears inside the example videos' chat copy and mockup labels:

1. List the files affected (`grep -rln "My AskAI" src/videos/ src/components/mockups/`).
2. Show the user the count and confirm before proceeding ("This will replace 'My AskAI' with '<their brand>' in 23 places across 8 files. Continue?").
3. Use Edit with `replace_all: true` per file. Use the brand-name capitalization they gave you, exactly.
4. Re-run `npm run lint` after.

Default to NOT doing this unless asked — it's a meaningful change and users often prefer to leave the examples as reference.
