// ===== Play: rooms, player movement, targeting, actions =====
const DIRV = [[0, 1], [0, -1], [-1, 0], [1, 0]];
const WALLH = 176;
const ROOMS = {
  hall: { id: 'hall', w: 9, h: 6, wall: 'wplaid', floor: 'fparquet', song: 'store', staff: 'juniper', sx: 4, sy: 1, name: 'Cove Hall',
    fix: [{ k: 'counter', x: 2, y: 2, w: 5, h: 1 }, { k: 'zone', x: 2, y: 0, w: 5, h: 2 }, { k: 'bench', x: 7, y: 4, w: 2, h: 1 }, { k: 'plant', x: 0, y: 0, w: 1, h: 1 }, { k: 'plant', x: 8, y: 0, w: 1, h: 1 }, { k: 'board', x: 0, y: 3, w: 1, h: 1 }, { k: 'sofa', x: 0, y: 5, w: 1, h: 1 }] },
  store: { id: 'store', w: 9, h: 6, wall: 'wstripe', floor: 'fcheck', song: 'store', staff: 'bramble', sx: 4, sy: 1, name: 'Bramble & Co.',
    fix: [{ k: 'counter', x: 2, y: 2, w: 5, h: 1 }, { k: 'zone', x: 2, y: 0, w: 5, h: 2 }, { k: 'display', x: 0, y: 3, w: 2, h: 2 }, { k: 'rack', x: 7, y: 3, w: 2, h: 2 }, { k: 'plant', x: 0, y: 0, w: 1, h: 1 }, { k: 'plant', x: 8, y: 0, w: 1, h: 1 }] },
  museum: { id: 'museum', w: 15, h: 9, wall: 'wbrick', floor: 'fparquet', song: 'museum', staff: 'pemberton', sx: 7, sy: 1, name: 'Museum',
    fix: [{ k: 'counter', x: 6, y: 2, w: 3, h: 1 }, { k: 'zone', x: 6, y: 0, w: 3, h: 2 }, { k: 'aquarium', x: 0, y: 3, w: 4, h: 5 }, { k: 'terrarium', x: 11, y: 3, w: 4, h: 5 }, { k: 'fossils', x: 5, y: 4, w: 5, h: 3 }, { k: 'plant', x: 0, y: 0, w: 1, h: 1 }, { k: 'plant', x: 14, y: 0, w: 1, h: 1 }] },
};
const HOME_SIZES = [[6, 5], [8, 6], [10, 7], [12, 8], [14, 9], [16, 10]];
const VROOM = {};
function vRoom(v) {
  if (VROOM[v.id]) return VROOM[v.id];
  const w = 6, h = 5, items = [], occ = new Uint8Array(w * h), dX = w >> 1;
  const fits = (x, y, fw, fh) => { if (x < 0 || y < 0 || x + fw > w || y + fh > h) return false; for (let yy = y; yy < y + fh; yy++) for (let xx = x; xx < x + fw; xx++) if (occ[yy * w + xx] || (xx === dX && yy >= h - 2)) return false; return true; };
  const rugs = v.home.items.filter(id => IT[id] && IT[id].floor), rest = v.home.items.filter(id => IT[id] && !IT[id].floor).sort((a, b) => IT[b].w * IT[b].h - IT[a].w * IT[a].h);
  for (const id of rugs) items.push({ id, x: 2, y: 2 });
  for (const id of rest) {
    const f = IT[id]; let done = false;
    const order = [];
    for (let x = 0; x < w; x++) order.push([x, 0]);
    for (let y = 1; y < h; y++) { order.push([0, y]); order.push([w - f.w, y]); }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) order.push([x, y]);
    for (const [x, y] of order) if (fits(x, y, f.w, f.h)) { items.push({ id, x, y }); for (let yy = y; yy < y + f.h; yy++) for (let xx = x; xx < x + f.w; xx++) occ[yy * w + xx] = 1; done = true; break; }
  }
  return (VROOM[v.id] = { id: 'v_' + v.id, w, h, wall: v.home.wall, floor: v.home.floor, song: 'home', vid: v.id, fix: [], items, name: v.name + '\'s house' });
}
function roomDef(id) {
  if (id === 'home') { const [w, h] = HOME_SIZES[S.houseLv] || HOME_SIZES[0]; return { id, w, h, wall: S.home.wall, floor: S.home.floor, song: 'home', home: true, items: S.home.items, name: 'Your house', fix: [{ k: 'chest', x: 0, y: 0, w: 1, h: 1 }, { k: 'bench', x: w - 2, y: 0, w: 2, h: 1 }] }; }
  if (id.startsWith('v_')) return vRoom(VILL.find(v => 'v_' + v.id === id));
  return ROOMS[id];
}
function buildRoomSolid() {
  const rd = G.rd; if (!rd) return;
  const sol = new Uint8Array(rd.w * rd.h);
  for (const f of rd.fix) for (let y = f.y; y < f.y + f.h; y++) for (let x = f.x; x < f.x + f.w; x++) if (x >= 0 && y >= 0 && x < rd.w && y < rd.h) sol[y * rd.w + x] = 1;
  for (const it of rd.items || []) { const f = IT[it.id]; if (!f || f.floor) continue; const [iw, ih] = itemWH(it); for (let y = it.y; y < it.y + ih; y++) for (let x = it.x; x < it.x + iw; x++) if (x < rd.w && y < rd.h) sol[y * rd.w + x] = 2; }
  G.rsol = sol;
}
function fixAt(tx, ty) { if (!G.rd) return null; for (const f of G.rd.fix) if (tx >= f.x && ty >= f.y && tx < f.x + f.w && ty < f.y + f.h) return f; return null; }
function furnAt(tx, ty) { if (!G.rd || !G.rd.items) return null; let best = null; for (const it of G.rd.items) { const f = IT[it.id], [iw, ih] = itemWH(it); if (f && tx >= it.x && ty >= it.y && tx < it.x + iw && ty < it.y + ih) { if (!best || IT[best.id].floor) best = it; } } return best; }

