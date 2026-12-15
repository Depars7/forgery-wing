// scenes.js — the four works of the west wing. Each painting is one scene-graph
// renderer; the forgery is the same renderer with a set of forger's errors applied.
// A difference is data: where it sits, what kind of slip it is, what it scores.

import { verticalGradient, ellipse, circle, polygon, strokeLine, brushGrain, pencilHatching, castShadow, seededRandom } from './paint.js';

export const PANEL_W = 560;
export const PANEL_H = 430;

export const ERROR_TYPES = {
  vanishing:  { label: 'Vanishing',  icon: '◌', points: 50,  hint: 'an object gone, or one too many' },
  tally:      { label: 'Tally',      icon: '≣', points: 75,  hint: 'the count is wrong' },
  hand:       { label: 'Hand',       icon: '⇋', points: 100, hint: 'flipped by the wrong hand' },
  placement:  { label: 'Placement',  icon: '➤', points: 100, hint: 'drifted from its place' },
  pigment:    { label: 'Pigment',    icon: '⬤', points: 100, hint: 'one colour betrayed' },
  mirror:     { label: 'Mirror',     icon: '≈', points: 150, hint: 'the reflection lies' },
  light:      { label: 'Light',      icon: '◐', points: 150, hint: 'the shadow disobeys the sun' },
  motif:      { label: 'Motif',      icon: '▦', points: 125, hint: 'the pattern skips a beat' },
  provenance: { label: 'Provenance', icon: '✎', points: 150, hint: 'the writing gives him away' },
  technique:  { label: 'Technique',  icon: '╱', points: 200, hint: 'pencil where oil should be' },
};

function gull(ctx, x, y, s, flip = 1) {
  ctx.strokeStyle = '#f4f1e6'; ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 13 * s * flip, y); ctx.quadraticCurveTo(x - 5 * s * flip, y - 7 * s, x, y);
  ctx.quadraticCurveTo(x + 5 * s * flip, y - 7 * s, x + 13 * s * flip, y);
  ctx.stroke();
  circle(ctx, x, y + 1, 2.4 * s, '#f4f1e6');
}

function sailboat(ctx, x, y, s, sailColor, flip = 1) {
  polygon(ctx, [[x - 26 * s, y], [x + 26 * s, y], [x + 17 * s, y + 11 * s], [x - 17 * s, y + 11 * s]], '#5d3a22');
  strokeLine(ctx, x, y, x, y - 52 * s, '#3c2716', 3 * s);
  polygon(ctx, [[x + 2 * s * flip, y - 50 * s], [x + 2 * s * flip, y - 4 * s], [x + 24 * s * flip, y - 4 * s]], sailColor);
  polygon(ctx, [[x - 2 * s * flip, y - 44 * s], [x - 2 * s * flip, y - 4 * s], [x - 18 * s * flip, y - 4 * s]], '#efe6d0');
  polygon(ctx, [[x, y - 52 * s], [x + 13 * s * flip, y - 47 * s], [x, y - 42 * s]], '#b33a3a');
}

function lighthouse(ctx, x, y, stripeColor) {
  polygon(ctx, [[x - 17, y], [x - 11, y - 118], [x + 11, y - 118], [x + 17, y]], '#e9e2d0');
  for (let i = 0; i < 3; i++) {
    const yy = y - 24 - i * 34;
    polygon(ctx, [[x - 15 + i * 1.6, yy], [x + 15 - i * 1.6, yy], [x + 13.6 - i * 1.6, yy - 17], [x - 13.6 + i * 1.6, yy - 17]], stripeColor);
  }
  ctx.fillStyle = '#2c3440'; ctx.fillRect(x - 13, y - 132, 26, 15);
  circle(ctx, x, y - 124, 6, '#ffd970');
  polygon(ctx, [[x - 16, y - 132], [x + 16, y - 132], [x, y - 150]], '#2c3440');
  ctx.fillStyle = '#31404f'; ctx.fillRect(x - 5, y - 34, 10, 20);
}

