// input.js — the player's hands: mouse clicks on the regions the last frame registered,
// and the keyboard (type letters to lay tiles, Backspace to take one back, Enter to play,
// Esc to clear). All actions funnel into handleAction, which the headless smoke test also
// drives — so the tested path is the played path.

import { placedWord, playWord, buyItem, nextRound } from "./season.js";
import { shieldLetter } from "./burnStrip.js";
import { spendCoins } from "./inkLedger.js";

export function handleAction(state, action) {
  switch (action.type) {
    case "tray": {
      const i = state.placed.indexOf(action.index);
      if (i >= 0) state.placed.splice(i, 1);
      else state.placed.push(action.index);
      return null;
    }
    case "contract":
      state.chosenId = action.id;
      return null;
    case "play":
      playWord(state);
      return null;
    case "pass":
      state.placed = [];
      playWord(state);
      return null;
    case "clear":
      state.placed = [];
      return null;
    case "buy":
      buyItem(state, action.id);
      return null;
    case "buy-shield-letter": {
      // The dilemma box's priced shield: name the threatened letter and protect it now.
      const burn = state.duskBurn;
      if (burn && state.purse.coins >= 18 && spendCoins(state.purse, 18, "EMBER SHIELD")) {
        shieldLetter(state.strip, burn.letter);
        state.ui.message = `${burn.letter} is shielded — her dusk burn will break on it.`;
      }
      return null;
    }
    case "strip": {
      if (state.ui.armShield) {
        shieldLetter(state.strip, action.letter);
        state.ui.armShield = false;
        state.ui.message = `${action.letter} is shielded — its next strike is swallowed.`;
      }
      return null;
    }
    case "next-round":
      nextRound(state);
      return null;
    case "new-season":
      return "new-season";
    case "new-season-hard":
      return "new-season-hard";
    default:
      return null;
  }
}

export function clickAt(state, x, y) {
  const regions = state.ui.regions || [];
  for (let i = regions.length - 1; i >= 0; i--) {
    const r = regions[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      return handleAction(state, r.action);
    }
  }
  return null;
}

export function handleKey(state, key) {
  if (state.phase !== "duel") {
    if (key === "Enter" && state.phase === "shop") return handleAction(state, { type: "next-round" });
    return null;
  }
  if (key === "Enter") return handleAction(state, { type: "play" });
  if (key === "Backspace") { state.placed.pop(); return null; }
  if (key === "Escape") { state.placed = []; return null; }
  if (/^[a-zA-Z]$/.test(key)) {
    const letter = key.toUpperCase();
    const idx = state.tray.findIndex((L, i) => L === letter && !state.placed.includes(i));
    if (idx >= 0) state.placed.push(idx);
  }
  return null;
}

export { placedWord };