// ---- collision ----
function tileSolid(tx, ty) {
  if (G.room === 'out') return G.swimSolid ? !seaTile(tx, ty) : !walkable(tx, ty);
  const rd = G.rd, dX = rd.w >> 1;
  if (ty === rd.h && tx === dX) return false;
  if (tx < 0 || ty < 0 || tx >= rd.w || ty >= rd.h) return true;
  return G.rsol[ty * rd.w + tx] > 0;
}
const PR = 19, PRY = 11;
function boxFree(x, y) {
  for (const [ox, oy] of [[-PR, -PRY], [PR, -PRY], [-PR, PRY], [PR, PRY]]) if (tileSolid(Math.floor((x + ox) / TS), Math.floor((y + oy) / TS))) return false;
  return true;
}
function playerTile() { return [Math.floor(G.p.x / TS), Math.floor((G.p.y - 4) / TS)]; }
function frontTile() { const p = G.p, [dx, dy] = DIRV[p.dir]; return [Math.floor((p.x + dx * TS * 0.66) / TS), Math.floor((p.y - 4 + dy * TS * 0.66) / TS)]; }
function frontPt(d) { const p = G.p, [dx, dy] = DIRV[p.dir]; return [p.x + dx * d, p.y + dy * d * 0.8]; }

function newPlayer(x, y, dir) { return { x, y, dir: dir || 0, walk: -1, step: 0, act: null, sit: null, hold: null, swollen: false, push: 0, blink: 0, idle: 0 }; }
function playerChar() { return { kind: 'human', skin: S.skin, hair: S.hair, hairCol: S.hairCol, eyes: S.eyes, top: S.top, hat: S.hat, specs: S.specs }; }

function surfaceAt(tx, ty) {
  if (G.room !== 'out') return 'floor';
  if (G.p && G.p.swim) return 'water';
  const t = ter(tx, ty);
  if (t === T_SAND) return 'sand'; if (t === T_BRIDGE || t === T_PIER) return 'wood'; if (t === T_PATH || t === T_DIRT || t === T_BRICK) return 'path';
  if (PAL.snow) return 'snow';
  return 'grass';
}

function movePlayer(dt) {
  const p = G.p;
  let mx = inp.mx, my = inp.my; const m = Math.hypot(mx, my);
  if (p.dive) { p.walk = -1; return; }
  if (m < 0.2) { p.walk = -1; p.push = 0; p.idle += dt; return; }
  p.idle = 0;
  if (Math.abs(mx) > Math.abs(my) * 1.05) p.dir = mx < 0 ? 2 : 3; else p.dir = my < 0 ? 1 : 0;
  if (!p.swim) pushSnow();
  const creep = G.netHold, run = inp.held.B && !creep;
  const spd = (creep ? 80 : run ? 410 : 235) * Math.min(1, m) * (p.energyT > 0 && !creep ? (run ? 1.25 : 1.12) : 1) * (p.swim ? 0.6 : 1);
  G.swimSolid = !!p.swim;
  const vx = mx / Math.max(m, 0.001) * spd, vy = my / Math.max(m, 0.001) * spd;
  const ox = p.x, oy = p.y;
  // x axis with corner nudge
  let nx = p.x + vx * dt;
  if (boxFree(nx, p.y)) p.x = nx;
  else if (Math.abs(vy) < Math.abs(vx) * 0.5) nudge(p, 'y', Math.sign(vx));
  let ny = p.y + vy * dt;
  if (boxFree(p.x, ny)) p.y = ny;
  else if (Math.abs(vx) < Math.abs(vy) * 0.5) nudge(p, 'x', Math.sign(vy));
  G.swimSolid = false;
  // characters are solid
  for (const n of G.npcs) {
    if (n.hidden) continue;
    const d = dist(p.x, p.y, n.x, n.y);
    if (d < 40 && d > 0.01) { const k = (40 - d) / d, tx = p.x + (p.x - n.x) * k, ty = p.y + (p.y - n.y) * k; if (boxFree(tx, ty)) { p.x = tx; p.y = ty; } }
  }
  const moved = dist(ox, oy, p.x, p.y);
  if (moved > 0.3) {
    const prev = p.walk < 0 ? 0 : p.walk;
    p.walk = prev + moved / (run ? 150 : 110);
    if (Math.floor(p.walk * 2) !== Math.floor(prev * 2)) { const [tx, ty] = playerTile(); footstep(surfaceAt(tx, ty), run); if (run && G.room === 'out' && Math.random() < 0.5) G.parts.push({ x: p.x - DIRV[p.dir][0] * 14, y: p.y, z: 2, vx: 0, vy: 0, vz: 40, life: 0, max: 0.4, kind: 'dot', col: surfaceAt(tx, ty) === 'sand' ? '#e8d098' : 'rgba(230,240,210,0.7)', sz: 7, rot: 0 }); }
    p.push = 0;
  } else {
    p.walk = -1;
    p.push += dt;
  }
  // doors
  if (G.room === 'out' && p.dir === 1 && p.push > 0.12) { const [fx, fy] = frontTile(); const b = doorAt(fx, fy); if (b) { p.push = -1; tryEnter(b); } }
  if (G.room !== 'out' && p.y > G.rd.h * TS + 12) exitRoom();
}
function nudge(p, axis, s) {
  // slide around corners: try moving perpendicular toward a free lane
  for (const d of [1, -1]) {
    for (let k = 4; k <= 30; k += 4) {
      const tx = axis === 'y' ? p.x + s * 6 : p.x + d * k, ty = axis === 'y' ? p.y + d * k : p.y + s * 6;
      if (boxFree(tx, ty)) { if (axis === 'y') { if (boxFree(p.x, p.y + d * 3)) p.y += d * 3; } else { if (boxFree(p.x + d * 3, p.y)) p.x += d * 3; } return; }
    }
  }
}
function doorAt(tx, ty) { for (const b of BUILD) if (b.dx === tx && b.dy === ty) return b; return null; }

