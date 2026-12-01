// REEF RIDER — state + rules. Pure logic: no DOM, no canvas, no audio.
// The sim imports this file in node and plays the whole game headlessly.

import { BOSS, ECONOMY, JELLY, MULT_MAX_INDEX, MULT_STEPS, OXYGEN, PALETTE, PLAYER, PROOF, SAVE, WAVES, proofTotal } from './config.js';
import { int, makeRng, pick, range } from './random.js';

export { PROOF, proofTotal, SAVE, WAVES };

export const DEATH_REASONS = {
  coral: 'CORAL HIT — YOU RODE INTO THE REEF',
  jelly: 'JELLY STUNG YOU — 9m WAS TOO CLOSE',
  oxygen: 'OXYGEN GONE — YOU RODE TOO LONG WITHOUT PLANKTON',
  shark: 'THE KING GOT YOU — YOU DASHED TOO LATE',
};

// A current band: a visible river in the water. Inside it, speed and the
// multiplier climb; outside it, both fall back. The risk is built into moving.
function makeCurrents(rng, waveDef, w, h) {
  const bands = [];
  const n = waveDef.dir === 0 ? 2 : 2;
  for (let i = 0; i < n; i++) {
    const y = range(rng, h * 0.25, h * 0.75);
    bands.push({
      y, height: range(rng, 90, 150),
      dir: waveDef.dir === 0 ? (i === 0 ? 1 : -1) : waveDef.dir,
      speed: 130 * waveDef.current * range(rng, 0.9, 1.1),
      phase: rng() * Math.PI * 2,
    });
  }
  return bands;
}

function scatterCoral(rng, waveDef, w, h) {
  const corals = [];
  const kinds = ['branch', 'fan', 'spike', 'anemone'];
  for (let i = 0; i < waveDef.coral; i++) {
    // Keep the spawn lane (left third, mid height) clear at wave start.
    let x = range(rng, w * 0.25, w - 60);
    let y = range(rng, 120, h - 110);
    corals.push({ x, y, kind: pick(rng, kinds), r: range(rng, 26, 46), sway: rng() * Math.PI * 2 });
  }
  if (waveDef.wall) {
    // CORAL WALL: a wall with two gaps. The gaps are the gates.
    const gx = w * 0.62;
    for (let y = 110; y < h - 100; y += 74) {
      if ((y > 250 && y < 330) || (y > 480 && y < 560)) continue; // the two gates
      corals.push({ x: gx + range(rng, -14, 14), y, kind: 'spike', r: 34, sway: rng() * 6 });
    }
  }
  return corals;
}

function scatterPlankton(rng, waveDef, w, h) {
  const out = [];
  for (let i = 0; i < waveDef.plankton; i++) {
    out.push({ x: range(rng, 60, w - 40), y: range(rng, 90, h - 130), r: range(rng, 4, 7), tw: rng() * Math.PI * 2, gold: true });
  }
  return out;
}

function scatterJellies(rng, waveDef, w, h) {
  const out = [];
  for (let i = 0; i < waveDef.jellies; i++) {
    out.push({
      x: range(rng, w * 0.4, w - 80), y: range(rng, 130, h - 180),
      vx: range(rng, -14, 14), vy: range(rng, -8, 8),
      r: JELLY.radius, pulse: rng() * Math.PI * 2,
    });
  }
  return out;
}

export function createWorld(seed) {
  const rng = makeRng(seed);
  const w = { w: 1280, h: 720 };
  const waveDef = WAVES[SAVE.wave - 1];
  return {
    seed, rng,
    mode: 'play', // title | play | decision | gameover
    time: 0, waveTime: SAVE.timer,
    wave: SAVE.wave, waveDef,
    score: SAVE.score, best: SAVE.best, runs: SAVE.runs,
    lives: SAVE.lives, pearl: SAVE.pearl, oxygen: SAVE.oxygen,
    planktonBank: 0, planktonEaten: 0, pearlsEarned: 0,
    multIndex: 3, // staged at x8
    multClock: 0, speed: 0,
    player: { x: PLAYER.x, y: PLAYER.y, angle: 0, vx: 0, vy: 0, turnVel: 0, invuln: 0, dashT: 0, dashCd: 0 },
    currents: makeCurrents(rng, waveDef, w.w, w.h),
    corals: scatterCoral(rng, waveDef, w.w, w.h),
    plankton: scatterPlankton(rng, waveDef, w.w, w.h),
    jellies: scatterJellies(rng, waveDef, w.w, w.h),
    planted: [],
    gatesPassed: 0, dashes: 0, maxMult: 8,
    boss: {
      active: waveDef.boss === true, patrol: waveDef.boss === 'patrol',
      state: 'CIRCLE', stateT: 0, hp: BOSS.stagedHp, maxHp: BOSS.maxHp,
      x: 980, y: 150, angle: Math.PI, chargeX: 0, chargeY: 0, slain: false,
    },
    deathReason: '', deathKind: '',
    stats: { eaten: 0, gates: 0, bossHits: 0, dashes: 0, plants: 0 },
    flashes: [], // transient world numbers: {x,y,text,t}
    pickBonus: 0,
    w: w.w, h: w.h,
  };
}