function drawSeagullCove(ctx, err) {
  verticalGradient(ctx, 0, 0, PANEL_W, 250, [[0, '#7fb6c9'], [0.55, '#cfe3d8'], [1, '#f6dfae']]);
  circle(ctx, 452, 74, 34, '#f7c948'); circle(ctx, 452, 74, 46, 'rgba(247,201,72,0.25)');
  const rnd = seededRandom(41);
  for (let i = 0; i < 7; i++) {
    const cx = 50 + rnd() * 470, cy = 34 + rnd() * 90;
    ellipse(ctx, cx, cy, 42, 13, 'rgba(255,252,244,0.85)');
    ellipse(ctx, cx + 26, cy + 4, 30, 10, 'rgba(255,252,244,0.7)');
  }
  // headland + lighthouse
  polygon(ctx, [[0, 250], [150, 196], [268, 232], [300, 262], [0, 262]], '#4d7263');
  polygon(ctx, [[0, 250], [150, 196], [210, 220], [90, 262], [0, 262]], '#5d8571');
  lighthouse(ctx, 168, 208, err.has('pigment-lighthouse') ? '#2e6f8e' : '#b33a3a');
  // sea
  verticalGradient(ctx, 0, 252, PANEL_W, 178, [[0, '#3d7f8c'], [0.5, '#2e6b7a'], [1, '#1f4f61']]);
  const waves = seededRandom(97);
  ctx.strokeStyle = 'rgba(220,245,240,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const wx = waves() * 540, wy = 266 + waves() * 140, wl = 14 + waves() * 30;
    ctx.beginPath(); ctx.moveTo(wx, wy); ctx.quadraticCurveTo(wx + wl / 2, wy - 3, wx + wl, wy); ctx.stroke();
  }
  // lighthouse reflection (mirror slip: reflection keeps red stripes / loses lamp)
  // reflection in the water: genuine mirrors the stripes, the forgery kept them red
  const reflColor = err.has('mirror-lighthouse') ? '#2e6f8e' : '#b33a3a';
  ctx.save(); ctx.globalAlpha = 0.5;
  for (let i = 0; i < 6; i++) {
    const ry = 268 + i * 15, rw = 15 - i * 1.1, wob = Math.sin(i * 1.7) * 4;
    ctx.fillStyle = i % 2 ? reflColor : '#e9e2d0';
    ctx.beginPath(); ctx.ellipse(168 + wob, ry, rw, 5.5, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // sun glitter path
  ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#ffd970';
  const glit = seededRandom(55);
  for (let i = 0; i < 26; i++) ctx.fillRect(420 + glit() * 70 - i * 0.6, 262 + i * 6, 10 + glit() * 18, 2.4);
  ctx.restore();
  // boats
  sailboat(ctx, 356, 300, 1.05, err.has('pigment-sail') ? '#7a4fa3' : '#d96f4e', err.has('hand-sail') ? -1 : 1);
  sailboat(ctx, 468, 338, 0.72, '#e8dcc0');
  sailboat(ctx, 258, 288, 0.55, '#a8c3b8');
  ellipse(ctx, 356, 318, 34, 5, 'rgba(255,255,255,0.22)');
  ellipse(ctx, 468, 352, 24, 4, 'rgba(255,255,255,0.2)');
  // gulls: tally of five, vanishing one
  const gulls = [[86, 84], [138, 58], [238, 96], [318, 62], [402, 116]];
  gulls.forEach(([gx, gy], i) => { if (!(err.has('vanishing-gull') && i === 2)) gull(ctx, gx, gy, 1); });
  if (!err.has('tally-buoys')) { /* buoys drawn below */ }
  const buoyCount = err.has('tally-buoys') ? 3 : 4;
  for (let i = 0; i < buoyCount; i++) {
    const bx = 292 + i * 62, by = 392 + (i % 2) * 10;
    polygon(ctx, [[bx - 8, by], [bx + 8, by], [bx, by - 18]], '#c9452c');
    circle(ctx, bx, by - 20, 3.4, '#ffd970');
  }
  // foreground rocks, fisherman + shadow, awning motif hut
  polygon(ctx, [[0, 430], [0, 372], [86, 356], [168, 388], [196, 430]], '#3d4a4a');
  polygon(ctx, [[430, 430], [486, 378], [560, 392], [560, 430]], '#46554f');
  const fisherX = err.has('placement-fisherman') ? 128 : 96;
  castShadow(ctx, fisherX + 6, 396, 30, 9, err.has('light-fisherman'));
  polygon(ctx, [[fisherX - 11, 396], [fisherX - 6, 360], [fisherX + 8, 360], [fisherX + 12, 396]], '#31404f');
  ctx.strokeStyle = '#22303a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(fisherX, 392); ctx.lineTo(fisherX - 9, 408); ctx.moveTo(fisherX, 392); ctx.lineTo(fisherX + 10, 408); ctx.stroke();
  circle(ctx, fisherX, 354, 8, '#d9a066');
  ellipse(ctx, fisherX, 348, 13, 4, '#b33a3a');
  strokeLine(ctx, fisherX + 4, 368, fisherX + 52, 330, '#22303a', 2.5);
  strokeLine(ctx, fisherX + 52, 330, fisherX + 52, 366, 'rgba(240,240,230,0.7)', 1);
  // hut with striped awning (motif slip: one stripe missing)
  ctx.fillStyle = '#e6d7b8'; ctx.fillRect(452, 300, 76, 58);
  polygon(ctx, [[444, 302], [536, 302], [490, 272]], '#7a4a2e');
  for (let i = 0; i < 6; i++) {
    if (err.has('motif-awning') && i === 3) { ctx.fillStyle = '#e6d7b8'; }
    else ctx.fillStyle = i % 2 ? '#f2ead6' : '#b33a3a';
    ctx.fillRect(452 + i * 12.6, 318, 12.6, 14);
  }
  ctx.fillStyle = '#31404f'; ctx.fillRect(482, 334, 16, 24);
  circle(ctx, 466, 330, 6, '#ffd970');
  // pier planks, crates, barrels, coiled net
  ctx.fillStyle = '#6e4a2a'; ctx.fillRect(196, 402, 190, 12);
  for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? '#7d5732' : '#634322'; ctx.fillRect(198 + i * 21, 402, 19, 12); }
  ctx.fillStyle = '#4a3421'; ctx.fillRect(214, 414, 10, 16); ctx.fillRect(352, 414, 10, 16);
  ctx.fillStyle = '#8a5f36'; ctx.fillRect(300, 372, 34, 30); ctx.strokeStyle = '#5d3a22'; ctx.lineWidth = 2; ctx.strokeRect(300, 372, 34, 30);
  ctx.beginPath(); ctx.moveTo(300, 372); ctx.lineTo(334, 402); ctx.moveTo(334, 372); ctx.lineTo(300, 402); ctx.stroke();
  ellipse(ctx, 356, 388, 13, 16, '#7a4a2e'); ellipse(ctx, 356, 376, 11, 4, '#96683f');
  ctx.strokeStyle = 'rgba(230,220,190,0.7)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(248, 394, 20 - i * 4, 7 - i, 0, 0, Math.PI * 2); ctx.stroke(); }
  // signature (provenance)
  ctx.fillStyle = 'rgba(30,30,40,0.85)'; ctx.font = 'italic 700 17px Georgia, serif'; ctx.textAlign = 'right';
  ctx.fillText(err.has('provenance-signature') ? 'M. van Gockh' : 'M. van Gogh', 548, 420);
  brushGrain(ctx, 0, 0, PANEL_W, PANEL_H, 7);
}

