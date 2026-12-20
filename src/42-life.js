// ===== Life: neighbours, staff, bugs, fish, wasps, balloons, shooting stars =====
const SLEEPY = { sleepy: 1, dreamy: 1 };
function villWhere(v) {
  const h = TM.hour, early = SLEEPY[v.pers];
  if (h < 6 || h >= (early ? 21 : 23)) return 'sleep';
  if (h < 7 || h >= (early ? 20 : 22)) return 'home';
  if (isRaining() && (hashStr(v.id + TM.dayKey) % 2 === 0)) return 'home';
  return 'out';
}
function villChar(v) { return Object.assign({ kind: "animal" }, v); }
function staffChar(id) { const s = STAFF[id], c = { kind: 'animal', sp: s.sp, fur: s.fur, fur2: s.fur2, shirt: s.shirt, shirt2: s.shirt2, pers: 'sweet' }; if (id === 'hazel') { c.apron = true; c.hat = IT.chef; } if (id === 'bramble') c.apron = true; if (id === 'wren') c.hat = IT.beret; return c; }
function mkNpc(o) { return Object.assign({ x: 0, y: 0, dir: 0, walk: -1, t: Math.random() * 5, tx: null, ty: null, wait: 1 + Math.random() * 3, emote: null, emT: 0, talk: false, hidden: false, spd: 95 }, o); }
function nearWalk(tx, ty, R) {
  for (let r = 0; r < 6; r++) for (let i = 0; i < 24; i++) { const x = tx + Math.round((R() - 0.5) * 2 * r), y = ty + Math.round((R() - 0.5) * 2 * r); if (walkable(x, y) && !objAt(x, y) && !PROPAT[y * MW + x]) return [x, y]; }
  return [tx, ty];
}
function villAnchor(v, R) {
  const h = BLD['v_' + v.id];
  if (festivalActive() && R() < 0.6) return [PLAZA.x + Math.round((R() - 0.5) * 7), PLAZA.y + Math.round((R() - 0.5) * 6)];
  const r = R();
  if (r < 0.4) return [h.dx, h.dy + 2];
  if (r < 0.7) return [PLAZA.x + Math.round((R() - 0.5) * 8), PLAZA.y + Math.round((R() - 0.5) * 7)];
  return [h.dx + Math.round((R() - 0.5) * 14), h.dy + Math.round((R() - 0.5) * 10)];
}
function refreshNpcs(force) {
  const R = rng(hashStr('npc' + TM.dayKey + TM.hour + G.room));
  const keep = {}; for (const n of G.npcs) keep[n.id] = n;
  const out = [];
  if (G.room === 'out') {
    for (const v of RES()) {
      if (villWhere(v) !== 'out') continue;
      if (keep[v.id] && !force) { out.push(keep[v.id]); continue; }
      const an = villAnchor(v, R), [x, y] = nearWalk(an[0], an[1], R);
      out.push(mkNpc({ id: v.id, v, name: v.name, c: villChar(v), x: (x + 0.5) * TS, y: (y + 0.7) * TS, ax: an[0], ay: an[1], pitch: v.pitch }));
    }
    if (visitorHere()) { const v = VILL.find(x => x.id === S.visitor.id), [x, y] = nearWalk(PLAZA.x + 3, PLAZA.y - 2, R); out.push(keep[v.id] && !force ? keep[v.id] : mkNpc({ id: v.id, v, visitor: true, name: v.name, c: villChar(v), x: (x + 0.5) * TS, y: (y + 0.7) * TS, still: true, pitch: v.pitch })); }
    if (wrenHere()) { const [x, y] = nearWalk(PLAZA.x - 3, PLAZA.y + 3, R); out.push(keep.wren && !force ? keep.wren : mkNpc({ id: 'wren', staff: 'wren', name: 'Wren', c: staffChar('wren'), x: (x + 0.5) * TS, y: (y + 0.7) * TS, still: true, pitch: STAFF.wren.pitch })); }
    seasideNpcs(out, keep, force, R);
    if (festivalActive()) { out.push(keep.hazel && !force ? keep.hazel : mkNpc({ id: 'hazel', staff: 'hazel', name: 'Hazel', c: staffChar('hazel'), x: (PLAZA.x + 2.5) * TS, y: (PLAZA.y + 3.7) * TS, still: true, pitch: STAFF.hazel.pitch })); }
  } else {
    const rd = G.rd;
    if (rd.staff) out.push(mkNpc({ id: rd.staff, staff: rd.staff, name: STAFF[rd.staff].name, c: staffChar(rd.staff), x: (rd.sx + 0.5) * TS, y: (rd.sy + 0.6) * TS, still: true, pitch: STAFF[rd.staff].pitch }));
    if (rd.vid) { const v = VILL.find(x => x.id === rd.vid); if (villWhere(v) !== 'sleep') out.push(mkNpc({ id: v.id, v, name: v.name, c: villChar(v), x: (rd.w / 2 - 1.5) * TS, y: 2.7 * TS, indoor: true, pitch: v.pitch })); else out.push(mkNpc({ id: v.id, v, name: v.name, c: villChar(v), x: 2.5 * TS, y: 2.6 * TS, sleeping: true, still: true, pitch: v.pitch })); }
  }
  G.npcs = out;
  if (G.hide) hideApply();
}
function npcSolid(n, x, y) {
  const tx = Math.floor(x / TS), ty = Math.floor((y - 4) / TS);
  if (G.room === 'out') return !walkable(tx, ty) || ter(tx, ty) === T_BRIDGE && false;
  return tileSolid(tx, ty) || ty >= G.rd.h;
}
function updateNpcs(dt) {
  G.npcT -= dt;
  if (G.npcT <= 0 && G.room === 'out') { G.npcT = 15; const want = RES().filter(v => villWhere(v) === 'out').length + (visitorHere() ? 1 : 0) + (wrenHere() ? 1 : 0) + (festivalActive() ? 1 : 0) + seasideWant(); if (want !== G.npcs.length) refreshNpcs(false); }
  const p = G.p;
  for (const n of G.npcs) {
    n.t += dt;
    if (n.emT > 0) { n.emT -= dt; if (n.emT <= 0) n.emote = null; }
    const dp = dist(n.x, n.y, p.x, p.y);
    if (n.talk) { n.walk = -1; faceTo(n, p.x, p.y); continue; }
    if (n.sleeping) { n.walk = -1; if (!n.emote) { n.emote = 'zzz'; n.emT = 99; } continue; }
    if (n.v && !n.greeted && dp < 200 && Math.random() < dt * 0.8) { n.greeted = true; n.emote = n.visitor ? (S.visitor && S.visitor.agreed ? 'heart' : S.vill[n.id].met ? 'idea' : '!') : S.vill[n.id].met ? (S.req[n.id] && !S.req[n.id].done ? 'idea' : 'note') : '!'; n.emT = 2.2; if (n.emote === '!') sfx('blip'); }
    if (n.still) { n.walk = -1; if (dp < 260) faceTo(n, p.x, p.y); else n.dir = 0; continue; }
    if (n.tx == null) {
      n.wait -= dt; n.walk = -1;
      if (dp < 140) faceTo(n, p.x, p.y);
      if (n.wait <= 0) {
        let tx, ty;
        if (n.indoor) { tx = (1 + Math.floor(Math.random() * (G.rd.w - 2)) + 0.5) * TS; ty = (1 + Math.floor(Math.random() * (G.rd.h - 2)) + 0.6) * TS; }
        else { const [x, y] = nearWalk(n.ax + Math.round((Math.random() - 0.5) * 8), n.ay + Math.round((Math.random() - 0.5) * 6), Math.random); tx = (x + 0.5) * TS; ty = (y + 0.6) * TS; }
        n.tx = tx; n.ty = ty; n.stuck = 0;
        if (Math.random() < 0.25 && !n.emote) { n.emote = pick(['note', 'note', 'heart', 'idea', 'drop']); n.emT = 1.8; }
      }
      continue;
    }
    const dx = n.tx - n.x, dy = n.ty - n.y, d = Math.hypot(dx, dy);
    if (d < 6) { n.tx = null; n.wait = 2 + Math.random() * 5; n.walk = -1; continue; }
    const sp = n.spd * dt, mx = dx / d * sp, my = dy / d * sp;
    if (Math.abs(dx) > Math.abs(dy)) n.dir = dx < 0 ? 2 : 3; else n.dir = dy < 0 ? 1 : 0;
    const ox = n.x, oy = n.y;
    if (!npcSolid(n, n.x + mx, n.y) && dist(n.x + mx, n.y, p.x, p.y) > 44) n.x += mx;
    if (!npcSolid(n, n.x, n.y + my) && dist(n.x, n.y + my, p.x, p.y) > 44) n.y += my;
    if (dist(ox, oy, n.x, n.y) < sp * 0.3) { n.stuck += dt; if (n.stuck > 0.6) { n.tx = null; n.wait = 0.5 + Math.random(); } }
    n.walk = n.walk < 0 ? 0 : n.walk + dist(ox, oy, n.x, n.y) / 110;
  }
}
function faceTo(n, x, y) { const dx = x - n.x, dy = y - n.y; if (Math.abs(dx) > Math.abs(dy)) n.dir = dx < 0 ? 2 : 3; else n.dir = dy < 0 ? 1 : 0; }

