// state.js — how a game comes into being: the season seed (from the URL, or the parlour's
// house seed), the hard mode where the alphabet starts half-faded, and the page parameters
// (?shot= for the screenshot scenes, ?test=play for the headless season). Keeping this here
// means main.js only wires the canvas up.

import { createSeason } from "./season.js";

export const HOUSE_SEED = 20261203;

export function parseParams(search) {
  const params = new URLSearchParams(search || "");
  return {
    seed: Number(params.get("seed")) || HOUSE_SEED,
    shot: params.get("shot"),
    test: params.get("test"),
    hard: params.get("hard") === "1",
  };
}

export function createGame(seed, hard = false) {
  const state = createSeason(seed);
  if (hard) {
    // Raise the stakes: every letter starts with three strikes — half the alphabet faded.
    for (const L of Object.keys(state.strip.plays)) state.strip.plays[L] = 3;
    state.ui.message = "The stakes are raised: the alphabet starts half-faded.";
  }
  return state;
}
