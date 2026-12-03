// season.js — a season of EMBERLEX: 12 rounds of duels over one burning alphabet. This module
// owns the game state and the round flow: deal the trays, offer two contracts, take the
// player's word, answer with the featured rival's word, strike the strip for every letter
// played, land the rival's dusk burn, score the off-table rivals, and open the shop between
// rounds. Rendering and input live elsewhere; everything they show is computed here or in
// the scoring modules.

import { createRng, rngInt } from "./rng.js";
import { createStrip, strike, stageOf } from "./burnStrip.js";
import { createBag, drawTiles } from "./tray.js";
import { findWords } from "./dictionary.js";
import { CONTRACTS } from "./contracts.js";
import { scoreWord, validatePlay } from "./wordScoring.js";
import { RIVALS, FEATURED_BY_ROUND } from "./rivalRoster.js";
import { planRivalWord, planDuskBurn, bestWordForTray } from "./rivalBrain.js";
import { createPurse, refillInk, spendInk, earnCoins, spendCoins, INK_AT_DAWN } from "./inkLedger.js";
import { createLedger, recordRound, recordDamage } from "./duelLedger.js";
import { shopItem } from "./shopUpgrades.js";

export const ROUNDS = 12;

export function createSeason(seed) {
  const rng = createRng(seed);
  const state = {
    seed, rng,
    strip: createStrip(),
    bag: createBag(rng),
    purse: createPurse(),
    ledger: createLedger(),
    round: 0,
    phase: "duel", // duel | shop | over
    you: { points: 0 },
    rivals: RIVALS.map((r) => ({ ...r, points: 0 })),
    upgrades: new Set(),
    vouchers: 0,
    tray: [], rivalTray: [], placed: [],
    offered: [], chosenId: null,
    rivalPlan: null, duskBurn: null, roundBest: null,
    ashCharmUsed: false,
    lastResult: null,
    ui: { message: "The parlour is lit. Round 1 begins.", armShield: false },
  };
  startRound(state);
  return state;
}

export function featuredRival(state) {
  return state.rivals.find((r) => r.id === FEATURED_BY_ROUND[state.round - 1]);
}

export function traySize(state) {
  return state.upgrades.has("second-tray") ? 9 : 7;
}

export function inkAtDawn(state) {
  return state.upgrades.has("deep-inkwell") ? 10 : INK_AT_DAWN;
}

export function standings(state) {
  const rows = [{ id: "you", name: "YOU", points: state.you.points, isYou: true },
    ...state.rivals.map((r) => ({ id: r.id, name: r.name, points: r.points, isYou: false }))];
  rows.sort((a, b) => b.points - a.points);
  return rows;
}

// Two distinct contracts, drawn from the deck by the seeded rng.
export function drawContractPair(rng) {
  const deck = [...CONTRACTS];
  const first = deck.splice(rngInt(rng, deck.length), 1)[0];
  const second = deck[rngInt(rng, deck.length)];
  return [first, second];
}

// Deal a tray the parlour would be proud of: raw bag draws can flood with vowels or dead
// letters, so a deal is measured by the best word it can actually score under the round's
// two contracts, and only accepted when that word bites (10+ points). Rejected deals slide
// back under the bag; after 40 tries the best attempt stands (late in a season, ash may
// make even that a scrape). Deterministic: the attempts consume no randomness beyond the
// bag's own shuffle. The round's contracts are drawn before the trays for this reason.
export function dealTray(state, size) {
  const bagAtStart = state.bag.tiles;
  const rejected = [];
  let bestTray = null;
  let bestKey = -Infinity;
  let accepted = null;
  for (let attempt = 0; attempt < 40 && !accepted; attempt++) {
    const tray = drawTiles(state.bag, size);
    let trayBest = -Infinity;
    for (const word of findWords(tray, state.strip)) {
      for (const contract of state.offered) {
        const total = scoreWord(word.toUpperCase(), state.strip, contract).total;
        if (total > trayBest) trayBest = total;
      }
    }
    if (trayBest >= 10) { accepted = tray; break; }
    if (trayBest > bestKey) { bestKey = trayBest; bestTray = tray; }
    rejected.push(tray);
  }
  const chosen = accepted || bestTray;
  // Rejected deals slide back under the bag — all but the chosen one, whose tiles are on
  // the table now and must not also be in the bag. (If the bag ran out and was refilled
  // mid-deal, the rejected tiles are simply lost under the table.)
  if (state.bag.tiles === bagAtStart) {
    for (const tray of rejected) {
      if (tray !== chosen) state.bag.tiles.unshift(...tray);
    }
  }
  return chosen;
}

export function startRound(state) {
  state.round += 1;
  state.phase = "duel";
  state.placed = [];
  state.ashCharmUsed = false;
  state.lastResult = null;
  refillInk(state.purse, state.round === 1 ? 0 : inkAtDawn(state));
  // The pair the shop showed for this round, if it pre-drew one; otherwise a fresh draw.
  // Contracts come first: the trays are dealt to bite on them (see dealTray).
  state.offered = state.nextOffered || drawContractPair(state.rng);
  state.nextOffered = null;
  state.chosenId = state.offered[0].id;
  state.tray = dealTray(state, traySize(state));
  state.rivalTray = dealTray(state, 7);
  const rival = featuredRival(state);
  state.rivalPlan = planRivalWord(rival, state.rivalTray, state.strip, state.offered, state.round);
  state.roundBest = bestWordForTray(state.tray, state.strip, state.offered);
  state.duskBurn = planDuskBurn(rival, state.strip, state.tray, state.roundBest ? state.roundBest.word : null);
  state.ui.message = `Round ${state.round} of ${ROUNDS} — ${rival.name}, ${rival.title}, holds the chair.`;
}

