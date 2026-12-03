// duelLedger.js — the season's book: one entry per round with both words and their full
// arithmetic, who struck which letters, and what the burns cost. The receipt screen (frame 4)
// is printed from this book, and the summary counts the season: letters struck by your plays
// against letters struck by rivals, coins in against coins out, and the worst damage done
// to you, itemised — a win-only book would read shallow.

export function createLedger() {
  return { entries: [], damage: [] }; // damage: {round, text} — burns that hurt the player
}

export function recordRound(ledger, entry) {
  ledger.entries.push(entry);
}

export function recordDamage(ledger, round, text) {
  ledger.damage.push({ round, text });
}

export function summarise(ledger, purse) {
  let yourWords = 0, rivalWords = 0, yourPoints = 0, rivalPoints = 0;
  let struckByYou = 0, struckByRivals = 0;
  for (const e of ledger.entries) {
    if (e.you) { yourWords += 1; yourPoints += e.you.score.total; struckByYou += e.you.struck; }
    if (e.rival) { rivalWords += 1; rivalPoints += e.rival.score.total; struckByRivals += e.rival.struck; }
    if (e.duskBurn) struckByRivals += 1;
  }
  return {
    rounds: ledger.entries.length, yourWords, rivalWords, yourPoints, rivalPoints,
    struckByYou, struckByRivals,
    coinsIn: purse.coinsIn, coinsOut: purse.coinsOut, inkSpent: purse.inkSpent,
    damage: ledger.damage,
  };
}
