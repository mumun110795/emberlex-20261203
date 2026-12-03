// renderPanels.js — the two full screens that are not duels: the shop between rounds
// (contracts board, five upgrades priced before→after, consumables, and the rules of the
// game printed where a first-time reader cannot miss them) and the season ledger, the
// receipt the whole duel arc ends in.

import { panel, text, wrapText, button, PARCHMENT, PARCHMENT_DIM, BRASS, EMBER, GOOD, BAD } from "./renderParlour.js";
import { CONTRACTS } from "./contracts.js";
import { UPGRADES, CONSUMABLES } from "./shopUpgrades.js";
import { summarise } from "./duelLedger.js";
import { standings, seasonVerdict } from "./season.js";
import { WORD_LIST } from "./dictionary.js";

export const DICTIONARY_COUNT = WORD_LIST.length;

export function drawHowTo(ctx, x, y, w) {
  panel(ctx, x, y, w, 168);
  text(ctx, "HOW TO PLAY", x + 16, y + 30, { size: 16, weight: "bold", color: "#ffd98f" });
  const colW = (w - 64) / 3;
  const cols = [
    ["THE DUEL", "12 rounds. You and the featured rival draw trays from one bag and stake the round on one of two contracts. Click tray tiles — or type — to build a word, then PLAY. Words must be in the parlour dictionary."],
    ["THE BURN", "Every letter either side plays strikes the shared strip: 4 strikes fade it to a third of its value, 8 strikes ash it — dead for everyone. At dusk the rival burns one more letter, aimed at your best word."],
    ["INK & COINS", "Each tile played costs 1 ink; the well refills at dawn. Satisfied contracts pay coins. The shop sells upgrades, shields and vouchers. Finish 1st of 6 after round 12 to take the parlour."],
  ];
  cols.forEach(([head, body], i) => {
    const cx = x + 16 + i * (colW + 16);
    text(ctx, head, cx, y + 58, { size: 13.5, weight: "bold", color: EMBER });
    wrapText(ctx, body, cx, y + 80, colW, { size: 13 });
  });
}

export function drawShopScreen(ctx, state, regions) {
  // Left: next round's stake + the full contract catalogue.
  panel(ctx, 16, 196, 400, 448);
  text(ctx, `ROUND ${state.round + 1} — THE STAKE ON OFFER`, 32, 228, { size: 15, weight: "bold", color: "#ffd98f" });
  (state.nextOffered || state.offered).forEach((c, i) => {
    const y = 244 + i * 64;
    panel(ctx, 28, y, 376, 56, { fill: "rgba(96,58,12,0.55)" });
    text(ctx, c.name, 40, y + 24, { size: 15, weight: "bold", color: "#ffe9bd" });
    text(ctx, `×${c.mult}${c.flat ? ` +${c.flat}` : ""} · ${c.coins}c`, 392, y + 24, { size: 14, weight: "bold", align: "right", color: EMBER });
    text(ctx, c.brief, 40, y + 46, { size: 12.5, color: PARCHMENT });
  });
  text(ctx, "ALL 8 CONTRACTS IN THE DECK", 32, 396, { size: 14, weight: "bold", color: "#ffd98f" });
  CONTRACTS.forEach((c, i) => {
    const y = 420 + i * 26;
    text(ctx, c.name, 32, y, { size: 13.5 });
    text(ctx, `×${c.mult}${c.flat ? ` +${c.flat} pts` : ""} · pays ${c.coins}c`, 404, y, { size: 13, align: "right", color: PARCHMENT_DIM });
  });

  // Centre: the five upgrades, before → after, priced.
  text(ctx, "THE SHOP — FIVE UPGRADES", 682, 222, { size: 17, weight: "bold", align: "center", color: "#ffd98f" });
  UPGRADES.forEach((u, i) => {
    const y = 234 + i * 84;
    const owned = state.upgrades.has(u.id);
    panel(ctx, 432, y, 500, 78, { fill: owned ? "rgba(52,64,26,0.75)" : "rgba(38,22,8,0.92)", edge: owned ? GOOD : BRASS });
    text(ctx, u.name, 446, y + 26, { size: 16, weight: "bold", color: "#ffe9bd" });
    text(ctx, owned ? "OWNED" : `${u.price}c`, 918, y + 26, { size: 15, weight: "bold", align: "right", color: owned ? GOOD : EMBER });
    text(ctx, `${u.before}  →  ${u.after}`, 446, y + 50, { size: 14, color: "#ffd98f" });
    text(ctx, u.blurb, 446, y + 70, { size: 12, color: PARCHMENT_DIM });
    if (!owned && regions) regions.push({ x: 432, y, w: 500, h: 78, action: { type: "buy", id: u.id } });
  });

  // Right: consumables, purse, and onward.
  panel(ctx, 948, 196, 316, 448);
  text(ctx, "CONSUMABLES", 964, 228, { size: 15, weight: "bold", color: "#ffd98f" });
  CONSUMABLES.forEach((c, i) => {
    const y = 244 + i * 104;
    panel(ctx, 960, y, 292, 96, { fill: "rgba(38,22,8,0.9)" });
    text(ctx, c.name, 972, y + 26, { size: 15, weight: "bold", color: "#ffe9bd" });
    text(ctx, `${c.price}c`, 1240, y + 26, { size: 14, weight: "bold", align: "right", color: EMBER });
    wrapText(ctx, c.blurb, 972, y + 48, 268, { size: 12.5 });
    if (regions) regions.push({ x: 960, y, w: 292, h: 96, action: { type: "buy", id: c.id } });
  });
  text(ctx, `Vouchers held: ${state.vouchers}`, 964, 478, { size: 14 });
  text(ctx, `PURSE — ${state.purse.coins} COINS · ${state.purse.ink} INK`, 964, 512, { size: 15, weight: "bold", color: "#ffd98f" });
  wrapText(ctx, state.ui.armShield
    ? "A shield is armed: click a letter on the alphabet strip above to protect it."
    : "Shields are placed on the strip: buy one, then click the letter to protect.", 964, 540, 284, { size: 13, color: PARCHMENT_DIM });
  button(ctx, regions, 964, 584, 284, 44, `TO ROUND ${state.round + 1} →`, { type: "next-round" }, { size: 16 });
}