// ---- bugs ----
function inView(x, y, m) { m = m || 0; return x > G.cam.x - m && x < G.cam.x + W + m && y > G.cam.y - m && y < G.cam.y + H + m; }
function randViewTile(fn, tries) {
  const x0 = Math.floor(G.cam.x / TS), y0 = Math.floor(G.cam.y / TS);
  for (let i = 0; i < (tries || 40); i++) { const x = x0 + Math.floor(Math.random() * (W / TS + 1)), y = y0 + Math.floor(Math.random() * (H / TS + 1)); if (fn(x, y)) return [x, y]; }
  return null;
}
function spawnBug() {
  const locs = ['F', 'FL', 'T', 'G', 'RK', 'W', 'B'];
  shuffle(locs, Math.random);
  for (const loc of locs) {
    const list = availBugs(loc); if (!list.length) continue;
    let spot = null;
    if (loc === 'FL') spot = randViewTile((x, y) => { const o = objAt(x, y); return o && o.t === 'flower' && o.st >= 3; });
    else if (loc === 'T') spot = randViewTile((x, y) => { const o = objAt(x, y); return o && o.t === 'tree' && o.st === 4 && o.kind !== 'palm'; });
    else if (loc === 'RK') spot = randViewTile((x, y) => { const o = objAt(x, y); return o && o.t === 'rock'; }) || randViewTile((x, y) => ter(x, y) === T_SAND && ter(x, y + 1) === T_SEA);
    else if (loc === 'W') spot = randViewTile((x, y) => isWater(x, y) && ter(x, y) !== T_SEA && nearType(x, y, 1, t => isLandT(t)));
    else if (loc === 'B') spot = randViewTile((x, y) => ter(x, y) === T_SAND && !objAt(x, y));
    else spot = randViewTile((x, y) => (ter(x, y) === T_GRASS || ter(x, y) === T_DIRT) && !objAt(x, y) && !BLK[y * MW + x]);
    if (!spot) continue;
    const b = weightedPick(list, Math.random);
    const [x, y] = spot, px = (x + 0.5) * TS, py = (y + 0.6) * TS;
    if (dist(px, py, G.p.x, G.p.y) < 240) continue;
    const bug = { id: b.id, loc, x: px, y: py, hx: px, hy: py, z: 0, t: 0, ph: Math.random() * 6, life: 40 + Math.random() * 40, flee: 0, tile: [x, y] };
    if (loc === 'F' || loc === 'W' && b.shape !== 'skater') { bug.z = 50 + Math.random() * 30; bug.fly = true; }
    if (loc === 'FL') { bug.y = py - 6; bug.z = 30; }
    if (loc === 'T') { bug.x = px + (Math.random() < 0.5 ? -12 : 12); bug.y = py + 8; bug.z = 50 + Math.random() * 30; bug.trunk = true; }
    if (loc === 'RK') { bug.z = 34; }
    G.bugs.push(bug); return;
  }
}
function spawnFloaty() {
  const ev = eventNow(), snow = WX.snow && TM.season === 'winter';
  if (!(ev === 'bloom' || snow)) return;
  const id = ev === 'bloom' ? 'petal' : 'snowflake';
  const x = G.cam.x + Math.random() * W, y = G.cam.y + 100 + Math.random() * (H - 200);
  G.bugs.push({ id, loc: 'AIR', float: true, x, y, hx: x, hy: y, z: 120, t: 0, ph: Math.random() * 6, life: 18, flee: 0, fly: true });
}
function updateBugs(dt) {
  if (G.room !== 'out') return;
  G.bugT -= dt;
  if (G.bugT <= 0) { G.bugT = 2 + Math.random() * 3; if (G.bugs.filter(b => !b.float && !b.hang).length < 6) spawnBug(); if (Math.random() < 0.35 && G.bugs.filter(b => b.float).length < 3) spawnFloaty(); }
  const p = G.p, moving = p.walk >= 0, running = moving && inp.held.B && !G.netHold;
  for (const b of G.bugs) {
    b.t += dt; b.life -= dt;
    const d = dist(b.x, b.y, p.x, p.y), it = IT[b.id] || {};
    const shy = it.price >= 1000 ? 1.6 : 1;
    if (!b.flee && !b.float && (running && d < 230 * shy || moving && !G.netHold && d < 85 * shy && Math.random() < dt * 2 || G.p.act && G.p.act.k !== 'net' && d < 130)) { b.flee = 1; if (b.fly || b.trunk) sfx('rustle'); }
    if (b.flee) {
      b.flee += dt; const a = Math.atan2(b.y - p.y, b.x - p.x);
      if (b.fly || b.trunk || b.loc === 'FL') { b.z += 160 * dt; b.x += Math.cos(a) * 260 * dt; b.y += Math.sin(a) * 200 * dt; }
      else { b.x += Math.cos(a) * 320 * dt; b.y += Math.sin(a) * 320 * dt; b.z = Math.abs(Math.sin(b.t * 18)) * 12; }
      if (b.flee > 1.6) b.life = 0;
      continue;
    }
    if (b.hang) { b.z = 64 + Math.sin(b.t * 2) * 10; continue; }
    if (b.float) { b.x = b.hx + Math.sin(b.t * 0.9 + b.ph) * 50 + b.t * 30; b.y = b.hy + b.t * 18; b.z = 120 - Math.min(90, b.t * 8) + Math.sin(b.t * 2) * 8; continue; }
    if (b.fly) {
      const sh = it.shape;
      if (sh === 'dragonfly') { if (Math.sin(b.t * 1.3 + b.ph) > 0.3) { b.x += Math.cos(b.ph + b.t * 0.7) * 200 * dt; b.y += Math.sin(b.ph * 1.7 + b.t * 0.5) * 140 * dt; } }
      else { b.x = b.hx + Math.sin(b.t * 0.7 + b.ph) * 120 + Math.sin(b.t * 1.9) * 30; b.y = b.hy + Math.sin(b.t * 0.53 + b.ph * 2) * 80; b.z = 55 + Math.sin(b.t * 3) * 14; }
      if (sh === 'firefly' && TM.night) addLight(b.x, b.y - b.z, 60, '#e8ff80', 0.5 + 0.4 * Math.sin(b.t * 4 + b.ph));
      continue;
    }
    if (b.loc === 'G' || b.loc === 'B') {
      // little hops and crawls
      if (Math.sin(b.t * 1.4 + b.ph) > 0.8) { const a = b.ph + b.t * 0.3; const nx = b.x + Math.cos(a) * 60 * dt, ny = b.y + Math.sin(a) * 40 * dt; if (walkable(Math.floor(nx / TS), Math.floor(ny / TS))) { b.x = nx; b.y = ny; } }
      b.z = it.shape === 'hopper' ? Math.max(0, Math.sin(b.t * 4 + b.ph)) * 26 : 0;
    }
  }
  G.bugs = G.bugs.filter(b => b.life > 0 && (b.float || b.hang || inView(b.x, b.y, 300) || b.life > 30));
}
function drawBug(b) {
  const it = IT[b.id] || {};
  ctx.save();
  if (!b.trunk && !b.hang) { ctx.fillStyle = 'rgba(30,30,20,' + (b.z > 0 ? 0.15 : 0.25) + ')'; ell(b.x, b.y + 4, 14, 5); ctx.fill(); }
  ctx.translate(b.x, b.y - b.z);
  if (b.hang) { line(0, -b.z - 40, 0, -10, 'rgba(255,255,255,0.8)', 1.5); }
  if (b.float) {
    ctx.rotate(Math.sin(b.t * 2 + b.ph) * 0.8);
    if (b.id === 'petal') { ctx.fillStyle = '#ffc0d8'; ctx.strokeStyle = '#e890b0'; ctx.lineWidth = 2; ell(0, 0, 10, 6); ctx.fill(); ctx.stroke(); }
    else { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { ctx.rotate(Math.PI / 3); line(-12, 0, 12, 0, '#ffffff', 3); } ctx.strokeStyle = '#a8d8ff'; }
    ctx.restore(); return;
  }
  const sc = it.shape === 'butterfly' || it.shape === 'moth' ? 0.42 : 0.36;
  if (b.trunk) ctx.rotate(-Math.PI / 2 * 0);
  try { bugPath(it.shape || 'beetle', it.c1 || '#888', it.c2 || '#444', sc, b.fly || b.flee ? b.t : null); } catch (e) { ctx.fillStyle = '#333'; circ(0, 0, 8); ctx.fill(); }
  ctx.restore();
}
function netCatch() {
  const [fx, fy] = frontPt(72);
  sfx('swing');
  let best = null, bd = 78;
  for (const b of G.bugs) { if (b.flee > 0.4) continue; const d = dist(fx, fy, b.x, b.y); const zOk = b.z < 140; if (zOk && d < bd) { bd = d; best = b; } }
  if (G.wasps && G.wasps.t > 0.3 && dist(fx, fy, G.wasps.x, G.wasps.y) < 110) { G.wasps = null; gotCritter('wasp'); stat('waspcatch'); useTool(); return; }
  if (!best) { if (G.room === 'out') { burst(fx, fy, 'dot', 3, 'rgba(255,255,255,0.6)'); } return; }
  G.bugs.splice(G.bugs.indexOf(best), 1); useTool();
  if (best.float) { if (canFit(best.id)) { giveItem(best.id, 1); sfx('pickup'); floatText('Caught a ' + IT[best.id].name + '!', '#fff'); } else { sfx('error'); toast('Your pockets are full!'); } return; }
  gotCritter(best.id);
}
// a fish or bug went into pockets (or not)
function gotCritter(id) {
  const it = IT[id];
  if (G.contest && !G.contest.over && it.cat === G.contest.k) contestScore(id);
  if (!canFit(id)) { sfx('error'); run(async () => { await banner(id, 'Your pockets are full!', 'You let the ' + it.name + ' go free.'); }); return; }
  addItem(id, 1);
  const cat = it.cat, first = !S.caught[id];
  S.caught[id] = (S.caught[id] || 0) + 1;
  stat(cat); if (first) stat(cat + 'sp');
  todo(cat);
  const big = it.price >= 3000;
  sfx(big ? 'bigcatch' : 'catch');
  run(async () => { await banner(id, 'I caught ' + aName(it.name) + '!', it.q || '', first); });
}
function aName(n) { return (/^[aeiou]/i.test(n) ? 'an ' : 'a ') + n; }

