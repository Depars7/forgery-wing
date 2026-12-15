// render.js — the gallery wall: HUD strip, gilt frames, wax seals, the error
// ledger along the skirting, UV fluorescence, and the certified stamp.

import { PANELS, FRAME, VIEW_W, VIEW_H, currentWork, currentErrors, remainingCount, galleryClock, formatCountdown } from './state.js';
import { WORKS, ERROR_TYPES, PANEL_W, PANEL_H } from './scenes.js';
import { giltFrame, brassPlaque, waxSeal, falseAccusationX, verticalGradient, circle } from './paint.js';
import { isMuted } from './audio.js';

const SERIF = 'Georgia, "Times New Roman", serif';

function wallPaneling(ctx, work) {
  verticalGradient(ctx, 0, 0, VIEW_W, VIEW_H, [[0, work.wall[0]], [1, work.wall[1]]]);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,240,210,0.07)'; ctx.lineWidth = 2;
  for (let x = 90; x < VIEW_W; x += 180) { ctx.strokeRect(x, 70, 150, 480); }
  for (const fx of FRAME.xs) {
    const cx = fx + FRAME.w / 2;
    const g = ctx.createRadialGradient(cx, 84, 10, cx, 84, 340);
    g.addColorStop(0, 'rgba(255,220,150,0.20)'); g.addColorStop(1, 'rgba(255,220,150,0)');
    ctx.fillStyle = g; ctx.fillRect(fx - 30, 60, FRAME.w + 60, 500);
    ctx.fillStyle = '#8a6a2f';
    ctx.beginPath(); ctx.roundRect(cx - 90, 66, 180, 10, 5); ctx.fill();
    circle(ctx, cx - 90, 71, 6, '#c9a24d'); circle(ctx, cx + 90, 71, 6, '#c9a24d');
  }
  ctx.restore();
}

function hudStrip(ctx, game) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,14,13,0.72)'; ctx.fillRect(0, 0, VIEW_W, 60);
  ctx.fillStyle = '#c9a24d'; ctx.fillRect(0, 60, VIEW_W, 2);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f2ead6'; ctx.font = `700 25px ${SERIF}`;
  ctx.fillText('THE FORGERY WING', 26, 24);
  ctx.font = `italic 13px ${SERIF}`; ctx.fillStyle = '#cbbd97';
  ctx.fillText('Museum of Acquisitive Greed · night shift appraisal', 27, 47);
  const total = currentErrors(game).length;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd970'; ctx.font = `700 30px ${SERIF}`;
  ctx.fillText(`ERRORS LOGGED  ${game.found.size} / ${total}`, 640, 23);
  ctx.font = `700 15px ${SERIF}`; ctx.fillStyle = remainingCount(game) ? '#ff9d8a' : '#9fe8b0';
  ctx.fillText(remainingCount(game) ? `${remainingCount(game)} STILL UNSEALED` : 'EVERY ERROR SEALED', 640, 48);
  ctx.textAlign = 'right';
  ctx.fillStyle = game.timeLeft < 45 && game.screen === 'playing' ? '#ff6b5e' : '#f2ead6';
  ctx.font = `700 26px ${SERIF}`;
  ctx.fillText(`🕘 ${galleryClock(game)}`, 1252, 23);
  ctx.font = `13px ${SERIF}`; ctx.fillStyle = '#cbbd97';
  ctx.fillText(`doors open 9:00 · ${formatCountdown(game)} left`, 1252, 47);
  ctx.font = `700 16px ${SERIF}`; ctx.fillStyle = '#f2ead6';
  ctx.fillText(`SCORE ${game.score}`, 1010, 20);
  ctx.font = `13px ${SERIF}`; ctx.fillStyle = '#cbbd97';
  const ticks = '✕'.repeat(game.mistakes) + '·'.repeat(Math.max(0, 3 - game.mistakes));
  ctx.fillText(`streak ×${game.streak}   reputation ${ticks}   UV loupe ${'◉'.repeat(game.loupesLeft)}${'○'.repeat(3 - game.loupesLeft)}${isMuted() ? '   muted' : ''}`, 1010, 44);
  ctx.restore();
}

