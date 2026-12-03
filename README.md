# EMBERLEX — the word duel where the alphabet burns

[![make.fun bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/mumun110795/emberlex-20261203/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/mumun110795/emberlex-20261203/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Every letter burns as you play it — A is worth 3, then 1, then ash; the alphabet is the clock.**

EMBERLEX is a word duel in a candlelit lexicographers' parlour. You and five named rival
wordsmiths share **one alphabet strip of 26 brass letters**. Every letter either side plays
strikes the strip: 4 strikes fade a letter to a third of its value, 8 strikes turn it to ash —
unplayable for everyone. A season is **12 rounds**; each round you draw a tray, stake the
round on one of two **contracts** ("a word with a Q in it pays ×4", "7+ letters pays ×2 and
+12", an animal word pays ×3…), and build a word whose price computes on screen as you lay
tiles: *letter values after burn × contract multiplier + flat bonus − ink spent*. The featured
rival answers from her own tray, and at dusk she burns one more letter — aimed at the letter
your best word cannot live without. Her plaque carries her face, her intent, her threat, and
its counter, priced: play your Q-word now, pass and lose it, or shield the letter for 18c.

Ink is spent a point a tile and refills at dawn; satisfied contracts pay coins; between
rounds the shop sells **5 upgrades** (Second Tray, Deep Inkwell, Gilded Tiles, Letter Lens,
Ash Charm) plus Ember Shields and Vowel Vouchers. The season ends in a printed **ledger**:
every word played by both sides with its arithmetic, the letters each side struck, coins in
and out, the damage itemised, and the verdict.

**The counts:** 26 letters · 12 rounds · 5 rivals · 8 contracts · 5 upgrades · a curated
dictionary of common English words the game validates against.

## Play it

The game is the static site in `game/` — no dependencies, no network. Serve the folder and
open it in a desktop browser:

```
cd game && python3 -m http.server 8080   # then open http://localhost:8080
```

Click tray tiles (or type) to build a word, click a contract card to stake the round, then
PLAY. `?seed=N` replays a season exactly; `?shot=cover|finale|systems|ledger` renders the
four screenshot scenes; `?test=play` plays a whole season headlessly and reports it.

## Hand it in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

copies `game/` and `screenshots/` to the output directory and writes `dossier.json` there
with the vendored make.fun library (`vendor/makefun-game.ts`, unchanged from the kit).

## Source map — one file per visible mechanic

| File | The job it does |
| --- | --- |
| `game/src/letterValues.js` | what each letter pays, bright → faded → ash |
| `game/src/burnStrip.js` | the shared strip: strikes, stages, shields, counts |
| `game/src/wordList.js` + `dictionary.js` | the parlour dictionary; validation and word-finding |
| `game/src/tray.js` | the tile bag and the trays dealt from it |
| `game/src/contracts.js` | the 8 contract cards and their tests |
| `game/src/wordScoring.js` | the score line's arithmetic and the rules of a legal play |
| `game/src/rivalRoster.js` + `rivalBrain.js` | the 5 rivals; how each chooses words, burns, and declares intent |
| `game/src/inkLedger.js` | coins and ink, and every movement of both |
| `game/src/shopUpgrades.js` | the shop: 5 upgrades, 2 consumables, prices |
| `game/src/season.js` | the 12-round season state machine |
| `game/src/duelLedger.js` | the season's book: rounds, damage, totals |
| `game/src/render*.js` + `draw.js` | the parlour, faces, strip, tiles, HUD, shop and ledger screens |
| `game/src/input.js` | mouse and keyboard, through the same path the smoke test drives |
| `game/src/shots.js` | the four screenshot scenes, staged from real states |

---

Built for the make.fun bounty [Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · referral: vdsf53gd
