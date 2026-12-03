// draw.js — the composer: one function that paints whichever screen the season is on
// (duel, shop, ledger) into the parlour. It also computes the live score line for the word
// on the table — shown in the banner and under the word — from wordScoring, so what the
// player sees is exactly what playing the word would pay.

import { drawParlour, panel, text, button, PARCHMENT, PARCHMENT_DIM, EMBER, GOOD, BAD } from "./renderParlour.js";
import { drawStrip } from "./renderStrip.js";
import { drawWordTiles, drawTray } from "./renderTiles.js";
import { drawBanner, drawRivalPlaque, drawContracts, drawDilemma, drawStandings, previewScore } from "./renderHud.js";
import { drawShopScreen, drawLedgerScreen, drawHowTo, DICTIONARY_COUNT } from "./renderPanels.js";
import { featuredRival, placedWord, ashPassFor } from "./season.js";
import { letterParts, validatePlay } from "./wordScoring.js";
import { stageCounts } from "./burnStrip.js";

export const VIEW_W = 1280;
export const VIEW_H = 853;

const COUNTS_LINE = () => `26 LETTERS · 12 ROUNDS · 5 RIVALS · 8 CONTRACTS · 5 UPGRADES · ${DICTIONARY_COUNT.toLocaleString("en-US")} WORDS IN THE DICTIONARY`;
const CONCEPT_LINE = "Every letter burns as you play it — A is worth 3, then 1, then ash; the alphabet is the clock.";

function liveLine(state) {
  const word = placedWord(state);
  const rival = featuredRival(state);
  if (!word) return `${rival.name} HOLDS THE CHAIR`;
  const preview = previewScore(state);
  const check = validatePlay(word, state.tray, state.strip, { ashPass: ashPassFor(state, word) });
  if (check.ok && preview) return preview.line;
  const parts = letterParts(word, state.strip);
  const terms = parts.map((p) => `${p.letter}${p.value}`).join("+");
  const sum = parts.reduce((s, p) => s + p.value, 0);
  return `'${word}…' = ${terms} = ${sum} SO FAR`;
}

function drawPursePanel(ctx, state, x, y, w) {
  panel(ctx, x, y, w, 208);
  text(ctx, "YOUR PURSE & TOOLS", x + 14, y + 28, { size: 15, weight: "bold", color: "#ffd98f" });
  const shielded = Object.keys(state.strip.shielded).filter((L) => state.strip.shielded[L]);
  const lines = [
    `${state.purse.coins} coins · ${state.purse.ink} ink in the well`,
    `Vowel vouchers held: ${state.vouchers}`,
    shielded.length ? `Shielded: ${shielded.join(", ")}` : "No letter shielded",
    state.upgrades.size ? `Upgrades: ${[...state.upgrades].join(", ")}` : "No upgrades yet — the shop opens between rounds",
    state.ui.armShield ? "A SHIELD IS ARMED — click a strip letter" : "",
  ];
  lines.forEach((ln, i) => {
    if (ln) text(ctx, ln, x + 14, y + 58 + i * 27, { size: 13.5, color: i === 4 ? EMBER : PARCHMENT });
  });
}

