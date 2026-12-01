// REEF RIDER — keyboard + mouse, read every frame.
// The world takes a plain input object; this file is the DOM adapter.
// In the node sim, tests pass plain objects instead.
//
// Keys: arrows steer/swim, SPACE (hold) = RIDE the current,
// D = DASH (1 pearl), S = PLANT coral (4 plankton),
// R = instant restart, P = pause. Mouse hold = ride too.

export function createInput() {
  const keys = new Set();
  const state = {
    left: false, right: false, up: false, down: false,
    ride: false, dash: false, plant: false,
    restart: false, pause: false,
  };
  const edge = { dash: false, plant: false, restart: false, pause: false };

  function onKey(e, down) {
    const k = e.key.toLowerCase();
    if (k === ' ' || k.startsWith('arrow')) e.preventDefault();
    if (down) keys.add(k); else keys.delete(k);
    if (down && !e.repeat) {
      if (k === 'd') edge.dash = true;
      if (k === 's') edge.plant = true;
      if (k === 'r') edge.restart = true;
      if (k === 'p') edge.pause = true;
    }
  }
  window.addEventListener('keydown', (e) => onKey(e, true));
  window.addEventListener('keyup', (e) => onKey(e, false));

  let mouseRide = false;
  window.addEventListener('mousedown', (e) => { if (e.button === 0) mouseRide = true; });
  window.addEventListener('mouseup', () => { mouseRide = false; });

  return {
    poll() {
      state.left = keys.has('arrowleft');
      state.right = keys.has('arrowright');
      state.up = keys.has('arrowup');
      state.down = keys.has('arrowdown');
      state.ride = keys.has(' ') || mouseRide;
      state.dash = edge.dash; edge.dash = false;
      state.plant = edge.plant; edge.plant = false;
      state.restart = edge.restart; edge.restart = false;
      state.pause = edge.pause; edge.pause = false;
      return state;
    },
  };
}

// A blank input for tests / staged shots (no keys pressed).
export function blankInput() {
  return { left: false, right: false, up: false, down: false, ride: false, dash: false, plant: false, restart: false, pause: false };
}
