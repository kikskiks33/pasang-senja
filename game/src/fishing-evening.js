// Pasang Senja — one evening of fishing, as a small state machine.
// idle → charge → cast → wait → bite → fight → landed, then back to idle.
// The clock only moves while you fish, so reading the ledger is free;
// dithering with a line in the water is not.

import {
  SPOTS, SPECIES, BAITS, GEAR, DAY_MINUTES, makeRng,
  pickSpecies, rollCatch, tidePhase,
} from './tide-and-species.js';
import { drawScene, W, H } from './paint-the-dock.js';
import { sfx, toggleMute } from './dockside-sounds.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const rng = makeRng(seed);

const canvas = document.getElementById('sea');
const ctx = canvas.getContext('2d');

const G = {
  mode: 'title', modeT: 0, clock: 20, // start 15:20, already golden-ish
  spot: 'channel', bait: 'shrimp', panel: 'log',
  shells: 25, earned: 0, caught: 0, log: [], best: null,
  gear: { rod: false, line: false, lure: false, lantern: false },
  power: 0, powerDir: 1, castT: 0, bobber: { x: 520, y: 486 },
  hooked: null, tension: 0, nibble: 0, waitT: 0, biteT: 0,
  toast: '', toastT: 0, nextHint: 'Press SPACE to start the evening',
  rodTip: { x: 520, y: 300 }, ambient: [], reeling: false, steer: 0,
};

// background fish so the water never looks like a screensaver
for (let i = 0; i < 7; i++) {
  G.ambient.push({
    sp: SPECIES[Math.floor(rng() * SPECIES.length)],
    x: 80 + rng() * 760, y: 520 + rng() * 110,
    len: 44 + rng() * 50, dir: rng() > 0.5 ? 1 : -1, ph: rng() * 9,
  });
}

function toast(msg) { G.toast = msg; G.toastT = 2.6; }
function setMode(mode, hint) {
  G.mode = mode; G.modeT = 0;
  if (hint) G.nextHint = hint;
}
function spotName(id) { return SPOTS.find((s) => s.id === id).name; }

function startEvening() {
  G.clock = 20; G.earned = 0; G.caught = 0; G.log = []; G.best = null;
  G.hooked = null; G.tension = 0;
  setMode('idle', 'Hold SPACE to charge your cast');
  toast('15:20 — the tide is turning. Fish well, Sinta.');
}

function beginCharge() {
  if (G.mode !== 'idle') return;
  G.power = 0; G.powerDir = 1;
  setMode('charge', 'Release SPACE to cast — further reaches bigger fish');
}
function releaseCast() {
  if (G.mode !== 'charge') return;
  const spotX = { roots: 205, channel: 520, tide: 770 }[G.spot];
  const reach = (G.gear.rod ? 150 : 118) * G.power;
  G.bobber = {
    x: Math.max(90, Math.min(848, spotX - 70 + reach + (rng() - 0.5) * 30)),
    y: 478 + rng() * 26,
  };
  G.castPower = G.power;
  G.castT = 0;
  setMode('cast', 'The line is out…');
  sfx.cast();
}
function landBobber() {
  sfx.plop();
  const phase = tidePhase(G.clock);
  const baitSpeed = { shrimp: 0.75, crab: 1.35, lure: 1.0 }[G.bait];
  const lanternHelp = G.gear.lantern && phase.sky >= 3 ? 0.6 : 1;
  G.waitT = (2.2 + rng() * 4.5) * baitSpeed / phase.bite * lanternHelp;
  G.nibble = 0;
  setMode('wait', 'Watch the bobber. When it dives, press SPACE!');
}
function startBite() {
  G.biteT = 0.85; // the window to hook — generous, but not forever
  setMode('bite', 'BITE! Press SPACE now to hook it!');
  sfx.bite();
}
function hookFish() {
  const phase = tidePhase(G.clock);
  const sp = pickSpecies(rng, G.spot, G.bait, G.castPower || 0.5, phase);
  const rolled = rollCatch(rng, sp);
  G.hooked = {
    sp, kg: rolled.kg, shells: rolled.shells, trophy: rolled.trophy,
    x: G.bobber.x, y: 470, len: 92 + rolled.kg * 26, dir: -1,
    dist: 1, stamina: 1, running: false, runT: 1 + rng() * 1.6, vx: 0,
  };
  G.tension = 0.25;
  setMode('fight', 'HOLD Space to reel. Release when it runs!');
  sfx.hook();
  toast('Hooked: ' + sp.name + ' — ' + rolled.kg.toFixed(1) + ' kg!');
}
function landFish() {
  const f = G.hooked;
  const entry = {
    sp: f.sp, kg: f.kg, shells: f.shells, trophy: f.trophy,
    spotName: spotName(G.spot),
  };
  G.log.push(entry);
  G.caught += 1;
  G.shells += f.shells;
  G.earned += f.shells;
  if (!G.best || f.shells > G.best.shells) G.best = entry;
  G.lastCatch = entry;
  G.hooked = null; G.tension = 0; G.panel = 'log';
  setMode('landed', 'Caught! Press SPACE to cast again, B for the shop');
  sfx.landed(); setTimeout(() => sfx.coin(), 260);
}
function loseFish(why) {
  G.hooked = null; G.tension = 0;
  setMode('idle', 'Hold SPACE to charge your next cast');
  toast(why);
  sfx.snap();
}
function buyGear(item) {
  if (G.gear[item.id]) { toast(item.name + ' — already yours.'); return; }
  if (G.shells < item.price) {
    toast('Not enough shells — need ' + item.price + ', have ' + G.shells + '.');
    sfx.denied(); return;
  }
  G.shells -= item.price;
  G.gear[item.id] = true;
  toast('Bought: ' + item.name + ' (−' + item.price + ' shells)');
  sfx.coin();
}

