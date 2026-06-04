# Feature-launch video starter kit

Make beautiful 30–60 second product-launch videos for your features — in your brand, in your browser, with one paste of text into Claude.

This kit ships with 5 working example videos you can study or fork, a 3-skill assistant that handles branding / scriptwriting / building, and the full Remotion framework underneath. No video-editing software. No design tools. You write a sentence about your feature; Claude does the rest.

> **About the examples.** The 5 included videos use the **My AskAI** brand (the team that built this kit) as a worked example. When you set up the kit, you'll be offered the chance to swap in your own colors, fonts, and logo — and the examples re-render in your brand. The kit is yours; the examples are just there so you have something concrete to point at while you learn.

## Setup & how to use it

The full step-by-step guide — install the Claude desktop app, open Code mode, paste the setup prompt, refine and render your first video, and the case for why micro-videos are worth shipping — lives on our blog:

**→ <a href="https://myaskai.com/blog/micro-explainer-videos-claude-ai-how-to" target="_blank" rel="noopener">Read the full guide on the My AskAI blog</a>**

About 10 minutes from zero to a previewable video in your browser.

> **One thing to know up front:** this kit runs on your own computer (Mac or Windows) — that's what lets you watch the preview update live in your browser. If you're using Claude in the cloud, switch to running on your computer first.

## What's powering this

The video framework underneath is **<a href="https://www.remotion.dev/" target="_blank" rel="noopener">Remotion</a>** — an open-source library that lets you build videos with React components. It's what makes "ask Claude to add a new scene" actually work, because every scene is just code Claude can read and edit.

The brand spec, motion choreography, and reusable components in this kit are adapted from the <a href="https://github.com/arainey2022" target="_blank" rel="noopener">guidance-video</a> project (the source of the 17-example reference catalogue the My AskAI team uses internally). This starter is the 5-example, brand-swappable version of that, packaged so anyone can pick it up and ship a video.

## A note for curious technical users

If you're a developer and want to skip the assistant and run things yourself: `git clone` the repo, then `npm install` and `npm run dev` open Remotion Studio at http://localhost:3000 with all 5 examples ready to preview. The skill instructions live under `.claude/skills/` and are readable markdown — feel free to read them to understand what each skill does, or invoke them yourself via Claude Code.

## License

MIT. Use it, modify it, ship videos with it. Attribution appreciated but not required.
