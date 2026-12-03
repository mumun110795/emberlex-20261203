// letterValues.js — what each brass letter pays, by burn stage. A letter starts BRIGHT at its
// full ember value, fades to a third of it (rounded down, never under 1) once it has been played
// four times, and turns to ASH — worth 0 and unplayable — after eight plays. A is the postcard:
// worth 3, then 1, then ash. The alphabet is the clock.

export const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export const BRIGHT_VALUE = {
  A: 3, B: 3, C: 3, D: 2, E: 3, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1, M: 3,
  N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};

// Plays needed to leave a stage: 0-3 plays bright, 4-7 faded, 8+ ash. (Four and eight, not
// three and six: at three and six the vowels ash by round five and the season starves —
// playtesting killed more seasons than any rival did.)
export const PLAYS_PER_STAGE = 4;

export function stageOfPlays(plays) {
  return Math.min(2, Math.floor(plays / PLAYS_PER_STAGE));
}

export function valueAtStage(letter, stage) {
  if (stage >= 2) return 0;
  const bright = BRIGHT_VALUE[letter];
  if (stage === 0) return bright;
  return Math.max(1, Math.floor(bright / 3));
}

export const STAGE_NAME = ["BRIGHT", "FADING", "ASH"];
