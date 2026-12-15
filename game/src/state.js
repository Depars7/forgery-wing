// state.js — the appraiser's shift: campaign, timer to the 9:00 doors,
// reputation ticks, UV loupe, streak scoring, and the certified stamp.

import { WORKS, activeErrors, ERROR_TYPES } from './scenes.js';
import { waxThunk, trusteeBuzz, uvHum, certifiedMotif, stampSlam } from './audio.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
// Painting panels in view coordinates (inner canvas of each gilt frame).
export const PANELS = [
  { x: 42, y: 98, w: 560, h: 430, label: 'THE GENUINE' },
  { x: 678, y: 98, w: 560, h: 430, label: 'THE FORGERY' },
];
export const FRAME = { w: 588, h: 458, y: 84, xs: [28, 664] };

export function createGame() {
  return {
    screen: 'title', // title | playing | certified | recalled | wing-cleared
    workIndex: 0,
    unlocked: 1,
    found: new Set(),
    foundOrder: [],
    score: 0,
    streak: 0,
    bestStreak: 0,
    mistakes: 0,
    loupesLeft: 3,
    uv: null, // {errorId, until}
    falseX: null, // {panel, x, y, until}
    lastFind: null, // {error, points, at}
    timeLeft: WORKS[0].parSeconds,
    elapsed: 0,
    crosshair: { panel: 1, x: 280, y: 215, visible: false },
    hover: null,
    grade: null,
    totalScore: 0,
    shotMode: false,
    message: '',
  };
}

export function currentWork(game) { return WORKS[game.workIndex]; }
export function currentErrors(game) { return activeErrors(currentWork(game)); }
export function remainingCount(game) { return currentErrors(game).length - game.found.size; }

export function startWork(game, index) {
  game.workIndex = index;
  game.screen = 'playing';
  game.found = new Set();
  game.foundOrder = [];
  game.streak = 0;
  game.mistakes = 0;
  game.loupesLeft = 3;
  game.uv = null;
  game.falseX = null;
  game.lastFind = null;
  game.timeLeft = currentWork(game).parSeconds;
  game.elapsed = 0;
  game.grade = null;
  game.message = `${currentWork(game).no} — ${currentWork(game).title}. Seal every slipped brushstroke before the doors open.`;
}

export function panelAt(viewX, viewY) {
  for (let i = 0; i < PANELS.length; i++) {
    const p = PANELS[i];
    if (viewX >= p.x && viewX <= p.x + p.w && viewY >= p.y && viewY <= p.y + p.h) {
      return { panel: i, x: viewX - p.x, y: viewY - p.y };
    }
  }
  return null;
}

// Flag a point on either panel. Returns 'found' | 'miss' | 'already' | null.
export function flagDifference(game, panel, x, y, now) {
  if (game.screen !== 'playing') return null;
  const errors = currentErrors(game);
  let best = null, bestDist = Infinity;
  for (const e of errors) {
    const d = Math.hypot(e.x - x, e.y - y);
    if (d < bestDist) { bestDist = d; best = e; }
  }
  if (best && bestDist <= best.r) {
    if (game.found.has(best.id)) return 'already';
    game.found.add(best.id);
    game.foundOrder.push(best.id);
    game.streak++;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    const points = ERROR_TYPES[best.type].points + Math.min(game.streak - 1, 5) * 10;
    game.score += points;
    game.lastFind = { error: best, points, at: now };
    game.message = `${ERROR_TYPES[best.type].label}: ${best.note}. +${points}`;
    waxThunk(game.streak);
    if (game.found.size === errors.length) certifyWork(game);
    return 'found';
  }
  game.streak = 0;
  game.mistakes++;
  game.timeLeft = Math.max(0, game.timeLeft - 15);
  game.falseX = { panel, x, y, until: now + 1400 };
  game.message = game.mistakes >= 3
    ? 'Three false accusations. The Trustee recalls you.'
    : `False accusation — fifteen seconds gone. Reputation ${game.mistakes}/3.`;
  trusteeBuzz();
  if (game.mistakes >= 3) game.screen = 'recalled';
  return 'miss';
}

// UV loupe: forged overpaint fluoresces. Reveals the quadrant of one unfound error.
export function useUvLoupe(game, now) {
  if (game.screen !== 'playing' || game.loupesLeft <= 0) return false;
  const unfound = currentErrors(game).filter((e) => !game.found.has(e.id));
  if (!unfound.length) return false;
  game.loupesLeft--;
  game.score = Math.max(0, game.score - 40);
  const target = unfound[Math.floor(Math.random() * unfound.length)];
  game.uv = { errorId: target.id, x: target.x, y: target.y, until: now + 2600 };
  game.message = 'UV loupe: fresh overpaint fluoresces in one quadrant. −40';
  uvHum();
  return true;
}

function certifyWork(game) {
  const timeBonus = Math.round(game.timeLeft) * 2;
  const cleanBonus = game.mistakes === 0 ? 250 : 0;
  game.score += timeBonus + cleanBonus;
  game.totalScore += game.score;
  game.grade = game.mistakes === 0 && game.timeLeft > currentWork(game).parSeconds * 0.35 ? 'gold'
    : game.mistakes <= 1 ? 'silver' : 'bronze';
  game.unlocked = Math.max(game.unlocked, Math.min(WORKS.length, game.workIndex + 2));
  game.screen = game.workIndex === WORKS.length - 1 ? 'wing-cleared' : 'certified';
  game.message = `Certified authentic fake. Time bonus +${timeBonus}${cleanBonus ? `, clean eye +${cleanBonus}` : ''}.`;
  certifiedMotif();
  setTimeout(stampSlam, 350);
}

export function tickClock(game, dtSeconds) {
  if (game.screen !== 'playing' || game.shotMode) return;
  game.elapsed += dtSeconds;
  game.timeLeft -= dtSeconds;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    game.screen = 'recalled';
    game.message = 'Nine o’clock. The doors open on an unsealed forgery.';
  }
}

// The gallery clock: the shift ends when the hands reach 9:00.
export function galleryClock(game) {
  const par = currentWork(game).parSeconds;
  const frac = 1 - Math.max(0, game.timeLeft) / par;
  const minutes = 8 * 60 + Math.round(frac * 60);
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
}

export function formatCountdown(game) {
  const s = Math.max(0, Math.ceil(game.timeLeft));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
