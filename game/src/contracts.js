// contracts.js — the parlour's contract cards. Each round two are offered and the duelist
// stakes the round on one before playing: satisfy it and the word's letter sum is multiplied
// and the house pays coins; miss it and the word pays face value at ×1. Every contract's test
// is a plain function of the word and the strip, so the score line can show its working.

import { isAnimal } from "./dictionary.js";
import { stageOf } from "./burnStrip.js";

const VOWELS = new Set(["A", "E", "I", "O", "U"]);

export const CONTRACTS = [
  {
    id: "qhunt", name: "THE Q HUNT", mult: 4, flat: 0, coins: 20,
    brief: "a word with a Q in it pays ×4",
    test: (word) => word.includes("Q"),
  },
  {
    id: "rare", name: "RARE EMBERS", mult: 3, flat: 0, coins: 15,
    brief: "a word using a J, X, Q or Z pays ×3",
    test: (word) => /[JXQZ]/.test(word),
  },
  {
    id: "animal", name: "THE MENAGERIE", mult: 3, flat: 0, coins: 15,
    brief: "an animal word pays ×3",
    test: (word) => isAnimal(word),
  },
  {
    id: "dry", name: "THE DRY WORD", mult: 3, flat: 0, coins: 15,
    brief: "a word with no A, E, I, O or U pays ×3",
    test: (word) => ![...word].some((ch) => VOWELS.has(ch)),
  },
  {
    id: "longform", name: "LONGFORM", mult: 2, flat: 12, coins: 10,
    brief: "a word of 7+ letters pays ×2 and +12",
    test: (word) => word.length >= 7,
  },
  {
    id: "bright", name: "ALL BRIGHT", mult: 2, flat: 0, coins: 10,
    brief: "a word using only bright (unburnt) letters pays ×2",
    test: (word, strip) => [...word].every((ch) => stageOf(strip, ch) === 0),
  },
  {
    id: "double", name: "DOUBLE STRIKE", mult: 2, flat: 0, coins: 8,
    brief: "a word with a doubled letter pays ×2",
    test: (word) => /(.)\1/.test(word),
  },
  {
    id: "opener", name: "VOWEL OPENER", mult: 2, flat: 0, coins: 8,
    brief: "a word starting with a vowel pays ×2",
    test: (word) => VOWELS.has(word[0]),
  },
];

export function contractById(id) {
  return CONTRACTS.find((c) => c.id === id) || null;
}
