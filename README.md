# TIDEBOUND — Salvage of the Drowned Lighthouse

A bioluminescent deep-sea roguelike deckbuilder. You are a salvage diver descending
a sunken lighthouse across 3 acts to relight its heart.

## Signature systems
- **Tide** rises 0→3 each turn, then ebbs — Tide cards grow stronger at high water.
- **Oxygen** is a second life-bar: it drains every combat turn; at 0 you suffocate.

## Content
- 64 unique cards (Attack/Skill/Power × Common/Uncommon/Rare), upgrades (+), 1-of-3 rewards
- 3 divers with distinct starter decks and relics; 15 passive relics; 5 potions
- 19 enemy types + elites + 3 act bosses, all with telegraphed intent badges
- Branching node map per act: combat / elite / event / shop / rest / treasure / boss
- 8 narrative events, shop (buy/remove), rest (heal/upgrade), deck view, piles
- Statuses: Block, Strength, Regen, Thorns, Venom, Vulnerable, Weak
- Animated deep-sea canvas (god-rays, bubbles, parallax lighthouses), particles,
  floating damage numbers, screen shake, fanned hand with hover lift
- Procedural WebAudio ambience + SFX (no external files), mute (M), pause (Esc)
- Keyboard + mouse, seeded runs (?seed=N), fully offline static files

## Structure
- `game/index.html` — layout + CSS
- `game/src/data-cards.js` / `data-enemies.js` / `data-relics.js` — content catalogues
- `game/src/engine.js` — run/combat rules (pure state) · `map.js` — branching descent
- `game/src/ui.js` — cards/HUD/intents · `fx.js` — ambient canvas · `audio.js` — WebAudio
- `game/src/main.js` — screens, input, screenshot staging (?shot=title|combat|map|boss)

Balance verified with a headless greedy-bot simulation (80 seeded runs: ~50% wins).
Run locally: `node serve.ts` then open http://localhost:8080