// ---- fish shadows + fishing ----
function spawnFish() {
  const spot = randViewTile((x, y) => isWater(x, y) && ter(x, y) !== T_BRIDGE && (ter(x, y) !== T_SEA || y < shoreY(x) + 7) && waterLoc(x, y), 60);
  if (!spot) return;
  const [x, y] = spot, loc = waterLoc(x, y), list = availFish(loc); if (!list.length) return;
  const f = weightedPick(list, Math.random);
  G.fish.push({ id: f.id, sz: +f.sz, x: (x + 0.5) * TS, y: (y + 0.5) * TS, a: Math.random() * 6.28, t: 0, st: 'swim', life: 60 + Math.random() * 40, wt: 0 });
}
function fishOk(x, y) { const tx = Math.floor(x / TS), ty = Math.floor(y / TS); return isWater(tx, ty) && ter(tx, ty) !== T_BRIDGE && ter(tx, ty) !== T_PIER; }
function updateFish(dt) {
  if (G.room !== 'out') return;
  G.fishT -= dt;
  if (G.fishT <= 0) { G.fishT = 1.5 + Math.random() * 2; if (G.fish.length < 5) spawnFish(); }
  const bob = G.bobber;
  for (const f of G.fish) {
    f.t += dt; f.life -= dt;
    if (f.st === 'flee') { f.x += Math.cos(f.a) * 260 * dt; f.y += Math.sin(f.a) * 260 * dt; f.fade = (f.fade || 0) + dt; if (f.fade > 0.8) f.life = 0; continue; }
    if (bob && bob.landed && f === bob.fish) { fishBehaviour(f, bob, dt); continue; }
    if (bob && bob.landed && !bob.fish && f.st === 'swim' && dist(f.x, f.y, bob.x, bob.y) < 260 && Math.random() < dt * 1.2) { bob.fish = f; f.st = 'approach'; continue; }
    // idle swimming
    f.wt -= dt;
    if (f.wt <= 0) { f.wt = 1 + Math.random() * 3; f.ta = f.a + (Math.random() - 0.5) * 2.4; f.sp = 20 + Math.random() * 40; }
    f.a += clamp(((f.ta || f.a) - f.a), -1, 1) * dt * 2;
    const nx = f.x + Math.cos(f.a) * (f.sp || 20) * dt, ny = f.y + Math.sin(f.a) * (f.sp || 20) * dt;
    if (fishOk(nx, ny) && fishOk(nx + Math.cos(f.a) * 30, ny + Math.sin(f.a) * 30)) { f.x = nx; f.y = ny; } else { f.ta = f.a + Math.PI * (0.6 + Math.random() * 0.8); f.wt = 1; }
  }
  G.fish = G.fish.filter(f => f.life > 0 && inView(f.x, f.y, 500));
  // bobber logic
  if (bob) {
    bob.t += dt;
    if (!bob.landed) { if (bob.t >= 0.32) { bob.landed = true; bob.t = 0; sfx('plop'); burst(bob.x, bob.y, 'splash', 6, '#fff'); if (!G.fish.some(f => dist(f.x, f.y, bob.x, bob.y) < 300)) bob.lure = 1.5 + Math.random() * 2; } }
    else if (bob.lure != null && !bob.fish) { bob.lure -= dt; if (bob.lure <= 0) { bob.lure = null; const loc = waterLoc(Math.floor(bob.x / TS), Math.floor(bob.y / TS)), list = loc ? availFish(loc) : []; if (list.length) { const f = weightedPick(list, Math.random); const a = Math.random() * 6.28; let fx = bob.x + Math.cos(a) * 200, fy = bob.y + Math.sin(a) * 200; if (!fishOk(fx, fy)) { fx = bob.x + Math.cos(a) * 90; fy = bob.y + Math.sin(a) * 90; } if (fishOk(fx, fy)) { const nf = { id: f.id, sz: +f.sz, x: fx, y: fy, a, t: 0, st: 'approach', life: 60, wt: 0, fadeIn: 0 }; G.fish.push(nf); bob.fish = nf; } } } }
    if (bob.st === 'bite') { bob.bt -= dt; if (bob.bt <= 0) { const f = bob.fish; if (f) { f.st = 'flee'; f.a = Math.atan2(f.y - G.p.y, f.x - G.p.x); } bob.fish = null; bob.st = 'wait'; floatText('It got away...'); sfx('miss'); } }
  }
}
function fishBehaviour(f, bob, dt) {
  const tx = bob.x, ty = bob.y, dx = tx - f.x, dy = ty - f.y, d = Math.hypot(dx, dy);
  const mouth = 14 + f.sz * 7;
  if (f.st === 'approach') {
    f.a = Math.atan2(dy, dx);
    if (d > mouth + 30) { f.x += dx / d * 70 * dt; f.y += dy / d * 70 * dt; }
    else { f.st = 'eye'; f.t = 0; f.nibs = 1 + Math.floor(Math.random() * 3); f.nt = 0.8 + Math.random() * 0.8; }
  } else if (f.st === 'eye' || f.st === 'nib') {
    f.a = Math.atan2(dy, dx);
    f.nt -= dt;
    const want = f.st === 'nib' ? mouth : mouth + 22;
    f.x += (tx - Math.cos(f.a) * want - f.x) * Math.min(1, dt * 10); f.y += (ty - Math.sin(f.a) * want - f.y) * Math.min(1, dt * 10);
    if (f.nt <= 0) {
      if (f.st === 'eye') { if (f.nibs > 0) { f.st = 'nib'; f.nt = 0.16; f.nibs--; bob.dip = 0.18; sfx('nibble'); } else { f.st = 'bite'; bob.st = 'bite'; bob.bt = 0.9; bob.dip = 1; sfx('bite'); burst(bob.x, bob.y, 'splash', 10, '#fff'); G.shake = 0.2; padRumble(0.5, 150); } }
      else { f.st = 'eye'; f.nt = 0.6 + Math.random() * 1.0; }
    }
  } else if (f.st === 'bite') { f.x += (tx - Math.cos(f.a) * mouth - f.x) * Math.min(1, dt * 10); f.y += (ty - Math.sin(f.a) * mouth - f.y) * Math.min(1, dt * 10); }
}
function rodPress() {
  if (G.room !== 'out') { sfx('error'); floatText('No fishing indoors!'); return; }
  const bob = G.bobber;
  if (!bob) {
    const sp = castSpot(); if (!sp) { sfx('error'); floatText('Face the water to cast!'); return; }
    startAct('cast', 0.3, () => { }, { at: 0.5 });
    G.bobber = { x: sp[0], y: sp[1], t: 0, landed: false, st: 'wait', fish: null, dip: 0 };
    sfx('cast'); return;
  }
  if (bob.st === 'bite' && bob.fish) {
    const f = bob.fish; G.fish.splice(G.fish.indexOf(f), 1); G.bobber = null;
    sfx('splash'); burst(bob.x, bob.y, 'splash', 14, '#fff'); useTool();
    startAct('reel', 0.4, () => gotCritter(f.id), { at: 0.6 });
    return;
  }
  reelIn(false);
}
function reelIn(silent) {
  const bob = G.bobber; if (!bob) return;
  if (bob.fish) { const f = bob.fish; f.st = 'flee'; f.a = Math.atan2(f.y - bob.y, f.x - bob.x); }
  G.bobber = null; if (!silent) { sfx('back'); startAct('reel', 0.25, null); }
}
function drawFishShadows(t) {
  for (const f of G.fish) {
    const s = 0.75 + f.sz * 0.26, fade = f.st === 'flee' ? 1 - (f.fade || 0) / 0.8 : Math.min(1, f.t * 1.5);
    const wig = Math.sin(f.t * (f.st === 'swim' ? 5 : 12)) * 0.15;
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.a + wig); ctx.globalAlpha = 0.62 * fade;
    ctx.fillStyle = '#123a4a'; ell(0, 0, 22 * s, 11 * s); ctx.fill(); poly([-18 * s, 0, -32 * s, -9 * s, -32 * s, 9 * s]); ctx.fill();
    ctx.restore();
  }
}
function drawBobber(t) {
  const bob = G.bobber; if (!bob) return;
  const p = G.p, [hx, hy] = [p.x + (p.dir === 2 ? -54 : p.dir === 3 ? 54 : 30), p.y - (p.dir === 1 ? 140 : 110)];
  let x = bob.x, y = bob.y, z = 0;
  if (!bob.landed) { const k = bob.t / 0.32; x = lerp(hx, bob.x, k); y = lerp(hy, bob.y, k); z = Math.sin(k * Math.PI) * 120; }
  bob.dip = Math.max(0, (bob.dip || 0) - 1 / 60 * 3);
  const dip = bob.st === 'bite' ? 10 + Math.sin(t * 30) * 3 : bob.dip * 14 + (bob.landed ? Math.sin(t * 3) * 2 : 0);
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo((hx + x) / 2, Math.max(hy, y) - z + 40, x, y - z + dip - 10); ctx.stroke();
  if (bob.landed) { ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 - (t * 0.8 % 1) * 0.5) + ')'; ctx.lineWidth = 2; ell(x, y + 4, 14 + (t * 0.8 % 1) * 20, 5 + (t * 0.8 % 1) * 7); ctx.stroke(); }
  ctx.save(); ctx.translate(x, y - z + dip);
  ctx.fillStyle = OUT; circ(0, -6, 11); ctx.fill(); ctx.fillStyle = '#ffffff'; circ(0, -6, 8); ctx.fill(); ctx.fillStyle = '#e83a3a'; ctx.beginPath(); ctx.arc(0, -6, 8, Math.PI, 0); ctx.fill();
  ctx.restore();
  if (bob.st === 'bite') { text('!', x, y - 60, 64, '#ffffff', 'center', 900, OUT, 10); }
}

