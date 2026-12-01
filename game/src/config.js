// REEF RIDER — constants. One save state, one bright reef, one manta.
// Every number here is chosen to differ from the other arcade entries:
// score 9,480 (not 14,260), wave 6 (not 7), timer 1:12 (not 0:47),
// boss HP 4/6 (not 3/5), RUNS 23 (not 19).

export const VIEW = { w: 1280, h: 720 };

// The one save state, identical on all four shots.
export const SAVE = {
  wave: 6, score: 9480, best: 9480, runs: 23, lives: 3,
  pearl: 7, oxygen: 64, timer: 72, // 72 s = 1:12
};

// Proof breakdown for the game-over screen; the lines must add to SAVE.score.
export const PROOF = [
  { label: 'PLANKTON 214', value: 2140 },
  { label: 'CURRENT RIDE x8 BONUS', value: 3120 },
  { label: 'CORAL GATES 6', value: 2520 },
  { label: 'BOSS HITS 2', value: 1000 },
  { label: 'WAVE BONUS', value: 700 },
];
export function proofTotal() {
  return PROOF.reduce((s, l) => s + l.value, 0);
}

// Multiplier ladder. Riding a fast current climbs it; a hit resets it.
export const MULT_STEPS = [1, 2, 4, 8, 16];
export const MULT_MAX_INDEX = 4;

// Player tuning: a manta has momentum. Turns take time; the current pushes.
export const PLAYER = {
  x: 420, y: 400, angle: 0,
  baseSpeed: 150, rideAccel: 320, coastDrag: 0.86,
  turnRate: 2.4, // rad/s at full steer
  radius: 34,
  dashSpeed: 620, dashTime: 0.42, dashCooldown: 1.0,
  invulnTime: 2.0,
};

// Oxygen: the fourth vital. Drains while riding, refills on plankton + surface.
export const OXYGEN = {
  drainRide: 1.0, drainCoast: 0.35, perPlankton: 2,
  surfaceY: 90, surfaceRefill: 5, resetOnEmpty: 50,
};

// Economy: plankton is score AND oxygen AND the plant currency.
export const ECONOMY = {
  planktonScore: 10, planktonPerPearl: 12, dashPearlCost: 1,
  plantPlanktonCost: 4, plantYield: 15, gateScore: 420,
  bossHitScore: 500, bossSlainScore: 2000,
};

// Nine named waves. Each one reads differently on screen.
export const WAVES = [
  { name: 'SHALLOWS', current: 0.6, dir: 1, coral: 6, jellies: 0, plankton: 26, boss: false, seconds: 60 },
  { name: 'DRIFT', current: 0.8, dir: 1, coral: 10, jellies: 2, plankton: 30, boss: false, seconds: 66 },
  { name: 'THE KING', current: 1.0, dir: 1, coral: 10, jellies: 2, plankton: 30, boss: true, seconds: 75 },
  { name: 'RIPTIDE', current: 1.4, dir: -1, coral: 12, jellies: 3, plankton: 32, boss: false, seconds: 70 },
  { name: 'CORAL WALL', current: 1.0, dir: 1, coral: 18, jellies: 2, plankton: 30, boss: false, seconds: 70, wall: true },
  { name: 'CROSSCURRENT', current: 1.3, dir: 0, coral: 14, jellies: 4, plankton: 34, boss: 'patrol', seconds: 72 },
  { name: 'PEARL STORM', current: 1.6, dir: 1, coral: 16, jellies: 4, plankton: 48, boss: false, seconds: 80, storm: true },
  { name: 'THE KING RETURNS', current: 1.2, dir: -1, coral: 14, jellies: 3, plankton: 34, boss: true, seconds: 80, fast: true },
  { name: 'LOW TIDE', current: 2.0, dir: 1, coral: 20, jellies: 5, plankton: 40, boss: false, seconds: 90 },
];

// Boss: THE SHARK KING. Three states, each with a visible answer.
export const BOSS = {
  maxHp: 6, stagedHp: 4, circleTime: 3.0, telegraphTime: 0.8,
  chargeTime: 0.6, breachTime: 1.2, circleRadius: 210,
  states: ['CIRCLE', 'CHARGE', 'BREACH'],
};

// Second threat: jelly drift. Count + direction + distance, ticking.
export const JELLY = { radius: 26, stingRadius: 40 };

// Decision screen: pick 1 of 3 between waves.
export const PICKS = [
  { id: 'fins', name: 'WIDER FINS', cost: 'FREE', effect: 'Turn +25% — carve tighter turns', bonus: 'SET 1/3' },
  { id: 'pearl', name: '+1 PEARL', cost: 'FREE', effect: 'One more dash in the bank', bonus: 'SET 2/3' },
  { id: 'flap', name: 'FASTER FLAP', cost: 'FREE', effect: 'Swim +20% — outrun the current', bonus: 'SET 3/3' },
];

// Palette: bright daytime reef. Turquoise water, white sand, hot coral red.
export const PALETTE = {
  waterTop: '#7fe3f2', waterMid: '#2fb9d6', waterDeep: '#0e7fa8',
  sand: '#f7eec8', sandDark: '#e8d9a0',
  coralRed: '#e23b2e', coralOrange: '#ff7a2e', coralPink: '#ff5f9e',
  coralPurple: '#8a5cff', planktonGold: '#ffd94a',
  rayBelly: '#f4f1e6', rayTop: '#3a6ea5', rayWing: '#2c5a8f',
  shark: '#5a6b7d', sharkBelly: '#dfe7ea', sharkEye: '#ffc93a',
  jelly: '#c9b8ff', ink: '#12303e', plaque: '#fff6d8', plaqueEdge: '#c9a86a',
};