// ---- rooms ----
function tryEnter(b) {
  if (G.trans) return;
  if (b.id === 'store' && !storeOpen()) { sfx('error'); toast('Bramble & Co. is closed. It opens 8 AM to 10 PM.', 'info'); return; }
  if (b.kind === 'vhouse' && lotState(b)) { sfx('back'); toast(lotState(b) === 'sold' ? 'SOLD! Someone new moves in here tomorrow.' : 'An empty lot. Maybe a visitor in the plaza will want to live here someday!', 'info'); return; }
  if (b.kind === 'vhouse') {
    const v = VILL.find(x => x.id === b.vid), st = villWhere(v);
    if (st === 'sleep') { sfx('back'); toast('Shh... ' + v.name + ' is fast asleep. Zzz...', 'info'); return; }
    if (st === 'out') { sfx('back'); toast('Knock knock... ' + v.name + ' isn\'t home right now.', 'info'); return; }
  }
  sfx('door');
  transition(() => { const rd = roomDef(b.id); setRoom(b.id, ((rd.w >> 1) + 0.5) * TS, (rd.h - 0.3) * TS, 1); });
}
function exitRoom() {
  if (G.trans) return;
  const b = BLD[G.room]; sfx('door');
  transition(() => setRoom('out', (b.dx + 0.5) * TS, (b.dy + 1) * TS + 46, 0));
}
function transition(fn) { G.trans = { t: 0, fn, done: false }; }
function updateTrans(dt) {
  const tr = G.trans; if (!tr) return;
  tr.t += dt;
  if (!tr.done && tr.t >= 0.25) { tr.done = true; try { tr.fn(); } catch (e) { console.error(e); } }
  if (tr.t >= 0.55) G.trans = null;
}
function transAlpha() { const tr = G.trans; if (!tr) return 0; return tr.t < 0.25 ? tr.t / 0.25 : 1 - (tr.t - 0.25) / 0.3; }
function setRoom(id, x, y, dir) {
  G.room = id; G.rd = id === 'out' ? null : roomDef(id);
  if (G.rd) buildRoomSolid();
  if (x == null || y == null) { if (G.rd) { x = ((G.rd.w >> 1) + 0.5) * TS; y = (G.rd.h - 0.3) * TS; } else { x = 28.5 * TS; y = 34 * TS; } }
  if (!(dir >= 0 && dir <= 3)) dir = G.rd ? 1 : 0;
  G.p.x = x; G.p.y = y; G.p.dir = dir; G.p.walk = -1; G.p.act = null; G.p.sit = null; G.p.swim = false; G.p.dive = null; G.p.react = null; G.p.emote = null;
  G.bugs = []; G.fish = []; G.bobber = null; G.wasps = null; G.parts = []; G.place = null; G.netHold = false;
  refreshNpcs(true); snapCam();
  G.locT = 3; G.locName = id === 'out' ? 'Acorn Cove' : (G.rd && G.rd.name) || '';
  saveGame(true);
}
function snapCam() { updateCam(1, true); }
function updateCam(dt, snap) {
  const p = G.p;
  let tx, ty;
  if (G.room === 'out') {
    tx = clamp(p.x - W / 2, 0, MW * TS - W); ty = clamp(p.y - 40 - H / 2, 0, MH * TS - H);
  } else {
    const rd = G.rd, rw = rd.w * TS, rh = rd.h * TS + WALLH;
    tx = rw <= W - 80 ? rw / 2 - W / 2 : clamp(p.x - W / 2, -40, rw - W + 40);
    ty = rh <= H - 120 ? (rd.h * TS - WALLH) / 2 - H / 2 + 34 : clamp(p.y - H / 2, -WALLH - 60, rd.h * TS - H + 80);
  }
  if (snap) { G.cam.x = tx; G.cam.y = ty; return; }
  const k = 1 - Math.exp(-dt * 7);
  G.cam.x += (tx - G.cam.x) * k; G.cam.y += (ty - G.cam.y) * k;
}

