// paint.js — brushwork helpers: gilt frames, wax seals, canvas grain, soft shadows.
// Every painting in the wing is drawn with these, so genuine and forgery share one hand.

export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function verticalGradient(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
}

export function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}

export function circle(ctx, x, y, r, color) { ellipse(ctx, x, y, r, r, color); }

export function polygon(ctx, points, color) {
  ctx.fillStyle = color; ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath(); ctx.fill();
}

export function strokeLine(ctx, x1, y1, x2, y2, color, width) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

// Short broken strokes over a region: the oil-paint grain that keeps flat shapes honest.
export function brushGrain(ctx, x, y, w, h, seed, alpha = 0.05) {
  const rnd = seededRandom(seed);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  for (let i = 0; i < 260; i++) {
    const gx = x + rnd() * w, gy = y + rnd() * h, len = 6 + rnd() * 16;
    ctx.strokeStyle = rnd() > 0.5 ? `rgba(255,250,235,${alpha})` : `rgba(20,16,10,${alpha})`;
    ctx.lineWidth = 1 + rnd() * 2;
    ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + len, gy + (rnd() - 0.5) * 3); ctx.stroke();
  }
  ctx.restore();
}

// Pencil hatching: the forger's technique slip, visibly not oil.
export function pencilHatching(ctx, x, y, w, h) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = '#e8e2d2'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(70,64,58,0.75)'; ctx.lineWidth = 1;
  for (let i = -h; i < w; i += 5) {
    ctx.beginPath(); ctx.moveTo(x + i, y + h); ctx.lineTo(x + i + h, y); ctx.stroke();
  }
  ctx.restore();
}

export function giltFrame(ctx, x, y, w, h, grade = null) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  if (grade === 'gold') { g.addColorStop(0, '#ffe9a3'); g.addColorStop(0.5, '#d4a017'); g.addColorStop(1, '#fff3c4'); }
  else { g.addColorStop(0, '#8a6a2f'); g.addColorStop(0.35, '#c9a24d'); g.addColorStop(0.55, '#7c5c26'); g.addColorStop(0.8, '#d9b45f'); g.addColorStop(1, '#8a6a2f'); }
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(60,40,8,0.8)'; ctx.lineWidth = 2; ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
  ctx.strokeStyle = 'rgba(255,240,190,0.65)'; ctx.lineWidth = 1.5; ctx.strokeRect(x + 9, y + 9, w - 18, h - 18);
  // corner rosettes
  for (const [cx, cy] of [[x + 14, y + 14], [x + w - 14, y + 14], [x + 14, y + h - 14], [x + w - 14, y + h - 14]]) {
    circle(ctx, cx, cy, 7, '#6e521f'); circle(ctx, cx, cy, 4, '#e3c26a'); circle(ctx, cx, cy, 1.8, '#6e521f');
  }
  ctx.fillStyle = '#2a1e10'; ctx.fillRect(x + 14, y + 14, w - 28, h - 28);
  ctx.restore();
}

export function brassPlaque(ctx, cx, y, text, sub = '') {
  ctx.save(); ctx.textAlign = 'center';
  const w = Math.max(150, text.length * 8.4 + 36);
  const g = ctx.createLinearGradient(cx - w / 2, y, cx + w / 2, y + 30);
  g.addColorStop(0, '#a8823c'); g.addColorStop(0.5, '#e0bd6d'); g.addColorStop(1, '#97742f');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.roundRect(cx - w / 2, y, w, sub ? 34 : 26, 4); ctx.fill();
  ctx.strokeStyle = 'rgba(70,50,10,0.7)'; ctx.stroke();
  ctx.fillStyle = '#33240a'; ctx.font = '700 13px Georgia, serif';
  ctx.fillText(text, cx, y + 17);
  if (sub) { ctx.font = 'italic 10px Georgia, serif'; ctx.fillText(sub, cx, y + 29); }
  ctx.restore();
}

// The appraiser's mark: a red wax seal disc, numeral stamped, ring linking both panels.
export function waxSeal(ctx, x, y, numeral, scale = 1, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.strokeStyle = 'rgba(255,235,200,0.9)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.stroke();
  const rnd = seededRandom(numeral * 7919 + 13);
  ctx.fillStyle = '#a31621'; ctx.beginPath();
  for (let i = 0; i <= 14; i++) {
    const a = (i / 14) * Math.PI * 2, r = 15.5 + rnd() * 2.6;
    const px = Math.cos(a) * r, py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
  circle(ctx, -4, -5, 6, 'rgba(255,140,130,0.35)');
  ctx.strokeStyle = 'rgba(90,8,16,0.85)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(0, 0, 11.5, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffd9c9'; ctx.font = '700 13px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(numeral), 0, 1);
  ctx.restore();
}

export function falseAccusationX(ctx, x, y, alpha) {
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#e63946'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(230,57,70,0.6)'; ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.moveTo(x - 13, y - 13); ctx.lineTo(x + 13, y + 13);
  ctx.moveTo(x + 13, y - 13); ctx.lineTo(x - 13, y + 13);
  ctx.stroke(); ctx.restore();
}

export function castShadow(ctx, x, y, rx, ry, flipped = false) {
  ctx.save(); ctx.translate(x, y); ctx.transform(1, 0, flipped ? 0.55 : -0.55, 0.32, 0, 0);
  ellipse(ctx, 0, 0, rx, ry, 'rgba(18,24,38,0.28)');
  ctx.restore();
}