function drawCardinal(ctx, err) {
  verticalGradient(ctx, 0, 0, PANEL_W, PANEL_H, [[0, '#4a2430'], [1, '#2c1620']]);
  // damask motif wall (motif slip: one diamond breaks)
  ctx.save(); ctx.strokeStyle = 'rgba(212,175,105,0.28)'; ctx.lineWidth = 1.4;
  for (let row = 0; row < 8; row++) for (let col = 0; col < 10; col++) {
    const dx = 30 + col * 56, dy = 28 + row * 54;
    if (err.has('motif-damask') && row === 2 && col === 7) {
      ctx.beginPath(); ctx.arc(dx, dy, 11, 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(dx, dy - 13); ctx.lineTo(dx + 10, dy); ctx.lineTo(dx, dy + 13); ctx.lineTo(dx - 10, dy); ctx.closePath(); ctx.stroke();
      circle(ctx, dx, dy, 2, 'rgba(212,175,105,0.4)');
    }
  }
  ctx.restore();
  // curtain left
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? '#6e1f2e' : '#571826';
    ctx.beginPath(); ctx.moveTo(i * 17, 0); ctx.quadraticCurveTo(i * 17 + 16, 215, i * 13, 430); ctx.lineTo(i * 13 + 15, 430); ctx.quadraticCurveTo(i * 17 + 30, 215, i * 17 + 17, 0); ctx.fill();
  }
  strokeLine(ctx, 96, 120, 70, 300, '#c9a24d', 5); circle(ctx, 70, 306, 8, '#c9a24d');
  // chandelier + its shadow (light slip)
  castShadow(ctx, 452, 402, 66, 16, err.has('light-chandelier'));
  strokeLine(ctx, 452, 0, 452, 54, '#c9a24d', 3);
  ellipse(ctx, 452, 84, 62, 17, 'none');
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(452, 84, 62, 17, 0, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, cx = 452 + Math.cos(a) * 62, cy = 84 + Math.sin(a) * 17;
    ctx.fillStyle = '#efe6d0'; ctx.fillRect(cx - 2.5, cy - 20, 5, 18);
    circle(ctx, cx, cy - 26, 4.5, '#ffd970'); circle(ctx, cx, cy - 26, 9, 'rgba(255,217,112,0.22)');
  }
  circle(ctx, 452, 104, 7, '#c9a24d');
  // cardinal figure
  const cx = 272;
  polygon(ctx, [[cx - 88, 430], [cx - 62, 238], [cx - 30, 196], [cx + 30, 196], [cx + 62, 238], [cx + 88, 430]], '#8e2434');
  polygon(ctx, [[cx - 62, 238], [cx - 30, 196], [cx, 430], [cx - 88, 430]], 'rgba(0,0,0,0.16)');
  // sash (pigment slip)
  polygon(ctx, [[cx - 46, 226], [cx - 22, 214], [cx + 52, 356], [cx + 30, 370]], err.has('pigment-sash') ? '#2e6f8e' : '#e8dcc0');
  // lace collar
  for (let i = 0; i < 9; i++) circle(ctx, cx - 36 + i * 9, 200 + Math.abs(i - 4) * 2.4, 7, '#f2ead6');
  // face, beard, hat
  ellipse(ctx, cx, 158, 34, 42, '#e0aa7e');
  ctx.fillStyle = '#ddd6c8'; ctx.beginPath();
  ctx.moveTo(cx - 31, 168); ctx.quadraticCurveTo(cx - 34, 224, cx - 8, 244);
  ctx.quadraticCurveTo(cx, 252, cx + 8, 244); ctx.quadraticCurveTo(cx + 34, 224, cx + 31, 168);
  ctx.quadraticCurveTo(cx, 196, cx - 31, 168); ctx.fill();
  ellipse(ctx, cx - 20, 168, 8, 5, 'rgba(201,110,90,0.45)'); ellipse(ctx, cx + 20, 168, 8, 5, 'rgba(201,110,90,0.45)');
  ctx.strokeStyle = '#5d4632'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx - 20, 142); ctx.lineTo(cx - 6, 140); ctx.moveTo(cx + 6, 140); ctx.lineTo(cx + 20, 142); ctx.stroke();
  ellipse(ctx, cx - 13, 152, 4.4, 3, '#2c1c14'); ellipse(ctx, cx + 13, 152, 4.4, 3, '#2c1c14');
  ctx.strokeStyle = '#7a4a34'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(cx, 172, 9, 0.25, Math.PI - 0.25); ctx.stroke();
  ellipse(ctx, cx, 116, 66, 13, '#a31621');
  polygon(ctx, [[cx - 36, 116], [cx - 26, 76], [cx + 26, 76], [cx + 36, 116]], '#a31621');
  circle(ctx, cx, 72, 9, '#c9452c');
  strokeLine(ctx, cx - 52, 120, cx - 58, 168, '#a31621', 4);
  strokeLine(ctx, cx + 52, 120, cx + 58, 168, '#a31621', 4);
  circle(ctx, cx - 58, 174, 6, '#c9452c'); circle(ctx, cx + 58, 174, 6, '#c9452c');
  // monocle (mirror slip: glass shows a star that is not there / plain)
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(cx + 14, 153, 13, 0, Math.PI * 2); ctx.stroke();
  if (err.has('mirror-monocle')) {
    ctx.fillStyle = '#ffe9a3'; ctx.font = '13px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('★', cx + 14, 158);
  } else {
    ellipse(ctx, cx + 10, 148, 5, 3, 'rgba(255,255,255,0.35)');
  }
  strokeLine(ctx, cx + 24, 163, cx + 40, 214, '#c9a24d', 1.6);
  // hand with rings (tally slip: three rings become two)
  ellipse(ctx, cx + 74, 330, 20, 26, '#e0aa7e');
  const rings = err.has('tally-rings') ? 2 : 3;
  for (let i = 0; i < rings; i++) {
    ctx.strokeStyle = '#ffd970'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(cx + 62 + i * 13, 348, 6.5, 0, Math.PI * 2); ctx.stroke();
    circle(ctx, cx + 62 + i * 13, 341, 3.4, ['#b33a3a', '#2e6f8e', '#3f7d4e'][i]);
  }
  // parrot on perch (hand flip / vanishing)
  strokeLine(ctx, 452, 300, 452, 404, '#5d3a22', 6);
  strokeLine(ctx, 414, 300, 492, 300, '#5d3a22', 6);
  if (!err.has('vanishing-parrot')) {
    const flip = err.has('hand-parrot') ? -1 : 1;
    ellipse(ctx, 452, 262, 19, 30, '#2e8b6e');
    ellipse(ctx, 452 + 7 * flip, 268, 11, 20, '#57b58c');
    circle(ctx, 452 + 4 * flip, 230, 14, '#35a37c');
    polygon(ctx, [[452 + 15 * flip, 228], [452 + 30 * flip, 234], [452 + 14 * flip, 240]], '#e8a13a');
    circle(ctx, 452 + 8 * flip, 227, 3, '#14201d');
    polygon(ctx, [[444, 288], [460, 288], [452 - 16 * flip, 348]], '#1f6b52');
    circle(ctx, 446, 256, 5, '#c9452c');
  }
  // books + plaque (provenance: date)
  const bookColors = ['#6e3a2e', '#2e4a6b', '#3f5d3a', '#7a5a1e'];
  bookColors.forEach((c, i) => {
    ctx.fillStyle = c; ctx.fillRect(118 + i * 21, 356 - (i % 2) * 8, 18, 58 + (i % 2) * 8);
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(118 + i * 21 + 3, 366 - (i % 2) * 8, 12, 3);
  });
  ctx.fillStyle = '#e8dcc0'; ctx.font = '700 15px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText(err.has('provenance-plaque') ? 'ANNO 1689' : 'ANNO 1698', 108, 330);
  // goblet placement
  const gobX = err.has('placement-goblet') ? 196 : 168;
  polygon(ctx, [[gobX - 13, 300], [gobX + 13, 300], [gobX + 6, 326], [gobX - 6, 326]], '#c9a24d');
  strokeLine(ctx, gobX, 326, gobX, 342, '#c9a24d', 4);
  ellipse(ctx, gobX, 346, 14, 4, '#a8823c');
  ellipse(ctx, gobX, 303, 11, 3.4, '#7a1f2e');
  brushGrain(ctx, 0, 0, PANEL_W, PANEL_H, 23);
}