// ---- actions ----
function startAct(k, dur, mid, opt) { G.p.act = Object.assign({ k, t: 0, dur, mid, fired: false }, opt || {}); }
function updateAct(dt) {
  const a = G.p.act; if (!a) return;
  a.t += dt;
  if (!a.fired && a.t >= a.dur * (a.at || 0.5)) { a.fired = true; try { a.mid && a.mid(); } catch (e) { console.error(e); } }
  if (a.t >= a.dur) G.p.act = null;
}
function actSwing() { const a = G.p.act; if (!a) return 0; const k = a.t / a.dur; return Math.sin(k * Math.PI) * (a.k === 'dig' ? 1.4 : a.k === 'chop' ? 1.2 : 1); }

// what's in front: used for prompts and A presses
function aTarget() {
  if (G.room !== 'out') return roomTarget();
  if (G.p.swim) return G.p.dive ? null : swimTarget();
  const n = npcInFront(); if (n) return { k: 'talk', n, label: 'Talk to ' + n.name };
  const [px, py] = playerTile(), own = objAt(px, py);
  if (own && own.t === 'item') return { k: 'pick', o: own, label: 'Pick up ' + ((IT[own.id] || {}).name || 'item') };
  const [x, y] = frontTile(), o = objAt(x, y);
  if (o) {
    if (o.t === 'item') return { k: 'pick', o, label: 'Pick up ' + ((IT[o.id] || {}).name || 'item') };
    if (o.t === 'weed') return { k: 'weed', o, label: 'Pull weeds' };
    if (o.t === 'flower' && o.st >= 3) return { k: 'flower', o, label: 'Pick flower' };
    if (o.t === 'tree' && o.st >= 3) return { k: 'shake', o, label: 'Shake tree' };
    if (o.t === 'furn') return { k: 'ofurn', o, label: (IT[o.id] || {}).name || 'furniture' };
    if (o.t === 'snowman') return { k: 'snowman', o, label: 'Talk to ' + o.name };
    if (o.t === 'snowball') return { k: 'snowball', o, label: 'Look at the snowball' };
  }
  const pr = PROPAT[y * MW + x];
  if (pr) {
    if (pr.t === 'board') return { k: 'board', label: 'Read the notice board' };
    if (pr.t === 'mailbox') return { k: 'mail', label: 'Check mail' };
    if (pr.t === 'sellbox') return { k: 'sellbox', label: 'Use the sell box' };
    if (pr.t === 'bench') return { k: 'sit', label: 'Sit' };
    if (pr.t === 'sign') return { k: 'sign', label: 'Read sign' };
    if (pr.t === 'oak') return { k: 'oak', label: 'Look at the great oak' };
  }
  if (petInFront()) return { k: 'pet', label: 'Pet ' + S.pet.name };
  const b = doorAt(x, y); if (b) return { k: 'door', b, label: lotState(b) ? 'Read the sign' : 'Go inside ' + b.name };
  if (G.star && G.star.t < 1.2 && !G.star.wished) return { k: 'wish', label: 'Make a wish!' };
  return swimInTarget();
}
function roomTarget() {
  const n = npcInFront(); if (n) return { k: 'talk', n, label: 'Talk to ' + n.name };
  if (petInFront()) return { k: 'pet', label: 'Pet ' + S.pet.name };
  const [x, y] = frontTile(); const f = fixAt(x, y);
  if (f) {
    if (f.k === 'counter' || f.k === 'zone') { const st = G.npcs.find(n => n.staff); if (st) return { k: 'talk', n: st, label: 'Talk to ' + st.name }; }
    if (f.k === 'bench') return { k: 'craft', label: 'Craft at workbench' };
    if (f.k === 'chest') return { k: 'storage', label: 'Open storage' };
    if (f.k === 'display' || f.k === 'rack') return { k: 'shop', label: 'Browse' };
    if (f.k === 'aquarium') return { k: 'exhibit', cat: 'fish', label: 'Look at the fish' };
    if (f.k === 'terrarium') return { k: 'exhibit', cat: 'bug', label: 'Look at the bugs' };
    if (f.k === 'fossils') return { k: 'exhibit', cat: 'fossil', label: 'Look at the fossils' };
    if (f.k === 'board') return { k: 'board', label: 'Read the notice board' };
    if (f.k === 'sofa') return { k: 'sit', label: 'Sit' };
  }
  { const sf = furnAt(x, y), use = sf && furnUse(IT[sf.id]); if (use && G.room !== 'home') return { k: 'fsit', it: sf, tx: x, ty: y, label: use === 'lie' ? 'Lie down' : 'Sit' }; }
  const it = furnAt(x, y) || (() => { const [px, py] = playerTile(); return furnAt(px, py); })();
  if (it) return { k: 'rfurn', it, label: IT[it.id].name };
  return null;
}
function npcInFront() {
  const [fx, fy] = frontPt(58); let best = null, bd = 66;
  for (const n of G.npcs) { if (n.hidden || n.noTalk) continue; const d = dist(fx, fy, n.x, n.y); if (d < bd) { bd = d; best = n; } }
  return best;
}
function xLabel() {
  if (G.p.swim) return null;
  const k = eqKind(); if (!k) return null;
  const [x, y] = frontTile(); const o = G.room === 'out' ? objAt(x, y) : null;
  if (k === 'net') return G.netHold ? 'Release to swing' : 'Swing net (hold to sneak)';
  if (k === 'rod') return G.bobber ? (G.bobber.st === 'bite' ? 'REEL IN!' : 'Reel in') : (castSpot() ? 'Cast line' : null);
  if (k === 'shovel') return o && o.t === 'crack' && !o.hidden ? 'Dig up' : o && o.t === 'rock' ? 'Hit rock' : o && o.t === 'hole' ? 'Fill hole' : o && o.t === 'tree' && o.st <= 2 ? 'Dig up tree' : G.room === 'out' ? 'Dig' : null;
  if (k === 'axe') return o && o.t === 'tree' ? 'Chop' : o && o.t === 'rock' ? 'Hit rock' : null;
  if (k === 'can') return 'Water';
  if (k === 'sling') return G.room === 'out' ? 'Shoot' : null;
  if (k === 'path') return G.room === 'out' ? pathLabel() : null;
  return null;
}

