// REEF RIDER — boot + loop. One frame per tick, input read every frame.
// ?shot=cover|decision|gameover|pearlstorm&seed=N stages a screenshot and
// stops; without a query the game plays live from the title screen.

import { PICKS } from './config.js';
import { sfx } from './audio.js';
import { blankInput, createInput } from './input.js';
import { paint } from './render.js';
import { applyPick, createWorld, restartWorld, stepWorld } from './world.js';
import { paintShotTwice, stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '7');

if (shotName) {
  // Screenshot mode: paint the staged shot, twice, and say when ready.
  const { identical } = paintShotTwice(canvas, shotName, seed);
  const { world, mode } = stageShot(shotName, seed);
  paint(ctx, world, mode);
  window.__shotReady = true;
  window.__shotFrozen = identical;
} else {
  // Live game.
  let world = createWorld(7);
  world.mode = 'title';
  const input = createInput();
  let paused = false;
  let last = performance.now();

  canvas.addEventListener('click', (e) => {
    if (world.mode !== 'decision') return;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    for (let i = 0; i < 3; i++) {
      if (x >= 190 + i * 320 && x <= 470 + i * 320 && y >= 210 && y <= 540) {
        applyPick(world, PICKS[i].id);
        sfx.wave();
      }
    }
  });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const inp = input.poll();
    if (inp.pause && world.mode === 'play') paused = !paused;
    if (inp.restart) {
      world = restartWorld(world);
      world.mode = 'play';
      sfx.wave();
    }
    if (!paused) {
      if (world.mode === 'title' && (inp.ride || inp.dash)) {
        world.mode = 'play';
        sfx.wave();
      }
      if (world.mode === 'play') {
        const before = { score: world.score, lives: world.lives, pearl: world.pearl };
        stepWorld(world, inp, dt);
        if (world.score > before.score && world.planktonEaten > 0) sfx.eat();
        if (world.pearl > before.pearl) sfx.pearl();
        if (world.lives < before.lives) sfx.hurt();
        if (world.mode === 'gameover') sfx.over();
        if (world.mode === 'decision') sfx.wave();
      }
      if (world.mode === 'decision') {
        if (inp.left || inp.right) { /* arrows move a highlight; keys 1-3 pick */ }
      }
    }
    // Title screen: paint the cover world behind the title.
    if (world.mode === 'title') {
      paint(ctx, world, 'cover');
      ctx.save();
      ctx.fillStyle = 'rgba(14,127,168,0.35)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
      ctx.save();
      ctx.font = 'bold 84px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 10; ctx.strokeStyle = '#12303e'; ctx.lineJoin = 'round';
      ctx.strokeText('REEF RIDER', 640, 250);
      ctx.fillStyle = '#ffd94a'; ctx.fillText('REEF RIDER', 640, 250);
      ctx.font = 'bold 24px Georgia, serif';
      ctx.lineWidth = 6; ctx.strokeStyle = '#12303e';
      ctx.strokeText('RIDE THE CURRENT — FASTER IS BRIGHTER. EAT THE PLANKTON. DON’T TOUCH THE CORAL.', 640, 330);
      ctx.fillStyle = '#ffffff';
      ctx.fillText('RIDE THE CURRENT — FASTER IS BRIGHTER. EAT THE PLANKTON. DON’T TOUCH THE CORAL.', 640, 330);
      ctx.font = 'bold 22px Georgia, serif';
      ctx.strokeText('HOLD SPACE TO RIDE · D DASH · S PLANT · R RESTART', 640, 420);
      ctx.fillText('HOLD SPACE TO RIDE · D DASH · S PLANT · R RESTART', 640, 420);
      ctx.strokeText('PRESS SPACE TO START', 640, 480);
      ctx.fillText('PRESS SPACE TO START', 640, 480);
      ctx.restore();
    } else if (world.mode === 'decision') {
      paint(ctx, world, 'decision');
    } else if (world.mode === 'gameover') {
      paint(ctx, world, 'gameover');
    } else {
      paint(ctx, world, 'cover');
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Keyboard picks on the decision screen.
  window.addEventListener('keydown', (e) => {
    if (world.mode !== 'decision') return;
    const n = ['1', '2', '3'].indexOf(e.key);
    if (n >= 0) { applyPick(world, PICKS[n].id); sfx.wave(); }
  });
}