function pine(ctx, x, y, s, snow = true) {
  ctx.fillStyle = '#4a3421'; ctx.fillRect(x - 3 * s, y - 14 * s, 6 * s, 14 * s);
  for (let i = 0; i < 3; i++) {
    const w = (30 - i * 7) * s, yy = y - 12 * s - i * 24 * s;
    polygon(ctx, [[x - w, yy], [x + w, yy], [x, yy - 34 * s]], '#2c5244');
    if (snow) polygon(ctx, [[x - w * 0.55, yy - 12 * s], [x + w * 0.55, yy - 12 * s], [x, yy - 34 * s]], 'rgba(240,246,250,0.75)');
  }
}

function drawWinterMill(ctx, err) {
  verticalGradient(ctx, 0, 0, PANEL_W, 260, [[0, '#2c3e5e'], [0.6, '#7d9bb8'], [1, '#d8e4ea']]);
  circle(ctx, 486, 62, 26, '#f2ead6'); circle(ctx, 476, 56, 22, '#7d9bb8');
  const stars = seededRandom(5);
  for (let i = 0; i < 50; i++) circle(ctx, stars() * 560, stars() * 150, 1.3, 'rgba(255,255,255,0.8)');
  polygon(ctx, [[0, 252], [170, 196], [360, 238], [560, 206], [560, 300], [0, 300]], '#e8eff2');
  polygon(ctx, [[0, 292], [220, 258], [560, 286], [560, 430], [0, 430]], '#f2f6f8');
  // frozen pond
  ellipse(ctx, 330, 372, 196, 46, '#b9d4de');
  ellipse(ctx, 330, 372, 196, 46, 'rgba(255,255,255,0.14)');
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(330, 372, 60 + i * 32, 14 + i * 8, 0, 0.3, 2.4); ctx.stroke(); }
  // mill house + wheel
  ctx.fillStyle = '#e6d7b8'; ctx.fillRect(96, 196, 132, 104);
  polygon(ctx, [[84, 200], [240, 200], [162, 142]], '#6e3a2e');
  polygon(ctx, [[84, 200], [240, 200], [222, 186], [102, 186]], '#f2f6f8');
  ctx.fillStyle = '#8a8f96'; ctx.fillRect(196, 152, 18, 40);
  const smoke = seededRandom(9);
  for (let i = 0; i < 5; i++) ellipse(ctx, 206 + i * 9 + smoke() * 6, 140 - i * 17, 10 + i * 3.4, 7 + i * 2, 'rgba(240,244,246,0.75)');
  const litWindows = err.has('tally-windows') ? 3 : 4;
  [[118, 222], [152, 222], [186, 222], [118, 258]].forEach(([wx, wy], i) => {
    ctx.fillStyle = i < litWindows ? '#ffd970' : '#31404f';
    ctx.fillRect(wx, wy, 20, 24);
    ctx.strokeStyle = '#5d3a22'; ctx.lineWidth = 2; ctx.strokeRect(wx, wy, 20, 24);
    strokeLine(ctx, wx + 10, wy, wx + 10, wy + 24, '#5d3a22', 1.6);
  });
  ctx.fillStyle = '#5d3a22'; ctx.fillRect(176, 254, 26, 46);
  circle(ctx, 196, 278, 3, '#ffd970');
  // waterwheel (hand: spokes reversed / pigment)
  const wx = 262, wy = 272;
  ctx.strokeStyle = err.has('pigment-wheel') ? '#2e6f8e' : '#6e4a2a'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(wx, wy, 44, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 5;
  const dir = err.has('hand-wheel') ? -1 : 1;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.4 * dir;
    strokeLine(ctx, wx, wy, wx + Math.cos(a) * 44, wy + Math.sin(a) * 44, err.has('pigment-wheel') ? '#2e6f8e' : '#6e4a2a', 5);
    const px = wx + Math.cos(a) * 44, py = wy + Math.sin(a) * 44;
    polygon(ctx, [[px - 8, py - 5], [px + 8, py - 5], [px + 8 * dir, py + 7], [px - 8 * dir, py + 7]], '#8a5f36');
  }
  circle(ctx, wx, wy, 9, '#4a3421');
  // pines (vanishing one)
  pine(ctx, 52, 300, 1.15); pine(ctx, 420, 282, 1.0); pine(ctx, 478, 296, 1.3);
  if (!err.has('vanishing-pine')) pine(ctx, 524, 276, 0.85);
  pine(ctx, 368, 268, 0.7);
  // fence motif (one rail breaks)
  for (let i = 0; i < 7; i++) {
    const fx = 330 + i * 34;
    ctx.fillStyle = '#7a5a3a'; ctx.fillRect(fx, 300 - (i % 2) * 3, 6, 34);
    circle(ctx, fx + 3, 298 - (i % 2) * 3, 5, '#f2f6f8');
  }
  ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(330, 310); ctx.lineTo(err.has('motif-fence') ? 452 : 538, 306); ctx.stroke();
  if (err.has('motif-fence')) { ctx.beginPath(); ctx.moveTo(486, 322); ctx.lineTo(538, 318); ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(330, 324); ctx.lineTo(538, 320); ctx.stroke(); }
  // skater + reflection (mirror) + shadow (light)
  const sx = 356, sy = 368;
  castShadow(ctx, sx + 4, sy + 26, 26, 7, err.has('light-skater'));
  polygon(ctx, [[sx - 13, sy + 4], [sx - 6, sy - 28], [sx + 12, sy - 28], [sx + 15, sy + 4]], '#8e2434');
  polygon(ctx, [[sx - 6, sy - 28], [sx + 12, sy - 28], [sx + 4, sy + 4], [sx - 13, sy + 4]], 'rgba(0,0,0,0.15)');
  ctx.strokeStyle = '#e8a13a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(sx - 4, sy - 30); ctx.quadraticCurveTo(sx - 26, sy - 24, sx - 32, sy - 12); ctx.stroke();
  ctx.strokeStyle = '#8e2434'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - 18, sy + 18); ctx.moveTo(sx, sy); ctx.lineTo(sx + 20, sy + 14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(sx + 3, sy - 20); ctx.lineTo(sx - 20, sy - 30); ctx.moveTo(sx + 3, sy - 20); ctx.lineTo(sx + 24, sy - 12); ctx.stroke();
  circle(ctx, sx + 5, sy - 34, 8, '#e0aa7e');
  ellipse(ctx, sx + 5, sy - 40, 11, 4.4, '#2c5244');
  strokeLine(ctx, sx - 24, sy + 21, sx - 10, sy + 21, '#8a8f96', 2.4);
  strokeLine(ctx, sx + 14, sy + 17, sx + 28, sy + 17, '#8a8f96', 2.4);
  if (!err.has('mirror-skater')) {
    ctx.save(); ctx.globalAlpha = 0.32; ctx.translate(0, (sy + 24) * 2); ctx.scale(1, -1);
    ctx.strokeStyle = '#8e2434'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 4, sy - 26); ctx.stroke();
    circle(ctx, sx + 5, sy - 34, 8, '#e0aa7e');
    ctx.restore();
  }
  // lantern placement + sign provenance
  const lx = err.has('placement-lantern') ? 96 : 68;
  strokeLine(ctx, lx, 330, lx, 296, '#31404f', 4);
  ctx.fillStyle = '#31404f'; ctx.fillRect(lx - 8, 282, 16, 16);
  circle(ctx, lx, 290, 5.4, '#ffd970'); circle(ctx, lx, 290, 13, 'rgba(255,217,112,0.25)');
  ctx.fillStyle = '#6e4a2a'; ctx.fillRect(440, 336, 102, 30);
  ctx.fillStyle = '#f2ead6'; ctx.font = '700 13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(err.has('provenance-sign') ? 'HALDEN MILL' : 'HALDEN MIL', 491, 356);
  // technique patch in sky corner
  if (err.has('technique-sky')) pencilHatching(ctx, 22, 22, 58, 42);
  else { ellipse(ctx, 54, 44, 40, 14, 'rgba(255,255,255,0.5)'); ellipse(ctx, 80, 52, 28, 10, 'rgba(255,255,255,0.4)'); }
  brushGrain(ctx, 0, 0, PANEL_W, PANEL_H, 31);
}