function shortLine(entry) {
  if (!entry) return "— passed —";
  const s = entry.score;
  return `'${entry.word}' ${s.sum}×${s.mult}${s.flat ? ` +${s.flat}` : ""} −${s.ink} ink = ${s.total}`;
}

export function drawLedgerScreen(ctx, state) {
  const rows = state.ledger.entries;
  // Table header.
  text(ctx, "R", 24, 128, { size: 13, weight: "bold", color: EMBER });
  text(ctx, "YOUR WORD — WITH ITS WORKING", 64, 128, { size: 13, weight: "bold", color: EMBER });
  text(ctx, "THE RIVAL'S ANSWER", 620, 128, { size: 13, weight: "bold", color: EMBER });
  text(ctx, "DUSK", 1090, 128, { size: 13, weight: "bold", color: EMBER });
  rows.forEach((e, i) => {
    const y = 158 + i * 29;
    if (i % 2 === 0) { ctx.fillStyle = "rgba(255,220,150,0.05)"; ctx.fillRect(16, y - 19, 1248, 28); }
    text(ctx, `${e.round}`, 24, y, { size: 14, weight: "bold" });
    text(ctx, shortLine(e.you), 64, y, { size: 14.5, color: e.you ? "#ffe9bd" : PARCHMENT_DIM });
    const rivalText = e.rival ? `${e.rival.name.split(" ")[0]}: ${shortLine(e.rival)}` : "— no word —";
    text(ctx, rivalText, 620, y, { size: 14.5 });
    const burnText = e.duskBurn
      ? (e.duskBurn.result === "shielded" ? `${e.duskBurn.letter} — shield ate it`
        : e.duskBurn.result === "ashed" ? `${e.duskBurn.letter} burnt to ASH`
        : e.duskBurn.result === "faded" ? `${e.duskBurn.letter} faded`
        : `${e.duskBurn.letter} struck`)
      : "—";
    text(ctx, burnText, 1090, y, { size: 13.5, color: e.duskBurn && e.duskBurn.result === "ashed" ? BAD : PARCHMENT_DIM });
  });

  const sum = summarise(state.ledger, state.purse);
  const verdict = seasonVerdict(state);
  const ty = 158 + 12 * 29 + 12;
  panel(ctx, 16, ty, 1248, 168);
  text(ctx, `SEASON TOTALS — your ${sum.yourPoints} pts from ${sum.yourWords} words · featured rivals scored ${sum.rivalPoints} in reply`,
    32, ty + 32, { size: 16, weight: "bold", color: "#ffd98f" });
  text(ctx, `Letters struck by your plays: ${sum.struckByYou} · struck by rivals (words + dusk burns): ${sum.struckByRivals} · ink spent: ${sum.inkSpent}`,
    32, ty + 60, { size: 14.5 });
  text(ctx, `Coins in from contracts: ${sum.coinsIn}c · coins out at the shop: ${sum.coinsOut}c · purse left: ${state.purse.coins}c`,
    32, ty + 86, { size: 14.5 });
  if (sum.damage.length) {
    text(ctx, "DAMAGE, ITEMISED:", 32, ty + 118, { size: 13.5, weight: "bold", color: BAD });
    sum.damage.slice(0, 2).forEach((d, i) => {
      text(ctx, `R${d.round} — ${d.text}`, 32, ty + 140 + i * 20, { size: 12.5, color: "#ffb59d" });
    });
  } else {
    text(ctx, "DAMAGE, ITEMISED: no burn ever killed a word of yours — the parlour was kind, or you were quick.",
      32, ty + 118, { size: 13.5, color: PARCHMENT_DIM });
  }
  const vy = ty + 182;
  panel(ctx, 16, vy, 1248, 92, { fill: "rgba(52,30,8,0.95)", edge: EMBER, edgeWidth: 2.5 });
  const verdictText = verdict.champion
    ? `SEASON VERDICT — YOU TAKE THE PARLOUR: 1ST OF 6 WITH ${verdict.yourPoints} PTS`
    : `SEASON VERDICT — YOU FINISH ${verdict.place} OF 6 WITH ${verdict.yourPoints} PTS · ${verdict.topName} TAKES THE PARLOUR WITH ${verdict.topPoints}`;
  text(ctx, verdictText, 640, vy + 38, { size: 19, weight: "bold", align: "center", color: "#ffe9bd" });
  text(ctx, "NEXT DUEL:  [ REMATCH THE PARLOUR ]    or    [ RAISE THE STAKES — THE ALPHABET STARTS HALF-FADED ]",
    640, vy + 68, { size: 14.5, align: "center", color: PARCHMENT_DIM });
  return standings(state);
}
