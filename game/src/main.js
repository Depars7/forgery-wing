// main.js — boot, the one loop, mouse + keyboard appraisal, and staged
// screenshot states (?shot=cover|cardinal|winter-uv|certified) that render
// real mid-game states of the game's own code for the dossier.

import { createGame, startWork, flagDifference, useUvLoupe, tickClock, panelAt, currentErrors, VIEW_W, VIEW_H } from './state.js';
import { WORKS } from './scenes.js';
import { renderGame } from './render.js';
import { ensureAudio, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const game = createGame();
let viewScale = 1, viewOX = 0, viewOY = 0;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  viewScale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
  viewOX = (canvas.width - VIEW_W * viewScale) / 2;
  viewOY = (canvas.height - VIEW_H * viewScale) / 2;
}
window.addEventListener('resize', resize);
resize();

function toView(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const px = (clientX - rect.left) * (canvas.width / rect.width);
  const py = (clientY - rect.top) * (canvas.height / rect.height);
  return { x: (px - viewOX) / viewScale, y: (py - viewOY) / viewScale };
}

function announce() {
  status.textContent = `${game.message} Errors logged ${game.found.size} of ${currentErrors(game).length}.`;
}

function advance() {
  if (game.screen === 'title') { startWork(game, 0); }
  else if (game.screen === 'certified') { startWork(game, Math.min(WORKS.length - 1, game.workIndex + 1)); }
  else if (game.screen === 'wing-cleared') { game.score = 0; game.totalScore = 0; startWork(game, 0); }
  else if (game.screen === 'recalled') { startWork(game, game.workIndex); }
  announce();
}

canvas.addEventListener('pointerdown', (ev) => {
  ensureAudio();
  const v = toView(ev.clientX, ev.clientY);
  if (game.screen !== 'playing') { advance(); return; }
  // campaign dots along the skirting
  if (v.y > 688 && v.y < 714) {
    const idx = Math.round((v.x - 46) / 26);
    if (idx >= 0 && idx < WORKS.length && idx < game.unlocked && Math.abs(v.x - (46 + idx * 26)) < 13) {
      startWork(game, idx); announce(); return;
    }
  }
  const hit = panelAt(v.x, v.y);
  if (hit) {
    game.crosshair = { panel: hit.panel, x: hit.x, y: hit.y, visible: false };
    flagDifference(game, hit.panel, hit.x, hit.y, performance.now());
    announce();
  }
});

window.addEventListener('keydown', (ev) => {
  ensureAudio();
  const key = ev.key;
  if (key === 'Enter' || key === ' ') {
    if (game.screen !== 'playing') { advance(); ev.preventDefault(); return; }
    if (key === ' ') {
      const c = game.crosshair;
      flagDifference(game, c.panel, c.x, c.y, performance.now());
      announce(); ev.preventDefault(); return;
    }
  }
  if (key === 'h' || key === 'H') { useUvLoupe(game, performance.now()); announce(); }
  else if (key === 'm' || key === 'M') { toggleMute(); }
  else if (key === 'Tab') {
    game.crosshair.panel = 1 - game.crosshair.panel;
    game.crosshair.visible = true; ev.preventDefault();
  } else if (key.startsWith('Arrow')) {
    const c = game.crosshair; c.visible = true;
    const step = ev.shiftKey ? 4 : 16;
    if (key === 'ArrowLeft') c.x = Math.max(0, c.x - step);
    if (key === 'ArrowRight') c.x = Math.min(560, c.x + step);
    if (key === 'ArrowUp') c.y = Math.max(0, c.y - step);
    if (key === 'ArrowDown') c.y = Math.min(430, c.y + step);
    ev.preventDefault();
  } else if (['1', '2', '3', '4'].includes(key)) {
    const idx = Number(key) - 1;
    if (idx < game.unlocked) { startWork(game, idx); announce(); }
  }
});

// Staged states for screenshots: real play, pre-sealed to the interesting moment.
function stageShot(name) {
  game.shotMode = true;
  const sealFirst = (n) => {
    const errors = currentErrors(game);
    for (let i = 0; i < n && i < errors.length; i++) {
      game.found.add(errors[i].id); game.foundOrder.push(errors[i].id);
    }
    game.streak = n; game.bestStreak = n;
  };
  if (name === 'cover') {
    startWork(game, 0); sealFirst(3); game.score = 365; game.timeLeft = 168;
    game.message = 'Mirror: the reflection turned blue, the tower stayed red. +170';
  } else if (name === 'cardinal') {
    startWork(game, 1); game.unlocked = 4; sealFirst(4); game.score = 520; game.timeLeft = 141; game.mistakes = 1;
    game.message = 'Hand: the parrot faces the wall. +130';
  } else if (name === 'winter-uv') {
    startWork(game, 2); game.unlocked = 4; sealFirst(5); game.score = 780; game.timeLeft = 96; game.mistakes = 1;
    game.loupesLeft = 2;
    const target = currentErrors(game).find((e) => !game.found.has(e.id));
    game.uv = { errorId: target.id, x: target.x, y: target.y, until: performance.now() + 60000 };
    game.falseX = { panel: 1, x: 180, y: 150, until: performance.now() + 60000 };
    game.message = 'UV loupe: fresh overpaint fluoresces in one quadrant. −40';
  } else if (name === 'certified') {
    startWork(game, 3); game.unlocked = 4; sealFirst(currentErrors(game).length);
    game.score = 1640; game.timeLeft = 122; game.grade = 'gold'; game.screen = 'wing-cleared';
    game.message = 'Certified authentic fake. Time bonus +244, clean eye +250.';
  }
  announce();
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);
else startWork(game, 0), game.screen = 'title';

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  tickClock(game, dt);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0d1512'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(viewScale, 0, 0, viewScale, viewOX, viewOY);
  renderGame(ctx, game, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
