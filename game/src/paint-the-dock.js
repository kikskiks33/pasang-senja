// Painting the dock at senja (dusk).
// One canvas, drawn fresh every frame: sky, mangroves, Sinta, the water,
// whatever is on the line, and the ledger panel that proves the day paid.
// The rule I painted by: a stranger glancing at one frame should know
// what game this is, what just happened, and what to press next.

import { SPOTS, BAITS, GEAR, DAY_GOAL, clockText, tidePhase } from './tide-and-species.js';

export const W = 1280, H = 720;
const SCENE_W = 884;              // water lives left, ledger lives right
const WATER_Y = 452;
const DOCK_Y = 452;

const SKIES = [
  ['#7ec8e3', '#cfeef2', '#ffe9b8'],  // afternoon
  ['#5aa7d6', '#f7c873', '#ff9d5c'],  // golden hour
  ['#3d5a8f', '#e2703a', '#ffb347'],  // sunset
  ['#14243f', '#2c4468', '#e8a04c'],  // lantern dark
];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function panel(ctx, x, y, w, h, fill) {
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,235,200,0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}
function text(ctx, str, x, y, size, color, align, weight) {
  ctx.font = (weight || 600) + ' ' + size + 'px Georgia, "Times New Roman", serif';
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function sans(ctx, str, x, y, size, color, align, weight) {
  ctx.font = (weight || 600) + ' ' + size + 'px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// ---------- a fish that looks like its species ----------
export function drawFish(ctx, sp, x, y, len, dir, flap) {
  const h = len * (sp.shape === 'grouper' || sp.shape === 'catfish' ? 0.46 : 0.34);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  // tail, wagging with the fight
  const wag = Math.sin(flap) * len * 0.09;
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.lineTo(-len * 0.72, -h * 0.75 + wag);
  ctx.lineTo(-len * 0.64, wag * 0.4);
  ctx.lineTo(-len * 0.72, h * 0.75 + wag);
  ctx.closePath(); ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, sp.body);
  grad.addColorStop(0.55, sp.body);
  grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);
  ctx.quadraticCurveTo(len * 0.18, -h * 0.62, -len * 0.3, -h * 0.3);
  ctx.quadraticCurveTo(-len * 0.5, 0, -len * 0.3, h * 0.3);
  ctx.quadraticCurveTo(len * 0.18, h * 0.62, len * 0.5, 0);
  ctx.fill();
  // species markings — the part that makes a snapper not a trevally
  ctx.save();
  ctx.clip();
  if (sp.shape === 'archer') {           // black bands
    ctx.fillStyle = 'rgba(30,32,38,0.85)';
    [-0.28, -0.05, 0.18].forEach((fx) => ctx.fillRect(len * fx, -h, len * 0.09, h * 2));
  } else if (sp.shape === 'grouper') {   // mottled spots
    ctx.fillStyle = 'rgba(46,32,18,0.55)';
    for (let i = 0; i < 14; i++) {
      const px = -len * 0.4 + (i % 5) * len * 0.18, py = -h * 0.3 + Math.floor(i / 5) * h * 0.3;
      ctx.beginPath(); ctx.arc(px, py, len * 0.045, 0, 7); ctx.fill();
    }
  } else if (sp.shape === 'snapper' || sp.shape === 'trevally') {
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-len * 0.3 + i * len * 0.18, -h * 0.5);
      ctx.lineTo(-len * 0.36 + i * len * 0.18, h * 0.5);
      ctx.stroke();
    }
  } else if (sp.shape === 'barra' || sp.shape === 'queen' || sp.shape === 'threadfin') {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-len * 0.45, -h * 0.08); ctx.lineTo(len * 0.42, -h * 0.08); ctx.stroke();
  }
  ctx.restore();
  // dorsal + pectoral fins
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.25, -h * 0.42);
  ctx.quadraticCurveTo(0, -h * 0.95, len * 0.22, -h * 0.4);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.ellipse(len * 0.05, h * 0.22, len * 0.13, h * 0.2, 0.7, 0, 7);
  ctx.fill();
  if (sp.shape === 'threadfin' || sp.shape === 'catfish') {
    // whiskers: threadfin feels with them, catfish judges with them
    ctx.strokeStyle = sp.fin; ctx.lineWidth = 2.5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(len * 0.34, h * 0.18);
      ctx.quadraticCurveTo(len * 0.1, h * (0.5 + i * 0.22), -len * (0.15 + i * 0.12), h * (0.55 + i * 0.2));
      ctx.stroke();
    }
  }
  if (sp.shape === 'skipper') {           // eyes on stalks, obviously
    ctx.strokeStyle = sp.fin; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(len * 0.3, -h * 0.3); ctx.lineTo(len * 0.36, -h * 0.72); ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(len * 0.37, -h * 0.76, len * 0.07, 0, 7); ctx.fill();
    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath(); ctx.arc(len * 0.39, -h * 0.76, len * 0.035, 0, 7); ctx.fill();
  } else {
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(len * 0.34, -h * 0.14, len * 0.055, 0, 7); ctx.fill();
    ctx.fillStyle = '#14181c';
    ctx.beginPath(); ctx.arc(len * 0.36, -h * 0.14, len * 0.03, 0, 7); ctx.fill();
  }
  // mouth, open when it is arguing
  ctx.strokeStyle = 'rgba(20,20,20,0.7)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(len * 0.47, h * 0.08, len * 0.05, 0.4, 2.4); ctx.stroke();
  ctx.restore();
}

