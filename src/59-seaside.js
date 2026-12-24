// ===== Seaside update: swimming and diving, treasure maps, Sunday contests, music nights, reactions =====

// ---------- sea creatures ----------
// id|name|price|size (shadow 1-4)|speed (0 still, 1 slow, 2 quick)|months|hours|shape|c1|c2|quote
const SEA_SRC = `seastar|sea star|500|2|0|all|all|star|#ff8a4a|#ffd0a0|Five arms and no brain, and it still always finds its way home.
anemone|sea anemone|500|3|0|all|all|anemone|#ff6aa0|#ffd0e0|It looks like a flower, but it's an animal that waves hello with every tentacle.
acornbarnacle|acorn barnacle|600|1|0|all|all|barnacle|#e0d6c4|#8a7a6a|An acorn from the sea! It must feel right at home on this island.
seaslug|sea slug|600|1|1|all|all|slug|#8a6ad0|#ffb040|A tiny, glittery slug dressed in party colors.
seaurchin|sea urchin|1700|2|1|5-9|all|urchin|#5a3a7a|#2a1a3a|Spiky outside, gentle inside. Watch your toes!
moonjelly|moon jellyfish|600|2|1|7-9|all|jelly|#d8e8ff|#ff9ad0|It drifts wherever the sea takes it. No plans, no worries.
seacucumber|sea cucumber|240|3|1|11-4|all|cuke|#7a5a3a|#a8805a|It isn't a vegetable. It just dresses like one.
octopus|octopus|1200|3|2|all|all|octo|#e8604a|#ffb0a0|Eight arms and a clever mind. It probably knows where you left your keys.
seagrapes|sea grapes|900|2|0|6-9|all|grapes|#5ac060|#3a8a40|Little green pearls of seaweed that pop like bubbles.
shorecrab|shore crab|2000|2|2|6-8|all|crab|#e05a3a|#ffb080|It walks sideways, but it always gets where it's going.
spidercrab|giant spider crab|10000|4|2|3-4|all|crab|#e8803a|#fff0d0|Its legs are longer than you are tall! A gentle giant of the deep.
lobster|lobster|4500|4|2|4-6,12-1|all|lobster|#c0302a|#ff8060|A lobster in full armor. Very fancy, very snappy.
sweetshrimp|sweet shrimp|1400|1|2|9-2|16-9|shrimp|#ff8aa0|#ffd0d8|A sweet little shrimp that blushes all over.
mantisshrimp|mantis shrimp|2500|2|2|all|16-9|shrimp|#40c0a0|#ffd040|It sees colors we can't even imagine. Rainbow eyes!
oyster|oyster|1100|2|0|9-2|all|clam|#a8a090|#f0eee8|There might be a pearl inside. Or just more oyster.
giantclam|giant clam|4000|4|0|all|all|clam|#40a0c0|#a0e0ff|Big enough to sit in. Please don't, it's napping.
abalone|abalone|2000|2|1|6-1|16-9|abalone|#7a9a8a|#c0b0e0|Its shell shines with every color of the rainbow inside.
seapineapple|sea pineapple|1500|2|0|4-8|all|squirt|#ff9a40|#ffd080|It looks like a pineapple. Sadly, it does not taste like one.
nautilus|chambered nautilus|1800|2|1|3-6,9-11|16-9|nautilus|#f8f0e0|#c06a3a|A living cousin of the ammonite. Pemberton will be thrilled!
fireflysquid|firefly squid|1400|1|1|3-6|21-4|squid|#5a8ad0|#a0f0ff|It glows bright blue in the dark, like a tiny lantern.
vampiresquid|vampire squid|10000|3|2|5-8|16-9|squid|#8a2a4a|#e0a0c0|Despite the name, it only eats bits of floating sea snow. Very polite.
seapig|sea pig|10000|2|1|11-2|16-9|slug|#ffb0c0|#ff7a9a|A pink, wiggly creature that strolls along the ocean floor. Oink?`;
const SEA = parseSrc(SEA_SRC, ['id', 'name', 'price', 'sz', 'spd', 'mon', 'hrs', 'shape', 'c1', 'c2', 'q']);
SEA.forEach(s => { s.sz = +s.sz; s.spd = +s.spd; s.kind = 'sea'; s.loc = 'DV'; });
for (const s of SEA) defItem({ ...s, cat: 'sea' });
LOCN.DV = 'In the sea (dive)';
const MUSCAT = { fish: 1, bug: 1, fossil: 1, sea: 1 };
STAMPS.push(
  { id: 'sea', name: 'Deep Diver', desc: 'Catch sea creatures', stat: 'sea', tiers: [1, 10, 50, 150] },
  { id: 'seasp', name: 'Sea Explorer', desc: 'Catch different sea creatures', stat: 'seasp', tiers: [5, 10, 15, 22] },
  { id: 'treasure', name: 'Treasure Hunter', desc: 'Dig up buried treasure', stat: 'treasure', tiers: [1, 5, 15] },
  { id: 'contest', name: 'Champion', desc: 'Win gold at Rocco\'s contests', stat: 'contestgold', tiers: [1, 5, 15] },
);

// wetsuits are tops; wearing one lets you swim
const WETSUITS = [['wetsuitblue', 'blue wetsuit', '#2a6ad0', '#ffd040'], ['wetsuitred', 'red wetsuit', '#d04040', '#2a2a3a'], ['wetsuitgreen', 'green wetsuit', '#2a9a6a', '#ffffff'], ['wetsuitblack', 'black wetsuit', '#30303a', '#40c0e0']];
for (const [id, name, c, c2] of WETSUITS) defItem({ id, name, cat: 'top', sh: 'wetsuit', c, c2, pat: 'wet', price: 3000 });
defItem({ id: 'tmap', name: 'treasure map', cat: 'misc', price: 0 });
// prize furniture
for (const [id, name, sh, price, c, c2] of [['derbycup', 'fishing derby cup', 'trophy', 8000, '#ffd040', '#3a8ad0'], ['bugcup', 'bug hunt cup', 'trophy', 8000, '#ffd040', '#4cb84c'], ['piratechest', 'treasure chest', 'crate', 6000, '#8a5030', '#ffd040']]) {
  const f = { id, name, sh, w: 1, h: 1, price, c, c2, src: 'prize' }; FURN.push(f); defItem({ ...f, cat: 'furn' });
}
STAFF.rocco = { name: 'Rocco', sp: 'fox', fur: '#a0a6b0', fur2: '#f4f4f4', shirt: '#2a8a5a', shirt2: '#ffd040', pitch: 470 };
STAFF.rowan = { name: 'Rowan', sp: 'dog', fur: '#e8d4b0', fur2: '#8a6a4a', shirt: '#5a4a8a', shirt2: '#ffd040', pitch: 320 };

function hasWetsuit() {
  const ws = id => id && IT[id] && IT[id].sh === 'wetsuit';
  return wearingWetsuit() || S.wardrobe.some(ws) || S.inv.some(x => x && ws(x.id)) || S.storage.some(x => x && ws(x.id)) || S.mail.some(m => m.att && ws(m.att.id));
}
function wearingWetsuit() { const t = IT[S.top]; return !!(t && t.sh === 'wetsuit'); }
function seaTile(x, y) { return x >= 0 && y >= 0 && x < MW && y < MH && ter(x, y) === T_SEA && y >= shoreY(x); }