function pressA() {
  if (G.p.act || G.trans) return;
  const tg = aTarget(); if (!tg) return;
  const p = G.p;
  switch (tg.k) {
    case 'talk': run(() => talkTo(tg.n)); break;
    case 'pick': startAct('pick', 0.28, () => pickUp(tg.o)); break;
    case 'weed': startAct('pick', 0.3, () => { setObj(tg.o.x, tg.o.y, null); sfx('weed'); burst((tg.o.x + 0.5) * TS, (tg.o.y + 0.7) * TS, 'leaf', 6, '#6ab04a'); stat('weed'); giveItem('weeds', 1); }); break;
    case 'flower': startAct('pick', 0.3, () => { const o = tg.o; if (!canFit(o.col + o.sp)) { sfx('error'); toast('Your pockets are full!'); return; } setObj(o.x, o.y, null); sfx('pickup'); giveItem(o.col + o.sp, 1); burst((o.x + 0.5) * TS, (o.y + 0.5) * TS, 'sparkle', 4, FCOL[o.col]); }); break;
    case 'shake': startAct('shake', 0.55, () => shakeTree(tg.o), { at: 0.2 }); break;
    case 'ofurn': run(() => outdoorFurn(tg.o)); break;
    case 'board': run(() => readBoard()); break;
    case 'mail': run(() => openMail()); break;
    case 'sellbox': run(() => sellFlow(true)); break;
    case 'sit': sitDown(); break;
    case 'fsit': sitOn(tg.it, tg.tx, tg.ty, G.room === 'out'); break;
    case 'sign': run(() => say('', 'BEACH this way! Shells wash up every morning. Watch for message bottles by the waves!')); break;
    case 'oak': run(() => say('', 'The great oak of Acorn Cove. They say it was here long before anyone else. It hums softly in the wind.')); break;
    case 'door': tryEnter(tg.b); break;
    case 'wish': makeWish(); break;
    case 'craft': run(() => craftMenu()); break;
    case 'storage': run(() => storageMenu()); break;
    case 'shop': { const st = G.npcs.find(n => n.staff); if (st) run(() => shopBuy()); break; }
    case 'exhibit': run(() => exhibitInfo(tg.cat)); break;
    case 'rfurn': run(() => roomFurn(tg.it)); break;
    case 'pet': petPet(); break;
    case 'snowman': run(() => snowmanTalk(tg.o)); break;
    case 'snowball': run(() => snowballTalk(tg.o)); break;
    case 'swimin': swimIn(); break;
    case 'swimout': swimOut(); break;
    case 'dive': startDive(); break;
  }
}
function sitDown() { const p = G.p, [x, y] = frontTile(); p.sit = { x: p.x, y: p.y }; p.x = (x + 0.5) * TS; p.y = (y + 0.75) * TS; p.dir = 0; sfx('hop'); }
function standUp() { const p = G.p; if (!p.sit) return; p.x = p.sit.x; p.y = p.sit.y; p.sit = null; sfx('hop'); }