// ---- wasps ----
function startWasps(tree) { G.wasps = { x: (tree.x + 0.5) * TS, y: (tree.y + 0.7) * TS, t: 0 }; sfx('buzz'); G.wasps.nest = popItem(tree.x, tree.y, 'nestwasp') && false; toast('Uh oh... a wasp nest! RUN! (or catch them with a net)', 'info'); }
function updateWasps(dt) {
  const w = G.wasps; if (!w) return;
  if (G.room !== 'out') { G.wasps = null; return; }
  w.t += dt;
  if (Math.floor(w.t * 2) !== Math.floor((w.t - dt) * 2)) sfx('buzz');
  const p = G.p, d = dist(w.x, w.y - 60, p.x, p.y - 60);
  if (w.t > 0.9) { const sp = Math.min(460, 260 + w.t * 14); const a = Math.atan2(p.y - w.y, p.x - w.x); w.x += Math.cos(a) * sp * dt; w.y += Math.sin(a) * sp * dt; }
  if (w.t > 24) { G.wasps = null; toast('Phew! The wasps gave up.'); return; }
  if (d < 46 && w.t > 0.9) {
    G.wasps = null; sfx('ouch'); G.shake = 0.4; padRumble(1, 300);
    if (S.swollen) { run(() => faint()); }
    else { S.swollen = true; toast('OUCH! You got stung. Eat some medicine to feel better.', 'info'); }
  }
}
async function faint() {
  G.fadeTo = 1; await wait(0.8);
  setRoom('home', (roomDef('home').w / 2) * TS, 2.6 * TS, 0);
  S.swollen = false; G.fadeTo = 0; await wait(0.5);
  await say('', 'You fainted from the wasp stings... and woke up at home. Ouch! (Your face feels much better now.)');
}
function drawWasps(t) {
  const w = G.wasps; if (!w) return;
  ctx.fillStyle = 'rgba(30,30,20,0.18)'; ell(w.x, w.y, 40, 12); ctx.fill();
  for (let i = 0; i < 6; i++) {
    const a = t * 9 + i * 1.05, r = 26 + Math.sin(t * 5 + i) * 10;
    const x = w.x + Math.cos(a) * r, y = w.y - 70 + Math.sin(a * 1.3) * r * 0.6;
    ctx.save(); ctx.translate(x, y); try { bugPath('bee', '#ffc82a', '#2a2a2a', 0.26, t + i); } catch (e) { ctx.fillStyle = '#fc3'; circ(0, 0, 6); ctx.fill(); } ctx.restore();
  }
}