// ---------- swimming ----------
function swimTarget() {
  const [x, y] = frontTile();
  if (walkable(x, y) && !seaTile(x, y)) return { k: 'swimout', label: 'Climb out' };
  return { k: 'dive', label: 'Dive' };
}
function swimInTarget() {
  if (!wearingWetsuit() || G.p.swim) return null;
  const [x, y] = frontTile(), [px, py] = playerTile();
  if (seaTile(x, y) && seaTile(x + DIRV[G.p.dir][0], y + DIRV[G.p.dir][1])) return { k: 'swimin', label: 'Swim' };
  return null;
}
function swimIn() {
  const p = G.p, [dx, dy] = DIRV[p.dir];
  p.swim = true; p.dive = null;
  p.x += dx * TS * 1.3; p.y += dy * TS * 1.3;
  if (G.bobber) reelIn(true);
  G.netHold = false;
  sfx('splash'); burst(p.x, p.y - 10, 'dot', 14, '#bfe8ff');
  stat('swim');
  if (!S.daily.swamHint) { S.daily.swamHint = 1; toast('Swimming! Look for bubbles and press A to dive.', 'info'); }
}
function swimOut() {
  const p = G.p, [x, y] = frontTile();
  p.swim = false; p.dive = null;
  p.x = (x + 0.5) * TS; p.y = (y + 0.7) * TS;
  sfx('splash'); burst(p.x, p.y - 10, 'dot', 8, '#bfe8ff');
}
function startDive() {
  const p = G.p; if (p.dive) return;
  p.dive = { t: 0, done: false };
  sfx('splash'); burst(p.x, p.y - 20, 'dot', 10, '#bfe8ff');
}
function updateSwim(dt) {
  const p = G.p; if (!p || !p.swim) return;
  if (G.room !== 'out') { p.swim = false; p.dive = null; return; }
  if (p.dive) {
    p.dive.t += dt;
    if (p.dive.t > 0.55 && !p.dive.done) {
      p.dive.done = true;
      const [fx, fy] = frontPt(40);
      let best = null, bd = 95;
      for (const c of G.sea) { const d = dist(c.x, c.y, fx, fy); if (d < bd) { bd = d; best = c; } }
      if (best) { G.sea.splice(G.sea.indexOf(best), 1); p.dive.got = best.id; }
    }
    if (p.dive.t > 1.15) {
      const got = p.dive.got; p.dive = null;
      sfx('splash'); burst(p.x, p.y - 30, 'dot', 12, '#bfe8ff');
      if (got) gotCritter(got); else floatText('Nothing there...');
    }
  }
  if (p.walk >= 0 && Math.random() < dt * 4) G.parts.push({ x: p.x + (Math.random() - 0.5) * 50, y: p.y - 4, z: 0, vx: 0, vy: 0, vz: 12, life: 0, max: 0.6, kind: 'dot', col: '#ffffff', sz: 4 + Math.random() * 4, rot: 0, float: true });
}