function pickUp(o) {
  const it = IT[o.id];
  if (!canFit(o.id, o.n || 1)) { sfx('error'); toast('Your pockets are full!'); return; }
  setObj(o.x, o.y, null); addItem(o.id, o.n || 1);
  sfx(it.cat === 'shell' ? 'shell' : 'pickup');
  if (it.cat === 'shell') stat('shell'); if (it.cat === 'mush') stat('mush');
  floatFx(G.p.x, G.p.y - 150, 'sparkle', '#fff8c0');
  if (o.id === 'bottle') toast('A message in a bottle! Open it from your pockets.', 'info');
}
// pop an item out onto a free tile near (x,y)
function popItem(x, y, id, n) {
  const p = playerTile();
  const cand = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const tx = x + dx, ty = y + dy; if (walkable(tx, ty) && !objAt(tx, ty) && !BLK[ty * MW + tx] && ter(tx, ty) !== T_BRIDGE && ter(tx, ty) !== T_PIER && !(tx === p[0] && ty === p[1])) cand.push([tx, ty, dist(tx, ty, p[0], p[1]) + Math.random() * 0.5 + (dy < 0 ? 1 : 0)]); }
  cand.sort((a, b) => a[2] - b[2]);
  const c = cand[0];
  if (c) { setObj(c[0], c[1], { t: 'item', id, n: n || 1 }); burst((c[0] + 0.5) * TS, (c[1] + 0.5) * TS, 'sparkle', 4, '#fff'); return true; }
  giveItem(id, n || 1); return false;
}
function fruitOf(o) { return o.kind === 'palm' ? 'coconut' : o.fr; }
function shakeTree(o) {
  G.shakeTree = { o, t: 0 }; sfx('rustle');
  const bx = (o.x + 0.5) * TS, by = (o.y + 0.9) * TS;
  const lc = o.kind === 'maple' && (FOL === 'fall' || FOL === 'late') ? '#e8702a' : o.kind === 'cherry' && FOL === 'bloom' ? '#ffc0d8' : PAL.lf || '#5aa84a';
  for (let i = 0; i < 8; i++) G.parts.push({ x: bx + (Math.random() - 0.5) * 120, y: by - 10, z: 120 + Math.random() * 80, vx: (Math.random() - 0.5) * 60, vy: 0, vz: -30, life: 0, max: 1.4, kind: 'leaf', col: lc, sz: 8, rot: Math.random() * 6 });
  if (o.st < 4) return;
  stat('shake'); o.shook = (o.shook || 0) + 1;
  if (o.fruit > 0 && fruitOf(o)) { const n = o.fruit; o.fruit = 0; o.fday = 0; for (let i = 0; i < n; i++) popItem(o.x, o.y, fruitOf(o)); sfx('boing'); markDirty(o.x, o.y); return; }
  if (xmasShake(o)) return;
  if (o.drop) {
    const d = o.drop; o.drop = null;
    if (d === 'nest') { startWasps(o); return; }
    if (d === 'bag' || d === 'spider') { G.bugs.push({ id: d === 'bag' ? 'bagworm' : 'spider', loc: 'SH', x: bx + 18, y: by + 2, hx: bx + 18, hy: by, z: 70, t: 0, ph: Math.random() * 6, hang: true, life: 9, flee: 0 }); sfx('pop'); return; }
    if (d === 'pouch') { popItem(o.x, o.y, 'pouch'); sfx('coins'); return; }
    if (d.startsWith('furn:')) { popItem(o.x, o.y, d.slice(5)); sfx('thud'); return; }
  }
  if (o.shook <= 3) {
    const fall = TM.month >= 9 && TM.month <= 11, r = Math.random();
    if (o.kind === 'maple' && fall && r < 0.3) popItem(o.x, o.y, 'mapleleaf');
    else if (o.kind === 'pine' && r < 0.18) popItem(o.x, o.y, 'pinecone');
    else if (o.kind === 'oak' && fall && r < 0.25) popItem(o.x, o.y, 'acornnut');
    else if (o.kind !== 'palm' && r < 0.42) popItem(o.x, o.y, 'branch');
  }
}
function hitRock(o) {
  const p = G.p, [dx, dy] = DIRV[p.dir], k = ok(o.x, o.y);
  sfx('rock'); G.rockHit = { o, t: 0 };
  if (boxFree(p.x - dx * 16, p.y - dy * 16)) { p.x -= dx * 16; p.y -= dy * 16; }
  burst((o.x + 0.5) * TS, (o.y + 0.5) * TS, 'dot', 6, '#c8c8c8');
  const n = S.daily.rockHits[k] || 0;
  if (n >= 8) { floatText('This rock is all tapped out today.'); return; }
  S.daily.rockHits[k] = n + 1; stat('rock');
  if (o.money) { const amt = [100, 200, 400, 800, 1600, 3200, 5000, 8000][n]; S.acorns += amt; sfx('coins'); floatText('+' + fmt(amt) + ' acorns!', '#ffe070'); for (let i = 0; i < 5; i++) floatFx((o.x + 0.5) * TS + (Math.random() - 0.5) * 60, o.y * TS, 'star', '#ffd040'); return; }
  const r = Math.random();
  const id = r < 0.03 && n >= 2 ? 'gold' : r < 0.16 ? 'iron' : r < 0.42 ? 'clay' : 'stone';
  popItem(o.x, o.y, id);
}
function digFront() {
  const [x, y] = frontTile(), o = objAt(x, y), t = ter(x, y);
  const px = (x + 0.5) * TS, py = (y + 0.5) * TS;
  if (treasureDig(x, y)) return;
  if (o) {
    if (o.t === 'rock') { hitRock(o); useTool(); return; }
    if (o.t === 'crack') {
      setObj(x, y, { t: 'hole' }); sfx('dig'); burst(px, py, 'dot', 10, '#8a6a4a'); useTool();
      if (o.k === 'fossil') { stat('fossil'); todo('dig'); giveItem('fossilU', 1); run(() => itemCard('fossilU', 'You dug up a fossil!', 'Bring it to Pemberton at the museum and he\'ll tell you what it is.')); }
      else if (o.k === 'money') { giveItem('pouch', 1); sfx('coins'); run(() => itemCard('pouch', 'You dug up an acorn pouch!', 'Open it from your pockets.')); }
      else if (o.k === 'mole') { gotCritter('molecricket'); }
      return;
    }
    if (o.t === 'hole') { setObj(x, y, null); sfx('dig'); burst(px, py, 'dot', 6, '#8a6a4a'); return; }
    if (o.t === 'tree') {
      if (o.st <= 2) { const id = o.kind === 'palm' ? null : o.fr ? o.fr + 'sap' : o.kind === 'pine' ? 'pinesap' : 'oaksap'; if (id && !canFit(id)) { sfx('error'); toast('Your pockets are full!'); return; } setObj(x, y, null); sfx('dig'); if (id) giveItem(id, 1); toast('You dug up the young tree.'); useTool(); }
      else { sfx('thud'); floatText('Its roots are much too deep.'); }
      return;
    }
    if (o.t === 'flower') { if (!canFit(o.col + o.sp)) { sfx('error'); toast('Your pockets are full!'); return; } setObj(x, y, null); sfx('dig'); giveItem(o.col + o.sp, 1); useTool(); return; }
    if (o.t === 'weed') { setObj(x, y, null); sfx('weed'); stat('weed'); giveItem('weeds', 1); return; }
    if (o.t === 'item') { pickUp(o); return; }
    sfx('thud'); return;
  }
  if ((t === T_GRASS || t === T_SAND || t === T_DIRT) && !BLK[y * MW + x] && !PROPAT[y * MW + x]) { setObj(x, y, { t: 'hole' }); sfx('dig'); burst(px, py, 'dot', 8, t === T_SAND ? '#e0c890' : '#8a6a4a'); useTool(); return; }
  sfx('thud');
}
function chopFront() {
  const [x, y] = frontTile(), o = objAt(x, y);
  if (o && o.t === 'tree') {
    if (o.st < 4) { sfx('thud'); floatText('It\'s too young to chop.'); return; }
    sfx('chop'); G.shakeTree = { o, t: 0, small: true }; useTool();
    if ((o.wood || 0) < 3) { o.wood = (o.wood || 0) + 1; popItem(x, y, Math.random() < 0.12 ? 'branch' : 'wood'); stat('wood'); }
    else floatText('No more wood today. Try another tree!');
    return;
  }
  if (o && o.t === 'rock') { hitRock(o); useTool(); return; }
  sfx('swing');
}
function waterFront() {
  const [x, y] = frontTile(); let n = 0;
  sfx('water');
  const [fx, fy] = frontPt(70);
  for (let i = 0; i < 14; i++) G.parts.push({ x: fx + (Math.random() - 0.5) * 90, y: fy + (Math.random() - 0.5) * 50, z: 40 + Math.random() * 30, vx: 0, vy: 0, vz: -60, life: 0, max: 0.6, kind: 'splash', col: '#fff', sz: 6, rot: 0 });
  if (G.room === 'out') for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const o = objAt(x + dx, y + dy); if (o && o.t === 'flower' && !o.w) { o.w = 1; n++; stat('water'); burst((o.x + 0.5) * TS, (o.y + 0.4) * TS, 'sparkle', 3, '#bfe8ff'); } }
  useTool();
}
function castSpot() {
  if (G.room !== 'out') return null;
  const p = G.p, [dx, dy] = DIRV[p.dir];
  for (const d of [1.7, 1.3, 2.2, 1.0, 2.6]) { const x = p.x + dx * d * TS, y = p.y - 10 + dy * d * TS; const tx = Math.floor(x / TS), ty = Math.floor(y / TS); if (isWater(tx, ty)) return [x, y]; }
  return null;
}
function pressX() {
  if (G.p.act || G.trans || G.p.sit) return;
  if (G.p.swim) { if (!G._swimHint || G.t - G._swimHint > 6) { G._swimHint = G.t; toast('You can\'t use tools while swimming. Press A to dive!', 'info'); } return; }
  const k = eqKind();
  if (!k) { if (!G._noToolHint || G.t - G._noToolHint > 8) { G._noToolHint = G.t; toast('Hold a tool to use X. Press LB or RB to pick one!'); } return; }
  if (k === 'rod') { rodPress(); return; }
  if (G.room !== 'out' && k !== 'net') { sfx('error'); floatText('Not indoors!'); return; }
  if (k === 'path') { layPath(); return; }
  if (k === 'net') { G.netHold = true; return; }
  if (k === 'shovel') startAct('dig', 0.48, digFront, { at: 0.6 });
  else if (k === 'axe') startAct('chop', 0.42, chopFront, { at: 0.55 });
  else if (k === 'can') startAct('water', 0.6, waterFront, { at: 0.4 });
  else if (k === 'sling') startAct('sling', 0.32, fireSling, { at: 0.5 });
}
function releaseX() { if (G.netHold) { G.netHold = false; startAct('net', 0.36, netCatch, { at: 0.5 }); } }
function cycleTool(d) {
  const slots = []; for (let i = 0; i < invSize(); i++) { const s = S.inv[i]; if (s && IT[s.id].cat === 'tool') slots.push(i); }
  if (!slots.length) { sfx('error'); toast('You have no tools. Craft some at a workbench!'); return; }
  const order = [-1].concat(slots); let i = order.indexOf(S.eq); if (i < 0) i = 0;
  S.eq = order[(i + d + order.length) % order.length]; G.netHold = false; if (G.bobber) reelIn(true);
  sfx('select');
}
function floatText(s, col) { G.floats = G.floats || []; G.floats.push({ s, col: col || '#fff', x: G.p.x, y: G.p.y - 170, t: 0 }); }