function drawDuel(ctx, state, regions) {
  drawBanner(ctx, state, liveLine(state));
  drawStrip(ctx, state.strip, regions);
  drawRivalPlaque(ctx, state, 16, 196, 300);
  drawPursePanel(ctx, state, 16, 524, 300);
  drawContracts(ctx, state, 612, 200, regions);
  // The word on the table.
  text(ctx, "YOUR WORD ON THE TABLE", 612, 336, { size: 14, weight: "bold", align: "center", color: "#ffd98f" });
  state.ashCharmLetter = ashPassFor(state, placedWord(state));
  drawWordTiles(ctx, state, 612, 348);
  const word = placedWord(state);
  const preview = previewScore(state);
  if (word && preview) {
    const check = validatePlay(word, state.tray, state.strip, { ashPass: state.ashCharmLetter });
    // The score line shrinks to fit the centre column — it never reaches the side panels.
    let lineSize = 16.5;
    ctx.font = `bold ${lineSize}px Georgia, 'Noto Serif', serif`;
    while (ctx.measureText(preview.line).width > 552 && lineSize > 11) {
      lineSize -= 0.5;
      ctx.font = `bold ${lineSize}px Georgia, 'Noto Serif', serif`;
    }
    text(ctx, preview.line, 612, 452, {
      size: lineSize, weight: "bold", align: "center", color: check.ok ? GOOD : "#ffd98f",
    });
    text(ctx, check.ok ? "✓ in the parlour dictionary" : check.reason, 612, 476, {
      size: 13.5, align: "center", color: check.ok ? GOOD : BAD,
    });
  } else {
    text(ctx, "lay tiles from your tray — the price computes as you build", 612, 452, { size: 14.5, align: "center", color: PARCHMENT_DIM });
  }
  text(ctx, state.ui.message, 612, 500, { size: 14, align: "center", color: PARCHMENT });
  text(ctx, "YOUR TRAY — CLICK TILES, OR TYPE", 612, 528, { size: 13, weight: "bold", align: "center", color: PARCHMENT_DIM });
  drawTray(ctx, state, 612 - (state.tray.length * 63 - 7) / 2, 538, regions);
  button(ctx, regions, 372, 636, 200, 50, "PLAY WORD ⏎", { type: "play" }, { size: 17 });
  button(ctx, regions, 584, 636, 130, 50, "PASS", { type: "pass" }, { size: 16 });
  button(ctx, regions, 726, 636, 130, 50, "CLEAR", { type: "clear" }, { size: 16 });
  drawDilemma(ctx, state, 908, 196, 356, regions);
  drawStandings(ctx, state, 908, 524, 356);
  const pips = Array.from({ length: 12 }, (_, i) => (i + 1 < state.round ? "●" : i + 1 === state.round ? "◉" : "○")).join(" ");
  text(ctx, `ROUNDS ${pips}`, 640, 758, { size: 15, align: "center", color: PARCHMENT_DIM });
  text(ctx, CONCEPT_LINE, 640, 806, { size: 14.5, align: "center", color: "#ffd98f" });
  text(ctx, COUNTS_LINE(), 640, 832, { size: 13, align: "center", color: PARCHMENT_DIM });
}

function drawShop(ctx, state, regions) {
  const last = state.lastResult;
  const sub = last
    ? `Round ${state.round} settled — you: ${last.you ? `'${last.you.word}' = ${last.you.score.total}` : "passed"} · rival: ${last.rival ? `'${last.rival.word}' = ${last.rival.score.total}` : "no word"} · dusk: ${last.duskBurn ? last.duskBurn.letter + " " + last.duskBurn.result : "—"}`
    : "the parlour shop";
  drawBanner(ctx, state, `THE SHOP — BETWEEN ROUNDS`, sub);
  drawStrip(ctx, state.strip, regions);
  drawShopScreen(ctx, state, regions);
  drawHowTo(ctx, 16, 660, 1248);
}

function drawLedger(ctx, state, regions) {
  drawBanner(ctx, state, "THE SEASON LEDGER — EVERY WORD, PRICED", "the receipt");
  drawLedgerScreen(ctx, state);
  text(ctx, COUNTS_LINE(), 640, 838, { size: 13, align: "center", color: PARCHMENT_DIM });
}

export function drawGame(ctx, state) {
  const regions = [];
  state.ui.regions = regions;
  const gloom = state.phase === "duel" && state.round >= 12 ? 0.55 : state.phase === "over" ? 0.3 : 0;
  drawParlour(ctx, VIEW_W, VIEW_H, gloom);
  if (state.phase === "shop") drawShop(ctx, state, regions);
  else if (state.phase === "over") drawLedger(ctx, state, regions);
  else drawDuel(ctx, state, regions);
  return regions;
}

export { stageCounts };