// ---------- the fight: read the fish, don't mash ----------
// Tuned by playing it headlessly end to end: a first-evening player who
// reels only in the rests lands a channel fish in about fifteen seconds,
// and one who holds Space through every run snaps the line — which is
// exactly the lesson the tension meter is there to teach.
function updateFight(dt) {
  const f = G.hooked;
  if (!f) return;
  f.runT -= dt;
  if (f.runT <= 0) {
    f.running = !f.running;
    // strong fish run longer and rest shorter; tired fish barely argue
    const vigour = f.sp.fight * (0.35 + f.stamina * 0.65);
    f.runT = f.running ? 0.7 + rng() * 1.1 * vigour : 1.1 + rng() * 1.4 * (1 - vigour * 0.5);
    if (f.running) sfx.strain();
  }
  const lineLimit = G.gear.line ? 1.45 : 1.0;
  if (G.reeling) {
    const reelRate = (G.gear.rod ? 0.30 : 0.22) * (1.15 - f.sp.fight * 0.45);
    if (f.running) {
      // reeling into a run: tension screams, distance barely moves
      G.tension += dt * (0.55 + f.sp.fight * 0.5) / lineLimit;
      f.dist -= dt * reelRate * 0.25;
    } else {
      G.tension += dt * 0.16 / lineLimit;
      f.dist -= dt * reelRate;
      f.stamina -= dt * 0.16;
    }
    if (Math.random() < dt * 9) sfx.reelTick();
  } else {
    G.tension -= dt * 0.55;
    if (f.running) { f.dist += dt * 0.10 * f.sp.fight; f.stamina -= dt * 0.10; }
    else f.stamina -= dt * 0.03;
  }
  // steering against the run keeps the line angle kind
  const swimDir = f.running ? 1 : -0.4;
  f.vx += (swimDir * 46 * f.sp.fight - f.vx) * dt * 1.6;
  f.x += (f.vx + G.steer * 90) * dt;
  f.x = Math.max(360, Math.min(845, f.x));
  f.dir = f.vx > 12 ? 1 : -1;
  f.y = 468 + Math.sin(performance.now() / 160) * 7 - (1 - f.dist) * 16;
  G.tension = Math.max(0, G.tension);
  if (G.tension >= 1) {
    loseFish('💥 The line snapped! Release SPACE when it runs.');
    return;
  }
  if (f.dist <= 0.04 || f.stamina <= 0) landFish();
  else if (f.dist > 1.25) loseFish('It shook the hook in deep water. So close!');
}

