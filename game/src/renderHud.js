// renderHud.js — the furniture of a duel screen: the computing banner across the top, the
// featured rival's plaque (face, name, intent, threat and its counter), the two contract
// cards on offer, the priced dilemma box, and the standings with the purse. Everything here
// is computed from the live state — the banner's arithmetic is wordScoring's own line.

import { panel, text, wrapText, button, PARCHMENT, PARCHMENT_DIM, BRASS, EMBER, GOOD, BAD } from "./renderParlour.js";
import { drawFace } from "./renderFaces.js";
import { featuredRival, chosenContract, placedWord, ashPassFor, standings } from "./season.js";
import { intentLine, planHint } from "./rivalBrain.js";
import { scoreWord } from "./wordScoring.js";
import { stageOf, playsToNextStage } from "./burnStrip.js";

export function drawBanner(ctx, state, headline, sub) {
  ctx.save();
  ctx.fillStyle = "rgba(16,8,2,0.88)";
  ctx.fillRect(0, 0, 1280, 88);
  ctx.fillStyle = BRASS;
  ctx.fillRect(0, 86, 1280, 2);
  text(ctx, "EMBERLEX", 16, 40, { size: 30, weight: "bold", color: "#ffd98f" });
  text(ctx, sub || "the alphabet is the clock", 16, 68, { size: 14, color: PARCHMENT_DIM });
  // The headline shrinks to fit its lane between the wordmark and the round block.
  let headSize = 23;
  ctx.font = `bold ${headSize}px Georgia, 'Noto Serif', serif`;
  while (ctx.measureText(headline).width > 730 && headSize > 14) {
    headSize -= 1;
    ctx.font = `bold ${headSize}px Georgia, 'Noto Serif', serif`;
  }
  text(ctx, headline, 640, 52, { size: headSize, weight: "bold", align: "center", color: "#ffe9bd" });
  text(ctx, `ROUND ${state.round} OF 12`, 1264, 40, { size: 20, weight: "bold", align: "right", color: "#ffd98f" });
  text(ctx, `${state.purse.coins} COINS · ${state.purse.ink} INK`, 1264, 68, { size: 15, align: "right", color: PARCHMENT });
  ctx.restore();
}

export function drawRivalPlaque(ctx, state, x, y, w) {
  const rival = featuredRival(state);
  panel(ctx, x, y, w, 316);
  drawFace(ctx, rival.face, x + 62, y + 66, 46);
  text(ctx, rival.name, x + 122, y + 52, { size: 19, weight: "bold", color: "#ffd98f" });
  text(ctx, rival.title, x + 122, y + 76, { size: 14, color: PARCHMENT_DIM });
  text(ctx, "AT THE TABLE NOW", x + 122, y + 98, { size: 11, weight: "bold", color: EMBER });
  const hasLens = state.upgrades.has("letter-lens");
  let yy = wrapText(ctx, intentLine(rival, state.rivalPlan, state.round, hasLens), x + 14, y + 140, w - 28, { size: 15 });
  yy = wrapText(ctx, `Her tray holds ${planHint(state.rivalPlan, hasLens)}.`, x + 14, yy + 6, w - 28, { size: 15, color: "#ffe9bd" });
  // Threat box: her dusk burn, with its counter written under it. The box is tall enough
  // for the wrapped threat plus the counter wrapped beneath it — both stay inside the
  // border at the plaque's staged lengths (the counter used to be one clamped line that
  // ran over the box's bottom edge and past its right side).
  const burn = state.duskBurn;
  panel(ctx, x + 10, y + 200, w - 20, 110, { fill: "rgba(84,26,8,0.85)", edge: BAD });
  text(ctx, "HER THREAT", x + 22, y + 221, { size: 13, weight: "bold", color: "#ffb59d" });
  if (burn) {
    const dies = stageOf(state.strip, burn.letter) === 1 && playsToNextStage(state.strip, burn.letter) === 1;
    const endY = wrapText(ctx, burn.why + (dies ? ` ${burn.letter} turns to ASH tonight.` : ""), x + 16, y + 240, w - 32, { size: 12.5, color: "#ffe9bd", lineH: 15 });
    wrapText(ctx, `Counter: play your ${burn.letter}-word NOW, or shield ${burn.letter} for 18c.`, x + 16, endY, w - 32, { size: 12, color: "#ffd98f", lineH: 14.5 });
  }
  return rival;
}

