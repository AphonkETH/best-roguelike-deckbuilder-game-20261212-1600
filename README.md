# SALT & CINDER — The Drowned Clock

An original, complete roguelike deckbuilder that plays offline in a desktop browser from static files
(`game/index.html`, no network, no libraries, no image/audio files — all art is procedural canvas,
all sound is synthesized WebAudio).

**Signature mechanic — ASH DETONATION:** ember cards build an Ash meter; at 10 Ash the Drowned Clock
detonates for heavy damage + Burn to all foes. Vent cards convert Ash into energy/cards instead.
Odd turns are FLOW tide (attacks +1 Ash), even turns EBB tide (skills +2 Block).

## Contents
- **3 heroes** with distinct decks/relics: Wren Halloway (ash), Bram Okonkwo (block/thorns), Sable Vey (poison/draw)
- **56 cards** (attack/skill/power/curse; common/uncommon/rare; every card upgradeable at rest sites)
- **18 foes** across 3 acts with readable intents, elites, and 3 bosses (Mother of Pearl, The Sunken Admiral, THE FIRST BELL)
- **18 relics, 8 potions, 10 narrative events**, branching 3-act map (battle/elite/event/shop/rest/treasure/boss)
- Statuses: Vulnerable, Weak, Burn, Poison, Strength, Dexterity, Thorns, Regen; draw/discard/exhaust piles with viewers
- Card rewards, shop (buy/remove), rest (heal/smith), seeded runs, Ascension levels, save/continue, lifetime stats, full codex
- Keyboard (1–9, E, D, M, Esc) + mouse; damage numbers, screen shake, banners, ambient tide audio

## Run
Open `game/index.html` in Chrome, or `node serve.ts` then http://localhost:8080.
Entry program: `node main.ts` copies `game/` + `screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json`.

MIT licensed. All names, art, sounds and mechanics are original.