export function multiplier(w) { return MULT_STEPS[w.multIndex]; }

function inCurrent(w, x, y) {
  for (const c of w.currents) {
    if (Math.abs(y - c.y) < c.height / 2) return c;
  }
  return null;
}

function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }

function hurt(w, kind) {
  const p = w.player;
  if (p.invuln > 0 || p.dashT > 0) return false;
  w.lives -= 1;
  w.multIndex = 0;
  p.invuln = PLAYER.invulnTime;
  p.vx *= -0.4; p.vy *= -0.4;
  w.deathKind = kind;
  if (w.lives <= 0) {
    w.mode = 'gameover';
    w.deathReason = DEATH_REASONS[kind];
  }
  return true;
}

function addFlash(w, x, y, text) {
  w.flashes.push({ x, y, text, t: 1.1 });
}

// One fixed step. `input` is a plain object:
// {left,right,up,down,ride,dash,plant,restart,pause} — dash/plant are edges.
export function stepWorld(w, input, dt) {
  if (w.mode !== 'play') return;
  const p = w.player;
  w.time += dt;
  w.waveTime -= dt;

  // --- steering: a manta turns with inertia, not instantly ---
  const steer = (input.left ? -1 : 0) + (input.right ? 1 : 0);
  const wantTurn = steer * PLAYER.turnRate;
  p.turnVel += (wantTurn - p.turnVel) * Math.min(1, dt * 6);
  p.angle += p.turnVel * dt;
  const swim = (input.up ? -1 : 0) + (input.down ? 1 : 0);

  // --- speed: ride the current, coast, or brake by letting go ---
  const cur = inCurrent(w, p.x, p.y);
  const riding = !!input.ride;
  let target = PLAYER.baseSpeed;
  if (riding) target += PLAYER.rideAccel;
  if (cur) target += cur.speed * 0.55;
  const speed = Math.hypot(p.vx, p.vy);
  const ns = speed + (target - speed) * Math.min(1, dt * (riding ? 2.2 : 1.1));
  const dirx = Math.cos(p.angle), diry = Math.sin(p.angle) + swim * 0.35;
  const dl = Math.hypot(dirx, diry) || 1;
  p.vx = (dirx / dl) * ns; p.vy = (diry / dl) * ns;
  // The current also pushes sideways, even when you fight it.
  if (cur) { p.vx += cur.dir * cur.speed * 0.35 * dt; p.vy += Math.sin(w.time * 0.7 + cur.phase) * 18 * dt; }
  if (p.dashT > 0) { p.dashT -= dt; p.vx = dirx * PLAYER.dashSpeed; p.vy = diry * PLAYER.dashSpeed; }
  p.x += p.vx * dt; p.y += p.vy * dt;
  p.x = Math.max(40, Math.min(w.w - 40, p.x));
  p.y = Math.max(56, Math.min(w.h - 96, p.y));
  w.speed = Math.hypot(p.vx, p.vy);

  // --- multiplier: climbs while fast inside a current, decays outside ---
  if (cur && w.speed > 260) {
    w.multClock += dt;
    if (w.multClock > 1.6 && w.multIndex < MULT_MAX_INDEX) { w.multIndex++; w.multClock = 0; }
  } else {
    w.multClock -= dt * 1.4;
    if (w.multClock < -2.2 && w.multIndex > 0) { w.multIndex--; w.multClock = 0; }
  }
  w.maxMult = Math.max(w.maxMult, multiplier(w));

  // --- oxygen: drains while riding, refills on plankton and at the surface ---
  w.oxygen -= (riding ? OXYGEN.drainRide : OXYGEN.drainCoast) * dt;
  if (p.y < OXYGEN.surfaceY) w.oxygen += OXYGEN.surfaceRefill * dt;
  w.oxygen = Math.max(0, Math.min(100, w.oxygen));
  if (w.oxygen <= 0) {
    w.oxygen = OXYGEN.resetOnEmpty;
    hurt(w, 'oxygen');
  }

  // --- dash: one pearl, a burst through a coral gate ---
  if (input.dash && w.pearl >= ECONOMY.dashPearlCost && p.dashCd <= 0) {
    w.pearl -= ECONOMY.dashPearlCost;
    p.dashT = PLAYER.dashTime; p.dashCd = PLAYER.dashCooldown;
    w.dashes++; w.stats.dashes++;
    addFlash(w, p.x, p.y - 46, 'DASH!');
  }
  p.dashCd = Math.max(0, p.dashCd - dt);
  p.invuln = Math.max(0, p.invuln - dt);

  // --- plant coral: 4 plankton now for 15 plankton next wave ---
  if (input.plant && w.planktonBank >= ECONOMY.plantPlanktonCost) {
    w.planktonBank -= ECONOMY.plantPlanktonCost;
    w.planted.push({ x: p.x, y: p.y + 30, kind: 'branch', r: 22, sway: 0, yield: ECONOMY.plantYield });
    w.stats.plants++;
    addFlash(w, p.x, p.y - 46, 'PLANTED +15 NEXT WAVE');
  }

  // --- eat plankton: score, oxygen, pearls ---
  for (const pl of w.plankton) {
    if (pl.eaten) continue;
    if (dist(p.x, p.y, pl.x, pl.y) < PLAYER.radius + pl.r + 6) {
      pl.eaten = true;
      w.planktonEaten++; w.stats.eaten++;
      w.planktonBank++;
      w.score += ECONOMY.planktonScore * multiplier(w);
      w.oxygen = Math.min(100, w.oxygen + OXYGEN.perPlankton);
      if (w.planktonEaten % ECONOMY.planktonPerPearl === 0) {
        w.pearl++;
        w.pearlsEarned++;
        addFlash(w, pl.x, pl.y - 18, 'PEARL +1');
      }
    }
  }

  // --- coral: a touch costs a life and the multiplier ---
  for (const c of w.corals) {
    if (dist(p.x, p.y, c.x, c.y) < PLAYER.radius * 0.72 + c.r * 0.62) {
      if (hurt(w, 'coral')) addFlash(w, p.x, p.y - 52, 'CORAL HIT!');
      break;
    }
  }
  for (const c of w.planted) {
    if (dist(p.x, p.y, c.x, c.y) < PLAYER.radius * 0.72 + c.r * 0.62) {
      if (hurt(w, 'coral')) addFlash(w, p.x, p.y - 52, 'CORAL HIT!');
      break;
    }
  }

  // --- jellies: a sting costs a life ---
  for (const j of w.jellies) {
    j.x += j.vx * dt; j.y += j.vy * dt; j.pulse += dt * 2;
    if (j.x < 30 || j.x > w.w - 30) j.vx *= -1;
    if (j.y < 110 || j.y > w.h - 110) j.vy *= -1;
    if (dist(p.x, p.y, j.x, j.y) < PLAYER.radius * 0.7 + JELLY.stingRadius) {
      if (hurt(w, 'jelly')) addFlash(w, p.x, p.y - 52, 'STUNG!');
    }
  }

  // --- boss state machine ---
  const b = w.boss;
  if ((b.active || b.patrol) && !b.slain) {
    b.stateT += dt;
    const speed = w.waveDef.fast ? 1.35 : 1;
    if (b.state === 'CIRCLE') {
      const a = w.time * 0.9 * speed;
      // One swoop per circle: the shark closes in, then pulls away.
      // Dash while it is close and the hit lands.
      const rad = BOSS.circleRadius - 90 * Math.sin(Math.PI * b.stateT / (BOSS.circleTime / speed));
      b.x = p.x + Math.cos(a) * rad;
      b.y = p.y + Math.sin(a) * rad * 0.55;
      b.angle = a + Math.PI / 2;
      if (b.stateT > BOSS.circleTime / speed) { b.state = 'CHARGE'; b.stateT = 0; b.chargeX = p.x; b.chargeY = p.y; }
    } else if (b.state === 'CHARGE') {
      if (b.stateT < BOSS.telegraphTime) {
        b.angle = Math.atan2(b.chargeY - b.y, b.chargeX - b.x);
      } else {
        const sp = 520 * speed;
        b.x += Math.cos(b.angle) * sp * dt;
        b.y += Math.sin(b.angle) * sp * dt;
        if (dist(p.x, p.y, b.x, b.y) < 78) {
          if (hurt(w, 'shark')) addFlash(w, p.x, p.y - 52, 'THE KING GOT YOU!');
        }
        if (b.stateT > BOSS.telegraphTime + BOSS.chargeTime) { b.state = 'BREACH'; b.stateT = 0; }
      }
    } else { // BREACH
      b.y -= 260 * dt;
      if (b.stateT > BOSS.breachTime) { b.state = 'CIRCLE'; b.stateT = 0; b.y = Math.min(b.y + 260, 200); }
    }
    // Dash into the shark while it swoops close: a hit, and the boss loses HP.
    if (p.dashT > 0 && b.state === 'CIRCLE' && dist(p.x, p.y, b.x, b.y) < 130) {
      b.hp -= 1;
      w.stats.bossHits++;
      w.score += ECONOMY.bossHitScore;
      addFlash(w, b.x, b.y - 60, 'HIT! HP ' + b.hp + '/' + b.maxHp);
      p.dashT = 0;
      if (b.hp <= 0) {
        b.slain = true;
        w.score += ECONOMY.bossSlainScore;
        addFlash(w, b.x, b.y - 80, 'BOSS SLAIN!');
      }
    }
  }

  // --- coral gates: dash through a gap in the wall ---
  if (w.waveDef.wall && p.dashT > 0 && p.x > w.w * 0.62 - 30 && p.x < w.w * 0.62 + 30) {
    w.gatesPassed++; w.stats.gates++;
    w.score += ECONOMY.gateScore * multiplier(w);
    addFlash(w, p.x, p.y - 52, 'GATE +' + (ECONOMY.gateScore * multiplier(w)));
    p.dashT = 0;
  }

  // --- flashes fade; plankton drifts with the current ---
  for (const f of w.flashes) { f.t -= dt; f.y -= 22 * dt; }
  w.flashes = w.flashes.filter((f) => f.t > 0);
  for (const pl of w.plankton) {
    if (pl.eaten) continue;
    const c = inCurrent(w, pl.x, pl.y);
    if (c) pl.x += c.dir * c.speed * 0.4 * dt;
    pl.tw += dt;
    if (pl.x > w.w - 20) pl.x = 30;
    if (pl.x < 20) pl.x = w.w - 30;
  }

  // --- wave timer ends: wave clear -> pick 1 of 3 ---
  if (w.waveTime <= 0) {
    w.mode = 'decision';
    w.score += 700; // wave bonus, part of the proof
  }
}