// ---------- per-frame update ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  G.modeT += dt;
  if (G.toastT > 0) G.toastT -= dt;

  // A staged screenshot (?shot=) holds its pose: the water still moves,
  // but the clock and the fight wait for the camera.
  const staged = Boolean(params.get('shot'));
  if (staged) { drawScene(ctx, G, t); requestAnimationFrame(frame); return; }

  // ambient fish drift
  G.ambient.forEach((a) => {
    a.x += a.dir * dt * 16;
    if (a.x > 900) { a.x = -40; }
    if (a.x < -60) { a.x = 880; }
  });

  // the evening clock: fishing time passes, ledger time doesn't
  if (['idle', 'charge', 'cast', 'wait', 'bite', 'fight'].includes(G.mode)) {
    G.clock += dt * 1.15; // ~4 real minutes an evening
    if (G.clock >= DAY_MINUTES && G.mode !== 'fight') {
      setMode('dayover', 'Press R to fish tomorrow');
      sfx.bell();
    }
  }

  if (G.mode === 'charge') {
    G.power += G.powerDir * dt * 1.15;
    if (G.power >= 1) { G.power = 1; G.powerDir = -1; }
    if (G.power <= 0) { G.power = 0; G.powerDir = 1; }
  } else if (G.mode === 'cast') {
    G.castT += dt * 1.7;
    if (G.castT >= 1) landBobber();
  } else if (G.mode === 'wait') {
    G.waitT -= dt;
    if (G.waitT < 0.9 && G.nibble === 0) { G.nibble = 1; sfx.nibble(); }
    if (G.waitT <= 0) startBite();
  } else if (G.mode === 'bite') {
    G.biteT -= dt;
    if (G.biteT <= 0) {
      setMode('idle', 'It stole the bait. Hold SPACE to cast again');
      toast('Too slow — the fish took the ' + G.bait + ' and left.');
    }
  } else if (G.mode === 'fight') {
    updateFight(dt);
  } else if (G.mode === 'landed' && G.modeT > 4.5) {
    setMode('idle', 'Hold SPACE to charge your next cast');
  }

  drawScene(ctx, G, t);
  requestAnimationFrame(frame);
}

// ---------- input: keyboard and mouse, both first-class ----------
let spaceHeld = false;
function pressAction() {
  if (G.mode === 'title') { startEvening(); return; }
  if (G.mode === 'dayover') { startEvening(); return; }
  if (G.mode === 'idle' || G.mode === 'landed') beginCharge();
  else if (G.mode === 'bite') hookFish();
  else if (G.mode === 'fight') G.reeling = true;
}
function releaseAction() {
  if (G.mode === 'charge') releaseCast();
  G.reeling = false;
}

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (e.code === 'Space') {
    e.preventDefault();
    if (!spaceHeld) { spaceHeld = true; pressAction(); }
    return;
  }
  if (k === 'arrowleft') { G.steer = -1; return; }
  if (k === 'arrowright') { G.steer = 1; return; }
  const spot = SPOTS.find((s) => s.key.toLowerCase() === k);
  if (spot && (G.mode === 'idle' || G.mode === 'landed')) {
    G.spot = spot.id;
    toast('Spot: ' + spot.name + ' — ' + spot.blurb);
    return;
  }
  const bait = BAITS.find((b) => b.key === k);
  if (bait) {
    if (bait.id === 'lure' && !G.gear.lure) {
      toast('Brass Lure is locked — buy it in the shop (B), 40 shells.');
      sfx.denied();
    } else {
      G.bait = bait.id;
      toast('Bait: ' + bait.name + ' — ' + bait.blurb);
    }
    return;
  }
  if (k === 'l') G.panel = 'log';
  else if (k === 'b') G.panel = 'shop';
  else if (k === 'm') toast(toggleMute() ? 'Sound off.' : 'Sound on.');
  else if (k === 'r' && G.mode === 'dayover') startEvening();
  else if (['4', '5', '6', '7'].includes(k)) buyGear(GEAR[Number(k) - 4]);
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') { spaceHeld = false; releaseAction(); }
  if (e.key === 'ArrowLeft' && G.steer < 0) G.steer = 0;
  if (e.key === 'ArrowRight' && G.steer > 0) G.steer = 0;
});

