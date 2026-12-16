# Bloodlines Build Maker

A community build planner for **Bloodlines** (Roblox), inspired by the Deepwoken
build makers: pick a clan, plan skill-tree paths against the real budget caps,
select jutsu, modes, traits, flaws and a weapon, then share the whole build as a
link.

## Features

One scrolling page — bloodline strip, then the skill tree, then everything that
build unlocks as you scroll: modes, traits, gear, and the full summary.

- **Bloodline strip** — all 15 clans as one-row chips with bonuses, perks and
  exclusives underneath (Otsutsuki's fifth Chakra Shard is applied automatically)
- **Interactive skill tree** — the full jutsu graph as a pannable/zoomable
  canvas (drag, scroll/pinch, **Return** recenters). **Every branch starts
  closed**: clicking a skill opens its card with an *Unlock — N Shards* button
  that pays the branch cost first (the cap — 4, or 5 for Otsutsuki — gates
  every unlock). Once funded, click a skill to add it *and everything on the
  way from Substitution*; click again to drop it with anything branching off
  (an emptied branch refunds its shards). Skills on **red lines** are locked
  (unfunded branches, clan exclusives, the Infusion Time ↔ Gold Infusions
  permalock, Izanagi) and can't be added.
  The **Your Build** box totals Ryu, Chakra Shards (4 cap, 5 for Otsutsuki),
  Fragments, Hearts and quest items, with **Copy Link** and autosave of your
  last build; branches with unpublished costs are excluded from totals
- **Budget validation** — Chakra Shard cap (4 / 5), 5,000 Ryo and 1,000 Acumen
  caps, a shopping list of every scroll and material, and age-ups needed
- **Available modes** — every documented awakening split into *available now*
  vs *not available yet*, each card carrying a requirement checklist (path ✓/✗,
  clan ✓/✗) plus inputs and hard warnings (Red Gates Life Force drain, etc.)
- **Traits & flaws** — all 29 traits and 15 flaw cards with their effects
- **Armor** — all 27 armor pieces with cost, vendor, and the full stat panel
  (health, chakra, speed, damage, resistance); 15 of them also show the
  original in-game tooltip panel captured by the wiki
- **Weapons** — 13 weapons with shops, path and schematic requirements
- **Shareable links** — the whole build (armor included) encodes into the URL
  hash (`#b=…`), no backend
- **Local saves** — name and persist builds in localStorage, and your last
  working build is restored automatically

## Deploy (Vercel)

The repo is configured for Vercel — connect it and it builds itself:

1. Push this branch to GitHub.
2. In Vercel: **Add New → Project → Import** this repo.
   Vercel detects Vite automatically (`vercel.json` pins framework, `npm run build`,
   and `dist` as the output; the rewrite keeps deep links on the SPA).
3. Deploy. Share links (`…/#b=…`) and saved builds work as-is — everything is
   client-side, no server or env vars needed.

## Run it

```bash
npm install
npm run dev
```

Then open the printed local URL. `npm run build` produces a static bundle in
`dist/` you can host anywhere (GitHub Pages, Netlify, Cloudflare Pages…), and
`npm test` runs the skill-tree integration tests (reducer semantics + a jsdom
render of the tree).

## Assets from the wiki preview capture (MHTML)

The reference capture the builder was checked against (`google_drive/…Interactive Preview….mhtml`)
ships its own assets, now wired in:

- `public/logo-bloodlines.webp` — Bloodlines logo in the header.
- `public/sharingan-pet.gif` — the wiki's pet, next to the header logo.
- `public/tree-bg.png` — the wiki's `Background.png`, fixed page backdrop under a dark tint.
- The **tree's entire `.bsk-*` skin** is the preview's own stylesheet (extracted from the
  capture), verbatim: purple panel, copper-bordered square nodes, light beam, foldable
  **Your Build** box (left), skill card (right-bottom), Return / zoom / **Fullscreen** tools,
  the Otsutsuki 5-cap checkbox, and the ≤720px mobile query — plus the inline SVG currency
  icons (Ryu / Shard / Fragments / item) and the Chakra Heart image lifted from its markup.

## Wiki imagery

Skill icons in the tree and the original in-game tooltip panels under armor
stats are the wiki's own image assets (the Bloodlines wiki preview page and
its armor reference), fetched into `public/icons/` and `public/armor/`.

## Data sources

Game data is seeded from the community-maintained sources below (snapshot
Sept–Dec 2026). Numbers change between patches — always verify in game:

- [bloodlines-wiki.pages.dev](https://bloodlines-wiki.pages.dev/) — jutsu
  reference, awakening reference, trait directory, currencies, unlock flow
- [Forgotten Stories Bloodlines field guide](https://forgottenstories.org/bloodlines/)
  — path cost tables, clan bonus tables, modes grouped by function
- The legacy Bloodlines Trello board (pre-Oct 2026 graphics update)

Not affiliated with the game, its developers, or Roblox.

## Editing the data

All game data lives in plain TypeScript modules under `src/data/`:

| File | Contents |
| --- | --- |
| `clans.ts` | 15 clans: bonuses, perks, shard caps, exclusives |
| `paths.ts` | Skill-tree paths with costs and move lists |
| `moves.ts` | Every move with type, description, conflicts |
| `modes.ts` | Awakenings with requirements, inputs, warnings |
| `traits.ts` | 29 traits, 15 flaws, 13 weapons |

Edit those files and the planner, validation and share links all update.