// sea creature shadows (only while you swim)
function seaAvail() { return SEA.filter(s => inRange(s.mon, TM.month) && hourOk(s.hrs, TM.hour)); }
function spawnSea() {
  const p = G.p, list = seaAvail(); if (!list.length) return;
  for (let k = 0; k < 20; k++) {
    const a = Math.random() * Math.PI * 2, r = 260 + Math.random() * 420;
    const x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r * 0.7, tx = Math.floor(x / TS), ty = Math.floor(y / TS);
    if (!seaTile(tx, ty) || ty < shoreY(tx) + 1) continue;
    const s = weightedPick(list, Math.random);
    G.sea.push({ id: s.id, sz: s.sz, spd: s.spd, x, y, a: Math.random() * 6.28, t: Math.random() * 5, life: 50 + Math.random() * 40, wt: 0, flee: 0 });
    return;
  }
}
function updateSea(dt) {
  G.sea = G.sea || [];
  if (G.room !== 'out' || !G.p.swim) { if (G.sea.length) G.sea = []; return; }
  G.seaT = (G.seaT || 0) - dt;
  if (G.seaT <= 0) { G.seaT = 1.2 + Math.random() * 1.8; if (G.sea.length < 5) spawnSea(); }
  const p = G.p, fast = inp.held.B && p.walk >= 0;
  for (const c of G.sea) {
    c.t += dt; c.life -= dt;
    const dp = dist(c.x, c.y, p.x, p.y);
    if (c.spd === 2 && fast && dp < 190 && !c.flee) { c.flee = 1; c.a = Math.atan2(c.y - p.y, c.x - p.x); }
    if (c.flee) { c.flee += dt; c.x += Math.cos(c.a) * 240 * dt; c.y += Math.sin(c.a) * 240 * dt; if (c.flee > 1.6) c.life = 0; continue; }
    if (!c.spd) continue;
    c.wt -= dt;
    if (c.wt <= 0) { c.wt = 1 + Math.random() * 2.5; c.ta = c.a + (Math.random() - 0.5) * 2.6; }
    c.a += clamp((c.ta || c.a) - c.a, -1, 1) * dt * 2;
    const sp = c.spd === 2 ? 55 : 22, nx = c.x + Math.cos(c.a) * sp * dt, ny = c.y + Math.sin(c.a) * sp * dt;
    if (seaTile(Math.floor(nx / TS), Math.floor(ny / TS)) && Math.floor(ny / TS) > shoreY(Math.floor(nx / TS))) { c.x = nx; c.y = ny; } else { c.ta = c.a + Math.PI; c.wt = 1; }
  }
  G.sea = G.sea.filter(c => c.life > 0 && dist(c.x, c.y, p.x, p.y) < 1100);
}
function drawSeaShadows(t) {
  if (G.sea) for (const c of G.sea) {
    const r = 10 + c.sz * 7, a = c.flee ? Math.max(0, 1 - c.flee) : Math.min(1, c.t * 0.8, c.life * 0.5);
    ctx.globalAlpha = 0.42 * a; ctx.fillStyle = '#123a5a'; ell(c.x, c.y, r * 1.25, r * 0.75); ctx.fill();
    ctx.globalAlpha = 0.85 * a;
    for (let i = 0; i < 3; i++) { const ph = (c.t * 0.9 + i / 3) % 1; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; circ(c.x + Math.sin(i * 2.4 + c.t) * r * 0.5, c.y - ph * 40, 3 + ph * 4); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  drawTreasureMark(t);
}
function drawSwimmer(t) {
  const p = G.p, d = p.dive;
  const k = d ? d.t / 1.15 : 0, under = d && k > 0.22 && k < 0.82;
  // ripples
  for (let i = 0; i < 2; i++) { const ph = (t * 0.8 + i / 2) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.55 * (1 - ph)})`; ctx.lineWidth = 3; ell(p.x, p.y - 6, 30 + ph * 40, 9 + ph * 12); ctx.stroke(); }
  if (under) {
    for (let i = 0; i < 4; i++) { const ph = (t * 2 + i / 4) % 1; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; circ(p.x + Math.sin(i * 3 + t * 4) * 12, p.y - 10 - ph * 50, 3 + ph * 5); ctx.stroke(); }
    return;
  }
  const sink = d ? (k < 0.22 ? k / 0.22 : (1 - k) / 0.18) * 60 : 0;
  const bob = Math.sin(t * 3) * 3;
  ctx.save();
  ctx.beginPath(); ctx.rect(p.x - 140, p.y - 320, 280, 320 - 52 + bob); ctx.clip();
  const st = { t, walk: p.walk, blink: blinkAt(t), swollen: S.swollen };
  drawChar(playerChar(), p.x, p.y + 30 + sink + bob, p.dir, st);
  ctx.restore();
  ctx.fillStyle = 'rgba(190,232,255,0.55)'; ell(p.x, p.y - 22 + bob, 44, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3; ell(p.x, p.y - 22 + bob, 44, 12); ctx.stroke();
}

// sea creature icons
function seaIcon(it) {
  const c1 = it.c1, c2 = it.c2, F = col => { ctx.fillStyle = col; ctx.fill(); ctx.stroke(); };
  const eyes = (x, y, s) => { for (const k of [-1, 1]) { ctx.fillStyle = '#fff'; circ(x + k * s * 1.4, y, s); ctx.fill(); ctx.fillStyle = '#1a1a1a'; circ(x + k * s * 1.4, y + s * 0.2, s * 0.55); ctx.fill(); } };
  ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.lineJoin = 'round';
  switch (it.shape) {
    case 'star': ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 18 : 44; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r + 4); } ctx.closePath(); F(c1); ctx.fillStyle = c2; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; for (let j = 1; j <= 3; j++) { circ(Math.cos(a) * j * 9, Math.sin(a) * j * 9 + 4, 3); ctx.fill(); } } break;
    case 'anemone': for (let i = 0; i < 9; i++) { const a = Math.PI + i * Math.PI / 8; ctx.save(); ctx.translate(Math.cos(a) * 22, Math.sin(a) * 14 + 6); ctx.rotate(a + Math.PI / 2); ell(0, -10, 7, 20); F(c1); ctx.restore(); } rr(-28, 4, 56, 36, 12); F(c2); break;
    case 'barnacle': for (const [x, y, s] of [[-18, 14, 0.8], [18, 16, 0.75], [0, 0, 1]]) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); poly([-28, 30, -20, -14, 20, -14, 28, 30]); F(c1); ell(0, -14, 20, 8); F(c2); ctx.strokeStyle = shade(c1, -0.25); ctx.lineWidth = 2; for (const k of [-10, 0, 10]) line(k, -8, k * 1.4, 28, shade(c1, -0.25), 2); ctx.restore(); ctx.strokeStyle = OUT; ctx.lineWidth = 4; } break;
    case 'slug': { ctx.beginPath(); ctx.moveTo(-44, 20); ctx.quadraticCurveTo(-40, -24, 0, -20); ctx.quadraticCurveTo(40, -18, 44, 20); ctx.closePath(); F(c1); ctx.fillStyle = c2; for (let i = 0; i < 5; i++) { circ(-28 + i * 14, -6 + Math.sin(i) * 4, 5); ctx.fill(); } for (const k of [-1, 1]) { line(-26 + k * 6, -20, -32 + k * 10, -40, OUT, 5); ctx.fillStyle = c2; circ(-32 + k * 10, -40, 5); ctx.fill(); } if (it.id === 'seapig') { for (const k of [-24, -6, 12, 30]) { ell(k, 22, 6, 8); F(c1); } eyes(-30, -6, 4); } break; }
    case 'urchin': ctx.strokeStyle = c2; for (let i = 0; i < 26; i++) { const a = i * Math.PI * 2 / 26; line(Math.cos(a) * 20, Math.sin(a) * 20 + 4, Math.cos(a) * 46, Math.sin(a) * 46 + 4, c2, 4); } ctx.strokeStyle = OUT; circ(0, 4, 28); F(c1); break;
    case 'jelly': { ctx.globalAlpha = 0.9; for (let i = 0; i < 5; i++) { ctx.strokeStyle = c2; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-24 + i * 12, 6); ctx.quadraticCurveTo(-30 + i * 12, 28, -22 + i * 12, 46); ctx.stroke(); } ctx.strokeStyle = OUT; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 8, 38, Math.PI, 0); ctx.closePath(); F(c1); ctx.fillStyle = c2; for (let i = 0; i < 4; i++) { circ(Math.cos(i * 1.57 + 0.78) * 14, Math.sin(i * 1.57 + 0.78) * 7 - 8, 6); ctx.fill(); } ctx.globalAlpha = 1; break; }
    case 'cuke': ell(0, 6, 46, 20); F(c1); ctx.fillStyle = c2; for (let i = 0; i < 8; i++) { circ(-34 + i * 10, -6 + (i % 2) * 6, 4); ctx.fill(); } break;
    case 'octo': for (let i = 0; i < 6; i++) { const x = -30 + i * 12; ctx.beginPath(); ctx.moveTo(x - 5, 4); ctx.quadraticCurveTo(x + (i % 2 ? 10 : -10), 30, x + 2, 46); ctx.lineTo(x + 8, 44); ctx.quadraticCurveTo(x + 6, 24, x + 7, 4); ctx.closePath(); F(c1); } ell(0, -10, 34, 32); F(c1); ctx.fillStyle = c2; circ(-12, -22, 6); ctx.fill(); eyes(0, 0, 6); break;
    case 'grapes': line(0, 40, 0, -40, shade(c1, -0.3), 6); for (let i = 0; i < 18; i++) { const y = 34 - i * 4.2, x = (i % 3 - 1) * 12 + Math.sin(i) * 4; circ(x, y, 8); F(c1); ctx.fillStyle = 'rgba(255,255,255,0.6)'; circ(x - 2, y - 2, 2.5); ctx.fill(); } break;
    case 'crab': { const big = it.id === 'spidercrab'; ctx.strokeStyle = OUT; for (const k of [-1, 1]) for (let i = 0; i < 3; i++) { line(k * 20, 8 + i * 6, k * (big ? 52 : 44), 24 + i * 10, OUT, 7); line(k * 20, 8 + i * 6, k * (big ? 52 : 44), 24 + i * 10, c1, 3); } for (const k of [-1, 1]) { ell(k * 36, -20, 12, 10, k * 0.4); F(c1); } ell(0, 8, 30, 20); F(c1); ctx.fillStyle = c2; ell(0, 14, 18, 8); ctx.fill(); eyes(0, -6, 5); break; }
    case 'lobster': for (const k of [-1, 1]) { line(k * 10, -20, k * 26, -40, OUT, 6); ell(k * 28, -40, 12, 16, k * 0.3); F(c1); } for (let i = 0; i < 4; i++) { ell(0, -8 + i * 13, 18 - i * 2, 9); F(i % 2 ? c2 : c1); } poly([-14, 40, 0, 48, 14, 40, 0, 34]); F(c1); eyes(0, -16, 4); break;
    case 'shrimp': { ctx.beginPath(); ctx.arc(4, 4, 34, Math.PI * 0.75, Math.PI * 2.1); ctx.arc(4, 4, 14, Math.PI * 2.1, Math.PI * 0.75, true); ctx.closePath(); F(c1); ctx.strokeStyle = c2; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { const a = Math.PI * (0.95 + i * 0.28); line(4 + Math.cos(a) * 15, 4 + Math.sin(a) * 15, 4 + Math.cos(a) * 33, 4 + Math.sin(a) * 33, c2, 3); } ctx.strokeStyle = OUT; line(32, -10, 46, -30, OUT, 3); line(30, -6, 48, -18, OUT, 3); ctx.fillStyle = '#1a1a1a'; circ(30, -4, 4); ctx.fill(); break; }
    case 'clam': { const big = it.id === 'giantclam'; ctx.save(); if (big) ctx.scale(1.15, 1.15); ctx.beginPath(); ctx.moveTo(-40, 6); ctx.quadraticCurveTo(-40, -36, 0, -36); ctx.quadraticCurveTo(40, -36, 40, 6); ctx.closePath(); F(c1); ctx.beginPath(); ctx.moveTo(-40, 6); ctx.quadraticCurveTo(-36, 34, 0, 34); ctx.quadraticCurveTo(36, 34, 40, 6); ctx.closePath(); F(shade(c1, -0.12)); ctx.fillStyle = c2; ell(0, 6, 34, 5); ctx.fill(); ctx.strokeStyle = shade(c1, -0.3); ctx.lineWidth = 2; for (let i = -3; i <= 3; i++) line(i * 4, 2, i * 12, -30, shade(c1, -0.3), 2); ctx.restore(); break; }
    case 'abalone': ell(0, 4, 44, 32, -0.2); F(c1); ctx.fillStyle = c2; ell(6, 2, 30, 20, -0.2); ctx.fill(); ctx.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { circ(-30 + i * 10, -16 + i * 2, 3); ctx.fill(); } break;
    case 'squirt': ell(0, 8, 30, 36); F(c1); ctx.fillStyle = c2; for (let i = 0; i < 12; i++) { circ(-16 + (i % 4) * 11, -14 + Math.floor(i / 4) * 16, 4); ctx.fill(); } for (const k of [-1, 1]) { rr(k * 12 - 6, -40, 12, 18, 5); F(c1); } break;
    case 'nautilus': { ctx.beginPath(); ctx.arc(0, 4, 40, 0, Math.PI * 2); F(c1); ctx.strokeStyle = c2; ctx.lineWidth = 6; for (let i = 0; i < 7; i++) { const a = -0.6 + i * 0.5; line(Math.cos(a) * 12, 4 + Math.sin(a) * 12, Math.cos(a) * 38, 4 + Math.sin(a) * 38, c2, 6); } ctx.strokeStyle = OUT; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 4, 14, 0, Math.PI * 2); ctx.stroke(); for (let i = 0; i < 4; i++) { line(-36, 18 + i * 5, -52, 22 + i * 7, OUT, 3); } break; }
    case 'squid': { for (let i = 0; i < 5; i++) { line(-20 + i * 10, 18, -24 + i * 12, 46, OUT, 6); line(-20 + i * 10, 18, -24 + i * 12, 46, c1, 3); } poly([0, -46, 26, 0, 22, 22, -22, 22, -26, 0]); F(c1); poly([0, -46, 18, -26, -18, -26]); F(shade(c1, -0.15)); if (it.id === 'fireflysquid') { ctx.fillStyle = c2; for (let i = 0; i < 6; i++) { circ(-14 + (i % 3) * 14, -4 + Math.floor(i / 3) * 14, 4); ctx.fill(); } } eyes(0, 6, 5); break; }
    default: circ(0, 0, 30); F(c1);
  }
}

// ---------- treasure maps ----------
function tmapIcon() {
  ctx.lineWidth = 4; ctx.strokeStyle = OUT;
  poly([-42, -30, 42, -36, 38, 34, -40, 38]); ctx.fillStyle = '#f0dcaa'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c8e0a0'; ell(-6, 2, 24, 16); ctx.fill();
  ctx.strokeStyle = '#a07040'; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(-30, 24); ctx.quadraticCurveTo(-10, -4, 12, 0); ctx.stroke(); ctx.setLineDash([]);
  line(6, -8, 22, 8, '#d02020', 6); line(22, -8, 6, 8, '#d02020', 6);
}
function tmapSpotOk(x, y) { const t = ter(x, y); return (t === T_GRASS || t === T_SAND) && !BLK[y * MW + x] && !PROPAT[y * MW + x] && !objAt(x, y) && !doorAt(x, y) && !doorAt(x, y - 1); }
function newTreasureSpot() {
  for (let k = 0; k < 600; k++) {
    const x = 3 + Math.floor(Math.random() * (MW - 6)), y = 3 + Math.floor(Math.random() * (MH - 6));
    if (!tmapSpotOk(x, y)) continue;
    let near = false; for (const b of BUILD) if (x >= b.x - 1 && x <= b.x + b.w && y >= b.y - 1 && y <= b.y + b.h + 1) near = true;
    if (near) continue;
    return { x, y };
  }
  return null;
}
function ensureTreasure() {
  if (S.tmap && !objAt(S.tmap.x, S.tmap.y) && tmapSpotOk(S.tmap.x, S.tmap.y)) return S.tmap;
  S.tmap = newTreasureSpot();
  return S.tmap;
}
function tmapHint(sp) {
  const near = [];
  for (const b of BUILD) { const d = Math.hypot(b.x + b.w / 2 - sp.x, b.y + b.h - sp.y); near.push([d, b.kind === 'vhouse' && !lotState(b) ? VILL.find(v => v.id === b.vid).name + '\'s house' : b.kind === 'home' ? 'your house' : lotState(b) ? null : b.name]); }
  near.sort((a, b) => a[0] - b[0]);
  const lm = (near.find(n => n[1]) || [0, 'the plaza'])[1];
  const t = ter(sp.x, sp.y), where = t === T_SAND ? 'in the sand' : 'in the grass';
  const dir = sp.y < MH * 0.4 ? 'up north' : sp.y > MH * 0.7 ? 'down south' : sp.x < MW / 2 ? 'out west' : 'out east';
  return 'Buried ' + where + ' ' + dir + ', not far from ' + lm + '.';
}
async function readTreasureMap() {
  const sp = ensureTreasure();
  if (!sp) { await say('', 'The map is so faded you can\'t make anything out. Try again another day.'); return; }
  sfx('select');
  const mc = mapCanvas();
  await modal({
    kind: 'tmap', full: true,
    update() { if (tap('A') || tap('B') || tap('Y')) { sfx('close'); this.done(); } },
    draw(t) {
      dim(0.6);
      const sc = 11, mw = MW * sc, mh = MH * sc, mx = (W - mw) / 2, my = 150;
      ctx.fillStyle = OUT; rr(mx - 50, my - 110, mw + 100, mh + 190, 30); ctx.fill();
      ctx.fillStyle = '#f0dcaa'; rr(mx - 44, my - 104, mw + 88, mh + 178, 26); ctx.fill();
      text('Treasure Map', W / 2, my - 52, 50, '#6a4020', 'center', 900);
      ctx.save(); rr(mx, my, mw, mh, 18); ctx.clip(); ctx.imageSmoothingEnabled = false; ctx.drawImage(mc, mx, my, mw, mh); ctx.imageSmoothingEnabled = true;
      ctx.fillStyle = 'rgba(200,160,90,0.42)'; ctx.fillRect(mx, my, mw, mh); ctx.restore();
      ctx.lineWidth = 5; ctx.strokeStyle = '#8a5a30'; rr(mx, my, mw, mh, 18); ctx.stroke();
      for (const b of BUILD) { if (lotState(b)) continue; const bx = mx + (b.x + b.w / 2) * sc, by = my + (b.y + b.h / 2) * sc; ctx.fillStyle = b.kind === 'home' ? '#ffd040' : '#b07848'; rr(bx - 12, by - 10, 24, 20, 5); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#5a3a1a'; ctx.stroke(); }
      // the X
      const xx = mx + (sp.x + 0.5) * sc, xy = my + (sp.y + 0.5) * sc, pul = 1 + Math.sin(t * 5) * 0.12;
      ctx.save(); ctx.translate(xx, xy); ctx.scale(pul, pul);
      line(-18, -18, 18, 18, '#fff', 14); line(18, -18, -18, 18, '#fff', 14); line(-18, -18, 18, 18, '#d02020', 8); line(18, -18, -18, 18, '#d02020', 8);
      ctx.restore();
      // you
      if (G.room === 'out') { const ppx = mx + G.p.x / TS * sc, ppy = my + G.p.y / TS * sc; ctx.fillStyle = '#3a78e0'; circ(ppx, ppy, 11); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke(); text('You', ppx, ppy - 26, 24, '#fff', 'center', 900, OUT, 6); }
      text(tmapHint(sp), W / 2, my + mh + 40, 32, '#6a4020', 'center', 800);
      hints([['B', 'Close']], W / 2, H - 40, 'center');
    },
  });
  if (!S.daily.tmapTold) { S.daily.tmapTold = 1; toast('Dig at the X with a shovel to find the treasure!', 'info'); }
}
function drawTreasureMark(t) {
  if (!S.tmap || countItem('tmap') <= 0 || G.room !== 'out') return;
  const x = (S.tmap.x + 0.5) * TS, y = (S.tmap.y + 0.55) * TS;
  if (!inView(x, y, 100)) return;
  ctx.globalAlpha = 0.5 + Math.sin(t * 3) * 0.15;
  line(x - 14, y - 9, x + 14, y + 9, 'rgba(90,50,20,0.8)', 6); line(x + 14, y - 9, x - 14, y + 9, 'rgba(90,50,20,0.8)', 6);
  ctx.globalAlpha = 1;
}
const TREASURE_FURN = ['piratechest', 'lighthouse', 'ship', 'birdcage', 'crystal', 'globe', 'telescope'];
function treasureDig(x, y) {
  const sp = S.tmap; if (!sp || sp.x !== x || sp.y !== y || countItem('tmap') <= 0 || objAt(x, y)) return false;
  removeItem('tmap', 1); S.tmap = null;
  setObj(x, y, { t: 'hole' }); sfx('dig'); burst((x + 0.5) * TS, (y + 0.5) * TS, 'dot', 14, '#8a6a4a'); useTool();
  const amt = 2000 + Math.floor(Math.random() * 9) * 500, furn = pick(TREASURE_FURN);
  S.acorns += amt; stat('treasure');
  giveItem('gold', 1); giveItem(furn, 1);
  run(async () => {
    sfx('bigcatch'); burst(G.p.x, G.p.y - 120, 'sparkle', 24, '#ffe070');
    await banner('piratechest', 'You found buried treasure!', fmt(amt) + ' acorns, a gold nugget and ' + aName(IT[furn].name) + '!', true);
  });
  return true;
}

// ---------- Rocco's Sunday contests ----------
function roccoHere() { return TM.dwd === 0 && TM.hour >= 9 && TM.hour < 18; }
const CONTEST = { fish: { name: 'Fishing Derby', tool: 'rod', toolName: 'fishing rod', cup: 'derbycup', what: 'fish' }, bug: { name: 'Bug Hunt', tool: 'net', toolName: 'bug net', cup: 'bugcup', what: 'bugs' } };
const CONTEST_SECS = 180, CONTEST_TIERS = [40, 80, 130];
function contestPoints(id) { const it = IT[id]; return 10 + Math.min(40, Math.floor((it.price || 0) / 250)); }
function contestScore(id) {
  const c = G.contest, pts = contestPoints(id);
  c.pts += pts; c.n++;
  G.floats = G.floats || []; G.floats.push({ s: '+' + pts + ' points!', col: '#ffe070', x: G.p.x, y: G.p.y - 230, t: 0 });
}
async function roccoTalk(n) {
  if (G.contest) { await say(n, 'You\'re in the middle of a contest, champ! The clock\'s ticking. Go go go!'); return; }
  const first = !S.daily.roccoMet;
  S.daily.roccoMet = 1;
  await say(n, fillT(first ? 'Ahoy there, {p}! Rocco\'s the name, contests are my game! Every Sunday I bring a little friendly competition to the plaza.' : pick(['Back for more, {p}? I love the spirit!', 'The plaza\'s buzzing today, {p}! Ready to compete?'])));
  for (;;) {
    const tries = S.daily.contestTries || 0, best = S.contest || {};
    const opts = [['Fishing Derby!', 'fish'], ['Bug Hunt!', 'bug'], ['How does it work?', 'how'], ['See you!', 'bye']];
    const k = await choose(n, 'Which contest will it be? You can play ' + (3 - tries) + ' more time' + (3 - tries === 1 ? '' : 's') + ' today.', opts.map(o => o[0]), { cancel: 3 });
    const a = opts[k][1];
    if (a === 'bye') { await say(n, 'Good luck out there, champ!'); return; }
    if (a === 'how') {
      await say(n, 'You get three minutes to catch as many ' + 'fish or bugs as you can. Every catch is worth at least 10 points, and rarer critters are worth more!|Score ' + CONTEST_TIERS[0] + ' for bronze, ' + CONTEST_TIERS[1] + ' for silver and ' + CONTEST_TIERS[2] + ' for GOLD. Gold winners take home a shiny cup!');
      if (best.fish || best.bug) await say(n, 'Your best scores so far: ' + (best.fish || 0) + ' in the derby, ' + (best.bug || 0) + ' in the bug hunt.');
      continue;
    }
    if (G.hide) { await say(n, 'Looks like you\'re in the middle of a game of hide-and-seek! Finish that first, then come see me.'); return; }
    if (tries >= 3) { await say(n, 'Whew, that\'s three rounds already! Come back next Sunday and we\'ll go again.'); return; }
    const C = CONTEST[a], ti = findTool(C.tool);
    if (ti < 0) { await say(n, 'You\'ll need ' + aName(C.toolName) + ' for that one! Bramble sells them, or you can craft one.'); continue; }
    const go = await choose(n, 'The ' + C.name + '! Three minutes, as many ' + C.what + ' as you can. Ready?', ['Ready!', 'Not yet'], { cancel: 1 });
    if (go === 1) continue;
    S.daily.contestTries = tries + 1;
    S.eq = ti;
    G.contest = { k: a, t: CONTEST_SECS, pts: 0, n: 0, over: false, s: S };
    await say(n, 'On your marks... get set... GO!');
    sfx('star'); burst(G.p.x, G.p.y - 120, 'confetti', 20, null);
    return;
  }
}
function updateContest(dt) {
  const c = G.contest; if (!c) return;
  if (c.s && c.s !== S) { G.contest = null; return; }
  if (!c.over) { c.t -= dt; if (c.t <= 0) { c.t = 0; c.over = true; } }
  if (c.over && !G.busy && !G.ui.length && !G.p.act && !(G.p.dive)) run(contestEnd);
}
async function contestEnd() {
  const c = G.contest; if (!c) return;
  G.contest = null;
  if (G.bobber) reelIn(true);
  const C = CONTEST[c.k], tier = c.pts >= CONTEST_TIERS[2] ? 2 : c.pts >= CONTEST_TIERS[1] ? 1 : c.pts >= CONTEST_TIERS[0] ? 0 : -1;
  S.contest = S.contest || {};
  const rec = c.pts > (S.contest[c.k] || 0); if (rec) S.contest[c.k] = c.pts;
  sfx('star');
  await say('Rocco', 'TIME\'S UP! You caught ' + c.n + ' ' + (c.n === 1 ? (c.k === 'fish' ? 'fish' : 'bug') : C.what) + ' for ' + c.pts + ' points!' + (rec && c.pts > 0 ? ' That\'s a new personal best!' : ''));
  if (tier < 0) { await say('Rocco', 'Not quite a ribbon this time, but that was a fine effort! Try again, champ!'); return; }
  const prize = [1000, 2500, 5000][tier];
  S.acorns += prize; sfx('coins');
  if (tier >= 1) giveItem('tmap', 1);
  const newCup = tier === 2 && !(S.contest.cups && S.contest.cups[c.k]);
  if (tier === 2) { stat('contestgold'); S.contest.cups = S.contest.cups || {}; if (newCup) { S.contest.cups[c.k] = 1; giveItem(C.cup, 1); } }
  burst(G.p.x, G.p.y - 120, 'confetti', 30, null);
  await say('Rocco', ['Bronze ribbon! Nicely done!', 'SILVER! Now that\'s some skill!', 'GOLD!! Folks, we have a CHAMPION!'][tier] + ' Here are ' + fmt(prize) + ' acorns for you.');
  if (tier >= 1) toast('Rocco gave you a treasure map!', 'task');
  if (newCup) await banner(C.cup, 'You won the ' + IT[C.cup].name + '!', 'A shiny cup for your champion\'s shelf.', true);
}
function drawContestHud() {
  const c = G.contest; if (!c || uiFull()) return;
  const m = Math.floor(c.t / 60), s = Math.floor(c.t % 60), w = 620, x = (W - w) / 2, y = 30;
  panel(x, y, w, 110, { r: 34, fill: c.t < 20 ? '#ffe0d0' : PANEL });
  text(CONTEST[c.k].name, x + 36, y + 38, 34, INK2, 'left', 900);
  text(m + ':' + String(s).padStart(2, '0'), x + 36, y + 80, 46, c.t < 20 ? BAD : INK, 'left', 900);
  text(c.pts + ' pts', x + w - 36, y + 60, 56, INK, 'right', 900);
}

// ---------- Rowan's Saturday night music ----------
function rowanHere() { return TM.dwd === 6 && TM.hour >= 19; }
const RECORDS = {
  r_seaside: { name: 'Seaside Waltz', bpm: 96, root: 67, lead: 'guitar', pad: 'pad', perc: 0, swing: 0, prog: [0, 3, 4, 0, 5, 3, 4, 0], mel: ['4 _ _ 2 4 _', '5 _ _ 4 2 _', '3 _ _ 5 7 _', '4 _ _ _ . .', '7 _ _ 6 7 _', '9 _ _ 7 5 _', '6 _ 5 4 2 _', '0 _ _ _ . .'] },
  r_porch: { name: 'Front Porch Swing', bpm: 108, root: 65, lead: 'guitar', pad: 'arp', perc: 1, swing: 0.18, prog: [0, 0, 3, 3, 0, 5, 1, 4], mel: ['0 . 2 . 4 _ 4 .', '5 . 4 . 2 _ . .', '3 . 5 . 7 _ 7 .', '8 . 7 . 5 _ . .', '4 . 4 5 7 . 4 .', '5 _ 4 _ 2 _ 0 .', '1 . 3 . 5 . 4 3', '0 _ _ _ . . . .'] },
  r_lighthouse: { name: 'Lighthouse Lullaby', bpm: 70, root: 69, lead: 'bell', pad: 'pad', perc: 0, swing: 0, prog: [0, 5, 3, 4, 0, 5, 1, 4], mel: ['4 _ _ _ 2 _ _ _', '0 _ _ _ 2 _ 4 _', '5 _ _ _ 4 _ _ _', '2 _ _ _ . . . .', '7 _ _ _ 6 _ _ _', '4 _ _ _ 5 _ 4 _', '2 _ _ _ 1 _ _ _', '0 _ _ _ . . . .'] },
  r_acorns: { name: 'Acorn Shuffle', bpm: 124, root: 62, lead: 'pluck', pad: 'arp', perc: 2, swing: 0.2, prog: [0, 3, 0, 4, 0, 3, 4, 0], mel: ['0 2 4 . 4 2 0 .', '3 . 3 . 5 4 3 .', '4 . 7 . 7 5 4 .', '4 . 5 4 2 . . .', '0 2 4 . 4 2 0 .', '3 . 5 . 7 5 3 .', '4 . 2 . 1 . 2 .', '0 _ _ . . . . .'] },
  r_rainy: { name: 'Rainy Window', bpm: 78, root: 64, lead: 'epiano', pad: 'pad', perc: 1, swing: 0.08, prog: [5, 3, 0, 4, 5, 3, 1, 4], mel: ['5 _ 4 _ 2 _ 0 _', '1 _ 2 _ 3 _ . .', '4 _ 2 _ 4 _ 5 _', '4 _ _ _ . . . .', '7 _ 5 _ 4 _ 2 _', '3 _ 4 _ 5 _ 3 _', '4 _ 3 _ 1 _ 2 _', '0 _ _ _ . . . .'] },
  r_campfire: { name: 'Campfire Stories', bpm: 88, root: 60, lead: 'guitar', pad: 'arp', perc: 1, swing: 0.1, prog: [0, 4, 5, 3, 0, 4, 3, 4], mel: ['4 _ 4 . 5 _ 4 .', '2 _ 0 _ . . . .', '3 _ 3 . 4 _ 5 .', '4 _ 2 _ . . . .', '7 _ 7 . 6 _ 5 .', '4 _ 2 _ 0 _ . .', '1 _ 2 _ 3 _ 2 _', '0 _ _ _ . . . .'] },
  r_tidepool: { name: 'Tide Pool Twinkle', bpm: 100, root: 72, lead: 'marimba', pad: 'arp', perc: 1, swing: 0.06, prog: [0, 5, 3, 4, 0, 5, 3, 0], mel: ['0 4 7 4 9 7 4 .', '5 . 4 . 2 . . .', '3 5 8 5 10 8 5 .', '6 . 4 . 2 . . .', '0 4 7 4 9 7 11 .', '9 . 7 . 5 . 4 .', '3 . 4 . 2 . 1 .', '0 _ _ _ . . . .'] },
  r_starry: { name: 'Starry Sky', bpm: 72, root: 67, lead: 'flute', pad: 'pad', perc: 0, swing: 0, prog: [0, 3, 5, 4, 0, 3, 1, 4], mel: ['7 _ _ _ 9 _ 7 _', '5 _ _ _ 4 _ _ _', '5 _ _ _ 7 _ 8 _', '7 _ _ _ . . . .', '9 _ _ _ 11 _ 9 _', '7 _ _ _ 5 _ 4 _', '5 _ 4 _ 2 _ 1 _', '0 _ _ _ . . . .'] },
  r_picnic: { name: 'Picnic Polka', bpm: 132, root: 65, lead: 'pluck', pad: 'arp', perc: 2, swing: 0, prog: [0, 4, 4, 0, 0, 4, 4, 0], mel: ['4 4 5 . 7 . 4 .', '2 2 4 . 5 . 2 .', '3 3 4 . 6 . 3 .', '4 . 2 . 0 . . .', '4 4 5 . 7 . 9 .', '8 . 6 . 4 . 2 .', '3 . 4 . 5 . 6 .', '7 _ . 4 0 . . .'] },
  r_snowday: { name: 'Snow Day', bpm: 84, root: 70, lead: 'bell', pad: 'arp', perc: 1, swing: 0.1, prog: [0, 5, 1, 4, 0, 5, 3, 4], mel: ['4 _ 2 _ 4 _ 7 _', '6 _ 5 _ 4 _ . .', '3 _ 1 _ 3 _ 5 _', '4 _ 2 _ . . . .', '4 _ 2 _ 4 _ 9 _', '8 _ 7 _ 6 _ 5 _', '4 _ 3 _ 1 _ 2 _', '0 _ _ _ . . . .'] },
  r_breeze: { name: 'Hammock Breeze', bpm: 92, root: 63, lead: 'guitar', pad: 'pad', perc: 1, swing: 0.14, prog: [0, 3, 0, 3, 5, 4, 3, 4], mel: ['2 _ 4 _ 5 _ 4 2', '0 _ _ _ . . 2 .', '3 _ 5 _ 7 _ 5 3', '2 _ _ _ . . . .', '5 _ 7 _ 9 _ 7 5', '4 _ 2 _ 1 _ . .', '3 _ 2 _ 1 _ 2 _', '0 _ _ _ . . . .'] },
  r_cove: { name: 'Acorn Cove Blues', bpm: 82, root: 60, lead: 'epiano', pad: 'arp', perc: 1, swing: 0.22, prog: [0, 0, 3, 0, 4, 3, 0, 4], mel: ['0 . 2 3 4 . 2 .', '0 _ _ . . . . .', '3 . 5 6 7 . 5 .', '3 _ _ . . . . .', '4 . 4 5 7 . 6 4', '3 . 2 . 0 . . .', '0 . 2 . 4 . 2 .', '0 _ _ _ . . . .'] },
};
for (const k in RECORDS) { const r = RECORDS[k]; r.mel = r.mel.map(b => { const a = b.split(' '); while (a.length < 8) a.push(a.length % 2 ? '_' : '.'); return a.join(' '); }); SONGS[k] = r; r.bars = r.mel.map(s => s.split(' ')); }
const REC_IDS = Object.keys(RECORDS);
const REC_COLS = ['#e05a5a', '#ffb040', '#ffd040', '#5ac060', '#40a0e0', '#8a6ad0', '#ff8ac0', '#40c0b0'];
function recIconFn(col) { return (x, y, sz) => { const r = sz * 0.4; ctx.fillStyle = '#2a2a30'; circ(x, y, r); ctx.fill(); ctx.strokeStyle = '#4a4a55'; ctx.lineWidth = 2; for (const k of [0.82, 0.66]) { circ(x, y, r * k); ctx.stroke(); } ctx.fillStyle = col; circ(x, y, r * 0.38); ctx.fill(); ctx.fillStyle = '#2a2a30'; circ(x, y, r * 0.08); ctx.fill(); }; }
function songLen(id) { const s = SONGS[id]; return 64 * (60 / s.bpm / 2) * 2; }
function seasideMusic() {
  if (G.concert && G.room === 'out') { const n = G.npcs.find(x => x.id === 'rowan'); if (n && dist(n.x, n.y, G.p.x, G.p.y) < 900) return G.concert.song; }
  if (G.room === 'home' && S.homeSong && SONGS[S.homeSong] && S.home.items.some(i => IT[i.id] && IT[i.id].sh === 'record')) return S.homeSong;
  return null;
}
async function rowanTalk(n) {
  S.records = S.records || [];
  const first = !S.rowanMet; S.rowanMet = 1;
  if (first) await say(n, fillT('Oh, hey there. I\'m Rowan. I wander from island to island with my guitar, and Saturday nights I play right here in the plaza.|Got a song you\'d like to hear, {p}?'));
  else await say(n, fillT(pick(['Evening, {p}. The stars are out and the strings are tuned.', 'Hey, {p}! Pull up a bench. Music sounds better with friends around.'])));
  if (G.concert) { await say(n, 'I\'m right in the middle of a song! Let me finish this one first.'); return; }
  const played = S.daily.songs || 0;
  if (played >= 3) { await say(n, 'My fingers need a rest after three songs. Come back next Saturday night, okay?'); return; }
  const left = REC_IDS.filter(id => !S.records.includes(id));
  const rows = [{ label: 'Surprise me!', sub: left.length ? 'A song you don\'t have yet' : 'Any song', id: '?', iconFn: recIconFn('#ffd040') }]
    .concat(REC_IDS.map((id, i) => ({ label: RECORDS[id].name, sub: S.records.includes(id) ? 'You have this record' : 'New to you!', tag: S.records.includes(id) ? null : 'NEW', tagCol: '#e05a8a', id, iconFn: recIconFn(REC_COLS[i % REC_COLS.length]) })));
  const k = await openList('Rowan\'s songs', rows, { aLabel: 'Play it', col: '#5a4a8a' });
  if (k < 0 || !rows[k]) { await say(n, 'No worries. I\'ll be here till midnight.'); return; }
  let id = rows[k].id;
  if (id === '?') id = left.length ? pick(left) : pick(REC_IDS);
  S.daily.songs = played + 1;
  G.concert = { song: id, t: 0, dur: songLen(id), s: S };
  await say(n, '"' + RECORDS[id].name + '." One of my favorites. Here goes...');
}
function updateConcert(dt) {
  const c = G.concert; if (!c) return;
  const n = G.npcs.find(x => x.id === 'rowan');
  if (!n || G.room !== 'out' || (c.s && c.s !== S)) { G.concert = null; return; }
  c.t += dt;
  if (c.t >= c.dur && !G.busy && !G.ui.length) {
    G.concert = null;
    run(async () => {
      S.records = S.records || [];
      const id = c.song, isNew = !S.records.includes(id), near = dist(n.x, n.y, G.p.x, G.p.y) < 900;
      if (!near) return;
      emote(n, 'note');
      if (!isNew) { await say(n, 'Thanks for listening. That one never gets old.'); return; }
      S.records.push(id); sfx('star'); stat('records');
      const firstPlayer = !S.gotPlayer; if (firstPlayer) { S.gotPlayer = 1; giveItem('recordplayer', 1); }
      await say(n, 'Thanks for listening, friend. Here, I always carry spare copies. Take "' + RECORDS[id].name + '" home with you.');
      if (firstPlayer) await say(n, 'Oh, and you\'ll need something to play it on. Here, take my old record player. I\'ve got another one on the boat.');
      await banner('recordplayer', 'You got the record "' + RECORDS[id].name + '"!', 'Place a record player at home and press A on it to play your records.', true);
    });
  }
}
async function recordMenu() {
  S.records = S.records || [];
  if (!S.records.length) { await say('', 'You don\'t have any records yet. Rowan plays in the plaza on Saturday nights, and he shares copies of his songs!'); return; }
  const rows = [{ label: 'Turn it off', sub: S.homeSong ? 'Silence, or the usual home tune' : 'It\'s already off', id: 'off', iconFn: recIconFn('#c8c0b0') }]
    .concat(S.records.map(id => ({ label: RECORDS[id].name, sub: S.homeSong === id ? 'Playing now' : 'Rowan\'s record', tag: S.homeSong === id ? 'ON' : null, tagCol: '#4cb84c', id, iconFn: recIconFn(REC_COLS[REC_IDS.indexOf(id) % REC_COLS.length]) })));
  const k = await openList('Records  ' + S.records.length + '/' + REC_IDS.length, rows, { aLabel: 'Play', col: '#5a4a8a' });
  if (k < 0 || !rows[k]) return;
  const id = rows[k].id;
  S.homeSong = id === 'off' ? null : id; sfx('select');
  toast(S.homeSong ? 'Now playing: ' + RECORDS[id].name : 'The record player is quiet now.', 'info');
}
function drawRowanExtra(n, t) {
  // guitar in front, notes floating while he plays
  const s = n.dir === 2 ? -1 : 1, x = n.x + s * 6, y = n.y - 62, strum = G.concert ? Math.sin(t * 12) * 0.05 : 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.5 * s + strum); ctx.lineWidth = 4; ctx.strokeStyle = OUT;
  ctx.fillStyle = '#c07a3a'; ell(-10, 8, 22, 18); ctx.fill(); ctx.stroke(); ell(8, 4, 15, 13); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3a2a1a'; circ(0, 6, 6); ctx.fill();
  ctx.fillStyle = '#6a4020'; ctx.fillRect(18, 0, 46, 7); ctx.strokeRect(18, 0, 46, 7); ctx.fillRect(60, -3, 12, 13);
  ctx.restore();
  if (G.concert) for (let i = 0; i < 3; i++) { const ph = (t * 0.6 + i / 3) % 1; ctx.globalAlpha = Math.sin(ph * Math.PI); text(i % 2 ? '♫' : '♪', n.x + 40 + Math.sin(ph * 6 + i) * 20, n.y - 150 - ph * 90, 40, ['#ffd040', '#ff8ac0', '#8ad0ff'][i], 'center', 900, OUT, 6); }
  ctx.globalAlpha = 1;
}

// staff on the plaza
function seasideNpcs(out, keep, force, R) {
  xmasNpcs(out, keep, force, R);
  if (roccoHere()) { const [x, y] = nearWalk(PLAZA.x + 4, PLAZA.y - 1, R); out.push(keep.rocco && !force ? keep.rocco : mkNpc({ id: 'rocco', staff: 'rocco', name: 'Rocco', c: Object.assign(staffChar('rocco'), { hat: IT.cap }), x: (x + 0.5) * TS, y: (y + 0.7) * TS, still: true, pitch: STAFF.rocco.pitch })); }
  if (rowanHere()) { const [x, y] = nearWalk(PLAZA.x + 3, PLAZA.y + 3, R); out.push(keep.rowan && !force ? keep.rowan : mkNpc({ id: 'rowan', staff: 'rowan', name: 'Rowan', c: Object.assign(staffChar('rowan'), { hat: IT.beanie }), x: (x + 0.5) * TS, y: (y + 0.7) * TS, still: true, pitch: STAFF.rowan.pitch, extra: drawRowanExtra })); }
}
function seasideWant() { return (roccoHere() ? 1 : 0) + (rowanHere() ? 1 : 0); }

// ---------- reactions ----------
const REACTS = {
  wave: { name: 'Wave', snd: 'hop' }, happy: { name: 'Happy', snd: 'sparkle' }, laugh: { name: 'Laugh', snd: 'pickup' },
  clap: { name: 'Clap', snd: 'select' }, love: { name: 'Love', snd: 'sparkle' }, surprised: { name: 'Surprised', snd: 'error' },
  sad: { name: 'Sad', snd: 'back' }, sleepy: { name: 'Sleepy', snd: 'back' }, think: { name: 'Thinking', snd: 'select' },
  dance: { name: 'Dance', snd: 'star' }, shy: { name: 'Shy', snd: 'select' }, cheer: { name: 'Cheer', snd: 'star' }, grumpy: { name: 'Grumpy', snd: 'thud' },
};
const REACT_START = ['wave', 'happy', 'laugh'];
const REACT_TEACH = { pippa: 'love', barnaby: 'cheer', tofu: 'sleepy', juno: 'surprised', clover: 'shy', rococo: 'dance', mossy: 'think', ziggy: 'clap', fennel: 'dance', waffle: 'cheer', parsnip: 'sad', tansy: 'surprised', fern: 'shy', percival: 'think', wattle: 'sleepy', puddle: 'grumpy' };
const REACT_BUB = { wave: 'wave', happy: 'smile', laugh: 'laugh', clap: 'clap', love: 'heart', surprised: '!', sad: 'sad', sleepy: 'zzz', think: 'think', dance: 'note', shy: 'shy', cheer: 'cheer', grumpy: 'angry' };
function knownReacts() { if (!S.reacts) S.reacts = REACT_START.slice(); return S.reacts; }
async function reactTeach(n, v, vs, F) {
  const k = REACT_TEACH[v.id], known = knownReacts();
  if (!k || known.includes(k) || vs.fr < 8) return false;
  known.push(k); emote(n, REACT_BUB[k] === 'heart' ? 'heart' : 'note');
  await say(n, F('Hey {p}, can I show you something? It\'s how I say "' + REACTS[k].name.toLowerCase() + '" without any words, {cp}!'));
  sfx('star');
  await say('', 'You learned a new reaction: ' + REACTS[k].name + '!|' + (inp.padSeen ? 'Click the right stick (RS)' : 'Press V') + ' any time to react.');
  return true;
}
function doReact(k) {
  const p = G.p; if (!REACTS[k]) return;
  p.react = { k, t: 0 }; p.emote = REACT_BUB[k];
  sfx(REACTS[k].snd);
  if (k === 'love') burst(p.x, p.y - 150, 'heart', 6, '#ff6a9a');
  if (k === 'cheer' || k === 'happy') burst(p.x, p.y - 150, 'sparkle', 10, '#ffe070');
  stat('react');
  S.daily.reactFr = S.daily.reactFr || {};
  for (const n of G.npcs) {
    if (!n.v || n.sleeping || n.hiding || n.talk || dist(n.x, n.y, p.x, p.y) > 380) continue;
    faceTo(n, p.x, p.y);
    const back = k === 'grumpy' ? 'sad' : k === 'sad' ? 'heart' : k === 'sleepy' ? 'zzz' : k === 'surprised' ? '?' : REACT_BUB[k];
    setTimeout(() => { n.emote = back; n.emT = 2.2; n.dance = k === 'dance' ? 2.2 : 0; }, 250 + Math.random() * 400);
    if (!S.daily.reactFr[n.id] && k !== 'grumpy') { S.daily.reactFr[n.id] = 1; S.vill[n.id].fr = Math.min(100, S.vill[n.id].fr + 1); }
  }
  if (G.pet && S.pet && dist(G.pet.x, G.pet.y, p.x, p.y) < 380) { G.pet.emote = 'heart'; G.pet.emT = 1.6; }
}
function updateReact(dt) {
  const p = G.p; if (!p || !p.react) return;
  p.react.t += dt;
  if (p.react.t > 2.4) { p.react = null; p.emote = null; }
  for (const n of G.npcs) if (n.dance > 0) { n.dance -= dt; n.dir = [0, 3, 1, 2][Math.floor(n.dance * 5) % 4]; }
}
function reactPose(st) {
  const r = G.p.react; if (!r) return;
  const k = r.k, t = r.t;
  if (k === 'happy' || k === 'laugh' || k === 'cheer' || k === 'love') st.happy = true;
  if (k === 'laugh' || k === 'cheer' || k === 'clap') st.hop = Math.abs(Math.sin(t * (k === 'cheer' ? 9 : 12))) * (k === 'cheer' ? 18 : 6);
  if (k === 'dance') { st.hop = Math.abs(Math.sin(t * 10)) * 14; st.danceDir = [0, 3, 1, 2][Math.floor(t * 5) % 4]; }
  if (k === 'sleepy' || k === 'sad') st.blink = true;
  if (k === 'wave' || k === 'clap') st.swing = Math.sin(t * 14) * 0.6;
}
async function reactWheel() {
  const list = knownReacts().slice();
  let sel = Math.max(0, list.indexOf(G.lastReact || 'wave'));
  const k = await modal({
    kind: 'react',
    update() {
      const [nx, ny] = nav();
      const dpad = inp.held.LEFT || inp.held.RIGHT || inp.held.UP || inp.held.DOWN;
      if (inp.lastPad && !dpad && Math.hypot(inp.mx, inp.my) > 0.7 && list.length > 1) {
        const a = Math.atan2(inp.my, inp.mx), step = Math.PI * 2 / list.length;
        sel = ((Math.round((a + Math.PI / 2) / step) % list.length) + list.length) % list.length;
      } else if (nx || ny) { sel = (sel + (nx || ny) + list.length) % list.length; sfx('select'); }
      if (tap('A')) { this.done(list[sel]); return; }
      if (tap('B') || tap('RS')) { sfx('back'); this.done(null); }
    },
    draw(t) {
      const cx = W / 2, cy = H / 2 - 20, R = Math.max(220, 40 * list.length);
      ctx.fillStyle = 'rgba(30,20,10,0.35)'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,250,236,0.94)'; circ(cx, cy, R + 90); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = EDGE; ctx.stroke();
      text('Reactions', cx, cy - 22, 44, INK, 'center', 900);
      text(REACTS[list[sel]].name, cx, cy + 30, 38, '#c0603a', 'center', 900);
      list.forEach((id, i) => {
        const a = -Math.PI / 2 + i * Math.PI * 2 / list.length, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R, on = i === sel;
        ctx.fillStyle = on ? '#ffe08a' : '#fff'; circ(x, y, on ? 62 : 52); ctx.fill(); ctx.lineWidth = on ? 7 : 4; ctx.strokeStyle = on ? '#e08a2a' : EDGE; ctx.stroke();
        ctx.save(); ctx.translate(x, y); ctx.scale(on ? 1.6 : 1.3, on ? 1.6 : 1.3); reactIcon(REACT_BUB[id], 0, 0, t); ctx.restore();
      });
      hints([['A', 'React'], ['B', 'Close']], W / 2, H - 50, 'center');
    },
  });
  if (k) { G.lastReact = k; doReact(k); }
}
// drawn inside the emote bubble (also used by the wheel)
function reactIcon(kind, x, y, t) {
  const face = (mouth, extra) => { ctx.fillStyle = '#ffd860'; circ(x, y, 15); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke(); ctx.fillStyle = OUT; mouth(); if (extra) extra(); };
  const eyeDots = () => { circ(x - 5, y - 4, 2.2); ctx.fill(); circ(x + 5, y - 4, 2.2); ctx.fill(); };
  switch (kind) {
    case 'wave': { const w = Math.sin(t * 10) * 0.3; ctx.save(); ctx.translate(x, y + 8); ctx.rotate(w); ctx.fillStyle = '#ffd0a8'; ctx.strokeStyle = OUT; ctx.lineWidth = 2.5; rr(-9, -10, 18, 18, 6); ctx.fill(); ctx.stroke(); for (let i = 0; i < 4; i++) { rr(-9 + i * 5, -22, 4, 14, 2); ctx.fill(); ctx.stroke(); } rr(8, -6, 9, 4, 2); ctx.fill(); ctx.stroke(); ctx.restore(); break; }
    case 'smile': face(() => { eyeDots(); ctx.beginPath(); ctx.arc(x, y + 2, 7, 0.2, Math.PI - 0.2); ctx.lineWidth = 2.5; ctx.stroke(); }); break;
    case 'laugh': face(() => { ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x - 5, y - 3, 3, Math.PI, 0); ctx.stroke(); ctx.beginPath(); ctx.arc(x + 5, y - 3, 3, Math.PI, 0); ctx.stroke(); ctx.fillStyle = '#c04040'; ctx.beginPath(); ctx.arc(x, y + 3, 7, 0, Math.PI); ctx.closePath(); ctx.fill(); }); break;
    case 'sad': face(() => { eyeDots(); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y + 10, 6, Math.PI + 0.3, -0.3); ctx.stroke(); ctx.fillStyle = '#6ab0ff'; ell(x + 9, y + 2, 3, 5); ctx.fill(); }); break;
    case 'shy': face(() => { eyeDots(); ctx.lineWidth = 2.5; line(x - 3, y + 5, x + 3, y + 5, OUT, 2.5); ctx.fillStyle = '#ff8aa8'; ell(x - 9, y + 2, 4, 2.5); ctx.fill(); ell(x + 9, y + 2, 4, 2.5); ctx.fill(); }); break;
    case 'think': for (let i = 0; i < 3; i++) { ctx.fillStyle = '#6a7ab0'; circ(x - 10 + i * 10, y + 2, 3.5 + (Math.floor(t * 3) % 3 === i ? 1.5 : 0)); ctx.fill(); } break;
    case 'clap': { const k = Math.abs(Math.sin(t * 12)) * 6; ctx.fillStyle = '#ffd0a8'; ctx.strokeStyle = OUT; ctx.lineWidth = 2.5; ell(x - 6 - k, y, 7, 11, 0.3); ctx.fill(); ctx.stroke(); ell(x + 6 + k, y, 7, 11, -0.3); ctx.fill(); ctx.stroke(); line(x - 14, y - 14, x - 18, y - 18, '#ffb020', 2.5); line(x + 14, y - 14, x + 18, y - 18, '#ffb020', 2.5); break; }
    case 'cheer': ctx.fillStyle = '#ffc020'; starPath(x, y, 15, 7); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke(); break;
    case 'heart': drawHeart(x, y + 3, 12, '#ff6a9a'); break;
    case 'zzz': text('z z', x, y, 20, '#6a7ab0', 'center', 900); break;
    case 'note': text('♪', x, y + 1, 30, '#a060e0', 'center', 900); break;
    case '!': text('!', x, y + 1, 32, '#ff5a3a', 'center', 900); break;
    case '?': text('?', x, y + 1, 30, '#4a7ad0', 'center', 900); break;
    case 'angry': text('#', x, y + 1, 28, '#e04040', 'center', 900); break;
    default: return false;
  }
  return true;
}

// ---------- daily hooks, news, update ----------
function seasideNews() {
  if (!S || S.news13) return;
  S.news13 = 1;
  knownReacts();
  addMail('Juniper', fillT('Dear {p}, the sea is calling! I\'ve enclosed a wetsuit. Wear it, face the ocean from the beach and press A to swim. Look for bubbles and press A to dive for sea creatures, then bring them to Pemberton!|Keep an eye on message bottles too: some hold treasure maps. Dig at the X!|Rocco runs fishing and bug contests in the plaza every Sunday, and Rowan plays his guitar there on Saturday nights.|One more thing: everyone has been learning to say things without words. Click the right stick (or press V) to react, and your neighbors may teach you more! Juniper'), { id: 'wetsuitblue', n: 1 });
  toast('New letter from Juniper! Check your mailbox.', 'info');
}
function petWaitAshore(pt, dt) {
  // while you swim, your pet waits for you on the nearest dry spot
  const tx = Math.floor(pt.x / TS), ty = Math.floor((pt.y - 4) / TS);
  pt.walk = -1; pt.sitT += dt; pt.face = G.p.x < pt.x ? -1 : 1;
  if (walkable(tx, ty)) return;
  let best = null, bd = 1e9;
  const px = Math.floor(G.p.x / TS), py = Math.floor(G.p.y / TS);
  for (let r = 0; r <= 10 && !best; r++) for (let y = py - r; y <= py + r; y++) for (let x = px - r; x <= px + r; x++) {
    if (!walkable(x, y)) continue; const d = Math.hypot(x - px, y - py); if (d < bd) { bd = d; best = [x, y]; }
  }
  if (best) { pt.x = (best[0] + 0.5) * TS; pt.y = (best[1] + 0.7) * TS; }
}
function updateSeaside(dt) {
  if (!S) return;
  updateSwim(dt); updateSea(dt); updateContest(dt); updateConcert(dt); updateReact(dt); xmasUpdate(dt);
}
function drawSeasideHud() { drawContestHud(); }