function drawUntitled(ctx, err) {
  ctx.fillStyle = '#efe7d6'; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  // bold geometric field
  ctx.fillStyle = '#b33a3a'; ctx.fillRect(36, 36, 196, 150);
  ctx.fillStyle = '#2c4a7c'; ctx.fillRect(348, 36, 176, 118);
  ctx.fillStyle = '#e8a13a'; ctx.fillRect(36, 300, 150, 94);
  ctx.fillStyle = '#2c5244'; ctx.fillRect(404, 268, 120, 126);
  circle(ctx, 300, 196, 86, '#e8dcc0');
  circle(ctx, 300, 196, 86, 'rgba(0,0,0,0)');
  ctx.strokeStyle = '#1c1c22'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(300, 196, 86, 0, Math.PI * 2); ctx.stroke();
  // the watching eye
  ellipse(ctx, 300, 196, 58, 30, '#ffffff');
  circle(ctx, err.has('placement-pupil') ? 322 : 300, 196, 19, err.has('pigment-iris') ? '#2e8b6e' : '#2c4a7c');
  circle(ctx, err.has('placement-pupil') ? 322 : 300, 196, 8.5, '#14141a');
  circle(ctx, (err.has('placement-pupil') ? 322 : 300) + 6, 189, 3.4, '#ffffff');
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.15 + i * 0.117);
    strokeLine(ctx, 300 + Math.cos(a) * 62, 196 - Math.sin(a) * 34, 300 + Math.cos(a) * 74, 196 - Math.sin(a) * 46, '#1c1c22', 4);
  }
  // black grid bars (motif: one bar doubles)
  ctx.fillStyle = '#1c1c22';
  ctx.fillRect(232, 0, 14, 430); ctx.fillRect(0, 186, 232, 12); ctx.fillRect(386, 154, 14, 276);
  if (err.has('motif-bar')) ctx.fillRect(414, 154, 8, 276);
  ctx.fillRect(186, 394, 218, 12);
  // tally of small squares
  const squares = err.has('tally-squares') ? 5 : 6;
  for (let i = 0; i < squares; i++) {
    ctx.fillStyle = ['#b33a3a', '#2c4a7c', '#e8a13a', '#2c5244', '#7a4fa3', '#1c1c22'][i];
    ctx.fillRect(56 + i * 30, 216, 20, 20);
  }
  // vanishing star, hand arrow
  if (!err.has('vanishing-star')) {
    ctx.fillStyle = '#ffd970'; ctx.font = '44px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('★', 134, 138);
  }
  const flip = err.has('hand-arrow') ? -1 : 1;
  ctx.strokeStyle = '#1c1c22'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(436 - 34 * flip, 96); ctx.lineTo(436 + 30 * flip, 96); ctx.stroke();
  polygon(ctx, [[436 + 30 * flip, 78], [436 + 58 * flip, 96], [436 + 30 * flip, 114]], '#1c1c22');
  // mirror: lower half echoes upper circle, or not
  if (!err.has('mirror-echo')) {
    ctx.strokeStyle = 'rgba(44,74,124,0.75)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(300, 348, 40, 0, Math.PI * 2); ctx.stroke();
    circle(ctx, 300, 348, 13, 'rgba(44,74,124,0.75)');
  }
  // light: disc shadow
  castShadow(ctx, 118, 356, 44, 13, err.has('light-disc'));
  circle(ctx, 111, 336, 30, '#efe7d6');
  ctx.strokeStyle = '#1c1c22'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(111, 336, 30, 0, Math.PI * 2); ctx.stroke();
  // technique patch + provenance title scrawl
  if (err.has('technique-block')) pencilHatching(ctx, 420, 284, 88, 92);
  else { ctx.fillStyle = '#57b58c'; ctx.fillRect(420, 284, 88, 92); circle(ctx, 464, 330, 24, '#2c5244'); }
  ctx.fillStyle = '#1c1c22'; ctx.font = 'italic 700 19px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText(err.has('provenance-title') ? 'Untitled No. 7' : 'Untitled No. 1', 404, 420);
  brushGrain(ctx, 0, 0, PANEL_W, PANEL_H, 47, 0.035);
}

