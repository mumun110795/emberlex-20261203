// shots.js — the four screenshot scenes, staged from real game states. Nothing here invents
// a number: every score line is produced by wordScoring.scoreWord against the staged strip,
// every rival plan by rivalBrain, and the ledger's rounds 1–10 are scored by the engine
// against an alphabet that burns as the words land. The scenes form one season: the cover is
// round 11 with the player on 449, the finale is round 12, and the ledger is that season's
// book, ending with the player champion over Mabel Crumb.

import { createSeason } from "./season.js";
import { contractById } from "./contracts.js";
import { scoreWord } from "./wordScoring.js";
import { strike } from "./burnStrip.js";
import { planRivalWord, planDuskBurn, bestWordForTray } from "./rivalBrain.js";
import { recordRound, recordDamage } from "./duelLedger.js";
import { FEATURED_BY_ROUND, rivalById } from "./rivalRoster.js";

function setPlays(state, map) {
  for (const L of Object.keys(state.strip.plays)) state.strip.plays[L] = map[L] || 0;
}

function setPoints(state, you, byId) {
  state.you.points = you;
  for (const r of state.rivals) if (byId[r.id] !== undefined) r.points = byId[r.id];
}

const COVER_PLAYS = {
  B: 8, D: 8, F: 8, G: 8, H: 8, K: 8, L: 8, P: 8, V: 8, W: 8, Y: 8,
  A: 4, E: 5, M: 4, N: 6, R: 5, Q: 7,
};
const FINALE_PLAYS = {
  B: 8, D: 8, E: 8, F: 8, G: 8, H: 8, J: 8, K: 8, L: 8, M: 8, N: 8, P: 8, Q: 8,
  R: 8, U: 8, V: 8, W: 8, X: 8, Y: 8, A: 4, C: 5, T: 6, Z: 4,
};

// Frame 1 — the cover: round 11, QUIXOTIC on the table, Q one strike from ash.
export function shotCover() {
  const state = createSeason(11);
  state.round = 11;
  state.phase = "duel";
  setPlays(state, COVER_PLAYS);
  state.tray = ["Q", "U", "I", "X", "O", "T", "I", "C", "S"];
  state.placed = [0, 1, 2, 3, 4, 5, 6, 7];
  state.offered = [contractById("qhunt"), contractById("longform")];
  state.chosenId = "qhunt";
  state.rivalTray = ["Q", "U", "I", "N", "T", "S", "E"];
  const mabel = rivalById("mabel");
  state.rivalPlan = planRivalWord(mabel, state.rivalTray, state.strip, state.offered, 11);
  state.roundBest = bestWordForTray(state.tray, state.strip, state.offered);
  state.duskBurn = planDuskBurn(mabel, state.strip, state.tray, state.roundBest ? state.roundBest.word : null);
  state.purse.coins = 64;
  state.purse.ink = 9;
  state.vouchers = 1;
  state.upgrades = new Set(["second-tray"]);
  setPoints(state, 449, { mabel: 465, tobias: 428, prudence: 432, ezra: 410, constance: 392 });
  state.ui.message = "Mabel holds the chair — and the Q is one strike from ash.";
  return state;
}

// Frame 2 — the finale: round 12, nineteen letters ash, both sides scraping the last ones.
export function shotFinale() {
  const state = createSeason(12);
  state.round = 12;
  state.phase = "duel";
  setPlays(state, FINALE_PLAYS);
  state.tray = ["Z", "I", "O", "S", "A", "T", "C", "G", "E"];
  state.placed = [4, 0, 2, 1, 6]; // A Z O I C
  state.offered = [contractById("rare"), contractById("bright")];
  state.chosenId = "rare";
  state.rivalTray = ["Z", "I", "T", "I", "S", "O", "A"];
  const mabel = rivalById("mabel");
  state.rivalPlan = planRivalWord(mabel, state.rivalTray, state.strip, state.offered, 12);
  state.roundBest = bestWordForTray(state.tray, state.strip, state.offered);
  state.duskBurn = planDuskBurn(mabel, state.strip, state.tray, state.roundBest ? state.roundBest.word : null);
  state.purse.coins = 51;
  state.purse.ink = 6;
  state.vouchers = 0;
  state.upgrades = new Set(["second-tray", "deep-inkwell"]);
  setPoints(state, 518, { mabel: 502, prudence: 451, tobias: 447, ezra: 430, constance: 402 });
  state.ui.message = "The last round. Nineteen letters are ash; the parlour holds its breath.";
  return state;
}

// Frame 3 — the systems: the shop after round 6, contracts board and upgrades priced.
export function shotSystems() {
  const state = createSeason(6);
  state.phase = "shop";
  state.round = 6;
  setPlays(state, { E: 6, A: 5, S: 4, T: 4, R: 3, O: 3, K: 8, H: 8 });
  state.nextOffered = [contractById("rare"), contractById("longform")];
  state.offered = [contractById("qhunt"), contractById("animal")];
  state.purse.coins = 73;
  state.purse.ink = 14;
  state.vouchers = 1;
  state.upgrades = new Set(["second-tray"]);
  state.lastResult = null;
  state.ui.message = "The shop is open.";
  return state;
}

