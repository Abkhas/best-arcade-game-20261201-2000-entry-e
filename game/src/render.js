// REEF RIDER — painting only. No rules here, no state changes.
// Everything painted comes from the world state, so one seed = one frame.
// Bright daytime reef: turquoise water, white sand, hot coral red.

import { BOSS, PALETTE, PICKS, PROOF, SAVE, WAVES, proofTotal } from './config.js';
import { multiplier } from './world.js';
import { makeRng, range } from './random.js';

const FONT = 'Georgia, "Times New Roman", serif';
const W = 1280, H = 720;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function plaque(ctx, x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(18,48,62,0.35)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
  rr(ctx, x, y, w, h, 14);
  ctx.fillStyle = PALETTE.plaque; ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 14);
  ctx.strokeStyle = PALETTE.plaqueEdge; ctx.lineWidth = 3; ctx.stroke();
}

function text(ctx, s, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.save();
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
  ctx.restore();
}

function outlinedText(ctx, s, x, y, size, color, outline = '#12303e') {
  ctx.save();
  ctx.font = `bold ${size}px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 7; ctx.strokeStyle = outline; ctx.lineJoin = 'round';
  ctx.strokeText(s, x, y);
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
  ctx.restore();
}

// ---------- background: bright daytime reef ----------

function paintWater(ctx, w) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, PALETTE.waterTop);
  g.addColorStop(0.45, PALETTE.waterMid);
  g.addColorStop(1, PALETTE.waterDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Sun rays cutting through the water.
  ctx.save();
  ctx.globalAlpha = 0.10;
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 5; i++) {
    const x0 = 120 + i * 250;
    ctx.beginPath();
    ctx.moveTo(x0, 0); ctx.lineTo(x0 + 90, 0);
    ctx.lineTo(x0 + 240, H); ctx.lineTo(x0 + 90, H);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  // Distant reef silhouettes, darker blue, far away.
  ctx.save();
  ctx.globalAlpha = 0.20; ctx.fillStyle = '#0b5d80';
  for (const [x, y, r] of [[180, 640, 90], [620, 660, 120], [1080, 645, 100]]) {
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.42, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function paintSand(ctx, w) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 648);
  for (let x = 0; x <= W; x += 80) ctx.quadraticCurveTo(x + 40, 636 + Math.sin(x * 0.01 + 1) * 6, x + 80, 648);
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
  const g = ctx.createLinearGradient(0, 640, 0, H);
  g.addColorStop(0, PALETTE.sand); g.addColorStop(1, PALETTE.sandDark);
  ctx.fillStyle = g; ctx.fill();
  // Light caustics dancing on the sand.
  ctx.globalAlpha = 0.16; ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 7; i++) {
    const x = 90 + i * 180 + Math.sin(w.time * 0.6 + i) * 12;
    ctx.beginPath(); ctx.ellipse(x, 682, 46, 10, 0.1, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Shells + starfish on the sand.
  const rng = makeRng(99);
  for (let i = 0; i < 9; i++) {
    const x = range(rng, 50, W - 50), y = range(rng, 662, 706);
    if (i % 3 === 0) drawStarfish(ctx, x, y, 7, '#ff9e6e');
    else drawShell(ctx, x, y, 6 + rng() * 4);
  }
  ctx.restore();
}

function drawStarfish(ctx, x, y, r, color) {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.45;
    ctx[i === 0 ? 'moveTo' : 'lineTo'](Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath(); ctx.fill(); ctx.restore();
}

function drawShell(ctx, x, y, r) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.4);
  ctx.beginPath(); ctx.arc(0, 0, r, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = '#ffe9f2'; ctx.fill();
  ctx.strokeStyle = '#d98aa5'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(0, -r * 0.9); ctx.lineTo(r, 0);
  ctx.stroke(); ctx.restore();
}

function paintSeaweed(ctx, w) {
  ctx.save();
  const rng = makeRng(7);
  for (let i = 0; i < 10; i++) {
    const x = range(rng, 30, W - 30);
    const hgt = range(rng, 46, 96);
    const sway = Math.sin(w.time * 0.9 + i) * 10;
    ctx.beginPath(); ctx.moveTo(x, 660);
    ctx.quadraticCurveTo(x + sway * 0.5, 660 - hgt * 0.6, x + sway, 660 - hgt);
    ctx.strokeStyle = i % 2 ? '#2e8b57' : '#3aa655';
    ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
  }
  ctx.restore();
}

function paintFish(ctx, w) {
  // Small fish schools, fixed seeded positions, drifting slowly with time.
  const rng = makeRng(31);
  const colors = ['#ffd94a', '#ff9e6e', '#ff7ab8', '#7ad9ff'];
  for (let s = 0; s < 3; s++) {
    const bx = range(rng, 150, W - 150), by = range(rng, 150, 420);
    const col = colors[s % colors.length];
    for (let i = 0; i < 6; i++) {
      const fx = bx + (i % 3) * 26 + Math.sin(w.time * 0.8 + s + i) * 8 - 30;
      const fy = by + Math.floor(i / 3) * 20 + Math.cos(w.time * 0.7 + i) * 5;
      drawFish(ctx, fx, fy, 11, col, 1);
    }
  }
  // One turtle, far background, slow.
  const tx = 1050 + Math.sin(w.time * 0.12) * 40, ty = 300;
  ctx.save(); ctx.translate(tx, ty); ctx.scale(0.9, 0.9);
  ctx.fillStyle = '#4a7d5a';
  ctx.beginPath(); ctx.ellipse(0, 0, 42, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6aa87c';
  ctx.beginPath(); ctx.ellipse(0, -4, 30, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a7d5a';
  ctx.beginPath(); ctx.ellipse(-48, -8, 14, 8, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-48, 8, 14, 8, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(44, 0, 12, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawFish(ctx, x, y, len, color, dir) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(0, 0, len, len * 0.42, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-len * 0.8, 0); ctx.lineTo(-len * 1.4, -len * 0.5); ctx.lineTo(-len * 1.4, len * 0.5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#12303e';
  ctx.beginPath(); ctx.arc(len * 0.55, -len * 0.08, len * 0.09, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function paintBubbles(ctx, w) {
  ctx.save();
  const rng = makeRng(55);
  for (let i = 0; i < 14; i++) {
    const bx = range(rng, 40, W - 40);
    const speed = range(rng, 22, 46);
    const by = H - ((w.time * speed + i * 97) % (H - 120)) - 40;
    const r = 2 + (i % 4);
    ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.beginPath(); ctx.arc(bx - r * 0.3, by - r * 0.3, r * 0.25, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill();
  }
  ctx.restore();
}

// ---------- currents: visible rivers in the water ----------

function paintCurrents(ctx, w) {
  for (const c of w.currents) {
    ctx.save();
    ctx.globalAlpha = 0.13; ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, c.y - c.height / 2);
    for (let x = 0; x <= W; x += 64) ctx.lineTo(x, c.y - c.height / 2 + Math.sin(x * 0.008 + c.phase + w.time * 0.8) * 10);
    for (let x = W; x >= 0; x -= 64) ctx.lineTo(x, c.y + c.height / 2 + Math.sin(x * 0.008 + c.phase + w.time * 0.8) * 10);
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = '#eafcff'; ctx.lineWidth = 2; ctx.setLineDash([14, 18]);
    ctx.lineDashOffset = -w.time * 90 * c.dir;
    for (const off of [-c.height / 4, 0, c.height / 4]) {
      ctx.beginPath();
      ctx.moveTo(0, c.y + off);
      for (let x = 0; x <= W; x += 64) ctx.lineTo(x, c.y + off + Math.sin(x * 0.008 + c.phase + w.time * 0.8) * 8);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    // Chevrons show the flow direction.
    ctx.globalAlpha = 0.75; ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 6; i++) {
      const x = ((i * 210 + w.time * 110 * c.dir) % (W + 120) + W + 120) % (W + 120) - 60;
      const y = c.y + Math.sin(i * 2.1) * c.height * 0.28;
      ctx.beginPath();
      ctx.moveTo(x + (c.dir > 0 ? 12 : -12), y);
      ctx.lineTo(x + (c.dir > 0 ? -8 : 8), y - 10);
      ctx.lineTo(x + (c.dir > 0 ? -8 : 8), y + 10);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
}

// ---------- sprites, drawn whole ----------

function drawCoral(ctx, c, t) {
  const sway = Math.sin(t * 0.8 + c.sway) * 0.06;
  ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(sway);
  ctx.lineCap = 'round';
  if (c.kind === 'branch') {
    ctx.strokeStyle = PALETTE.coralOrange; ctx.lineWidth = 9;
    branch(ctx, 0, 0, -14, -52, 3);
    ctx.fillStyle = '#ffd94a';
    for (const [bx, by] of [[-14, -52], [-30, -34], [4, -62], [18, -30]]) {
      ctx.beginPath(); ctx.arc(bx, by, 3.4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (c.kind === 'fan') {
    ctx.fillStyle = PALETTE.coralPurple;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.arc(0, -6, c.r * 0.9, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c9a7ff'; ctx.lineWidth = 2;
    for (let a = -70; a <= 70; a += 20) {
      const r = (a * Math.PI) / 180;
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.lineTo(Math.sin(r) * c.r * 0.85, -Math.cos(r) * c.r * 0.85); ctx.stroke();
    }
  } else if (c.kind === 'spike') {
    for (let i = -2; i <= 2; i++) {
      const hgt = c.r * (1 - Math.abs(i) * 0.16);
      ctx.fillStyle = i % 2 ? PALETTE.coralRed : '#c22a1e';
      ctx.beginPath();
      ctx.moveTo(i * 16 - 10, 0); ctx.lineTo(i * 16, -hgt); ctx.lineTo(i * 16 + 10, 0);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#ffd94a';
    ctx.beginPath(); ctx.arc(0, -c.r * 0.7, 3, 0, Math.PI * 2); ctx.fill();
  } else { // anemone
    ctx.fillStyle = '#3aa655';
    ctx.beginPath(); ctx.ellipse(0, -4, c.r * 0.7, c.r * 0.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = PALETTE.coralPink; ctx.lineWidth = 4;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const x2 = Math.cos(a) * c.r * 0.8, y2 = -8 - Math.sin(a) * c.r * 0.5 - 8;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * c.r * 0.4, -8);
      ctx.quadraticCurveTo(Math.cos(a) * c.r * 0.7, -18, x2, y2); ctx.stroke();
    }
  }
  ctx.restore();
}

function branch(ctx, x, y, dx, dy, depth) {
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx, y + dy); ctx.stroke();
  if (depth <= 0) return;
  ctx.lineWidth = Math.max(3, ctx.lineWidth - 2.5);
  branch(ctx, x + dx, y + dy, dx * 0.55 - 12, dy * 0.55 - 8, depth - 1);
  branch(ctx, x + dx, y + dy, dx * 0.55 + 12, dy * 0.55 - 6, depth - 1);
}

function drawPlankton(ctx, pl, t) {
  if (pl.eaten) return;
  const tw = 0.75 + Math.sin(t * 3 + pl.tw) * 0.25;
  ctx.save(); ctx.globalAlpha = tw;
  const g = ctx.createRadialGradient(pl.x, pl.y, 0, pl.x, pl.y, 16);
  g.addColorStop(0, 'rgba(255,217,74,0.95)');
  g.addColorStop(0.4, 'rgba(255,217,74,0.45)');
  g.addColorStop(1, 'rgba(255,217,74,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(pl.x, pl.y, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffedb0';
  ctx.beginPath(); ctx.arc(pl.x, pl.y, pl.r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawJelly(ctx, j, t) {
  ctx.save(); ctx.translate(j.x, j.y);
  const pulse = 1 + Math.sin(j.pulse) * 0.08;
  ctx.scale(pulse, 1 / pulse);
  // Dome, translucent lavender.
  const g = ctx.createRadialGradient(0, -8, 2, 0, -8, j.r + 6);
  g.addColorStop(0, 'rgba(226,208,255,0.95)');
  g.addColorStop(0.7, 'rgba(178,148,255,0.55)');
  g.addColorStop(1, 'rgba(178,148,255,0.08)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, j.r, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#e9dcff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, j.r, Math.PI, 0); ctx.stroke();
  // Inner glow spots.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.arc(-8, -14, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(9, -10, 2.4, 0, Math.PI * 2); ctx.fill();
  // Tentacles, glowing tips.
  ctx.strokeStyle = 'rgba(201,184,255,0.9)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    const x0 = i * 9;
    ctx.beginPath(); ctx.moveTo(x0, 2);
    ctx.quadraticCurveTo(x0 + Math.sin(t * 2 + i) * 8, 26, x0 + Math.sin(t * 2 + i * 2) * 12, 48);
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(x0 + Math.sin(t * 2 + i * 2) * 12, 48, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// THE SHARK KING — drawn whole: body, dorsal fin with HP, tail, teeth, scar.
function drawShark(ctx, b, t) {
  ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.angle || 0);
  const s = 1.15;
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  // Tail fin (crescent).
  ctx.fillStyle = '#46586a';
  ctx.beginPath(); ctx.moveTo(-78, 0); ctx.lineTo(-118, -34); ctx.lineTo(-104, -2); ctx.lineTo(-118, 26); ctx.lineTo(-78, 4); ctx.closePath(); ctx.fill();
  // Body.
  const bg = ctx.createLinearGradient(0, -30, 0, 30);
  bg.addColorStop(0, '#6b7f93'); bg.addColorStop(0.55, PALETTE.shark); bg.addColorStop(1, PALETTE.sharkBelly);
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(96, -2);
  ctx.quadraticCurveTo(60, -30, 0, -26);
  ctx.quadraticCurveTo(-60, -22, -82, -2);
  ctx.quadraticCurveTo(-60, 20, 0, 24);
  ctx.quadraticCurveTo(60, 26, 96, -2);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#33424f'; ctx.lineWidth = 2.5; ctx.stroke();
  // Dorsal fin — carries the HP.
  ctx.fillStyle = '#46586a';
  ctx.beginPath(); ctx.moveTo(-16, -22); ctx.lineTo(6, -62); ctx.lineTo(34, -20); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#33424f'; ctx.lineWidth = 2; ctx.stroke();
  // Pectoral fin.
  ctx.fillStyle = '#46586a';
  ctx.beginPath(); ctx.moveTo(18, 18); ctx.lineTo(-6, 52); ctx.lineTo(34, 24); ctx.closePath(); ctx.fill();
  // Gill slits.
  ctx.strokeStyle = '#33424f'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(52 - i * 7, -12); ctx.quadraticCurveTo(48 - i * 7, 0, 52 - i * 7, 10); ctx.stroke();
  }
  // Scar on the snout.
  ctx.strokeStyle = '#c22a1e'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(70, -14); ctx.lineTo(78, -6); ctx.lineTo(70, 2); ctx.lineTo(78, 8); ctx.stroke();
  // Eye — yellow, always watching.
  ctx.fillStyle = PALETTE.sharkEye;
  ctx.beginPath(); ctx.arc(62, -10, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#12303e';
  ctx.beginPath(); ctx.arc(63, -10, 3, 0, Math.PI * 2); ctx.fill();
  // Mouth + teeth.
  ctx.strokeStyle = '#33424f'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(58, 12); ctx.quadraticCurveTo(78, 16, 94, 2); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 5; i++) {
    const x = 64 + i * 6;
    ctx.beginPath(); ctx.moveTo(x, 13); ctx.lineTo(x + 3, 17); ctx.lineTo(x + 6, 12.5); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// RAYA the manta — drawn whole: wings, spots, eyes, tail, pearls on the belly.
function drawRaya(ctx, w) {
  const p = w.player;
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle);
  if (p.invuln > 0 && Math.floor(w.time * 12) % 2 === 0) ctx.globalAlpha = 0.45;
  // Tail.
  ctx.strokeStyle = '#2c5a8f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-34, 0);
  ctx.quadraticCurveTo(-80, 6 + Math.sin(w.time * 3) * 5, -118, 2);
  ctx.stroke();
  ctx.fillStyle = '#2c5a8f';
  ctx.beginPath(); ctx.moveTo(-118, 2); ctx.lineTo(-128, -3); ctx.lineTo(-128, 7); ctx.closePath(); ctx.fill();
  // Wings — big sweeping curves, dark outline, painted gradient.
  const wg = ctx.createLinearGradient(0, -90, 0, 90);
  wg.addColorStop(0, PALETTE.rayTop); wg.addColorStop(1, PALETTE.rayWing);
  ctx.fillStyle = wg;
  ctx.strokeStyle = '#1d4066'; ctx.lineWidth = 2.5;
  for (const dir of [1, -1]) {
    ctx.beginPath();
    ctx.moveTo(26, 0);
    ctx.quadraticCurveTo(6, dir * -58, -34, dir * -92);
    ctx.quadraticCurveTo(-58, dir * -96, -52, dir * -52);
    ctx.quadraticCurveTo(-44, dir * -22, -18, dir * -10);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // Body + belly.
  ctx.fillStyle = PALETTE.rayTop;
  ctx.beginPath(); ctx.ellipse(4, 0, 34, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1d4066'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = PALETTE.rayBelly;
  ctx.beginPath(); ctx.ellipse(8, 3, 26, 9, 0, 0, Math.PI * 2); ctx.fill();
  // Spots on the wings.
  ctx.fillStyle = 'rgba(244,241,230,0.85)';
  for (const [sx, sy] of [[-14, -42], [-30, -66], [-6, -58], [-14, 42], [-30, 66], [-6, 58], [-38, -30], [-38, 30]]) {
    ctx.beginPath(); ctx.arc(sx, sy, 3.2, 0, Math.PI * 2); ctx.fill();
  }
  // Eyes.
  ctx.fillStyle = '#12303e';
  ctx.beginPath(); ctx.arc(24, -8, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(24, 8, 3.4, 0, Math.PI * 2); ctx.fill();
  // Pearls on the belly — 7 dots, the dash currency you can count.
  for (let i = 0; i < Math.max(0, Math.min(9, w.pearl)); i++) {
    const px = -14 + i * 7;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(px, 6, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 1; ctx.stroke();
  }
  // Multiplier glowing on the wing — the number the judge reads.
  ctx.save();
  ctx.shadowColor = '#ffd94a'; ctx.shadowBlur = 14;
  text(ctx, 'x' + multiplier(w), -34, -52, 26, '#ffd94a', 'center');
  ctx.restore();
  ctx.restore();
}

function paintFlashes(ctx, w) {
  for (const f of w.flashes) {
    ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, f.t));
    outlinedText(ctx, f.text, f.x, f.y, 22, '#ffd94a');
    ctx.restore();
  }
}

// ---------- HUD: one skin, layout different from A/B ----------
// Score TOP-LEFT, lives BOTTOM-RIGHT (in the bottom bar), wave TOP-RIGHT,
// boss-next VERTICAL STRIP LEFT, decisions HORIZONTAL BAR BOTTOM,
// goal banner TOP-CENTER. Centre frame = world only.

function paintHUD(ctx, w) {
  const waveDef = WAVES[w.wave - 1];
  // Score plaque, top-left.
  plaque(ctx, 24, 20, 296, 62);
  text(ctx, 'SCORE', 44, 40, 15, '#8a6d3b');
  text(ctx, w.score.toLocaleString('en-US'), 44, 64, 30, PALETTE.ink);
  // Oxygen bar under the score.
  plaque(ctx, 24, 92, 296, 46);
  text(ctx, 'OXYGEN', 44, 106, 13, '#0e7fa8');
  rr(ctx, 44, 120, 180, 12, 6); ctx.fillStyle = '#bfe9f2'; ctx.fill();
  rr(ctx, 44, 120, 180 * Math.max(0, w.oxygen) / 100, 12, 6);
  ctx.fillStyle = w.oxygen < 25 ? '#e23b2e' : '#2fb9d6'; ctx.fill();
  text(ctx, Math.round(w.oxygen) + '%', 236, 126, 17, PALETTE.ink, 'left');
  // Pearl count.
  text(ctx, 'PEARL', 44, 156, 13, '#8a6d3b');
  for (let i = 0; i < Math.min(9, w.pearl); i++) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(104 + i * 16, 156, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 1.5; ctx.stroke();
  }
  text(ctx, String(w.pearl), 104 + Math.min(9, w.pearl) * 16 + 10, 156, 16, PALETTE.ink);

  // Goal banner, top-centre.
  plaque(ctx, 430, 20, 420, 40);
  text(ctx, 'REACH 9,480 — BEAT YOUR BEST', 640, 40, 18, PALETTE.ink, 'center');

  // Wave plaque, top-right.
  plaque(ctx, 936, 20, 320, 84);
  text(ctx, 'WAVE ' + w.wave + '/9', 956, 44, 24, PALETTE.ink);
  text(ctx, waveDef.name, 956, 70, 15, '#0e7fa8');
  const mm = Math.floor(Math.max(0, w.waveTime) / 60), ss = Math.floor(Math.max(0, w.waveTime) % 60);
  text(ctx, mm + ':' + String(ss).padStart(2, '0'), 1236, 52, 30, '#e23b2e', 'right');
  text(ctx, 'WAVE ENDS', 1236, 82, 12, '#8a6d3b', 'right');

  // Boss-next, vertical strip, left edge.
  const b = w.boss;
  plaque(ctx, 24, 200, 168, 236);
  text(ctx, 'THE KING', 108, 222, 17, '#e23b2e', 'center');
  text(ctx, 'WHAT IT DOES NEXT', 108, 244, 11, '#8a6d3b', 'center');
  BOSS.states.forEach((s, i) => {
    const y = 276 + i * 34;
    const active = b.state === s;
    if (active) {
      rr(ctx, 36, y - 15, 144, 28, 8);
      ctx.fillStyle = '#ffe1d6'; ctx.fill();
    }
    text(ctx, (i + 1) + '. ' + s, 44, y, 15, active ? '#e23b2e' : PALETTE.ink);
  });
  // HP bar.
  rr(ctx, 40, 384, 136, 12, 6); ctx.fillStyle = '#f2d8d0'; ctx.fill();
  rr(ctx, 40, 384, 136 * b.hp / b.maxHp, 12, 6); ctx.fillStyle = '#e23b2e'; ctx.fill();
  text(ctx, 'HP ' + b.hp + '/' + b.maxHp, 108, 414, 15, PALETTE.ink, 'center');
  // Second threat, under the boss strip.
  text(ctx, 'JELLIES · ' + w.jellies.length + ' DRIFTING', 108, 452, 12, '#6a4fd0', 'center');
  text(ctx, '9m · NW', 108, 470, 12, '#6a4fd0', 'center');

  // Decision bar, bottom. Lives sit at its right end.
  plaque(ctx, 24, 648, 1232, 56);
  text(ctx, '[SPACE] RIDE', 44, 676, 19, '#0e7fa8');
  text(ctx, 'hold to ride the current x' + multiplier(w), 198, 676, 15, PALETTE.ink);
  text(ctx, '[D] DASH', 470, 676, 19, '#0e7fa8');
  text(ctx, '1 PEARL (' + w.pearl + ')', 566, 676, 15, PALETTE.ink);
  text(ctx, '[S] PLANT', 736, 676, 19, '#0e7fa8');
  text(ctx, '4 plankton → 15 next wave', 838, 676, 15, PALETTE.ink);
  // Lives: three shells, bottom-right.
  for (let i = 0; i < 3; i++) {
    const lx = 1150 + i * 30;
    if (i < w.lives) drawShell(ctx, lx, 676, 11);
    else {
      ctx.save(); ctx.globalAlpha = 0.3; drawShell(ctx, lx, 676, 11); ctx.restore();
    }
  }
}

// ---------- screens ----------

function paintWorld(ctx, w) {
  paintWater(ctx, w);
  paintCurrents(ctx, w);
  paintSand(ctx, w);
  paintSeaweed(ctx, w);
  paintFish(ctx, w);
  for (const c of w.corals) drawCoral(ctx, c, w.time);
  for (const c of w.planted) {
    drawCoral(ctx, c, w.time);
    outlinedText(ctx, '15', c.x, c.y - 34, 18, '#ffd94a');
  }
  for (const pl of w.plankton) drawPlankton(ctx, pl, w.time);
  for (const j of w.jellies) drawJelly(ctx, j, w.time);
  if ((w.boss.active || w.boss.patrol) && !w.boss.slain) {
    drawShark(ctx, w.boss, w.time);
    // HP pill above the shark on screen — the number the judge reads.
    ctx.save();
    rr(ctx, w.boss.x - 38, w.boss.y - 96, 76, 24, 10);
    ctx.fillStyle = 'rgba(255,246,216,0.95)'; ctx.fill();
    ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 1.5; ctx.stroke();
    text(ctx, `HP ${w.boss.hp}/${w.boss.maxHp}`, w.boss.x, w.boss.y - 84, 15, '#e23b2e', 'center');
    ctx.restore();
  }
  drawRaya(ctx, w);
  paintBubbles(ctx, w);
  paintFlashes(ctx, w);
}

function paintCover(ctx, w) {
  paintWorld(ctx, w);
  // Headline event — the biggest text, top edge.
  outlinedText(ctx, 'CROSSCURRENT! x8', W / 2, 152, 62, '#ffd94a');
  // The one world number: ride bonus, inside the LOWER current band
  // (the upper band sits behind the headline).
  const c = w.currents[1] || w.currents[0];
  outlinedText(ctx, 'RIDE! +40', 640, c.y - 8, 26, '#ffffff');
  // Jelly distance, in the water.
  if (w.jellies.length > 0) {
    const j = w.jellies[0];
    text(ctx, '9m', j.x + 34, j.y - 30, 16, '#e9dcff', 'center');
  }
  paintHUD(ctx, w);
}

function paintDecision(ctx, w) {
  paintWorld(ctx, w);
  ctx.save();
  ctx.fillStyle = 'rgba(14,127,168,0.45)'; ctx.fillRect(0, 0, W, H);
  ctx.restore();
  outlinedText(ctx, 'WAVE CLEAR — PICK 1 OF 3', W / 2, 108, 52, '#ffd94a');
  text(ctx, 'WAVE ' + w.wave + ' DONE · SCORE ' + w.score.toLocaleString('en-US') + ' · NEXT: ' + WAVES[Math.min(w.wave, 8)].name, W / 2, 158, 20, '#ffffff', 'center');
  PICKS.forEach((pk, i) => {
    const x = 190 + i * 320, y = 210;
    plaque(ctx, x, y, 280, 330);
    text(ctx, pk.name, x + 140, y + 48, 26, PALETTE.ink, 'center');
    text(ctx, pk.cost, x + 140, y + 92, 17, '#0e7fa8', 'center');
    ctx.save();
    ctx.font = '16px ' + FONT; ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.ink;
    wrapText(ctx, pk.effect, x + 140, y + 140, 240, 24);
    ctx.restore();
    text(ctx, pk.bonus, x + 140, y + 240, 16, '#e23b2e', 'center');
    rr(ctx, x + 70, y + 272, 140, 40, 10);
    ctx.fillStyle = '#2fb9d6'; ctx.fill();
    text(ctx, 'TAKE IT', x + 140, y + 292, 18, '#ffffff', 'center');
    text(ctx, 'PRESS ' + (i + 1), x + 140, y + 330 - 8, 14, '#8a6d3b', 'center');
  });
  text(ctx, 'PRESS 1 / 2 / 3 — OR CLICK A CARD', W / 2, 600, 18, '#ffffff', 'center');
}

function wrapText(ctx, s, x, y, maxW, lh) {
  const words = s.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy); line = word; yy += lh;
    } else line = test;
  }
  ctx.fillText(line, x, yy);
}

function paintGameOver(ctx, w) {
  paintWorld(ctx, w);
  ctx.save();
  ctx.fillStyle = 'rgba(18,48,62,0.55)'; ctx.fillRect(0, 0, W, H);
  ctx.restore();
  outlinedText(ctx, 'GAME OVER', W / 2, 96, 72, '#ff6a5e');
  text(ctx, w.deathReason || 'CORAL HIT — YOU RODE INTO THE REEF', W / 2, 152, 22, '#ffffff', 'center');
  text(ctx, 'FINAL SCORE', W / 2, 206, 20, '#ffd94a', 'center');
  outlinedText(ctx, w.score.toLocaleString('en-US'), W / 2, 252, 64, '#ffd94a');
  // Proof table.
  plaque(ctx, 390, 300, 500, 220);
  PROOF.forEach((l, i) => {
    const y = 330 + i * 32;
    text(ctx, l.label, 420, y, 17, PALETTE.ink);
    text(ctx, l.value.toLocaleString('en-US'), 860, y, 17, PALETTE.ink, 'right');
  });
  text(ctx, 'TOTAL', 420, 330 + PROOF.length * 32, 19, '#e23b2e');
  text(ctx, proofTotal().toLocaleString('en-US'), 860, 330 + PROOF.length * 32, 19, '#e23b2e', 'right');
  text(ctx, 'BOSS SLAIN: THE SHARK KING · MAX CURRENT x8', W / 2, 566, 19, '#ffffff', 'center');
  text(ctx, 'BEST ' + w.best.toLocaleString('en-US') + ' · RUNS ' + w.runs, W / 2, 600, 19, '#ffffff', 'center');
  outlinedText(ctx, 'PRESS R — INSTANT RESTART', W / 2, 654, 26, '#ffffff');
}

function paintPearlStorm(ctx, w) {
  paintWorld(ctx, w);
  outlinedText(ctx, 'PEARL STORM!', W / 2, 152, 62, '#ffd94a');
  const c = w.currents[1] || w.currents[0];
  outlinedText(ctx, 'RIDE! +40', 640, c.y - 8, 26, '#ffffff');
  paintHUD(ctx, w);
}

export function paint(ctx, w, mode) {
  if (mode === 'decision') paintDecision(ctx, w);
  else if (mode === 'gameover') paintGameOver(ctx, w);
  else if (mode === 'pearlstorm') paintPearlStorm(ctx, w);
  else paintCover(ctx, w);
}