// ---------- scenery ----------
function drawSkyAndWater(ctx, G, t) {
  const phase = tidePhase(G.clock);
  const sky = SKIES[phase.sky];
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, sky[0]); g.addColorStop(0.7, sky[1]); g.addColorStop(1, sky[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCENE_W, WATER_Y);
  // sun sinking as the clock runs
  const sunT = Math.min(1, G.clock / 240);
  const sunX = 620, sunY = 120 + sunT * 300;
  const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 190);
  glow.addColorStop(0, 'rgba(255,214,140,0.95)');
  glow.addColorStop(0.25, 'rgba(255,170,80,0.55)');
  glow.addColorStop(1, 'rgba(255,150,60,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = phase.sky >= 3 ? '#f4e3c0' : '#fff3cf';
  ctx.beginPath(); ctx.arc(sunX, sunY, phase.sky >= 3 ? 26 : 38, 0, 7); ctx.fill();
  if (phase.sky >= 3) { // stars come out with the lanterns
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 40; i++) {
      const sx = (i * 197) % SCENE_W, sy = (i * 89) % 240;
      ctx.fillRect(sx, sy, 2, 2);
    }
  }
  // distant mangrove shore
  ctx.fillStyle = phase.sky >= 2 ? '#22382e' : '#2e5d4b';
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= SCENE_W; x += 44) {
    ctx.quadraticCurveTo(x + 22, WATER_Y - 46 - ((x * 7) % 53), x + 44, WATER_Y - 14 - ((x * 3) % 23));
  }
  ctx.lineTo(SCENE_W, WATER_Y);
  ctx.closePath(); ctx.fill();
  // water, deepening with the evening
  const wg = ctx.createLinearGradient(0, WATER_Y, 0, H);
  const deep = ['#2e8fa8', '#1f7d96', '#175f7d', '#0d3d5c'][phase.sky];
  const deeper = ['#166b84', '#125a74', '#0d4763', '#082c47'][phase.sky];
  wg.addColorStop(0, deep); wg.addColorStop(1, deeper);
  ctx.fillStyle = wg;
  ctx.fillRect(0, WATER_Y, SCENE_W, H - WATER_Y);
  // sun glitter path
  ctx.fillStyle = 'rgba(255,190,100,0.35)';
  for (let i = 0; i < 26; i++) {
    const gy = WATER_Y + 12 + i * 8;
    const gw = 26 + ((i * 37 + Math.floor(t * 2)) % 60);
    ctx.fillRect(sunX - gw / 2 + Math.sin(t * 2 + i) * 8, gy, gw, 3);
  }
  // gentle wavelets
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 18; i++) {
    const wx = ((i * 173 + t * 22) % (SCENE_W + 80)) - 40;
    const wy = WATER_Y + 26 + (i % 6) * 34;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + 18, wy - 5, wx + 36, wy);
    ctx.stroke();
  }
  // underwater silhouettes drifting past — the water is not empty
  ctx.globalAlpha = 0.22;
  G.ambient.forEach((a) => {
    drawFish(ctx, a.sp, a.x, a.y, a.len * 0.72, a.dir, t * 6 + a.ph);
  });
  ctx.globalAlpha = 1;
}