// Between waves: apply a pick, then start the next wave.
export function applyPick(w, pickId) {
  if (pickId === 'fins') w.pickBonus = 1;
  if (pickId === 'pearl') { w.pearl += 1; }
  if (pickId === 'flap') w.pickBonus = 2;
  const next = Math.min(w.wave + 1, 9);
  const rng = makeRng(w.seed * 1000 + next);
  const def = WAVES[next - 1];
  w.wave = next; w.waveDef = def;
  w.waveTime = def.seconds;
  w.mode = 'play';
  w.currents = makeCurrents(rng, def, w.w, w.h);
  w.corals = scatterCoral(rng, def, w.w, w.h);
  w.plankton = scatterPlankton(rng, def, w.w, w.h);
  // Planted coral pays out: 15 plankton next wave, near where it was planted.
  for (const c of w.planted) {
    for (let i = 0; i < c.yield; i++) {
      w.plankton.push({ x: c.x + range(rng, -70, 70), y: c.y + range(rng, -50, 50), r: 5, tw: rng() * 6, gold: true });
    }
  }
  w.planted = [];
  w.jellies = scatterJellies(rng, def, w.w, w.h);
  w.boss = {
    active: def.boss === true, patrol: def.boss === 'patrol',
    state: 'CIRCLE', stateT: 0, hp: BOSS.maxHp, maxHp: BOSS.maxHp,
    x: 980, y: 150, angle: Math.PI, chargeX: 0, chargeY: 0, slain: false,
  };
  w.planktonBank = 0;
}

export function restartWorld(w) {
  const fresh = createWorld(w.seed);
  fresh.runs = w.runs + 1;
  fresh.best = Math.max(w.best, w.score);
  return fresh;
}

export { PALETTE };
