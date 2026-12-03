// renderParlour.js — the room itself: a candlelit lexicographers' parlour at night, dark wood
// and brass, ember-orange light pooled on the table. Every screen is drawn inside this room
// so the world and the HUD share one art direction. Also the shared drawing helpers (panels,
// wrapped text, buttons) the other renderers use.

export const INK = "#2a1a0c";
export const PARCHMENT = "#f3e2bb";
export const PARCHMENT_DIM = "#d9c491";
export const BRASS = "#c99637";
export const EMBER = "#ff9a3c";
export const EMBER_DEEP = "#c25e1e";
export const ASH = "#7a7268";
export const GOOD = "#9ecb6d";
export const BAD = "#e06c4f";

export function drawParlour(ctx, w, h, gloom = 0) {
  const wall = ctx.createLinearGradient(0, 0, 0, h);
  wall.addColorStop(0, "#241407");
  wall.addColorStop(0.55, "#2e1a09");
  wall.addColorStop(1, "#1a0e04");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, w, h);
  // Wall panels.
  ctx.strokeStyle = "rgba(201,150,55,0.16)";
  ctx.lineWidth = 2;
  for (let x = 42; x < w; x += 210) ctx.strokeRect(x, 92, 168, 470);
  // Candle glow pools (stronger when gloom is low).
  const glow = (x, y, r, a) => {
    const g = ctx.createRadialGradient(x, y, 8, x, y, r);
    g.addColorStop(0, `rgba(255,166,66,${a})`);
    g.addColorStop(1, "rgba(255,166,66,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  glow(170, 130, 240, 0.20 - gloom * 0.08);
  glow(1110, 130, 240, 0.20 - gloom * 0.08);
  glow(640, 470, 460, 0.13 - gloom * 0.05);
  // The long oak table.
  const table = ctx.createLinearGradient(0, 560, 0, h);
  table.addColorStop(0, "#4a2c12");
  table.addColorStop(0.06, "#5a3717");
  table.addColorStop(1, "#33200d");
  ctx.fillStyle = table;
  ctx.fillRect(0, 560, w, h - 560);
  ctx.fillStyle = "rgba(255,190,90,0.25)";
  ctx.fillRect(0, 560, w, 3);
  // Vignette.
  const v = ctx.createRadialGradient(w / 2, h / 2, h * 0.42, w / 2, h / 2, h * 0.95);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(0,0,0,0.42)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, w, h);
}

// A parchment panel with a brass edge — the parlour's one panel language.
export function panel(ctx, x, y, w, h, opts = {}) {
  ctx.save();
  ctx.fillStyle = opts.fill || "rgba(38,22,8,0.92)";
  ctx.strokeStyle = opts.edge || BRASS;
  ctx.lineWidth = opts.edgeWidth || 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function text(ctx, str, x, y, opts = {}) {
  ctx.save();
  ctx.font = `${opts.weight || ""} ${opts.size || 16}px ${opts.font || "Georgia, 'Noto Serif', serif"}`;
  ctx.fillStyle = opts.color || PARCHMENT;
  ctx.textAlign = opts.align || "left";
  ctx.textBaseline = opts.baseline || "alphabetic";
  ctx.fillText(str, x, y);
  ctx.restore();
}

// Wrapped text inside a width; returns the y after the last line.
export function wrapText(ctx, str, x, y, maxW, opts = {}) {
  const size = opts.size || 15;
  const lineH = opts.lineH || size * 1.32;
  ctx.font = `${opts.weight || ""} ${size}px ${opts.font || "Georgia, 'Noto Serif', serif"}`;
  const words = String(str).split(/\s+/);
  const lines = [];
  let line = "";
  for (const word of words) {
    const next = line ? line + " " + word : word;
    if (ctx.measureText(next).width > maxW && line) { lines.push(line); line = word; }
    else line = next;
  }
  if (line) lines.push(line);
  lines.forEach((ln, i) => text(ctx, ln, x, y + i * lineH, opts));
  return y + lines.length * lineH;
}

// A brass button; registers its hit region when a regions array is passed.
export function button(ctx, regions, x, y, w, h, label, action, opts = {}) {
  ctx.save();
  const enabled = opts.enabled !== false;
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, enabled ? "#a87c2e" : "#5c4a28");
  grad.addColorStop(1, enabled ? "#7d5a1e" : "#463a20");
  ctx.fillStyle = grad;
  ctx.strokeStyle = enabled ? BRASS : ASH;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + (opts.size || 16) * 0.36, {
    align: "center", size: opts.size || 16, weight: "bold",
    color: enabled ? "#ffe9bd" : "#9a8d76",
  });
  ctx.restore();
  if (regions && enabled) regions.push({ x, y, w, h, action });
}