// ---- balloons + slingshot ----
function updateBalloon(dt) {
  if (G.room !== 'out') { G.balloon = null; G.pellet = null; return; }
  if (!G.balloon) {
    G.balloonT -= dt;
    if (G.balloonT <= 0 && TM.hour >= 7 && TM.hour < 20 && !isRaining() && (S.daily.balloons || 0) < 8) {
      G.balloonT = 150 + Math.random() * 150;
      const dir = Math.random() < 0.5 ? 1 : -1;
      G.balloon = { x: dir > 0 ? G.cam.x - 120 : G.cam.x + W + 120, y: G.p.y - 120 - Math.random() * 140, z: 300, dir, t: 0, col: pick(['#ff5a6a', '#ffcc3a', '#5ab0ff', '#9a6ae0', '#5ad07a']) };
      sfx('pop');
    }
  } else {
    const b = G.balloon; b.t += dt;
    if (b.falling) { b.z -= 260 * dt; b.x += b.dir * 20 * dt; if (b.z <= 0) { const tx = Math.floor(b.x / TS), ty = Math.floor(b.y / TS); let placed = false; for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1]]) { const x = tx + dx, y = ty + dy; if (walkable(x, y) && !objAt(x, y) && isLandT(ter(x, y)) && ter(x, y) !== T_BRIDGE && ter(x, y) !== T_PIER) { setObj(x, y, { t: 'item', id: 'present', n: 1 }); placed = true; sfx('thud'); break; } } if (!placed) { toast('The present splashed into the water... Oh well!'); sfx('splash'); } G.balloon = null; } return; }
    b.x += b.dir * 85 * dt; b.y += Math.sin(b.t * 0.8) * 10 * dt;
    if (b.x < G.cam.x - 300 && b.dir < 0 || b.x > G.cam.x + W + 300 && b.dir > 0) { if (b.t > 4) G.balloon = null; }
  }
  const pl = G.pellet;
  if (pl) {
    pl.t += dt; pl.y -= 1700 * dt; pl.x += pl.vx * dt;
    const b = G.balloon;
    if (b && !b.falling && Math.abs(pl.x - b.x) < 48 && Math.abs(pl.y - (b.y - b.z - 60)) < 60) {
      b.falling = true; sfx('balloonpop'); burst(b.x, b.y - b.z - 60, 'confetti', 18, b.col); G.pellet = null; S.daily.balloons = (S.daily.balloons || 0) + 1; stat('balloon');
    } else if (pl.t > 0.7) G.pellet = null;
  }
}
function fireSling() { const p = G.p; sfx('sling'); useTool(); G.pellet = { x: p.x + (p.dir === 2 ? -10 : p.dir === 3 ? 10 : 0), y: p.y - 120, t: 0, vx: inp.mx * 120 }; }
function drawBalloon(t) {
  const b = G.balloon;
  if (b) {
    const x = b.x, y = b.y - b.z, sw = Math.sin(t * 2) * 6;
    ctx.fillStyle = 'rgba(30,30,20,0.15)'; ell(b.x, b.y, 30, 9); ctx.fill();
    if (!b.falling) {
      line(x, y - 60, x + sw * 0.4, y - 4, 'rgba(255,255,255,0.85)', 2);
      ctx.fillStyle = OUT; ell(x + sw, y - 96, 36, 44); ctx.fill(); ctx.fillStyle = b.col; ell(x + sw, y - 96, 32, 40); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)'; ell(x + sw - 12, y - 110, 8, 13); ctx.fill();
      ctx.fillStyle = OUT; poly([x + sw - 6, y - 54, x + sw + 6, y - 54, x + sw, y - 46]); ctx.fill();
    }
    presentShape(x, y + (b.falling ? 0 : 0), 0.8, b.col);
  }
  const pl = G.pellet; if (pl) { ctx.fillStyle = OUT; circ(pl.x, pl.y, 8); ctx.fill(); ctx.fillStyle = '#c8b8a0'; circ(pl.x, pl.y, 5); ctx.fill(); }
}
function presentShape(x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = OUT; rr(-24, -40, 48, 42, 8); ctx.fill(); ctx.fillStyle = col || '#ff5a6a'; rr(-20, -36, 40, 34, 6); ctx.fill();
  ctx.fillStyle = '#ffe070'; ctx.fillRect(-4, -36, 8, 34); ctx.fillRect(-20, -22, 40, 7);
  ctx.fillStyle = OUT; ell(-10, -44, 11, 8); ctx.fill(); ell(10, -44, 11, 8); ctx.fill(); ctx.fillStyle = '#ffe070'; ell(-10, -44, 7, 5); ctx.fill(); ell(10, -44, 7, 5); ctx.fill();
  ctx.restore();
}

