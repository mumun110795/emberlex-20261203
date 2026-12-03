// dictionary.js — word validation and word finding over the parlour dictionary (wordList.js,
// unioned with its animal subset, kept to the playable 3–9 letter range). findWords is the
// search the rival wordsmiths think with: every dictionary word a tray can spell without
// touching an ash letter.

import { WORD_CHUNKS, ANIMAL_WORDS } from "./wordList.js";
import { isAsh } from "./burnStrip.js";

export const WORDS = (() => {
  const set = new Set();
  for (const w of WORD_CHUNKS.join(" ").split(/\s+/)) {
    if (w.length >= 3 && w.length <= 9) set.add(w);
  }
  for (const w of ANIMAL_WORDS) if (w.length >= 3 && w.length <= 9) set.add(w);
  return set;
})();

export const WORD_LIST = [...WORDS].sort();

export function isWord(word) {
  return WORDS.has(word.toLowerCase());
}

export function isAnimal(word) {
  return ANIMAL_WORDS.has(word.toLowerCase());
}

function letterCounts(str) {
  const counts = {};
  for (const ch of str) counts[ch] = (counts[ch] || 0) + 1;
  return counts;
}

// Every dictionary word spellable from the tray letters (a multiset), skipping any word that
// needs an ash letter. Returns lowercase words, longest first.
export function findWords(trayLetters, strip) {
  const tray = letterCounts(trayLetters.join("").toLowerCase());
  const out = [];
  for (const word of WORD_LIST) {
    if (word.length > trayLetters.length) continue;
    let ok = true;
    const need = letterCounts(word);
    for (const ch of word) {
      if (strip && isAsh(strip, ch.toUpperCase())) { ok = false; break; }
      if ((need[ch] || 0) > (tray[ch] || 0)) { ok = false; break; }
    }
    if (ok) out.push(word);
  }
  out.sort((a, b) => b.length - a.length || (a < b ? -1 : 1));
  return out;
}