function drawDockAndSinta(ctx, G, t) {
  // mangrove roots at the left spot
  ctx.strokeStyle = '#4a3524'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  [46, 96, 150].forEach((x, i) => {
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y - 120 - i * 14);
    ctx.quadraticCurveTo(x - 18, WATER_Y - 30, x - 30, WATER_Y + 66);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y - 90 - i * 14);
    ctx.quadraticCurveTo(x + 26, WATER_Y - 20, x + 38, WATER_Y + 60);
    ctx.stroke();
  });
  ctx.fillStyle = '#2e6b4f';
  [[70, 300], [130, 272], [30, 336]].forEach(([x, y]) => {
    ctx.beginPath(); ctx.ellipse(x, y, 74, 40, 0, 0, 7); ctx.fill();
  });
  // the dock Sinta stands on
  ctx.fillStyle = '#7a5636';
  ctx.fillRect(120, DOCK_Y - 8, 300, 14);
  ctx.fillStyle = '#5f4228';
  for (let x = 128; x < 416; x += 36) ctx.fillRect(x, DOCK_Y - 8, 4, 14);
  [150, 250, 392].forEach((x) => ctx.fillRect(x, DOCK_Y + 4, 12, 96));
  // crate, bucket, coiled rope: a working dock, not a stage
  ctx.fillStyle = '#96683e'; ctx.fillRect(150, DOCK_Y - 44, 44, 36);
  ctx.strokeStyle = '#6e4c2a'; ctx.lineWidth = 3; ctx.strokeRect(150, DOCK_Y - 44, 44, 36);
  ctx.fillStyle = '#b8c4cc';
  ctx.beginPath();
  ctx.moveTo(206, DOCK_Y - 34); ctx.lineTo(238, DOCK_Y - 34);
  ctx.lineTo(233, DOCK_Y - 8); ctx.lineTo(211, DOCK_Y - 8);
  ctx.closePath(); ctx.fill();
  sans(ctx, 'BAIT', 222, DOCK_Y - 21, 10, '#33505e', 'center', 800);
  ctx.strokeStyle = '#c9a877'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(352, DOCK_Y - 12, 26, 7, 0, 0, 7); ctx.stroke();
  // lantern post — brighter as dark falls
  ctx.fillStyle = '#4a3524'; ctx.fillRect(398, DOCK_Y - 128, 8, 122);
  ctx.fillRect(398, DOCK_Y - 128, 34, 7);
  const dark = tidePhase(G.clock).sky;
  if (dark >= 1) {
    const lg = ctx.createRadialGradient(426, DOCK_Y - 104, 4, 426, DOCK_Y - 104, 120);
    lg.addColorStop(0, 'rgba(255,196,96,' + (0.35 + dark * 0.16) + ')');
    lg.addColorStop(1, 'rgba(255,196,96,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(300, DOCK_Y - 230, 260, 260);
  }
  ctx.fillStyle = '#ffca6a';
  rr(ctx, 416, DOCK_Y - 120, 20, 30, 5); ctx.fill();
  ctx.strokeStyle = '#5f4228'; ctx.lineWidth = 3; ctx.stroke();
  sans(ctx, 'Sinta’s dock', 268, DOCK_Y + 30, 15, 'rgba(255,244,220,0.9)', 'center', 700);

  // ---- Sinta herself, rod in hand, leaning into the fight ----
  const lean = G.mode === 'fight' ? Math.min(0.22, G.tension * 0.2) : 0.04;
  const fx = 300, fy = DOCK_Y - 8;
  ctx.save();
  ctx.translate(fx, fy);
  ctx.rotate(-lean);
  // sarong skirt + legs
  ctx.fillStyle = '#c25e3a';
  ctx.beginPath();
  ctx.moveTo(-13, -58); ctx.lineTo(13, -58); ctx.lineTo(17, -4); ctx.lineTo(-17, -4);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8b13c'; ctx.fillRect(-15, -34, 31, 7);
  ctx.fillStyle = '#8a5a3b';
  ctx.fillRect(-11, -6, 8, 6); ctx.fillRect(4, -6, 8, 6); // bare feet on planks
  // blouse
  ctx.fillStyle = '#2e7d74';
  rr(ctx, -15, -104, 30, 50, 9); ctx.fill();
  // head + hair bun + headscarf knot
  ctx.fillStyle = '#a06a42';
  ctx.beginPath(); ctx.arc(2, -120, 15, 0, 7); ctx.fill();
  ctx.fillStyle = '#2b211c';
  ctx.beginPath(); ctx.arc(-4, -130, 13, Math.PI * 0.9, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.arc(-15, -134, 7, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8b13c';
  ctx.beginPath(); ctx.arc(-15, -134, 3.5, 0, 7); ctx.fill();
  // smiling eye
  ctx.fillStyle = '#1c1410';
  ctx.beginPath(); ctx.arc(9, -121, 2.2, 0, 7); ctx.fill();
  ctx.strokeStyle = '#1c1410'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(8, -114, 5, 0.3, 1.8); ctx.stroke();
  ctx.restore();
  // arms + rod: the rod bends with tension, that bend IS the feedback
  const handX = fx + 34, handY = fy - 88;
  const bend = G.mode === 'fight' ? G.tension * 46 : (G.mode === 'charge' ? G.power * 18 : 6);
  const rodLen = G.gear.rod ? 250 : 218;
  const tipX = handX + rodLen * 0.82, tipY = handY - rodLen * 0.52 + bend;
  ctx.strokeStyle = '#a06a42'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(fx + 8, fy - 96); ctx.lineTo(handX, handY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(fx + 4, fy - 84); ctx.lineTo(handX - 14, handY + 16); ctx.stroke();
  ctx.strokeStyle = G.gear.rod ? '#6e4c2a' : '#8a6a42';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(handX - 26, handY + 22);
  ctx.quadraticCurveTo(handX + rodLen * 0.45, handY - rodLen * 0.42, tipX, tipY);
  ctx.stroke();
  // reel
  ctx.fillStyle = '#39434a';
  ctx.beginPath(); ctx.arc(handX - 4, handY + 14, 10, 0, 7); ctx.fill();
  ctx.fillStyle = '#c8ccd2';
  ctx.beginPath(); ctx.arc(handX - 4, handY + 14, 4.5, 0, 7); ctx.fill();
  G.rodTip = { x: tipX, y: tipY };
  sans(ctx, 'SINTA', fx, fy - 152, 13, 'rgba(255,248,230,0.95)', 'center', 800);
}

function drawLineAndBobber(ctx, G, t) {
  const tip = G.rodTip || { x: 520, y: 300 };
  if (G.mode === 'idle' || G.mode === 'charge') {
    // lure dangling, ready — labelled so the first frame teaches itself
    const sway = Math.sin(t * 2.2) * 5;
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(tip.x + sway, tip.y + 54); ctx.stroke();
    ctx.fillStyle = '#e2483d';
    ctx.beginPath(); ctx.arc(tip.x + sway, tip.y + 60, 7, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(tip.x + sway, tip.y + 57, 7, Math.PI, 0); ctx.fill();
  }
  if (G.mode === 'cast') {
    const p = G.castT;
    const bx = tip.x + (G.bobber.x - tip.x) * p;
    const by = tip.y + (G.bobber.y - tip.y) * p - Math.sin(p * Math.PI) * 130;
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + bx) / 2, Math.min(tip.y, by) - 40, bx, by);
    ctx.stroke();
    ctx.fillStyle = '#e2483d';
    ctx.beginPath(); ctx.arc(bx, by, 7, 0, 7); ctx.fill();
  }
  if (G.mode === 'wait' || G.mode === 'bite') {
    const dip = G.mode === 'bite' ? 9 + Math.sin(t * 26) * 3 : Math.sin(t * 2.4) * 3;
    const bx = G.bobber.x, by = G.bobber.y + dip;
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + bx) / 2, Math.min(tip.y, by) + 26, bx, by);
    ctx.stroke();
    // ripples, faster when something is mouthing the bait
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 3; i++) {
      const rp = ((t * (G.mode === 'bite' ? 2.2 : 0.7)) + i / 3) % 1;
      ctx.globalAlpha = 1 - rp;
      ctx.beginPath(); ctx.ellipse(bx, G.bobber.y + 6, 12 + rp * 46, 4 + rp * 12, 0, 0, 7); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#e2483d';
    ctx.beginPath(); ctx.arc(bx, by, 8, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(bx, by - 2, 8, Math.PI, 0); ctx.fill();
    if (G.mode === 'bite') {
      // the bite must read from across the room
      ctx.fillStyle = '#ffd23c';
      ctx.beginPath(); ctx.arc(bx, by - 56, 24, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 3; ctx.stroke();
      sans(ctx, '!', bx, by - 55, 34, '#7a4a00', 'center', 900);
      panel(ctx, bx - 118, by - 108, 236, 30, 'rgba(20,32,44,0.88)');
      sans(ctx, 'BITE! Press SPACE to hook!', bx, by - 92, 16, '#ffe9a8', 'center', 800);
    } else if (G.nibble > 0) {
      sans(ctx, '…nibble…', bx, by - 34, 15, 'rgba(255,255,255,0.9)', 'center', 700);
    }
  }
  if (G.mode === 'fight' && G.hooked) {
    const f = G.hooked;
    // taut line, colour shifting toward danger as tension climbs
    const danger = Math.min(1, G.tension);
    const sag = (1 - danger) * 34;
    // dark under-stroke first: a pale line vanishes against a sunset
    ctx.strokeStyle = 'rgba(30,30,40,0.55)';
    ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + f.x) / 2, (tip.y + f.y) / 2 + sag, f.x + f.len * 0.48 * f.dir, f.y);
    ctx.stroke();
    ctx.strokeStyle = 'rgb(255,' + Math.round(255 - danger * 170) + ',' + Math.round(255 - danger * 220) + ')';
    ctx.lineWidth = 2 + danger * 1.6;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + f.x) / 2, (tip.y + f.y) / 2 + sag, f.x + f.len * 0.48 * f.dir, f.y);
    ctx.stroke();
    // splashes where the fish thrashes at the surface
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI + Math.sin(t * 9 + i) * 0.3;
      const d = 22 + ((i * 29 + Math.floor(t * 60)) % 40);
      ctx.beginPath();
      ctx.arc(f.x + Math.cos(a) * d, WATER_Y + 4 - Math.abs(Math.sin(a)) * d * 0.55, 3, 0, 7);
      ctx.fill();
    }
    drawFish(ctx, f.sp, f.x, f.y, f.len, f.dir, t * 14);
    // name the fish on the line — no guessing what the fight is about
    const label = f.sp.name + ' · ' + f.kg.toFixed(1) + ' kg · worth ' + f.shells + ' shells';
    ctx.font = '800 17px "Segoe UI", system-ui, sans-serif';
    const tw = ctx.measureText(label).width + 28;
    panel(ctx, f.x - tw / 2, f.y - 86, tw, 34, 'rgba(16,34,48,0.9)');
    sans(ctx, label, f.x, f.y - 68, 17, '#ffe9a8', 'center', 800);
    if (f.running) {
      panel(ctx, f.x - 150, f.y - 126, 300, 30, 'rgba(120,30,20,0.9)');
      sans(ctx, 'IT RUNS! Release SPACE — let it tire!', f.x, f.y - 110, 15, '#ffd9c9', 'center', 800);
    }
  }
}