export function placedWord(state) {
  return state.placed.map((i) => state.tray[i]).join("");
}

export function chosenContract(state) {
  return state.offered.find((c) => c.id === state.chosenId) || state.offered[0];
}

// The ash letter the Ash Charm would carry for this word, if any: exactly one ash letter
// type in the word and the charm unused this round.
export function ashPassFor(state, word) {
  if (!state.upgrades.has("ash-charm") || state.ashCharmUsed) return null;
  const ashLetters = [...new Set([...word].filter((L) => stageOf(state.strip, L) >= 2))];
  return ashLetters.length === 1 ? ashLetters[0] : null;
}

function strikeWord(state, word, voucherLetter) {
  let struck = 0;
  let voucherSpent = false;
  for (const L of word) {
    if (voucherLetter && L === voucherLetter && !voucherSpent) { voucherSpent = true; continue; }
    if (strike(state.strip, L) !== "ash") struck += 1;
  }
  return struck;
}


const OFF_ROUND_RANGES = {
  hoarder: (round) => (round >= 10 ? [18, 34] : [8, 22]),
  longform: () => [10, 26],
  shark: () => [12, 28],
  spoiler: () => [10, 22],
  minimal: () => [6, 12],
};

function simulateOffRounds(state, featuredId) {
  const ashCount = Object.values(state.strip.plays).filter((p) => p >= 6).length;
  const scarcity = Math.max(0.35, (26 - ashCount) / 26);
  for (const rival of state.rivals) {
    if (rival.id === featuredId) continue;
    const [lo, hi] = OFF_ROUND_RANGES[rival.trait](state.round);
    rival.points += Math.round((lo + state.rng() * (hi - lo)) * scarcity);
  }
}

// Play the placed word (or pass with an empty placement). Resolves the whole round:
// your word, the rival's answer, the dusk burn, the off-table scores, the ledger entry.
export function playWord(state) {
  if (state.phase !== "duel") return { ok: false, reason: "the round is over" };
  const rival = featuredRival(state);
  const word = placedWord(state);
  const ashBefore = new Set(Object.keys(state.strip.plays).filter((L) => stageOf(state.strip, L) >= 2));
  let youEntry = null;

  if (word.length > 0) {
    const ashPass = ashPassFor(state, word);
    const check = validatePlay(word, state.tray, state.strip, { ashPass });
    if (!check.ok) { state.ui.message = check.reason + "."; return check; }
    const contract = chosenContract(state);
    const voucherLetter = state.vouchers > 0 ? [...word].find((L) => "AEIOU".includes(L)) || null : null;
    const score = scoreWord(word, state.strip, contract, { voucherLetter, ashPass });
    if (state.upgrades.has("gilded-tiles")) {
      score.total += 2;
      score.line += " + 2 GILDED";
    }
    if (score.ink > state.purse.ink) {
      state.ui.message = `Not enough ink: the word costs ${score.ink}, the well holds ${state.purse.ink}.`;
      return { ok: false, reason: "ink" };
    }
    spendInk(state.purse, score.ink);
    if (voucherLetter) state.vouchers -= 1;
    if (ashPass) state.ashCharmUsed = true;
    const struck = strikeWord(state, word, voucherLetter);
    state.you.points += score.total;
    earnCoins(state.purse, score.coins, `${contract.name} paid on '${word}'`);
    youEntry = { word, score, struck };
  }

  // The featured rival answers from her own tray, replanned against the strip as you left it.
  const rivalPlan = planRivalWord(rival, state.rivalTray, state.strip, state.offered, state.round);
  let rivalEntry = null;
  if (rivalPlan) {
    const struck = strikeWord(state, rivalPlan.word, null);
    rival.points += rivalPlan.score.total;
    rivalEntry = { word: rivalPlan.word, score: rivalPlan.score, struck, name: rival.name };
  }

  // The dusk burn lands, whoever it hurts.
  let burnNote = null;
  if (state.duskBurn) {
    const { letter } = state.duskBurn;
    const result = strike(state.strip, letter);
    burnNote = { letter, result };
    const bestDied = state.roundBest && word !== state.roundBest.word &&
      !ashBefore.has(letter) && stageOf(state.strip, letter) >= 2 &&
      state.roundBest.word.includes(letter);
    if (bestDied) {
      recordDamage(state.ledger, state.round,
        `${rival.name} burnt ${letter} to ash — your '${state.roundBest.word}' died unplayed (−${state.roundBest.score.total} pts of word).`);
    }
  }

  simulateOffRounds(state, rival.id);
  recordRound(state.ledger, {
    round: state.round, rivalId: rival.id,
    you: youEntry, rival: rivalEntry, duskBurn: burnNote,
  });
  state.lastResult = { you: youEntry, rival: rivalEntry, duskBurn: burnNote };
  state.phase = state.round >= ROUNDS ? "over" : "shop";
  if (state.phase === "shop") state.nextOffered = drawContractPair(state.rng);
  return { ok: true };
}

export function buyItem(state, id) {
  const item = shopItem(id);
  if (!item) return false;
  if (state.upgrades.has(id)) return false;
  if (!spendCoins(state.purse, item.price, item.name)) return false;
  if (id === "ember-shield") { state.ui.armShield = true; state.ui.message = "Shield bought — click a letter on the strip to protect it."; }
  else if (id === "vowel-voucher") { state.vouchers += 1; }
  else state.upgrades.add(id);
  return true;
}

export function nextRound(state) {
  if (state.phase !== "shop") return;
  startRound(state);
}

export function seasonVerdict(state) {
  const rows = standings(state);
  const place = rows.findIndex((r) => r.isYou) + 1;
  const top = rows[0];
  return { place, champion: place === 1, topName: top.name, topPoints: top.points, yourPoints: state.you.points };
}
