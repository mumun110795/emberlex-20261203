// renderTiles.js — the hand tiles: the tray a duelist draws from, and the word taking shape
// on the table. Tiles are brass like the strip's, and a tile whose letter has burned to ash
// is dealt dead — grey, cracked, unplayable. The word tiles are larger and carry each letter's
// live value, so the word's sum can be read straight off the table.

import { stageOf, valueOf } from "./burnStrip.js";
import { valueAtStage } from "./letterValues.js";
import { text } from "./renderParlour.js";

export function drawTileFace(ctx, letter, strip, x, y, w, h, opts = {}) {
  const stage = stageOf(strip, letter);
  const dead = stage >= 2 && !opts.ashPass;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 7);
  if (dead) {
    ctx.fillStyle = "#3b372f";
    ctx.fill();
    ctx.strokeStyle = "rgba(20,16,10,0.8)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.2, y + h * 0.15); ctx.lineTo(x + w * 0.45, y + h * 0.5); ctx.lineTo(x + w * 0.3, y + h * 0.8);
    ctx.moveTo(x + w * 0.75, y + h * 0.2); ctx.lineTo(x + w * 0.6, y + h * 0.55);
    ctx.stroke();
  } else if (stage === 1) {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, "#93753f");
    g.addColorStop(1, "#66512a");
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = "rgba(20,10,2,0.5)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.25, y + h * 0.1); ctx.lineTo(x + w * 0.4, y + h * 0.45);
    ctx.stroke();
  } else {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, "#dcab52");
    g.addColorStop(1, "#966f24");
    ctx.fillStyle = g;
    ctx.fill();
  }
  ctx.strokeStyle = opts.selected ? "#ffb84d" : "rgba(60,36,8,0.9)";
  ctx.lineWidth = opts.selected ? 3 : 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 7);
  ctx.stroke();
  const letterSize = Math.round(h * 0.44);
  text(ctx, letter, x + w / 2, y + h * 0.60, {
    align: "center", size: letterSize, weight: "bold",
    color: dead ? "#877f71" : "#fff3d6",
  });
  const value = opts.ashPass && stage >= 2 ? valueAtStage(letter, 1) : valueOf(strip, letter);
  text(ctx, dead ? "ASH" : `${value}`, x + w / 2, y + h * 0.86, {
    align: "center", size: Math.round(h * 0.19), weight: "bold",
    color: dead ? "#877f71" : "#ffe1a1",
  });
  if (opts.voucher) {
    text(ctx, "VOUCHER", x + w / 2, y - 6, { align: "center", size: 10, weight: "bold", color: "#ffd98f" });
  }
  ctx.restore();
}

// The word on the table: one big tile per placed letter, centred in the given box.
export function drawWordTiles(ctx, state, cx, y, opts = {}) {
  const word = state.placed.map((i) => state.tray[i]);
  const w = 62, h = 78, gap = 8;
  const totalW = word.length * (w + gap) - gap;
  let x = cx - totalW / 2;
  const voucherLetter = state.vouchers > 0 ? word.find((L) => "AEIOU".includes(L)) : null;
  let voucherUsed = false;
  for (const letter of word) {
    const isVoucher = voucherLetter === letter && !voucherUsed;
    if (isVoucher) voucherUsed = true;
    const ashPass = state.ashCharmLetter === letter;
    drawTileFace(ctx, letter, state.strip, x, y, w, h, { voucher: isVoucher, ashPass });
    x += w + gap;
  }
  return word.length;
}

// The player's tray along the bottom of the table; placed tiles dim in place.
export function drawTray(ctx, state, x, y, regions) {
  const w = 56, h = 68, gap = 7;
  state.tray.forEach((letter, i) => {
    const tx = x + i * (w + gap);
    const placed = state.placed.includes(i);
    ctx.save();
    if (placed) ctx.globalAlpha = 0.28;
    drawTileFace(ctx, letter, state.strip, tx, y, w, h, {});
    ctx.restore();
    if (regions) regions.push({ x: tx, y, w, h, action: { type: "tray", index: i } });
  });
  return state.tray.length * (w + gap);
}