export function drawContracts(ctx, state, cx, y, regions) {
  text(ctx, "THE CONTRACTS — STAKE THE ROUND ON ONE", cx, y, { size: 15, weight: "bold", align: "center", color: "#ffd98f" });
  const w = 272, h = 96, gap = 16;
  state.offered.forEach((c, i) => {
    const x = cx - w - gap / 2 + i * (w + gap);
    const chosen = state.chosenId === c.id;
    panel(ctx, x, y + 10, w, h, { fill: chosen ? "rgba(96,58,12,0.95)" : "rgba(38,22,8,0.9)", edge: chosen ? EMBER : BRASS, edgeWidth: chosen ? 3 : 2 });
    text(ctx, c.name, x + 12, y + 36, { size: 16, weight: "bold", color: "#ffe9bd" });
    text(ctx, chosen ? "STAKED" : "click to stake", x + w - 12, y + 36, { size: 11, weight: "bold", align: "right", color: chosen ? EMBER : PARCHMENT_DIM });
    wrapText(ctx, c.brief, x + 12, y + 58, w - 24, { size: 13.5 });
    text(ctx, `pays ×${c.mult}${c.flat ? ` + ${c.flat} pts` : ""} and ${c.coins} coins`, x + 12, y + h - 2, { size: 13, color: "#ffd98f" });
    if (regions) regions.push({ x, y: y + 10, w, h, action: { type: "contract", id: c.id } });
  });
}

// Preview of the placed word under the staked contract — the same numbers playWord will pay.
export function previewScore(state) {
  const word = placedWord(state);
  if (!word) return null;
  const voucherLetter = state.vouchers > 0 ? [...word].find((L) => "AEIOU".includes(L)) || null : null;
  return scoreWord(word, state.strip, chosenContract(state), { voucherLetter, ashPass: ashPassFor(state, word) });
}

export function drawDilemma(ctx, state, x, y, w, regions) {
  panel(ctx, x, y, w, 316, { fill: "rgba(30,18,6,0.94)", edge: EMBER, edgeWidth: 2.5 });
  text(ctx, "THE DILEMMA — PRICED", x + 14, y + 30, { size: 16, weight: "bold", color: "#ffd98f" });
  const preview = previewScore(state);
  const rival = featuredRival(state);
  const rows = standings(state);
  const leader = rows[0];
  let yy = y + 58;
  if (preview) {
    const newTotal = state.you.points + preview.total;
    const leadText = newTotal > leader.points || leader.isYou ? "takes the lead" : `still behind ${leader.name}`;
    yy = wrapText(ctx, `PLAY '${preview.word}' NOW — ${preview.total} pts (→ ${newTotal}, ${leadText}). Its letters strike the strip at once.`, x + 14, yy, w - 28, { size: 14.5, color: GOOD });
  } else {
    yy = wrapText(ctx, "PLAY — build a word from your tray first; its price computes as you lay tiles.", x + 14, yy, w - 28, { size: 14.5, color: PARCHMENT_DIM });
  }
  yy += 8;
  if (state.rivalPlan) {
    yy = wrapText(ctx, `PASS — ${rival.name} plays ${planHint(state.rivalPlan, state.upgrades.has("letter-lens"))} and the dusk burn lands unanswered.`, x + 14, yy, w - 28, { size: 14.5, color: BAD });
  }
  yy += 8;
  const burn = state.duskBurn;
  const shieldText = burn
    ? (state.purse.coins >= 18
      ? `EMBER SHIELD 18c — ${burn.letter} survives her burn; she still scores.`
      : `EMBER SHIELD 18c — you hold ${state.purse.coins}c; a satisfied contract pays 8–20c.`)
    : "EMBER SHIELD 18c — protects one letter from its next strike.";
  wrapText(ctx, shieldText, x + 14, yy, w - 28, { size: 14.5, color: "#ffe9bd" });
  // The priced options are real buttons: the shield names the threatened letter itself.
  if (burn) {
    button(ctx, regions, x + 14, y + 262, (w - 36) / 2, 40,
      `SHIELD ${burn.letter} — 18c`, { type: "buy-shield-letter" },
      { enabled: state.purse.coins >= 18, size: 14 });
    button(ctx, regions, x + 22 + (w - 36) / 2, y + 262, (w - 36) / 2, 40,
      "VOUCHER — 12c", { type: "buy", id: "vowel-voucher" },
      { enabled: state.purse.coins >= 12, size: 14 });
  }
}

export function drawStandings(ctx, state, x, y, w) {
  panel(ctx, x, y, w, 208);
  text(ctx, "SEASON STANDINGS", x + 14, y + 28, { size: 15, weight: "bold", color: "#ffd98f" });
  const rows = standings(state);
  rows.forEach((r, i) => {
    const ry = y + 56 + i * 25;
    text(ctx, `${i + 1}. ${r.name}`, x + 14, ry, { size: 14.5, weight: r.isYou ? "bold" : "", color: r.isYou ? "#ffe9bd" : PARCHMENT });
    text(ctx, `${r.points}`, x + w - 14, ry, { size: 14.5, weight: "bold", align: "right", color: r.isYou ? EMBER : PARCHMENT });
  });
}