export const WORKS = [
  {
    id: 'seagull-cove', no: 'NO. 1', title: 'Seagull Cove', artist: 'M. van Gogh, 1889',
    wall: ['#1d3a36', '#122622'], parSeconds: 240, draw: drawSeagullCove,
    errors: [
      { id: 'vanishing-gull', type: 'vanishing', x: 238, y: 92, r: 34, note: 'a gull never came home' },
      { id: 'pigment-sail', type: 'pigment', x: 368, y: 272, r: 36, note: 'the sail turned violet' },
      { id: 'mirror-lighthouse', type: 'mirror', x: 168, y: 322, r: 42, note: 'the reflection turned blue, the tower stayed red' },
      { id: 'light-fisherman', type: 'light', x: 102, y: 396, r: 38, note: 'his shadow walks the wrong way' },
      { id: 'motif-awning', type: 'motif', x: 496, y: 325, r: 34, note: 'the awning skips a stripe' },
      { id: 'tally-buoys', type: 'tally', x: 478, y: 392, r: 40, note: 'four buoys became three' },
      { id: 'placement-fisherman', type: 'placement', x: 112, y: 368, r: 44, note: 'the fisherman drifted east' },
      { id: 'provenance-signature', type: 'provenance', x: 492, y: 414, r: 46, note: '“van Gockh”, indeed' },
    ],
  },
  {
    id: 'cardinal', no: 'NO. 2', title: 'Cardinal Featherstone', artist: 'Studio of A. Rook, 1698',
    wall: ['#3a1d26', '#22121a'], parSeconds: 270, draw: drawCardinal,
    errors: [
      { id: 'tally-rings', type: 'tally', x: 348, y: 346, r: 38, note: 'three rings, now two' },
      { id: 'pigment-sash', type: 'pigment', x: 292, y: 296, r: 42, note: 'the sash was cream, not blue' },
      { id: 'mirror-monocle', type: 'mirror', x: 286, y: 153, r: 30, note: 'a star in the monocle glass' },
      { id: 'hand-parrot', type: 'hand', x: 452, y: 252, r: 44, note: 'the parrot faces the wall' },
      { id: 'motif-damask', type: 'motif', x: 422, y: 136, r: 34, note: 'one damask diamond went round' },
      { id: 'provenance-plaque', type: 'provenance', x: 158, y: 330, r: 48, note: '1698, not 1689' },
      { id: 'light-chandelier', type: 'light', x: 452, y: 400, r: 52, note: 'the chandelier shadow leans wrong' },
      { id: 'placement-goblet', type: 'placement', x: 182, y: 322, r: 38, note: 'the goblet slid along the table' },
      { id: 'vanishing-parrot', type: 'vanishing', x: 452, y: 262, r: 52, note: 'the parrot has flown', alternateOf: 'hand-parrot' },
    ],
  },
  {
    id: 'winter-mill', no: 'NO. 3', title: 'Winter at Halden Mill', artist: 'I. Halden, 1903',
    wall: ['#22344a', '#141f2e'], parSeconds: 300, draw: drawWinterMill,
    errors: [
      { id: 'mirror-skater', type: 'mirror', x: 356, y: 404, r: 42, note: 'the ice forgot her reflection' },
      { id: 'tally-windows', type: 'tally', x: 128, y: 270, r: 36, note: 'a fourth window went dark' },
      { id: 'hand-wheel', type: 'hand', x: 306, y: 272, r: 42, note: 'the wheel paddles run backwards' },
      { id: 'vanishing-pine', type: 'vanishing', x: 524, y: 252, r: 42, note: 'a pine was felled overnight' },
      { id: 'motif-fence', type: 'motif', x: 470, y: 314, r: 48, note: 'the fence rail breaks its rhythm' },
      { id: 'light-skater', type: 'light', x: 360, y: 394, r: 40, note: 'her shadow skates against the moon' },
      { id: 'placement-lantern', type: 'placement', x: 82, y: 300, r: 38, note: 'the lantern moved down the path' },
      { id: 'provenance-sign', type: 'provenance', x: 489, y: 350, r: 50, note: 'the sign gained its second L' },
      { id: 'technique-sky', type: 'technique', x: 54, y: 44, r: 48, note: 'pencil hatching in an oil sky' },
      { id: 'pigment-wheel', type: 'pigment', x: 262, y: 230, r: 40, note: 'the wheel was oak, not blue', alternateOf: 'hand-wheel' },
    ],
  },
  {
    id: 'untitled-7', no: 'NO. 7', title: 'Untitled No. 7', artist: 'Anonymous, undated',
    wall: ['#2e2a3a', '#1a1824'], parSeconds: 300, draw: drawUntitled,
    errors: [
      { id: 'placement-pupil', type: 'placement', x: 311, y: 196, r: 38, note: 'the eye looks aside' },
      { id: 'pigment-iris', type: 'pigment', x: 300, y: 196, r: 34, note: 'the iris changed colour', alternateOf: 'placement-pupil' },
      { id: 'tally-squares', type: 'tally', x: 222, y: 226, r: 38, note: 'six squares, now five' },
      { id: 'vanishing-star', type: 'vanishing', x: 134, y: 122, r: 40, note: 'the star was scraped away' },
      { id: 'hand-arrow', type: 'hand', x: 436, y: 96, r: 52, note: 'the arrow points home' },
      { id: 'mirror-echo', type: 'mirror', x: 300, y: 348, r: 48, note: 'the echo circle is missing' },
      { id: 'light-disc', type: 'light', x: 118, y: 352, r: 46, note: 'the disc shadow falls uphill' },
      { id: 'motif-bar', type: 'motif', x: 404, y: 250, r: 44, note: 'a second black bar appeared' },
      { id: 'technique-block', type: 'technique', x: 464, y: 330, r: 54, note: 'pencil where the green block was' },
      { id: 'provenance-title', type: 'provenance', x: 470, y: 412, r: 56, note: 'No. 7, never No. 1' },
    ],
  },
];

// The forgery carries every error except alternates that would double-mark one spot.
export function activeErrors(work) {
  return work.errors.filter((e) => !e.alternateOf);
}
