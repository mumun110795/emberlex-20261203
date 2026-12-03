// rivalBrain.js — how a rival thinks: which word to play from her tray under the offered
// contracts, which letter to burn against you at dusk, and what her plaque says she intends.
// Every choice is scored with the same wordScoring the player is judged by, filtered through
// her trait from rivalRoster.js.

import { findWords } from "./dictionary.js";
import { scoreWord, letterSum } from "./wordScoring.js";
import { isAsh, stageOf, valueOf, playsToNextStage } from "./burnStrip.js";
import { BRIGHT_VALUE } from "./letterValues.js";

// Plan a rival's word. Returns {word, contract, score} or null if her tray is dead.
// trait filters: hoarder keeps Q/Z words back before round 10 unless they score 40+;
// minimal takes the cheapest word that still scores; longform maximises length first;
// shark maximises the contract-multiplied total; spoiler maximises total, then damage.
export function planRivalWord(rival, trayLetters, strip, contracts, round) {
  const words = findWords(trayLetters, strip);
  if (!words.length) return null;
  let best = null;
  for (const word of words) {
    const upper = word.toUpperCase();
    for (const contract of contracts) {
      const score = scoreWord(upper, strip, contract);
      const entry = { word: upper, contract, score, key: rankKey(rival, upper, score, round) };
      if (!best || entry.key > best.key) best = entry;
    }
  }
  return best;
}

function rankKey(rival, word, score, round) {
  switch (rival.trait) {
    case "longform":
      return word.length * 1000 + score.total;
    case "minimal":
      // Cheapest sufficient word: prefer short, but a word must still score.
      return (score.total >= 6 ? 500 : 0) - word.length * 10 + score.total;
    case "hoarder": {
      const holdsRare = /[QZ]/.test(word);
      if (holdsRare && round < 10 && score.total < 40) return score.total - 500;
      return score.total + (holdsRare ? 5 : 0);
    }
    case "spoiler":
      return score.total + new Set(word).size;
    default: // shark
      return score.total * 2 + (score.satisfied ? 25 : 0);
  }
}

// The dusk burn: one letter struck after the rival's word. Returns {letter, why} — the why is
// the threat text her plaque carries, and it always names the counter a player has.
export function planDuskBurn(rival, strip, yourTray, yourBestWord) {
  const live = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").filter((L) => !isAsh(strip, L));
  if (!live.length) return null;
  let letter = null;
  let why = "";
  if (rival.trait === "spoiler" || rival.trait === "hoarder") {
    // Burn the letter your best word can least spare: the one in it closest to ash —
    // losing any letter kills the word, but the fragile one dies tonight for certain.
    if (yourBestWord) {
      const inWord = [...new Set(yourBestWord.toUpperCase())].filter((L) => !isAsh(strip, L));
      inWord.sort((a, b) => playsToNextStage(strip, a) - playsToNextStage(strip, b) || valueOf(strip, b) - valueOf(strip, a));
      if (inWord.length) letter = inWord[0];
    }
    if (letter) why = `At dusk she burns ${letter} — the letter your best word cannot live without.`;
  } else if (rival.trait === "shark") {
    letter = live.slice().sort((a, b) => BRIGHT_VALUE[b] - BRIGHT_VALUE[a])[0];
    why = `At dusk she burns ${letter} — the richest letter still bright on the strip.`;
  } else if (rival.trait === "minimal") {
    letter = ["S", "T", "R", "N", "L"].find((L) => !isAsh(strip, L)) || live[0];
    why = `At dusk she burns ${letter} — a common letter every long word leans on.`;
  } else {
    // longform: burns the vowel she has played most this season (strip plays as the record).
    letter = ["E", "A", "O", "I", "U"].filter((L) => !isAsh(strip, L))
      .sort((a, b) => strip.plays[b] - strip.plays[a])[0] || live[0];
    why = `At dusk he burns ${letter} — the vowel his long words have been feeding on.`;
  }
  if (!letter) { letter = live[0]; why = `At dusk she burns ${letter}.`; }
  return { letter, why, stage: stageOf(strip, letter), value: valueOf(strip, letter) };
}

// The intent line on her plaque: what she is doing, in her own terms, from her actual plan.
export function intentLine(rival, plan, round, hasLens) {
  if (!plan) return `${rival.name} stares at a dead tray — no word in it.`;
  const w = plan.word;
  switch (rival.trait) {
    case "hoarder":
      if (/[QZ]/.test(w) && round >= 10) return `She is finally spending her hoard: a ${w.length}-letter word with a rare ember in it.`;
      if (round < 10) return `Hoarding her Q and Z for the finale — ${10 - round} round${10 - round === 1 ? "" : "s"} of patience left.`;
      return `The hoard is open. She plays to end it tonight.`;
    case "longform":
      return `Measuring a ${w.length}-letter word — the longest his tray allows.`;
    case "shark":
      return plan.score.satisfied
        ? `She has a word that satisfies ${plan.contract.name} — she never plays at ×1.`
        : `Even the shark found no contract bite in this tray.`;
    case "spoiler":
      return `His word is only half his plan; the burn after it is the other half.`;
    case "minimal":
      return `A ${w.length}-letter word, ${plan.score.ink} ink, no waste. That is the whole plan.`;
    default:
      return `She is weighing a ${w.length}-letter word.`;
  }
}

// A plan's public hint: with the Letter Lens the exact word shows; without it, only its shape.
export function planHint(plan, hasLens) {
  if (!plan) return "no word";
  if (hasLens) return `'${plan.word}' for ${plan.score.total}`;
  return `${plan.word.length} letters, ≈${Math.max(0, plan.score.total)} pts`;
}

export function bestWordForTray(trayLetters, strip, contracts) {
  // The player's best available word (used for threat targeting and damage notes).
  const words = findWords(trayLetters, strip);
  let best = null;
  for (const word of words) {
    const upper = word.toUpperCase();
    for (const contract of contracts) {
      const score = scoreWord(upper, strip, contract);
      if (!best || score.total > best.score.total) best = { word: upper, contract, score };
    }
  }
  return best;
}

export { letterSum };