function drawPainting(ctx, game, panelIndex, now) {
  const work = currentWork(game);
  const p = PANELS[panelIndex];
  const grade = (game.screen === 'certified' || game.screen === 'wing-cleared') && panelIndex === 1 ? game.grade : null;
  giltFrame(ctx, FRAME.xs[panelIndex], FRAME.y, FRAME.w, FRAME.h, grade === 'gold' ? 'gold' : null);
  ctx.save();
  ctx.beginPath(); ctx.rect(p.x, p.y, PANEL_W, PANEL_H); ctx.clip();
  ctx.translate(p.x, p.y);
  const errSet = panelIndex === 1 ? new Set(currentErrors(game).map((e) => e.id)) : new Set();
  work.draw(ctx, errSet);
  if (panelIndex === 1 && game.uv && now < game.uv.until) {
    const qx = game.uv.x < PANEL_W / 2 ? 0 : PANEL_W / 2;
    const qy = game.uv.y < PANEL_H / 2 ? 0 : PANEL_H / 2;
    const pulse = 0.16 + 0.08 * Math.sin(now / 160);
    ctx.fillStyle = `rgba(80,220,255,${pulse})`;
    ctx.fillRect(qx, qy, PANEL_W / 2, PANEL_H / 2);
    ctx.strokeStyle = 'rgba(140,240,255,0.8)'; ctx.lineWidth = 2;
    ctx.strokeRect(qx + 3, qy + 3, PANEL_W / 2 - 6, PANEL_H / 2 - 6);
    circle(ctx, game.uv.x, game.uv.y, 26 + 6 * Math.sin(now / 160), 'rgba(120,240,255,0.20)');
    ctx.fillStyle = 'rgba(6,40,54,0.82)';
    ctx.beginPath(); ctx.roundRect(qx + 10, qy + 10, 248, 24, 6); ctx.fill();
    ctx.fillStyle = '#bff3ff'; ctx.font = `700 13px ${SERIF}`; ctx.textAlign = 'left';
    ctx.fillText('UV — fresh overpaint fluoresces', qx + 20, qy + 23);
  }
  game.foundOrder.forEach((id, i) => {
    const e = currentErrors(game).find((x) => x.id === id);
    if (!e) return;
    const age = game.lastFind && game.lastFind.error.id === id ? now - game.lastFind.at : 9999;
    const scale = age < 260 ? 1.45 - (age / 260) * 0.45 : 1;
    waxSeal(ctx, e.x, e.y, i + 1, scale);
  });
  if (game.falseX && game.falseX.panel === panelIndex && now < game.falseX.until) {
    falseAccusationX(ctx, game.falseX.x, game.falseX.y, Math.min(1, (game.falseX.until - now) / 700));
  }
  if (game.crosshair.visible && game.crosshair.panel === panelIndex && game.screen === 'playing') {
    const { x, y } = game.crosshair;
    ctx.strokeStyle = '#ffd970'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 26, y); ctx.lineTo(x - 8, y); ctx.moveTo(x + 8, y); ctx.lineTo(x + 26, y);
    ctx.moveTo(x, y - 26); ctx.lineTo(x, y - 8); ctx.moveTo(x, y + 8); ctx.lineTo(x, y + 26);
    ctx.stroke();
  }
  ctx.restore();
  brassPlaque(ctx, p.x + PANEL_W / 2, FRAME.y + FRAME.h + 8,
    panelIndex === 0 ? `${work.no} · ${work.title.toUpperCase()}` : 'THE FORGERY — SEAL ITS ERRORS',
    panelIndex === 0 ? work.artist : 'click either canvas to flag a difference');
}

function errorLedger(ctx, game) {
  const errors = currentErrors(game);
  const y = 604;
  ctx.save();
  ctx.fillStyle = 'rgba(10,14,13,0.66)';
  ctx.beginPath(); ctx.roundRect(28, y - 8, VIEW_W - 56, 76, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(201,162,77,0.55)'; ctx.stroke();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#c9a24d'; ctx.font = `700 13px ${SERIF}`;
  ctx.fillText('APPRAISER’S LEDGER', 46, y + 12);
  ctx.font = `italic 12px ${SERIF}`; ctx.fillStyle = '#cbbd97';
  ctx.fillText(game.message || 'Ten ways a forger slips. Seal each one in wax.', 46, y + 34);
  ctx.fillText('Click a difference · H = UV loupe (−40) · arrows + Space = keyboard flag · Tab swaps canvas · M mute', 46, y + 54);
  const types = [...new Set(errors.map((e) => e.type))];
  types.forEach((type, i) => {
    const sealed = errors.filter((e) => e.type === type).every((e) => game.found.has(e.id));
    const col = i % 5, row = Math.floor(i / 5);
    const x = 700 + col * 108, yy = y + 4 + row * 32;
    ctx.fillStyle = sealed ? 'rgba(163,22,33,0.9)' : 'rgba(255,255,255,0.07)';
    ctx.beginPath(); ctx.roundRect(x, yy, 100, 26, 13); ctx.fill();
    ctx.strokeStyle = sealed ? '#ff9d8a' : 'rgba(203,189,151,0.4)'; ctx.stroke();
    ctx.fillStyle = sealed ? '#ffe9dd' : '#9d9176';
    ctx.font = `700 12px ${SERIF}`; ctx.textAlign = 'center';
    ctx.fillText(`${ERROR_TYPES[type].icon} ${ERROR_TYPES[type].label}`, x + 50, yy + 14);
  });
  WORKS.forEach((w, i) => {
    const x = 46 + i * 26;
    circle(ctx, x, 700, 8, i === game.workIndex ? '#ffd970' : i < game.unlocked ? '#8a6a2f' : 'rgba(255,255,255,0.14)');
    ctx.fillStyle = '#14201d'; ctx.font = `700 10px ${SERIF}`; ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), x, 701);
  });
  ctx.fillStyle = '#cbbd97'; ctx.font = `italic 12px ${SERIF}`; ctx.textAlign = 'left';
  ctx.fillText(`work ${game.workIndex + 1} of ${WORKS.length} in the west wing`, 160, 701);
  ctx.restore();
}

