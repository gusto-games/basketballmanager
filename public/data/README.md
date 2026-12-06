# Standard data

`standard-pack.json` is the club world the game ships with (owner decision, 6 December 2026): every club, player,
coach, arena and competition carries the game's own name, and provider details and source links are removed. The game
reads it when a career or friendly starts (`src/world/built-in-pack.ts`).

Rebuild it from a real data pack file kept privately by the owner, after the name tables change:
`node scripts/build-standard-pack.mjs <real-pack.json>` (Node 24). The real pack itself never goes into this folder:
this repository is public.
