// REEF RIDER — staged shots. ?shot=cover|decision|gameover|pearlstorm&seed=N
// Every shot is a fixed, seeded composition of real game entities: the same
// seed always paints the same frame. Each shot paints twice and compares —
// the cover-freeze check the packager verifies from the screenshots.

import { SAVE, WAVES } from './config.js';
import { paint } from './render.js';
import { createWorld, multiplier } from './world.js';
import { makeRng, range } from './random.js';

// Build the exact staged world for a shot: the one save state, WAVE 6,
// score 9,480, the shark circling above, jellies drifting left, plankton
// everywhere, RAYA mid-ride in the current with x8 on her wing.
function stageCover(seed) {
  const w = createWorld(seed);
  w.mode = 'play';
  w.time = 12.4; // fixed moment: light rays and bubbles frozen
  w.waveTime = SAVE.timer;
  w.score = SAVE.score; w.best = SAVE.best; w.runs = SAVE.runs;
  w.lives = SAVE.lives; w.pearl = SAVE.pearl; w.oxygen = SAVE.oxygen;
  w.multIndex = 3; // x8
  // RAYA mid-current, nose into the flow.
  w.player.x = 470; w.player.y = 398; w.player.angle = 0.06;
  w.player.vx = 300; w.player.vy = 12;
  // The shark king above, circling, HP 4/6 on its fin.
  w.boss.active = true; w.boss.patrol = false;
  w.boss.state = 'CIRCLE'; w.boss.stateT = 1.2;
  w.boss.hp = 4; w.boss.maxHp = 6;
  w.boss.x = 985; w.boss.y = 235; w.boss.angle = Math.PI * 0.92;
  // Jellies drifting in from the left.
  w.jellies = [
    { x: 210, y: 300, vx: -10, vy: 6, r: 26, pulse: 0.6 },
    { x: 300, y: 480, vx: -8, vy: -5, r: 24, pulse: 2.1 },
    { x: 160, y: 540, vx: -12, vy: 4, r: 22, pulse: 4.0 },
    { x: 360, y: 210, vx: -9, vy: 7, r: 25, pulse: 1.3 },
  ];
  // A planted coral paying out, with its 15 on the branch.
  w.planted = [{ x: 880, y: 560, kind: 'branch', r: 22, sway: 0.4, yield: 15 }];
  // A just-eaten plankton flashing PEARL +1 where the 12th was eaten.
  w.flashes = [{ x: 610, y: 330, text: 'PEARL +1', t: 1.1 }];
  return w;
}

function stageDecision(seed) {
  const w = stageCover(seed);
  w.mode = 'decision';
  return w;
}

function stageGameOver(seed) {
  const w = stageCover(seed);
  w.mode = 'gameover';
  w.lives = 0;
  w.deathReason = 'CORAL HIT — YOU RODE INTO THE REEF';
  w.score = SAVE.score;
  return w;
}

function stagePearlStorm(seed) {
  const w = createWorld(seed);
  w.mode = 'play';
  w.time = 12.4;
  w.wave = 7; w.waveDef = WAVES[6];
  w.waveTime = 80;
  w.score = SAVE.score; w.best = SAVE.best; w.runs = SAVE.runs;
  w.lives = SAVE.lives; w.pearl = SAVE.pearl; w.oxygen = SAVE.oxygen;
  w.multIndex = 3;
  w.player.x = 620; w.player.y = 380; w.player.angle = -0.04;
  w.player.vx = 340; w.player.vy = -8;
  // Storm: plankton everywhere, denser than the cover.
  const rng = makeRng(seed + 77);
  w.plankton = [];
  for (let i = 0; i < 64; i++) {
    w.plankton.push({ x: range(rng, 60, 1220), y: range(rng, 100, 600), r: range(rng, 4, 7), tw: rng() * 6, gold: true });
  }
  w.boss.active = true; w.boss.patrol = false;
  w.boss.state = 'CIRCLE'; w.boss.stateT = 0.8;
  w.boss.hp = 4; w.boss.maxHp = 6;
  w.boss.x = 1020; w.boss.y = 210; w.boss.angle = Math.PI * 0.9;
  w.jellies = [
    { x: 240, y: 260, vx: -10, vy: 6, r: 26, pulse: 0.6 },
    { x: 180, y: 500, vx: -8, vy: -5, r: 24, pulse: 2.1 },
  ];
  return w;
}

export function stageShot(name, seed) {
  if (name === 'decision') return { world: stageDecision(seed), mode: 'decision' };
  if (name === 'gameover') return { world: stageGameOver(seed), mode: 'gameover' };
  if (name === 'pearlstorm') return { world: stagePearlStorm(seed), mode: 'pearlstorm' };
  return { world: stageCover(seed), mode: 'cover' };
}

// Paint a shot twice and report whether the two frames are byte-identical.
export function paintShotTwice(canvas, name, seed) {
  const ctx = canvas.getContext('2d');
  const first = stageShot(name, seed);
  paint(ctx, first.world, first.mode);
  const a = canvas.toDataURL('image/png');
  const second = stageShot(name, seed);
  paint(ctx, second.world, second.mode);
  const b = canvas.toDataURL('image/png');
  return { identical: a === b, mode: first.mode };
}