// planting & placing from pockets
function frontFree(allowSand) { const [x, y] = frontTile(); const o = objAt(x, y); if (o && o.t !== 'hole') return null; if (BLK[y * MW + x]) return null; const t = ter(x, y); if (!(t === T_GRASS || t === T_DIRT || allowSand && t === T_SAND)) return null; return [x, y]; }
function treeRoom(x, y) { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const o = objAt(x + dx, y + dy); if (o && (o.t === 'tree' || o.t === 'rock')) return false; if (!isLandT(ter(x + dx, y + dy)) || BLK[(y + dy) * MW + x + dx] && BLK[(y + dy) * MW + x + dx] === 1) return false; } return true; }
function plantSlot(i) {
  const s = S.inv[i], it = IT[s.id];
  if (G.room !== 'out') { sfx('error'); toast('You can only plant things outside.'); return false; }
  const palm = s.id === 'coconut';
  const f = frontFree(palm); if (!f) { sfx('error'); toast('You can\'t plant that there. Face an open patch of ' + (palm ? 'sand.' : 'grass.')); return false; }
  const [x, y] = f;
  if (palm && ter(x, y) !== T_SAND) { sfx('error'); toast('Coconuts only grow on the beach sand.'); return false; }
  if (it.cat === 'flower') setObj(x, y, { t: 'flower', sp: it.sp, col: it.col, st: 3, w: 0 });
  else if (it.cat === 'seed') setObj(x, y, { t: 'flower', sp: it.sp, col: pick(['red', 'yellow', 'white']), st: 0, w: 0 });
  else {
    if (!treeRoom(x, y)) { sfx('error'); toast('Trees need a little room. Leave a free space all around.'); return false; }
    const kind = palm ? 'palm' : it.cat === 'fruit' ? 'fruit' : s.id === 'pinesap' ? 'pine' : s.id === 'oaksap' ? 'oak' : 'fruit';
    const fr = palm ? 'coconut' : it.cat === 'fruit' ? s.id : it.fruit || null;
    setObj(x, y, { t: 'tree', kind, fr, fruit: 0, st: 0, wood: 0, shook: 0 });
  }
  removeSlot(i, 1); stat('plant'); sfx('plant'); burst((x + 0.5) * TS, (y + 0.6) * TS, 'sparkle', 6, '#c8f0a0');
  return true;
}
function dropSlot(i) {
  const s = S.inv[i];
  if (G.room !== 'out') { sfx('error'); toast('Drop things outside, or put them in storage at home.'); return false; }
  let spot = null; const [fx, fy] = frontTile(), [px, py] = playerTile();
  for (const [x, y] of [[fx, fy], [px, py]]) if (walkable(x, y) && !objAt(x, y) && ter(x, y) !== T_BRIDGE && ter(x, y) !== T_PIER) { spot = [x, y]; break; }
  if (!spot) { sfx('error'); toast('There\'s no room to drop it here.'); return false; }
  setObj(spot[0], spot[1], { t: 'item', id: s.id, n: s.n }); clearSlot(i); sfx('thud'); return true;
}
function placeOutdoor(i) {
  const s = S.inv[i], f = IT[s.id];
  if (f.w > 1 || f.h > 1) { sfx('error'); toast('That\'s too big for outside. Only small pieces fit out here.'); return false; }
  const [x, y] = frontTile();
  if (!walkable(x, y) || objAt(x, y) || BLK[y * MW + x] || ter(x, y) === T_BRIDGE || ter(x, y) === T_PIER || !isLandT(ter(x, y))) { sfx('error'); toast('Face an empty spot to place it.'); return false; }
  setObj(x, y, { t: 'furn', id: s.id }); removeSlot(i, 1); sfx('thud'); stat('decor'); return true;
}
function makeWish() {
  if (!G.star || G.star.wished) return;
  G.star.wished = true; S.wishes = (S.wishes || 0) + 1; stat('wish'); sfx('wish');
  for (let i = 0; i < 10; i++) floatFx(G.p.x + (Math.random() - 0.5) * 80, G.p.y - 120, 'sparkle', pick(['#fff8a0', '#ffd0f0', '#c0e8ff']));
  G.p.wishT = 1.5;
  toast('You made a wish on a shooting star...', 'stamp');
}
