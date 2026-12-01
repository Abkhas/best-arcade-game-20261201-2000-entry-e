[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Abkhas/best-arcade-game-20261201-2000-entry-e/rank.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Abkhas/best-arcade-game-20261201-2000-entry-e/reward.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)

# REEF RIDER

Ride the current. Eat the plankton. Don't touch the coral.

RAYA the manta ray rides fast currents through a bright daytime reef. The
faster the current you ride, the bigger the multiplier — but the current
pushes you toward the coral. Plankton is score and oxygen at once; pearls
buy dashes through coral gates; planted coral pays out next wave. And above
it all circles THE SHARK KING: circle, charge, breach.

**One rule, ten seconds:** RIDE THE CURRENT — FASTER IS BRIGHTER. EAT THE
PLANKTON. DON'T TOUCH THE CORAL.

## Controls

- **Arrows** — steer and swim (a manta turns with momentum)
- **SPACE (hold)** — RIDE the current: faster, multiplier climbs, oxygen drains
- **D** — DASH through a coral gate (costs 1 pearl)
- **S** — PLANT coral (costs 4 plankton, drops 15 plankton next wave)
- **R** — instant restart
- **P** — pause

## The game

- 9 named waves: SHALLOWS, DRIFT, THE KING, RIPTIDE, CORAL WALL,
  CROSSCURRENT, PEARL STORM, THE KING RETURNS, LOW TIDE
- Boss THE SHARK KING with a 3-state machine (CIRCLE → CHARGE → BREACH),
  HP 4/6 on its dorsal fin
- Second threat: JELLY DRIFT — count, direction and distance, ticking
- Fourth vital: OXYGEN — drains while riding, refills on plankton and at
  the surface
- One save state: WAVE 6 · SCORE 9,480 · BEST 9,480 · RUNS 23 · LIVES 3 ·
  PEARL 7 · OXYGEN 64%

## Run it

```sh
node serve.ts
# open http://localhost:8082
```

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