function certifiedStamp(ctx, game) {
  if (game.screen !== 'certified' && game.screen !== 'wing-cleared') return;
  ctx.save();
  ctx.translate(958, 300); ctx.rotate(-0.16); ctx.scale(0.82, 0.82);
  ctx.strokeStyle = '#a31621'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(-252, -52, 504, 104, 12); ctx.stroke();
  ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(-240, -42, 480, 84, 9); ctx.stroke();
  ctx.fillStyle = 'rgba(163,22,33,0.92)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `700 37px ${SERIF}`;
  ctx.fillText('CERTIFIED AUTHENTIC FAKE', 0, -14);
  ctx.font = `700 16px ${SERIF}`;
  ctx.fillText(`${game.grade ? game.grade.toUpperCase() + ' FRAME · ' : ''}SCORE ${game.score} · PRESS ENTER`, 0, 24);
  ctx.restore();
}

function titleOverlay(ctx, game) {
  if (game.screen !== 'title') return;
  ctx.save();
  ctx.fillStyle = 'rgba(8,12,11,0.62)'; ctx.fillRect(0, 60, VIEW_W, VIEW_H - 60);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd970'; ctx.font = `700 58px ${SERIF}`;
  ctx.fillText('THE FORGERY WING', 640, 252);
  ctx.fillStyle = '#f2ead6'; ctx.font = `italic 21px ${SERIF}`;
  ctx.fillText('Every canvas in the west wing is a masterful fake.', 640, 296);
  ctx.fillText('Seal each slipped brushstroke in red wax before the doors open at 9:00.', 640, 326);
  ctx.font = `17px ${SERIF}`; ctx.fillStyle = '#cbbd97';
  ctx.fillText('Vanishing · Tally · Hand · Placement · Pigment · Mirror · Light · Motif · Provenance · Technique', 640, 372);
  ctx.fillText('Click a difference on either canvas · H = UV loupe · three false accusations and the Trustee recalls you', 640, 402);
  ctx.fillStyle = '#ffd970'; ctx.font = `700 24px ${SERIF}`;
  ctx.fillText('— CLICK OR PRESS ENTER TO BEGIN THE SHIFT —', 640, 462);
  ctx.restore();
}

function recalledOverlay(ctx, game) {
  if (game.screen !== 'recalled') return;
  ctx.save();
  ctx.fillStyle = 'rgba(20,8,10,0.66)'; ctx.fillRect(0, 60, VIEW_W, VIEW_H - 60);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff9d8a'; ctx.font = `700 46px ${SERIF}`;
  ctx.fillText('RECALLED BY THE TRUSTEE', 640, 320);
  ctx.fillStyle = '#f2ead6'; ctx.font = `italic 20px ${SERIF}`;
  ctx.fillText(game.message, 640, 362);
  ctx.fillStyle = '#ffd970'; ctx.font = `700 22px ${SERIF}`;
  ctx.fillText('PRESS ENTER TO RE-APPRAISE THIS WORK', 640, 424);
  ctx.restore();
}

export function renderGame(ctx, game, now) {
  const work = currentWork(game);
  wallPaneling(ctx, work);
  drawPainting(ctx, game, 0, now);
  drawPainting(ctx, game, 1, now);
  hudStrip(ctx, game);
  errorLedger(ctx, game);
  certifiedStamp(ctx, game);
  titleOverlay(ctx, game);
  recalledOverlay(ctx, game);
  const v = ctx.createRadialGradient(640, 360, 420, 640, 360, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.34)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}