function drawSpotMarkers(ctx, G, t) {
  SPOTS.forEach((spot, i) => {
    const x = [205, 520, 770][i];
    const active = G.spot === spot.id;
    const y = WATER_Y + 118 + (i % 2) * 26;
    ctx.strokeStyle = active ? 'rgba(255,210,60,0.95)' : 'rgba(255,255,255,0.35)';
    ctx.lineWidth = active ? 3 : 2;
    ctx.setLineDash([7, 6]);
    ctx.beginPath(); ctx.ellipse(x, y, 104, 30, 0, 0, 7); ctx.stroke();
    ctx.setLineDash([]);
    const label = spot.key + ' · ' + spot.name;
    ctx.font = '800 15px "Segoe UI", system-ui, sans-serif';
    const tw = ctx.measureText(label).width + 22;
    panel(ctx, x - tw / 2, y + 34, tw, 27, active ? 'rgba(122,84,0,0.92)' : 'rgba(16,34,48,0.78)');
    sans(ctx, label, x, y + 48, 15, active ? '#ffe9a8' : '#dcebf2', 'center', 800);
  });
}

// ---------- ledger panel (log + shop) ----------
function drawLedger(ctx, G) {
  const x = SCENE_W + 12, w = W - SCENE_W - 24;
  panel(ctx, x, 76, w, 566, 'rgba(24,38,52,0.96)');
  // tabs
  [['log', 'CATCH LOG  (L)'], ['shop', 'DOCK SHOP  (B)']].forEach(([id, label], i) => {
    const tx = x + 12 + i * ((w - 24) / 2);
    rr(ctx, tx, 88, (w - 30) / 2, 36, 9);
    ctx.fillStyle = G.panel === id ? '#e8a83c' : 'rgba(255,255,255,0.12)';
    ctx.fill();
    sans(ctx, label, tx + (w - 30) / 4, 107, 16, G.panel === id ? '#3a2703' : '#dcebf2', 'center', 800);
  });
  if (G.panel === 'log') {
    text(ctx, 'What the day was worth', x + 18, 150, 21, '#ffe9a8', 'left', 700);
    if (G.log.length === 0) {
      sans(ctx, 'No fish yet. The ledger is patient.', x + 18, 186, 16, '#b9cdd8');
      sans(ctx, 'Cast into a marked spot —', x + 18, 212, 16, '#b9cdd8');
      sans(ctx, 'every catch is written here.', x + 18, 236, 16, '#b9cdd8');
    }
    G.log.slice(-8).forEach((entry, i) => {
      const y = 182 + i * 40;
      drawFish(ctx, entry.sp, x + 44, y, 56, 1, i * 2.1);
      sans(ctx, entry.sp.name + (entry.trophy ? '  ★ TROPHY' : ''), x + 86, y - 9, 16, '#f2f6f8', 'left', 800);
      sans(ctx, entry.kg.toFixed(1) + ' kg · ' + entry.spotName, x + 86, y + 12, 14, '#a9c2d0');
      sans(ctx, '+' + entry.shells, x + w - 18, y, 18, '#ffd23c', 'right', 900);
    });
    const totalY = 182 + Math.min(8, G.log.length) * 40 + 16;
    ctx.strokeStyle = 'rgba(255,233,168,0.4)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x + 16, totalY); ctx.lineTo(x + w - 16, totalY); ctx.stroke();
    sans(ctx, 'Day total: ' + G.caught + ' fish', x + 18, totalY + 26, 17, '#dcebf2', 'left', 700);
    sans(ctx, G.earned + ' shells', x + w - 18, totalY + 26, 20, '#ffd23c', 'right', 900);
    // species checklist: nine names, ticked as the ledger fills —
    // the quiet second goal that keeps an evening going
    const seen = new Set(G.log.map((e) => e.sp.id));
    const cy = Math.max(totalY + 58, 468);
    sans(ctx, 'Species in the ledger: ' + seen.size + ' / 9', x + 18, cy, 15, '#ffe9a8', 'left', 800);
    const names = ['Mudskipper', 'Archerfish', 'Snapper', 'Threadfin', 'Grouper',
      'Barramundi', 'Trevally', 'Queenfish', 'Catfish'];
    const ids = ['mudskipper', 'archer', 'snapper', 'threadfin', 'grouper',
      'barramundi', 'trevally', 'queenfish', 'catfish'];
    names.forEach((nm, i) => {
      const nx = x + 18 + (i % 3) * 118, ny = cy + 26 + Math.floor(i / 3) * 24;
      const got = seen.has(ids[i]);
      sans(ctx, (got ? '✓ ' : '· ') + nm, nx, ny, 13.5, got ? '#8fe3c0' : '#7d97a6', 'left', got ? 800 : 600);
    });
    // goal bar: keep the lantern lit
    const gy = cy + 112;
    sans(ctx, 'Goal: earn ' + DAY_GOAL + ' shells before dark', x + 18, gy, 15, '#b9cdd8', 'left', 700);
    rr(ctx, x + 18, gy + 14, w - 36, 16, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fill();
    rr(ctx, x + 18, gy + 14, (w - 36) * Math.min(1, G.earned / DAY_GOAL), 16, 8);
    ctx.fillStyle = '#e8a83c'; ctx.fill();
    sans(ctx, Math.min(G.earned, DAY_GOAL) + ' / ' + DAY_GOAL, x + w / 2, gy + 22, 13, '#14202c', 'center', 900);
  } else {
    text(ctx, 'Spend shells, fish better', x + 18, 150, 21, '#ffe9a8', 'left', 700);
    sans(ctx, 'You have ' + G.shells + ' shells. Press 4–7 or click to buy.', x + 18, 176, 15, '#b9cdd8');
    GEAR.forEach((item, i) => {
      const y = 196 + i * 104;
      const owned = G.gear[item.id];
      panel(ctx, x + 14, y, w - 28, 92, owned ? 'rgba(46,125,116,0.5)' : 'rgba(255,255,255,0.07)');
      sans(ctx, (4 + i) + ' · ' + item.name, x + 28, y + 24, 17, '#f2f6f8', 'left', 800);
      sans(ctx, item.blurb, x + 28, y + 50, 15, '#b9cdd8');
      sans(ctx, owned ? 'OWNED ✓' : item.price + ' shells',
        x + w - 30, y + 74, 17, owned ? '#8fe3c0' : (G.shells >= item.price ? '#ffd23c' : '#e08a7a'), 'right', 900);
    });
  }
}

// ---------- bars: title, goal, next action ----------
function drawBars(ctx, G) {
  ctx.fillStyle = 'rgba(16,28,40,0.97)';
  ctx.fillRect(0, 0, W, 64);
  text(ctx, 'PASANG SENJA', 20, 26, 27, '#ffe9a8', 'left', 800);
  sans(ctx, 'Sinta’s tide ledger — one evening, one dock, ' + DAY_GOAL + ' shells', 20, 50, 14, '#b9cdd8');
  const phase = tidePhase(G.clock);
  const chips = [
    '🕐 ' + clockText(G.clock) + ' · ' + phase.name,
    '🐟 Caught: ' + G.caught,
    '🐚 Shells: ' + G.shells,
    'Goal ' + Math.min(G.earned, DAY_GOAL) + '/' + DAY_GOAL,
  ];
  let cx = W - 18;
  ctx.font = '800 16px "Segoe UI", system-ui, sans-serif';
  chips.reverse().forEach((chip) => {
    const tw = ctx.measureText(chip).width + 26;
    cx -= tw;
    rr(ctx, cx, 14, tw - 8, 36, 18);
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fill();
    sans(ctx, chip, cx + (tw - 8) / 2, 33, 16, '#f2f6f8', 'center', 800);
  });
  // bottom bar: NEXT ACTION always, controls always — nobody guesses
  ctx.fillStyle = 'rgba(16,28,40,0.97)';
  ctx.fillRect(0, H - 62, W, 62);
  panel(ctx, 14, H - 52, 560, 42, 'rgba(232,168,60,0.16)');
  sans(ctx, '▶ NEXT: ' + G.nextHint, 30, H - 31, 18, '#ffe9a8', 'left', 800);
  sans(ctx, 'A/S/D spot · 1/2/3 bait · HOLD+RELEASE Space cast & reel · ←/→ steer · L log · B shop · M mute',
    W - 18, H - 31, 15, '#b9cdd8', 'right', 600);
}

function drawMeters(ctx, G) {
  if (G.mode === 'charge') {
    panel(ctx, 250, 596, 420, 44, 'rgba(16,34,48,0.92)');
    sans(ctx, 'CAST POWER', 268, 618, 15, '#dcebf2', 'left', 800);
    rr(ctx, 386, 608, 262, 20, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill();
    const grad = ctx.createLinearGradient(386, 0, 648, 0);
    grad.addColorStop(0, '#7fd08a'); grad.addColorStop(0.7, '#ffd23c'); grad.addColorStop(1, '#e2483d');
    rr(ctx, 386, 608, 262 * G.power, 20, 10);
    ctx.fillStyle = grad; ctx.fill();
    sans(ctx, 'release to cast!', 460, 584, 16, '#ffe9a8', 'center', 800);
  }
  if (G.mode === 'fight' && G.hooked) {
    const x = 190, y = 532, w = 520;
    panel(ctx, x - 16, y - 14, w + 32, 62, 'rgba(16,34,48,0.94)');
    sans(ctx, 'LINE TENSION', x, y + 2, 14, '#dcebf2', 'left', 800);
    sans(ctx, 'red = line snaps!', x + w, y + 2, 14, '#e08a7a', 'right', 800);
    rr(ctx, x, y + 14, w, 18, 9);
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill();
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, '#7fd08a'); grad.addColorStop(0.62, '#ffd23c'); grad.addColorStop(0.85, '#e2483d');
    rr(ctx, x, y + 14, w * Math.min(1, G.tension), 18, 9);
    ctx.fillStyle = grad; ctx.fill();
    // fish stamina: the other half of the argument
    sans(ctx, 'FISH STRENGTH', x, y + 44, 13, '#a9c2d0', 'left', 800);
    rr(ctx, x + 130, y + 37, w - 130, 12, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fill();
    rr(ctx, x + 130, y + 37, (w - 130) * Math.max(0, G.hooked.stamina), 12, 6);
    ctx.fillStyle = '#5aa7d6'; ctx.fill();
  }
}

function drawCatchCard(ctx, G, t) {
  if (G.mode !== 'landed' || !G.lastCatch) return;
  const c = G.lastCatch;
  const pop = Math.min(1, G.modeT * 3);
  const w = 440 * pop, h = 210 * pop;
  const cx = 545; // right of Sinta, so the fisher stays in her own picture
  const x = cx - w / 2, y = 300 - h / 2;
  panel(ctx, x, y, w, h, 'rgba(255,248,230,0.97)');
  if (pop < 0.9) return;
  text(ctx, c.trophy ? '★ TROPHY CATCH! ★' : 'CAUGHT!', cx, y + 34, 30, '#7a4a00', 'center', 800);
  drawFish(ctx, c.sp, cx, y + 92, 190, 1, t * 8);
  text(ctx, c.sp.name, cx, y + 146, 26, '#22303c', 'center', 800);
  sans(ctx, c.kg.toFixed(1) + ' kg · ' + c.sp.latin + ' · +' + c.shells + ' shells',
    cx, y + 176, 17, '#5a6a74', 'center', 700);
  sans(ctx, 'Written in the catch log →', cx, y + 196, 14, '#8a6a42', 'center', 700);
}

function drawOverlays(ctx, G) {
  if (G.toast && G.toastT > 0) {
    ctx.font = '800 18px "Segoe UI", system-ui, sans-serif';
    const tw = ctx.measureText(G.toast).width + 40;
    panel(ctx, 442 - tw / 2, 82, tw, 40, 'rgba(16,34,48,0.92)');
    sans(ctx, G.toast, 442, 103, 18, '#ffe9a8', 'center', 800);
  }
  if (G.mode === 'dayover') {
    ctx.fillStyle = 'rgba(10,18,28,0.72)';
    ctx.fillRect(0, 64, SCENE_W, H - 126);
    panel(ctx, 192, 190, 500, 330, 'rgba(255,248,230,0.98)');
    text(ctx, '🌙 The lanterns take over', 442, 232, 30, '#22303c', 'center', 800);
    sans(ctx, 'Sinta caught ' + G.caught + ' fish today.', 442, 278, 19, '#3c4c58', 'center', 700);
    sans(ctx, 'The day was worth ' + G.earned + ' shells.', 442, 310, 19, '#3c4c58', 'center', 700);
    const won = G.earned >= DAY_GOAL;
    text(ctx, won ? '★ Goal reached — the dock stays lit all week!' : 'Goal was ' + DAY_GOAL + ' — the tide owes you one.',
      442, 356, 20, won ? '#2e7d4f' : '#a34a2e', 'center', 800);
    if (G.best) {
      drawFish(ctx, G.best.sp, 442, 408, 150, 1, 2);
      sans(ctx, 'Best: ' + G.best.sp.name + ' · ' + G.best.kg.toFixed(1) + ' kg · ' + G.best.shells + ' shells',
        442, 452, 16, '#5a6a74', 'center', 700);
    }
    panel(ctx, 332, 472, 220, 38, '#e8a83c');
    sans(ctx, 'Press R — fish tomorrow', 442, 492, 17, '#3a2703', 'center', 900);
  }
  if (G.mode === 'title') {
    ctx.fillStyle = 'rgba(10,18,28,0.45)';
    ctx.fillRect(0, 64, SCENE_W, H - 126);
    panel(ctx, 162, 168, 560, 360, 'rgba(255,248,230,0.97)');
    text(ctx, 'PASANG SENJA', 442, 218, 44, '#7a4a00', 'center', 800);
    sans(ctx, 'Sinta’s tide ledger', 442, 254, 20, '#5a6a74', 'center', 700);
    const lines = [
      'One evening on the mangrove dock: 15:00 → 19:30.',
      'Pick a spot (A/S/D) and bait (1/2/3).',
      'HOLD Space to charge the cast, RELEASE to throw.',
      'When the bobber dives — SPACE to hook!',
      'Then read the fish: reel when it rests,',
      'release when it runs, steer with ← →.',
      'Earn ' + DAY_GOAL + ' shells before dark to keep the lantern lit.',
    ];
    lines.forEach((line, i) => sans(ctx, line, 442, 296 + i * 27, 17, '#33424e', 'center', 600));
    panel(ctx, 322, 478, 240, 40, '#e8a83c');
    sans(ctx, 'Press SPACE to start', 442, 499, 18, '#3a2703', 'center', 900);
  }
}

export function drawScene(ctx, G, t) {
  ctx.clearRect(0, 0, W, H);
  drawSkyAndWater(ctx, G, t);
  drawSpotMarkers(ctx, G, t);
  drawDockAndSinta(ctx, G, t);
  drawLineAndBobber(ctx, G, t);
  drawMeters(ctx, G);
  drawCatchCard(ctx, G, t);
  drawLedger(ctx, G);
  drawBars(ctx, G);
  drawOverlays(ctx, G);
  // bait + spot readout, always visible above the waterline
  const spot = SPOTS.find((s) => s.id === G.spot);
  const bait = BAITS.find((b) => b.id === G.bait);
  panel(ctx, 14, 76, 330, 54, 'rgba(16,34,48,0.85)');
  sans(ctx, 'Spot: ' + spot.name + ' (' + spot.depth + ')', 28, 94, 16, '#f2f6f8', 'left', 800);
  sans(ctx, 'Bait: ' + bait.name + ' — ' + bait.blurb, 28, 116, 13.5, '#b9cdd8');
}