// ---- shooting stars ----
function updateStar(dt) {
  if (G.room !== 'out' || !TM.night || isRaining()) { G.star = null; return; }
  if (G.star) { G.star.t += dt; if (G.star.t > 2.2) G.star = null; return; }
  G.starT -= dt;
  if (G.starT <= 0) {
    G.starT = WX.stars ? 6 + Math.random() * 12 : 90 + Math.random() * 120;
    G.star = { x: 300 + Math.random() * (W - 600), y: 60 + Math.random() * 200, t: 0, ang: 0.35 + Math.random() * 0.3, dir: Math.random() < 0.5 ? 1 : -1 };
    sfx('star');
  }
}
function drawStar(t) {
  const s = G.star; if (!s || s.t > 1.4) return;
  const k = s.t / 1.2, len = 260, x = s.x + s.dir * k * 600, y = s.y + k * 600 * s.ang;
  const g = ctx.createLinearGradient(x, y, x - s.dir * len, y - len * s.ang);
  const a = s.t > 1.0 ? Math.max(0, 1 - (s.t - 1.0) / 0.4) : 1;
  g.addColorStop(0, 'rgba(255,255,230,' + a + ')'); g.addColorStop(1, 'rgba(255,255,230,0)');
  ctx.strokeStyle = g; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - s.dir * len, y - len * s.ang); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,240,' + a + ')'; circ(x, y, 6); ctx.fill();
}

// ---- gamepad rumble (no-op where unsupported) ----
function padRumble(mag, ms) {
  try { const gp = navigator.getGamepads && [...navigator.getGamepads()].find(g => g && g.connected); const a = gp && gp.vibrationActuator; if (a && a.playEffect) a.playEffect('dual-rumble', { duration: ms, strongMagnitude: mag, weakMagnitude: mag * 0.6 }); } catch (e) { }
}
