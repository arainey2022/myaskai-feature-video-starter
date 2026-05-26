# Feature-launch video starter kit

Make beautiful 30–60 second product-launch videos for your features — in your brand, in your browser, with one paste of text into Claude.

This kit ships with 5 working example videos you can study or fork, a 3-skill assistant that handles branding / scriptwriting / building, and the full Remotion framework underneath. No video-editing software. No design tools. You write a sentence about your feature; Claude does the rest.

> **About the examples.** The 5 included videos use the **My AskAI** brand (the team that built this kit) as a worked example. When you set up the kit, you'll be offered the chance to swap in your own colors, fonts, and logo — and the examples re-render in your brand. The kit is yours; the examples are just there so you have something concrete to point at while you learn.

## What you'll need

A Mac or Windows machine. About 10 minutes for the first setup.

## Step 1 — Install Claude Code

Claude Code is Anthropic's command-line tool for working with Claude on your computer. Install it here:

**→ [https://claude.com/code](https://claude.com/code)**

Follow the install instructions on that page. You'll need an Anthropic account to sign in; the page walks you through that too.

> Already using **Codex CLI** or **Claude Desktop**? They also work. Claude Code is recommended because this kit ships with a set of skills it auto-detects the moment you open the folder, so you'll get the smoothest experience.

## Step 2 — Paste this into Claude

Open Claude Code in any terminal window and paste this single message. That's the whole setup.

```
Read the setup guide at https://github.com/arainey2022/myaskai-feature-video-starter/blob/main/AGENT-SETUP.md and follow every step to set up the kit on my machine. When setup is done, show me the example videos and ask what I want to do next.
```

That's it. Claude will:

1. Check your machine has the right tools installed
2. Clone this repo into a folder you choose
3. Install everything (`npm install` runs in the background — about 2–3 minutes)
4. Open a live preview of the 5 example videos in your browser
5. Ask you what you'd like to do next

Sit back and watch it work. Claude will narrate as it goes, and pause for your input whenever it needs to.

## What you can do from there

Once setup is done, just ask Claude in plain English. Three things this kit is built for:

- **Make it your brand.** Say *"Update the branding"* — Claude will ask for your colors, fonts, and logo files one at a time, then re-render the 5 examples in your brand so you can see how the look will work for you.

- **Write a script for a new feature.** Say *"Write me a script for [whatever your feature is]"* — Claude will ask a few quick questions about what the feature does and who it's for, then draft a scene-by-scene script in the format the kit expects.

- **Build the video from the script.** Say *"Build the video from this script"* — Claude will generate the Remotion composition. You preview it live in your browser, ask for tweaks ("make scene 3 longer", "change the headline", "use a different mockup"), and when it's right, render it to an MP4 with one command.

You don't need to know any code. The whole experience is conversation.

## What's powering this

The video framework underneath is **[Remotion](https://www.remotion.dev/)** — an open-source library that lets you build videos with React components. It's what makes "ask Claude to add a new scene" actually work, because every scene is just code Claude can read and edit.

The brand spec, motion choreography, and reusable components in this kit are adapted from the [guidance-video](https://github.com/arainey2022) project (the source of the 17-example reference catalogue the My AskAI team uses internally). This starter is the 5-example, brand-swappable version of that, packaged so anyone can pick it up and ship a video.

## A note for curious technical users

If you're a developer and want to skip the assistant and run things yourself: `git clone` the repo, then `npm install` and `npm run dev` open Remotion Studio at http://localhost:3000 with all 5 examples ready to preview. The skill instructions live under `.claude/skills/` and are readable markdown — feel free to read them to understand what each skill does, or invoke them yourself via Claude Code.

## License

MIT. Use it, modify it, ship videos with it. Attribution appreciated but not required.
