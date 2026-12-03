// wordScoring.js — the arithmetic of a played word, and the rules of a legal play. The score
// line is built here and nowhere else, so the banner over the table, the rival's plaque and
// the season ledger all quote the same numbers the engine actually paid:
//   sum of letter values at their burn stages × contract multiplier + flat bonus − ink spent.

import { isWord } from "./dictionary.js";
import { isAsh, valueOf } from "./burnStrip.js";
import { valueAtStage } from "./letterValues.js";

// The per-letter working for a word: [{letter, value, stage}] at the strip's current stages.
export function letterParts(word, strip) {
  return [...word.toUpperCase()].map((letter) => ({
    letter,
    value: valueOf(strip, letter),
  }));
}

export function letterSum(word, strip) {
  return letterParts(word, strip).reduce((sum, p) => sum + p.value, 0);
}

// Score a word. opts.voucherLetter: one letter played on a vowel voucher — it costs no ink
// and (handled by the caller) does not strike the strip. opts.ashPass: one letter the Ash
// Charm lets stand although it is ash; it pays its faded value.
export function scoreWord(word, strip, contract, opts = {}) {
  const w = word.toUpperCase();
  const parts = letterParts(w, strip);
  if (opts.ashPass) {
    for (const p of parts) {
      if (p.letter === opts.ashPass && p.value === 0) p.value = valueAtStage(p.letter, 1);
    }
  }
  const sum = parts.reduce((s, p) => s + p.value, 0);
  const satisfied = contract ? contract.test(w, strip) : false;
  const mult = satisfied ? contract.mult : 1;
  const flat = satisfied ? contract.flat : 0;
  const ink = w.length - (opts.voucherLetter ? 1 : 0);
  const total = sum * mult + flat - ink;
  const coins = satisfied ? contract.coins : 0;
  const terms = parts.map((p) => `${p.letter}${p.value}`).join("+");
  const multText = contract
    ? (satisfied ? `×${mult} ${contract.name}` : `×1 (${contract.name} missed)`)
    : "×1";
  const flatText = flat ? ` + ${flat}` : "";
  const line = `'${w}' = ${terms} = ${sum} ${multText}${flatText} − ${ink} INK = ${total}`;
  return { word: w, parts, sum, satisfied, mult, flat, ink, total, coins, line };
}

// Can this word be played from this tray on this strip? Returns {ok} or {ok:false, reason}
// with the reason a player would be shown. opts.ashPass allows one named ash letter.
export function validatePlay(word, trayLetters, strip, opts = {}) {
  const w = (word || "").toUpperCase();
  if (w.length < 3) return { ok: false, reason: "a word needs at least 3 letters" };
  if (!/^[A-Z]+$/.test(w)) return { ok: false, reason: "letters only" };
  if (!isWord(w)) return { ok: false, reason: `'${w}' is not in the parlour dictionary` };
  const tray = {};
  for (const L of trayLetters) tray[L] = (tray[L] || 0) + 1;
  let ashPassed = false;
  for (const ch of w) {
    if ((tray[ch] || 0) <= 0) return { ok: false, reason: `no ${ch} tile in the tray` };
    tray[ch] -= 1;
    if (isAsh(strip, ch)) {
      if (opts.ashPass === ch && !ashPassed) { ashPassed = true; continue; }
      return { ok: false, reason: `${ch} is ash — it cannot be played` };
    }
  }
  return { ok: true };
}