function canvasPos(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (W / rect.width),
    y: (e.clientY - rect.top) * (H / rect.height),
  };
}
canvas.addEventListener('mousedown', (e) => {
  const p = canvasPos(e);
  // ledger tabs + shop rows are clickable; the water is the cast button
  if (p.x > 896 && p.y > 88 && p.y < 124) {
    G.panel = p.x < 1080 ? 'log' : 'shop';
    return;
  }
  if (G.panel === 'shop' && p.x > 896) {
    GEAR.forEach((item, i) => {
      const y = 196 + i * 104;
      if (p.y > y && p.y < y + 92) buyGear(item);
    });
    return;
  }
  if (p.x < 884 && p.y > 452 && (G.mode === 'idle' || G.mode === 'landed')) {
    // clicking a marked spot walks Sinta's cast there
    const spotsX = [205, 520, 770];
    let nearest = 0;
    spotsX.forEach((sx, i) => { if (Math.abs(p.x - sx) < Math.abs(p.x - spotsX[nearest])) nearest = i; });
    if (Math.abs(p.x - spotsX[nearest]) < 130) {
      G.spot = SPOTS[nearest].id;
      toast('Spot: ' + SPOTS[nearest].name + ' — ' + SPOTS[nearest].blurb);
      return;
    }
  }
  pressAction();
});
window.addEventListener('mouseup', releaseAction);

// ---------- screenshot staging (?shot=…) ----------
// Real renders of the real game, posed mid-evening so each frame shows
// the whole loop: water, line, fish, counted catch, ledger.
function stageShot(name) {
  startEvening();
  const preset = [
    { sp: SPECIES[2], kg: 1.8, shells: 21, trophy: false, spotName: 'Mangrove Roots' },
    { sp: SPECIES[4], kg: 2.9, shells: 33, trophy: false, spotName: 'Lantern Channel' },
    { sp: SPECIES[5], kg: 2.4, shells: 31, trophy: false, spotName: 'Lantern Channel' },
  ];
  G.log = preset.slice();
  G.caught = 3; G.earned = 85; G.shells = 25 + 85;
  G.best = preset[1];
  if (name === 'fight') {
    G.clock = 185; // sunset slack
    G.spot = 'channel'; G.bait = 'lure'; G.gear.lure = true;
    const sp = SPECIES[5]; // barramundi, mid-jump argument
    G.hooked = {
      sp, kg: 2.8, shells: 38, trophy: false, x: 668, y: 452,
      len: 165, dir: 1, dist: 0.45, stamina: 0.55,
      running: true, runT: 99, vx: 30,
    };
    G.tension = 0.72; G.reeling = false;
    setMode('fight', 'IT RUNS — release SPACE, let it tire!');
    G.toast = ''; G.toastT = 0;
  } else if (name === 'bite') {
    G.clock = 130; G.spot = 'channel'; G.bait = 'shrimp';
    G.bobber = { x: 572, y: 492 };
    setMode('bite', 'BITE! Press SPACE now to hook it!');
    G.biteT = 99; G.toast = ''; G.toastT = 0;
  } else if (name === 'landed') {
    G.clock = 205; G.spot = 'tide'; G.bait = 'lure'; G.gear.lure = true;
    const entry = { sp: SPECIES[7], kg: 3.9, shells: 52, trophy: true, spotName: 'Open Tide' };
    G.log.push(entry); G.caught = 4; G.earned = 137; G.shells = 25 + 137;
    G.best = entry; G.lastCatch = entry;
    setMode('landed', 'Caught! Press SPACE to cast again, B for the shop');
    G.modeT = 1; G.toast = ''; G.toastT = 0;
  } else if (name === 'shop') {
    G.clock = 215; G.panel = 'shop'; G.gear.rod = true;
    setMode('idle', 'Spend shells in the shop, then cast again');
    G.toast = ''; G.toastT = 0;
  }
}

const shot = params.get('shot');
if (shot) stageShot(shot);
window.__pasang = G; // headless playtests peek here; harmless in play
requestAnimationFrame(frame);
