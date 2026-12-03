// burnStrip.js — the shared alphabet strip: 26 brass letters over the parlour table, one strip
// for BOTH duelists. Every letter played by either side is struck on the strip; four strikes
// fade it, eight turn it to ash. An ember shield swallows one strike on its letter. This module
// owns that state and nothing else.

import { LETTERS, stageOfPlays, valueAtStage, PLAYS_PER_STAGE } from "./letterValues.js";

export function createStrip() {
  const plays = {};
  const shielded = {};
  for (const L of LETTERS) { plays[L] = 0; shielded[L] = false; }
  return { plays, shielded };
}

export function stageOf(strip, letter) {
  return stageOfPlays(strip.plays[letter]);
}

export function valueOf(strip, letter) {
  return valueAtStage(letter, stageOf(strip, letter));
}

export function isAsh(strip, letter) {
  return stageOf(strip, letter) >= 2;
}

// Strike one letter once (a play, or a rival's deliberate burn). Returns what happened:
// "shielded" (the shield ate it), "faded" (crossed into stage 1), "ashed" (crossed into
// stage 2), "struck" (no stage change), or "ash" (already ash, nothing to burn).
export function strike(strip, letter) {
  if (isAsh(strip, letter)) return "ash";
  if (strip.shielded[letter]) {
    strip.shielded[letter] = false;
    return "shielded";
  }
  const before = stageOf(strip, letter);
  strip.plays[letter] += 1;
  const after = stageOf(strip, letter);
  if (after === 2 && before === 1) return "ashed";
  if (after === 1 && before === 0) return "faded";
  return "struck";
}

export function shieldLetter(strip, letter) {
  strip.shielded[letter] = true;
}

export function stageCounts(strip) {
  const counts = [0, 0, 0];
  for (const L of LETTERS) counts[stageOf(strip, L)] += 1;
  return { bright: counts[0], fading: counts[1], ash: counts[2] };
}

// Plays remaining before the letter leaves its current stage (for "fades in N plays" labels).
export function playsToNextStage(strip, letter) {
  const stage = stageOf(strip, letter);
  if (stage >= 2) return 0;
  return (stage + 1) * PLAYS_PER_STAGE - strip.plays[letter];
}
