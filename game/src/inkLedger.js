// inkLedger.js — the player's purse and inkwell. Ink is spent a point a tile on every word
// and refilled at dawn; coins arrive from satisfied contracts and leave at the shop. The
// ledger of movements is kept so the season's receipt can show coins in and out, honestly.

export const INK_AT_DAWN = 6;
export const INK_START = 30;
export const COINS_START = 40;

export function createPurse() {
  return {
    coins: COINS_START, ink: INK_START,
    coinsIn: 0, coinsOut: 0, inkSpent: 0,
    movements: [], // {label, coins} — every coin that moved, for the receipt
  };
}

export function refillInk(purse, amount) {
  purse.ink += amount;
}

export function spendInk(purse, amount) {
  purse.ink -= amount;
  purse.inkSpent += amount;
}

export function earnCoins(purse, amount, label) {
  if (amount <= 0) return;
  purse.coins += amount;
  purse.coinsIn += amount;
  purse.movements.push({ label, coins: amount });
}

export function spendCoins(purse, amount, label) {
  if (purse.coins < amount) return false;
  purse.coins -= amount;
  purse.coinsOut += amount;
  purse.movements.push({ label, coins: -amount });
  return true;
}