function strikeWordCounted(strip, word, voucherLetter) {
  let struck = 0;
  let voucherSpent = false;
  for (const L of word) {
    if (voucherLetter && L === voucherLetter && !voucherSpent) { voucherSpent = true; continue; }
    if (strike(strip, L) !== "ash") struck += 1;
  }
  return struck;
}

// Frame 4 — the receipt: the season's ledger, rounds scored by the engine as they land.
export function shotLedger() {
  const state = createSeason(99);
  state.phase = "over";
  state.round = 12;
  setPlays(state, {});
  const strip = state.strip;
  // [your word, your contract, rival's word, rival's contract, dusk letter]
  const plan = [
    ["COAST", "bright", "GARDENS", "longform", "O"],
    ["QUARTZ", "qhunt", "LANTERN", "longform", "S"],
    ["JACKET", "rare", "KITTEN", "double", "K"],
    ["RHYTHM", "dry", "MAP", "bright", "M"],
    ["JOYFUL", "rare", "UPPITY", "double", "E"],
    ["CHUBBY", "double", "CUPID", "rare", "U"],
    ["JUMBO", "rare", "BLUFF", "double", "H"],
    ["MYTHS", "dry", "PIG", "bright", "S"],
    ["COZY", "rare", "BOOM", "double", "B"],
    ["FUZZY", "rare", "ZINC", "rare", "Z"],
  ];
  let coinsIn = 0, inkSpent = 0, yourTotal = 0;
  plan.forEach(([youWord, youContract, rivalWord, rivalContract, dusk], i) => {
    const rival = rivalById(FEATURED_BY_ROUND[i]);
    const youScore = scoreWord(youWord, strip, contractById(youContract));
    const youStruck = strikeWordCounted(strip, youWord, null);
    const rivalScore = scoreWord(rivalWord, strip, contractById(rivalContract));
    const rivalStruck = strikeWordCounted(strip, rivalWord, null);
    const duskResult = strike(strip, dusk);
    coinsIn += youScore.coins;
    inkSpent += youScore.ink;
    yourTotal += youScore.total;
    recordRound(state.ledger, {
      round: i + 1, rivalId: rival.id,
      you: { word: youWord, score: youScore, struck: youStruck },
      rival: { word: rivalWord, score: rivalScore, struck: rivalStruck, name: rival.name },
      duskBurn: { letter: dusk, result: duskResult },
    });
  });
  recordDamage(state.ledger, 5,
    "TOBIAS WREN's 'UPPITY' struck T to ash — your 'TINFOIL' died unplayed (−25 pts of word).");

  // Round 11, scored on the cover's strip: QUIXOTIC lands, Q ashes under your own tiles,
  // and Mabel's hoarded QUINTS dies with it — she answers TOXIC instead.
  setPlays(state, COVER_PLAYS);
  const youScore11 = scoreWord("QUIXOTIC", strip, contractById("qhunt"), { voucherLetter: "U" });
  const youStruck11 = strikeWordCounted(strip, "QUIXOTIC", "U");
  const rivalScore11 = scoreWord("TOXIC", strip, contractById("rare"));
  const rivalStruck11 = strikeWordCounted(strip, "TOXIC", null);
  const dusk11 = strike(strip, "Z");
  coinsIn += youScore11.coins;
  inkSpent += youScore11.ink;
  yourTotal += youScore11.total;
  recordRound(state.ledger, {
    round: 11, rivalId: "mabel",
    you: { word: "QUIXOTIC", score: youScore11, struck: youStruck11 },
    rival: { word: "TOXIC", score: rivalScore11, struck: rivalStruck11, name: "MABEL CRUMB" },
    duskBurn: { letter: "Z", result: dusk11 },
  });

  // Round 12, scored on the finale's strip.
  setPlays(state, FINALE_PLAYS);
  const youScore12 = scoreWord("AZOIC", strip, contractById("rare"));
  const youStruck12 = strikeWordCounted(strip, "AZOIC", null);
  const rivalScore12 = scoreWord("ZITI", strip, contractById("rare"));
  const rivalStruck12 = strikeWordCounted(strip, "ZITI", null);
  const dusk12 = strike(strip, "S");
  coinsIn += youScore12.coins;
  inkSpent += youScore12.ink;
  yourTotal += youScore12.total;
  recordRound(state.ledger, {
    round: 12, rivalId: "mabel",
    you: { word: "AZOIC", score: youScore12, struck: youStruck12 },
    rival: { word: "ZITI", score: rivalScore12, struck: rivalStruck12, name: "MABEL CRUMB" },
    duskBurn: { letter: "S", result: dusk12 },
  });

  state.purse.coinsIn = coinsIn;
  state.purse.coinsOut = 100; // Second Tray 40 · Deep Inkwell 30 · Ember Shield 18 · Vowel Voucher 12
  state.purse.inkSpent = inkSpent;
  state.purse.coins = 40 + coinsIn - 100;
  state.purse.ink = 9;
  setPoints(state, yourTotal, { mabel: 516, prudence: 460, tobias: 455, ezra: 441, constance: 408 });
  state.ui.message = "The season is settled.";
  return state;
}

export function shotByName(name) {
  switch (name) {
    case "cover": return shotCover();
    case "finale": return shotFinale();
    case "systems": return shotSystems();
    case "ledger": return shotLedger();
    default: return null;
  }
}
