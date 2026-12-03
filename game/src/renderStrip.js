// renderStrip.js — the shared alphabet strip, drawn as 26 brass letter tiles in a row over
// the table. A tile's face carries its letter and its current value; the burn stages are drawn,
// not just labelled: bright tiles gleam with an ember core, fading tiles dull and crack,
// ash tiles slump grey and crumble. The strip's headline counts the stages aloud.

import { LETTERS, STAGE_NAME } from "./letterValues.js";
import { stageOf, valueOf, stageCounts, playsToNextStage } from "./burnStrip.js";
import { text, EMBER, PARCHMENT_DIM, ASH } from "./renderParlour.js";

export const STRIP_X = 16;
export const STRIP_Y = 108;
export const STRIP_TILE_W = 45;
export const STRIP_TILE_H = 64;
export const STRIP_STEP = 48;

export function drawStrip(ctx, strip, regions) {
  const counts = stageCounts(strip);
  // The headline sits just above the tiles, clear of the banner's brass edge (y 86–88)
  // and the wall panels' top edge (y 92): an all-caps line at baseline STRIP_Y − 2 keeps
  // its glyphs inside 94–106. The strike rule gets its own line under the tiles, so the
  // two texts can never run into each other however the stage counts change.
  text(ctx, `THE ALPHABET — 26 LETTERS · ${counts.ash} ASH · ${counts.fading} FADING · ${counts.bright} BRIGHT`,
    STRIP_X, STRIP_Y - 2, { size: 17, weight: "bold", color: "#ffd98f" });
  text(ctx, "every letter played strikes the strip · 4 strikes fade it · 8 strikes ash it",
    1264, STRIP_Y + STRIP_TILE_H + 18, { size: 13, align: "right", color: PARCHMENT_DIM });
  for (let i = 0; i < LETTERS.length; i++) {
    const L = LETTERS[i];
    const x = STRIP_X + i * STRIP_STEP;
    drawStripTile(ctx, strip, L, x, STRIP_Y);
    if (regions) regions.push({ x, y: STRIP_Y, w: STRIP_TILE_W, h: STRIP_TILE_H, action: { type: "strip", letter: L } });
  }
}

function drawStripTile(ctx, strip, L, x, y) {
  const stage = stageOf(strip, L);
  const w = STRIP_TILE_W, h = STRIP_TILE_H;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  if (stage === 0) {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, "#d9a84e");
    g.addColorStop(0.5, "#b9852f");
    g.addColorStop(1, "#8f651f");
    ctx.fillStyle = g;
    ctx.fill();
    // Ember core glow.
    const glow = ctx.createRadialGradient(x + w / 2, y + h / 2, 2, x + w / 2, y + h / 2, w * 0.7);
    glow.addColorStop(0, "rgba(255,166,66,0.55)");
    glow.addColorStop(1, "rgba(255,166,66,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x, y, w, h);
  } else if (stage === 1) {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, "#8a6f42");
    g.addColorStop(1, "#5f4a28");
    ctx.fillStyle = g;
    ctx.fill();
    // Cracks.
    ctx.strokeStyle = "rgba(20,10,2,0.65)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 6); ctx.lineTo(x + 18, y + 24); ctx.lineTo(x + 12, y + 40);
    ctx.moveTo(x + 34, y + 10); ctx.lineTo(x + 27, y + 30); ctx.lineTo(x + 33, y + 48);
    ctx.stroke();
  } else {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, "#4c463f");
    g.addColorStop(1, "#35312c");
    ctx.fillStyle = g;
    ctx.fill();
    // Crumble notches along the base.
    ctx.fillStyle = "#241407";
    for (let n = 0; n < 4; n++) {
      ctx.beginPath();
      ctx.arc(x + 8 + n * 10, y + h - 2, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.strokeStyle = stage === 2 ? "#211d18" : "rgba(60,36,8,0.9)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.stroke();
  // Letter and value.
  text(ctx, L, x + w / 2, y + 30, {
    align: "center", size: 24, weight: "bold",
    color: stage === 2 ? "#8d857a" : "#fff3d6",
  });
  const value = valueOf(strip, L);
  text(ctx, stage === 2 ? "ASH" : `${value} PT`, x + w / 2, y + 50, {
    align: "center", size: 12, weight: "bold",
    color: stage === 0 ? "#ffe1a1" : stage === 1 ? "#d8c9a3" : ASH,
  });
  if (stage < 2) {
    text(ctx, `${playsToNextStage(strip, L)} to ${STAGE_NAME[stage + 1].toLowerCase()}`, x + w / 2, y + 61, {
      align: "center", size: 8.5, color: stage === 0 ? "rgba(42,26,12,0.75)" : "rgba(240,220,180,0.6)",
    });
  }
  // Shield marker.
  if (strip.shielded[L]) {
    ctx.fillStyle = EMBER;
    ctx.beginPath();
    ctx.arc(x + w - 8, y + 8, 6, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, "S", x + w - 8, y + 12, { align: "center", size: 9, weight: "bold", color: "#2a1a0c" });
  }
  ctx.restore();
}
