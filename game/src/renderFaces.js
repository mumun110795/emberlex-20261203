// renderFaces.js — the rivals' portraits, drawn from the parameters in rivalRoster.js: skin,
// hair style, one accessory, a coat colour. Storybook faces in the parlour's warm light —
// the same flat shapes and brass rim on every screen, so a rival reads at a glance.

export function drawFace(ctx, face, cx, cy, r) {
  ctx.save();
  // Coat / shoulders.
  ctx.fillStyle = face.trim;
  ctx.beginPath();
  ctx.roundRect(cx - r * 0.92, cy + r * 0.52, r * 1.84, r * 0.95, r * 0.4);
  ctx.fill();
  // Head.
  ctx.fillStyle = face.skin;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.78, 0, Math.PI * 2);
  ctx.fill();
  // Hair by style.
  ctx.fillStyle = face.hair;
  if (face.style === "bun") {
    ctx.beginPath(); ctx.arc(cx, cy - r * 0.88, r * 0.30, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy - r * 0.38, r * 0.80, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
  } else if (face.style === "cap") {
    ctx.beginPath(); ctx.arc(cx, cy - r * 0.30, r * 0.80, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
    ctx.fillRect(cx - r * 0.86, cy - r * 0.34, r * 1.72, r * 0.14);
  } else if (face.style === "curls") {
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.arc(cx + i * r * 0.34, cy - r * 0.55 - Math.abs(i) * -r * 0.05, r * 0.26, 0, Math.PI * 2); ctx.fill();
    }
    ctx.beginPath(); ctx.arc(cx - r * 0.72, cy - r * 0.05, r * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + r * 0.72, cy - r * 0.05, r * 0.22, 0, Math.PI * 2); ctx.fill();
  } else if (face.style === "hood") {
    ctx.strokeStyle = face.hair;
    ctx.lineWidth = r * 0.30;
    ctx.beginPath(); ctx.arc(cx, cy - r * 0.05, r * 0.86, Math.PI * 0.95, Math.PI * 2.05); ctx.stroke();
  } else if (face.style === "bald") {
    ctx.fillStyle = "rgba(255,255,255,0.20)";
    ctx.beginPath(); ctx.arc(cx - r * 0.25, cy - r * 0.45, r * 0.20, 0, Math.PI * 2); ctx.fill();
  }
  // Eyes and brows.
  ctx.fillStyle = "#241407";
  ctx.beginPath(); ctx.arc(cx - r * 0.28, cy - r * 0.02, r * 0.055, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + r * 0.28, cy - r * 0.02, r * 0.055, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#241407";
  ctx.lineWidth = r * 0.05;
  ctx.beginPath(); ctx.moveTo(cx - r * 0.42, cy - r * 0.20); ctx.lineTo(cx - r * 0.14, cy - r * 0.16); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + r * 0.14, cy - r * 0.16); ctx.lineTo(cx + r * 0.42, cy - r * 0.20); ctx.stroke();
  // Mouth — a small determined line with a hint of smile.
  ctx.lineWidth = r * 0.045;
  ctx.beginPath(); ctx.arc(cx, cy + r * 0.28, r * 0.22, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  // Accessories.
  ctx.strokeStyle = "#e9c46a";
  ctx.lineWidth = r * 0.045;
  if (face.accessory === "specs") {
    ctx.beginPath(); ctx.arc(cx - r * 0.28, cy - r * 0.02, r * 0.20, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + r * 0.28, cy - r * 0.02, r * 0.20, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - r * 0.08, cy - r * 0.04); ctx.lineTo(cx + r * 0.08, cy - r * 0.04); ctx.stroke();
  } else if (face.accessory === "monocle") {
    ctx.beginPath(); ctx.arc(cx + r * 0.28, cy - r * 0.02, r * 0.21, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + r * 0.42, cy + r * 0.14); ctx.quadraticCurveTo(cx + r * 0.55, cy + r * 0.55, cx + r * 0.40, cy + r * 0.85); ctx.stroke();
  } else if (face.accessory === "earring") {
    ctx.fillStyle = "#e9c46a";
    ctx.beginPath(); ctx.arc(cx - r * 0.80, cy + r * 0.28, r * 0.07, 0, Math.PI * 2); ctx.fill();
  }
  // Brass rim.
  ctx.strokeStyle = "rgba(201,150,55,0.85)";
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.99, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}
