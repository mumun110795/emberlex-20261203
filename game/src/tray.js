// tray.js — the tile bag and the trays dealt from it. The bag holds the parlour's brass tiles
// in roughly Scrabble proportions; when it runs out it is refilled and reshuffled, so a season
// never stalls. A tile whose letter has burned to ash is dealt dead — it sits grey in the tray
// and cannot be played, which is how the burning alphabet starves the late rounds.

import { rngShuffle } from "./rng.js";
import { isAsh } from "./burnStrip.js";

const BAG_COUNTS = {
  A: 9, B: 2, C: 2, D: 4, E: 12, F: 2, G: 3, H: 2, I: 9, J: 1, K: 1, L: 4, M: 2,
  N: 6, O: 8, P: 2, Q: 1, R: 6, S: 4, T: 6, U: 4, V: 2, W: 2, X: 1, Y: 2, Z: 1,
};

export function createBag(rng) {
  const tiles = [];
  for (const [letter, n] of Object.entries(BAG_COUNTS)) {
    for (let i = 0; i < n; i++) tiles.push(letter);
  }
  return { tiles: rngShuffle(rng, tiles), rng };
}

export function drawTiles(bag, count) {
  const out = [];
  while (out.length < count) {
    if (bag.tiles.length === 0) {
      const fresh = createBag(bag.rng);
      bag.tiles = fresh.tiles;
    }
    out.push(bag.tiles.pop());
  }
  return out;
}

// A tray tile as the table sees it: its letter, and whether the strip has killed it.
export function tileState(strip, letter) {
  return { letter, dead: isAsh(strip, letter) };
}
