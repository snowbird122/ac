// ===== December update: a pet, hide-and-seek, snowmen, island paths, home cooking =====

// ---------- shared: "any fruit" style recipe ingredients ----------
const ANY = { '@fruit': ['fruit', 'any fruit'], '@fish': ['fish', 'any fish'], '@flower': ['flower', 'any flower'], '@mush': ['mush', 'any mushroom'], '@shell': ['shell', 'any seashell'] };
function anyCat(id) { return ANY[id] ? ANY[id][0] : null; }

// ---------- home cooking ----------
// id, name, look, color, sell price, recipe
const COOK_DISHES = [
  ['smoothie', 'fruit smoothie', 'cup', '#ff8a6a', 600, { '@fruit': 2 }],
  ['flowertea', 'flower tea', 'tea', '#e8b0d0', 300, { '@flower': 2 }],
  ['grilledfish', 'grilled fish', 'plate', '#8aa0b8', 450, { '@fish': 1, branch: 2 }],
  ['snowcone', 'snow cone', 'cone', '#8ad0ff', 450, { snowflake: 1, '@fruit': 1 }],
  ['fruitpie', 'fruit pie', 'pie', '#e0784a', 900, { '@fruit': 3, wood: 1 }],
  ['chowder', 'seaside chowder', 'bowl', '#f4ead8', 800, { '@fish': 1, scallop: 1 }],
  ['mushsoup', 'mushroom soup', 'bowl', '#c89a6a', 700, { '@mush': 2 }],
  ['acorncookie', 'acorn cookies', 'cookie', '#c8884a', 500, { acornnut: 3 }],
  ['pumpkinsoup', 'pumpkin soup', 'bowl', '#ff9a2a', 900, { pumpkin: 2 }],
];
for (const [id, name, look, c1, price, rec] of COOK_DISHES) { defItem({ id, name, cat: 'dish', look, c1, price, edible: true }); REC[id] = rec; }
const COOK_START = ['smoothie', 'flowertea', 'grilledfish', 'snowcone'];
BOTTLE_RECIPES.push('fruitpie', 'chowder');
const DISH_LINES = { smoothie: 'Cold, fruity and smooth!', flowertea: 'Warm and flowery. So calming.', grilledfish: 'Smoky and crispy. Yum!', snowcone: 'Brr! Sweet and icy!', fruitpie: 'Flaky crust, sweet filling. Perfect!', chowder: 'Creamy, salty, cozy.', mushsoup: 'Earthy and warm. Mmm.', acorncookie: 'Crunchy little cookies!', pumpkinsoup: 'Silky, sweet and warm!' };

function dishIcon(it, F) {
  const c = it.c1;
  ctx.save(); ctx.scale(1.3, 1.3); dishArt(it, F, c); ctx.restore();
}
function dishArt(it, F, c) {
  if (it.look === 'cup' || it.look === 'tea') {
    if (it.look === 'cup') { poly([-26, -30, 26, -30, 18, 40, -18, 40]); F('#e8f4ff'); poly([-23, -16, 23, -16, 17, 36, -17, 36]); F(c); line(10, -48, 2, -18, '#f05a8a', 6); ctx.fillStyle = '#7ad04a'; circ(-14, -34, 9); ctx.fill(); }
    else { ell(0, 34, 44, 10); F('#f4f0ea'); rr(-28, -14, 56, 46, 14); F('#ffffff'); ell(0, -12, 26, 8); F(c); ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(32, 8, 12, -1.3, 1.3); ctx.stroke(); ctx.lineWidth = 4; ctx.fillStyle = '#ff9ac0'; circ(-6, -14, 4); ctx.fill(); }
  } else if (it.look === 'plate') {
    ell(0, 14, 48, 22); F('#f4f0ea'); ctx.save(); ctx.translate(0, 4); fishPath('fish', '#c89058', '#e8b070', 0.9); ctx.restore(); ctx.strokeStyle = 'rgba(70,40,20,0.6)'; ctx.lineWidth = 4; for (const x of [-14, 0, 14]) line(x - 6, -6, x + 6, 14, 'rgba(70,40,20,0.6)', 4); ctx.strokeStyle = OUT;
  } else if (it.look === 'bowl') {
    ctx.beginPath(); ctx.moveTo(-44, -4); ctx.quadraticCurveTo(-40, 44, 0, 44); ctx.quadraticCurveTo(40, 44, 44, -4); ctx.closePath(); F('#7ab0d8');
    ell(0, -4, 44, 12); F(c); ctx.fillStyle = shade(c, -0.2); for (const [x, y] of [[-16, -6], [6, -2], [18, -8]]) { circ(x, y, 5); ctx.fill(); }
    for (const x of [-12, 4, 18]) { ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, -22); ctx.quadraticCurveTo(x + 8, -32, x, -42); ctx.stroke(); } ctx.strokeStyle = OUT; ctx.lineWidth = 4;
  } else if (it.look === 'pie') {
    ell(0, 20, 46, 16); F('#f4f0ea'); ctx.beginPath(); ctx.moveTo(-40, 6); ctx.lineTo(0, -34); ctx.lineTo(40, 6); ctx.quadraticCurveTo(0, 24, -40, 6); F('#f0c878'); poly([-30, 4, 0, -22, 30, 4]); F(c);
    ctx.strokeStyle = '#d8a050'; ctx.lineWidth = 5; for (const x of [-12, 8]) { ctx.beginPath(); ctx.moveTo(x - 10, 2); ctx.lineTo(x + 10, -14); ctx.stroke(); } ctx.strokeStyle = OUT; ctx.lineWidth = 4;
  } else if (it.look === 'cookie') {
    for (const [x, y] of [[-18, 10], [18, 10], [0, -14]]) { circ(x, y, 22); F(c); ctx.fillStyle = '#7a4a2a'; for (let i = 0; i < 3; i++) { circ(x - 8 + i * 8, y - 4 + (i % 2) * 8, 3); ctx.fill(); } }
  } else if (it.look === 'cone') {
    poly([-24, -6, 24, -6, 0, 44]); F('#e8b870'); circ(0, -18, 28); F(c); ctx.fillStyle = '#ff6a8a'; circ(-8, -30, 8); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.6)'; circ(8, -26, 6); ctx.fill();
  }
}

// ---------- the pet ----------
const PET_COATS = {
  cat: [['Ginger', '#f0a050', '#fff1dc', '#c8783a'], ['Silver', '#9a9aa6', '#ececf2', '#6a6a78'], ['Midnight', '#3a3438', '#f4f0f0', '#241e22'], ['Cream', '#f4e2c4', '#fffaf0', '#c8a888']],
  dog: [['Cocoa', '#9a6236', '#f6e6cc', '#6a3e1e'], ['Honey', '#e8b860', '#fff4dc', '#b8883a'], ['Patches', '#f6f2ec', '#f6f2ec', '#8a5a3a'], ['Shadow', '#3a3436', '#c89060', '#221c1e']],
};
const PET_NAMES = { cat: ['Mochi', 'Biscuit', 'Clementine', 'Pip', 'Nutmeg'], dog: ['Maple', 'Buddy', 'Pickles', 'Scout', 'Waffles'] };
const PET_FINDS = () => [['pouch', 3], ['present', 3], [pick(['cowrie', 'sanddollar', 'conch', 'scallop', 'seaglass']), 3], ['fossilU', 2], ['starfrag', 1], [pick(Object.keys(FRUITS).filter(f => f !== S.native && f !== 'coconut')), 2]];
function petSound() {
  if (!S.pet) return;
  if (S.pet.kind === 'cat') { tone({ f: 620, f2: 880, slide: 0.12, v: 0.12, dur: 0.16, type: 'triangle' }); tone({ f: 880, f2: 520, slide: 0.22, t: 0.14, v: 0.12, dur: 0.26, type: 'triangle' }); }
  else { for (const t of [0, 0.18]) { noise({ f: 900, v: 0.12, dur: 0.07, q: 1, t }); tone({ f: 330, f2: 220, slide: 0.08, v: 0.16, dur: 0.1, type: 'square', t }); } }
}
function petReset() { G.pet = null; }
function petSpawn() {
  const p = G.p, [dx] = DIRV[p.dir];
  G.pet = { x: p.x - (dx || 1) * 60, y: p.y + 8, dir: 3, face: 1, walk: -1, t: 0, sitT: 0, emote: null, emT: 0, room: G.room, stuck: 0, hop: 0, outT: 0, seek: null };
  if (!petFree(G.pet.x, G.pet.y)) { G.pet.x = p.x; G.pet.y = p.y; }
}
function petFree(x, y) { return !tileSolid(Math.floor(x / TS), Math.floor((y - 4) / TS)); }
function updatePet(dt) {
  if (!S || !S.pet || !G.p) { G.pet = null; return; }
  if (!G.pet || G.pet.room !== G.room) petSpawn();
  const pt = G.pet, p = G.p;
  pt.t += dt;
  if (pt.emT > 0) { pt.emT -= dt; if (pt.emT <= 0) pt.emote = null; }
  if (p.swim && G.room === 'out') { pt.seek = null; petWaitAshore(pt, dt); return; }
  if (pt.hop > 0) pt.hop = Math.max(0, pt.hop - dt);
  // once a day the pet sniffs out a little treasure
  if (G.room === 'out' && S.pet.findDay !== TM.dayKey && !pt.seek) {
    pt.outT += dt;
    if (pt.outT > 75 && !G.busy && !G.ui.length) {
      const tx = Math.floor(p.x / TS), ty = Math.floor(p.y / TS);
      const spot = emptyTiles((x, y) => Math.abs(x - tx) + Math.abs(y - ty) >= 2 && Math.abs(x - tx) <= 4 && Math.abs(y - ty) <= 3 && walkable(x, y) && !objAt(x, y), Math.random, 300);
      if (spot) { pt.seek = { x: (spot[0] + 0.5) * TS, y: (spot[1] + 0.7) * TS, st: 'go', t: 0 }; pt.emote = '!'; pt.emT = 1.4; petSound(); }
      else pt.outT = 60;
    }
  }
  let tx, ty, speed;
  const dp = dist(pt.x, pt.y, p.x, p.y);
  if (pt.seek) {
    const s = pt.seek; s.t += dt;
    if (s.st === 'go') { tx = s.x; ty = s.y; speed = 300; if (dist(pt.x, pt.y, s.x, s.y) < 10 || s.t > 6) { s.st = 'dig'; s.t = 0; } }
    else if (s.st === 'dig') { tx = pt.x; ty = pt.y; speed = 0; if (Math.random() < dt * 12) burst(pt.x, pt.y, 'dot', 1, '#8a6a4a'); if (s.t > 1.6) { s.st = 'back'; s.t = 0; sfx('dig'); } }
    else { tx = p.x; ty = p.y + 10; speed = 330; if (dp < 90 || s.t > 8) { pt.seek = null; petFound(); } }
  } else {
    const [dx, dy] = DIRV[p.dir];
    tx = p.x - dx * 78 + (dy ? 46 : 0); ty = p.y - dy * 60 + 6;
    speed = dp > 320 ? 470 : dp > 150 ? 330 : 240;
    if (dist(pt.x, pt.y, tx, ty) < 40 || (dp < 120 && p.walk < 0)) { tx = pt.x; ty = pt.y; speed = 0; }
  }
  if (dp > 950 && !pt.seek) { petSpawn(); return; }
  const ddx = tx - pt.x, ddy = ty - pt.y, d = Math.hypot(ddx, ddy);
  if (speed > 0 && d > 4) {
    const st = Math.min(d, speed * dt), mx = ddx / d * st, my = ddy / d * st, ox = pt.x, oy = pt.y;
    if (petFree(pt.x + mx, pt.y)) pt.x += mx;
    if (petFree(pt.x, pt.y + my)) pt.y += my;
    const moved = dist(ox, oy, pt.x, pt.y);
    if (Math.abs(ddx) > 6) pt.face = ddx < 0 ? -1 : 1;
    pt.walk = moved > 0.2 ? (pt.walk < 0 ? 0 : pt.walk + moved / 60) : -1;
    pt.sitT = 0;
    if (moved < st * 0.3) { pt.stuck += dt; if (pt.stuck > 1.2) { pt.stuck = 0; if (pt.seek) pt.seek.t = 99; else if (dp > 160) petSpawn(); } } else pt.stuck = 0;
  } else { pt.walk = -1; pt.sitT += dt; if (dp < 200 && Math.abs(p.x - pt.x) > 20) pt.face = p.x < pt.x ? -1 : 1; }
  if (pt.sitT > 6 && Math.random() < dt * 0.06 && !pt.emote) { pt.emote = pick(['note', 'heart', 'zzz']); pt.emT = 2; }
}
async function petFound() {
  const pt = G.pet; S.pet.findDay = TM.dayKey; pt.outT = 0;
  const pool = PET_FINDS(), tot = pool.reduce((a, b) => a + b[1], 0); let r = Math.random() * tot, id = pool[0][0];
  for (const [k, w] of pool) { r -= w; if (r <= 0) { id = k; break; } }
  if (!IT[id]) id = 'pouch';
  petSound(); pt.emote = 'heart'; pt.emT = 2; pt.hop = 0.4;
  giveItem(id, 1); stat('petfind');
  toast(S.pet.name + ' found ' + aName(IT[id].name) + ' and brought it to you!', 'task');
}
function petInFront() {
  if (!G.pet || !S.pet) return false;
  const [fx, fy] = frontPt(58);
  return dist(fx, fy, G.pet.x, G.pet.y) < 62;
}
function petPet() {
  const pt = G.pet; if (!pt) return;
  pt.face = G.p.x < pt.x ? -1 : 1; pt.hop = 0.35; pt.sitT = 0;
  petSound(); floatFx(pt.x, pt.y - 70, 'heart', '#ff6a8a'); floatFx(pt.x + 18, pt.y - 60, 'heart', '#ff8aa8');
  G.p.happyT = 1;
  if (S.pet.petDay !== TM.dayKey) { S.pet.petDay = TM.dayKey; S.pet.bond = (S.pet.bond || 0) + 1; stat('petpat'); }
  const k = S.pet.kind === 'cat' ? ['purrs happily.', 'rubs against your leg.', 'blinks slowly at you. That means love!', 'kneads the ground with tiny paws.'] : ['wags so hard the whole body wiggles!', 'licks your hand.', 'rolls over for belly rubs!', 'gives a happy little woof.'];
  floatText(S.pet.name + ' ' + pick(k), '#fff4c0');
}
function drawPet(t) {
  const pt = G.pet; if (!pt || !S.pet) return;
  const kind = S.pet.kind, coat = (PET_COATS[kind] || PET_COATS.cat)[S.pet.coat || 0] || PET_COATS.cat[0];
  const [, body, belly, dark] = coat;
  const sit = pt.walk < 0 && pt.sitT > 1.2 && !(pt.seek && pt.seek.st === 'dig');
  const dig = pt.seek && pt.seek.st === 'dig';
  const hop = pt.hop > 0 ? Math.sin(pt.hop / 0.35 * Math.PI) * 18 : 0;
  const step = pt.walk >= 0 ? Math.sin(pt.walk * Math.PI * 2) : 0;
  ctx.save(); ctx.translate(pt.x, pt.y);
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ell(0, 0, 30, 9); ctx.fill();
  ctx.translate(0, -hop - (pt.walk >= 0 ? Math.abs(step) * 3 : 0)); ctx.scale(pt.face, 1);
  ctx.lineWidth = 3.5; ctx.strokeStyle = OUT; ctx.lineJoin = 'round';
  const F = c => { ctx.fillStyle = c; ctx.fill(); ctx.stroke(); };
  const tw = Math.sin(t * (sit ? 2 : 6)) * (kind === 'dog' ? 0.5 : 0.25);
  // tail
  ctx.save(); ctx.translate(sit ? -16 : -26, sit ? -14 : -26); ctx.rotate((kind === 'cat' ? -0.9 : -0.6) + tw);
  ctx.beginPath(); if (kind === 'cat') { ctx.moveTo(0, 0); ctx.quadraticCurveTo(-14, -18, -6, -34); ctx.lineWidth = 9; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = body; ctx.stroke(); }
  else { ell(-4, -12, 6, 14); F(kind === 'dog' && S.pet.coat === 2 ? dark : body); }
  ctx.restore(); ctx.lineWidth = 3.5; ctx.strokeStyle = OUT;
  if (sit) {
    for (const s of [-1, 1]) { ell(s * 9, -6, 7, 6); F(body); }
    ell(0, -22, 19, 20); F(body); ell(4, -18, 9, 13); ctx.fillStyle = belly; ctx.fill();
  } else if (dig) {
    ell(-4, -24, 26, 15); F(body);
    for (const s of [-1, 1]) { const k = Math.sin(t * 20 + s) * 5; rr(14 + s * 4, -16 + k, 8, 16, 4); F(body); }
    rr(-24, -16, 8, 16, 4); F(body);
  } else {
    for (const [lx, ph] of [[-18, 0], [-8, Math.PI], [10, Math.PI], [20, 0]]) { const k = pt.walk >= 0 ? Math.sin(pt.walk * Math.PI * 2 + ph) * 5 : 0; rr(lx - 4 + k, -16, 8, 16, 4); F(body); }
    ell(0, -26, 28, 15); F(body); ell(2, -20, 18, 7); ctx.fillStyle = belly; ctx.fill();
    if (kind === 'dog' && S.pet.coat === 2) { ctx.fillStyle = dark; ell(-8, -30, 9, 7); ctx.fill(); }
  }
  // head
  const hx = sit ? 4 : dig ? 18 : 22, hy = sit ? -48 : dig ? -26 : -42;
  ctx.save(); ctx.translate(hx, hy);
  if (kind === 'cat') { for (const s of [-1, 1]) { poly([s * 6, -10, s * 16, -24, s * 18, -4]); F(body); ctx.fillStyle = '#ffb0c0'; poly([s * 9, -10, s * 15, -19, s * 15, -7]); ctx.fill(); } }
  else { for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 13, -8); ctx.rotate(s * 0.35 + tw * 0.3); ell(0, 8, 7, 13); F(S.pet.coat === 2 ? dark : (S.pet.coat === 3 ? body : dark)); ctx.restore(); } }
  circ(0, 0, 17); F(body);
  if (kind === 'dog' && S.pet.coat === 2) { ctx.fillStyle = dark; ell(-6, -6, 7, 6); ctx.fill(); }
  if (kind === 'dog' && S.pet.coat === 3) { ctx.fillStyle = belly; ell(6, 5, 10, 7); ctx.fill(); }
  ell(8, 6, 8, 6); ctx.fillStyle = belly; ctx.fill();
  const blink = (t + pt.x * 0.01) % 4 < 0.12 || (sit && pt.sitT > 10 && pt.emote === 'zzz');
  ctx.fillStyle = '#2a1e1a';
  if (blink) { line(1, -3, 7, -3, '#2a1e1a', 3); } else { ell(4, -3, 3.2, 4); ctx.fill(); ctx.fillStyle = '#fff'; circ(5, -4.5, 1.2); ctx.fill(); }
  ctx.fillStyle = kind === 'cat' ? '#ff8aa0' : '#2a1e1a'; ell(15, 4, 3.5, 2.6); ctx.fill();
  if (kind === 'cat') { ctx.strokeStyle = 'rgba(60,40,30,0.55)'; ctx.lineWidth = 1.5; for (const y of [5, 9]) line(14, y, 26, y - 1 + (y - 7), 'rgba(60,40,30,0.55)', 1.5); }
  else if (pt.walk >= 0 || pt.hop > 0) { ctx.fillStyle = '#ff7a90'; ell(12, 12, 4, 5); ctx.fill(); }
  ctx.restore();
  // collar
  ctx.restore();
  if (pt.emote) drawEmote(pt.x - 20, pt.y + 100, pt.emote, t);
}
async function adoptPet(n) {
  await say(n, fillT('A litter of kittens and puppies turned up at Cove Hall this week, {p}. They\'re darling, and they all need a loving home!'));
  const k = await choose(n, 'Would you like to take one home? They\'ll follow you everywhere!', ['A kitten, please!', 'A puppy, please!', 'Not right now'], { cancel: 2 });
  if (k === 2) { await say(n, 'That\'s all right. They\'ll be here if you change your mind!'); return; }
  const kind = k === 0 ? 'cat' : 'dog', word = kind === 'cat' ? 'kitten' : 'puppy';
  const coats = PET_COATS[kind];
  const c = await choose(n, 'Which ' + word + ' would you like? They\'re all so sweet!', coats.map(x => x[0] + (kind === 'cat' ? ['  (orange tabby)', '  (gray)', '  (black)', '  (cream)'] : ['  (chocolate brown)', '  (golden)', '  (white with spots)', '  (black and tan)'])[coats.indexOf(x)]).concat(['Let me think about it']), { cancel: coats.length });
  if (c >= coats.length) { await say(n, 'Take your time. They\'ll be here when you\'re ready!'); return; }
  await say(n, 'Oh, good choice! What will you name your new ' + word + '?');
  const sug = pick(PET_NAMES[kind]);
  let name = await nameKeyboard(sug, { title: 'Name your ' + word, max: 10 });
  if (name == null) { await say(n, 'No rush! Come back when you\'ve thought of the perfect name.'); return; }
  name = name.trim() || sug;
  S.pet = { kind, coat: c, name, bond: 0, petDay: null, findDay: TM.dayKey, since: TM.dayKey };
  G.pet = null; petSpawn(); G.pet.hop = 0.4; petSound();
  sfx('star'); burst(G.pet.x, G.pet.y - 40, 'sparkle', 14, '#fff6a0');
  await say(n, fillT(name + ' already loves you, {p}! Press A while facing ' + name + ' to give a pat. Every day, ' + name + ' will sniff out a little treasure for you on your walks.'));
  stat('pet');
}

// ---------- hide-and-seek ----------
const HIDE_SECS = 180;
function hideOk() { return G.room === 'out' && TM.hour >= 7 && TM.hour < 19 && !isRaining() && !G.hide && !G.contest; }
function hideHostToday(v) { return S.daily && S.daily.hideHost === v.id && !S.daily.hideDone; }
async function hideInvite(n, v, F) {
  if (!hideOk()) { await say(n, F('Let\'s play hide-and-seek when it\'s daytime and not raining, {cp}!')); return; }
  const mates = G.npcs.filter(m => m.v && !m.visitor && m.id !== v.id && !m.sleeping && villWhere(m.v) === 'out');
  if (!mates.length) { await say(n, F('Hmm, everyone else is busy right now. Ask me again a bit later, {cp}!')); return; }
  const k = await choose(n, F('Want to play hide-and-seek, {p}? ' + (mates.length > 1 ? 'Me and two friends' : 'Me and a friend') + ' will hide somewhere near here. You\'ll have 3 minutes to find us! Ready?'), ['Ready!', 'Maybe later'], { cancel: 1 });
  if (k !== 0) { await say(n, F('Okay! Come find me when you want to play, {cp}!')); return; }
  await say(n, F('Close your eyes and count to ten... no peeking, {cp}!'));
  hideStart(n, shuffle(mates.slice()).slice(0, 2));
}
function hideSpots(count) {
  const px = Math.floor(G.p.x / TS), py = Math.floor(G.p.y / TS), out = [];
  const near = (x, y) => out.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) < 7);
  const ok = (x, y, r0, r1) => { const d = Math.hypot(x - px, y - py); return d >= r0 && d <= r1 && walkable(x, y) && !objAt(x, y) && !PROPAT[y * MW + x] && !near(x, y) && !doorAt(x, y + 1); };
  // best spots: just behind (north of) a grown tree, so the leaves cover them
  const trees = [...OBJ.values()].filter(o => o.t === 'tree' && o.st >= 3 && o.kind !== 'palm');
  shuffle(trees);
  for (const r of [[5, 16], [4, 22], [3, 30]]) {
    for (const tr of trees) { if (out.length >= count) break; if (ok(tr.x, tr.y - 1, r[0], r[1])) out.push([tr.x, tr.y - 1, 'tree']); }
    if (out.length >= count) break;
  }
  // otherwise crouch in a bush
  for (let i = 0; i < 600 && out.length < count; i++) { const x = px + Math.round((Math.random() - 0.5) * 30), y = py + Math.round((Math.random() - 0.5) * 22); if (ok(x, y, 5, 18) && ter(x, y) === T_GRASS) out.push([x, y, 'bush']); }
  return out;
}
function hideStart(host, mates) {
  const who = [host].concat(mates), spots = hideSpots(who.length);
  G.hide = { t: HIDE_SECS, list: [], host: host.id, done: false, gig: 3, s: S };
  who.forEach((n, i) => { const s = spots[i]; if (!s) return; G.hide.list.push({ id: n.id, x: s[0], y: s[1], how: s[2], found: false }); });
  S.daily.hideDone = true; stat('hide');
  hideApply();
  sfx('giggle');
  toast('Find ' + G.hide.list.length + ' hiding neighbors in 3 minutes! Listen for giggles and rustling leaves.', 'task');
}
function hideApply() {
  if (G.hide && G.hide.s !== S) G.hide = null;
  if (!G.hide || G.room !== 'out') return;
  for (const h of G.hide.list) {
    if (h.found) continue;
    const n = G.npcs.find(m => m.id === h.id); if (!n) continue;
    n.x = (h.x + 0.5) * TS; n.y = (h.y + 0.62) * TS; n.tx = null; n.dir = 0; n.still = true; n.hiding = h.how; n.walk = -1; n.emote = null;
  }
}
function updateHide(dt) {
  const h = G.hide; if (!h) return;
  if (G.mode !== 'play' || h.s !== S) { G.hide = null; return; }
  if (h.done) return;
  h.t -= dt;
  if (G.room === 'out') {
    // little hints: a giggle and rustling leaves when you're close
    h.gig -= dt;
    for (const s of h.list) {
      if (s.found) continue;
      const d = Math.hypot(G.p.x / TS - (s.x + 0.5), G.p.y / TS - (s.y + 0.6));
      if (d < 5 && Math.random() < dt * 1.2) burst((s.x + 0.5) * TS + (Math.random() - 0.5) * 60, (s.y + 0.2) * TS, 'leaf', 1, '#6ab04a');
      if (d < 7 && h.gig <= 0) { h.gig = 5 + Math.random() * 4; sfx('giggle'); }
    }
  }
  if (h.t <= 0 && !G.busy && !G.ui.length) { h.done = true; run(() => hideFinish(false)); }
}
async function hideFound(n) {
  const h = G.hide, s = h && h.list.find(x => x.id === n.id);
  if (!s || s.found) return false;
  s.found = true; n.hiding = false; n.still = false; n.happy = 1.5;
  sfx('boing'); burst(n.x, n.y - 80, 'confetti', 16, '#ffd040'); emote(n, '!', 1.6);
  const left = h.list.filter(x => !x.found).length;
  await say(n, fillT(pick(['Eek! You found me, {p}!', 'Aww, you found me already!', 'How did you know I was here?!', 'Hee hee! You got me, {p}!']) + (left ? ' ' + left + ' more to go!' : ''), { cp: n.v.cp }));
  if (!left) { h.done = true; await hideFinish(true); }
  return true;
}
async function hideFinish(all) {
  const h = G.hide; if (!h) return;
  const found = h.list.filter(x => x.found);
  for (const s of h.list) { const n = G.npcs.find(m => m.id === s.id); if (n) { n.hiding = false; n.still = false; } }
  const host = G.npcs.find(m => m.id === h.host && !m.sleeping) || '';
  if (!all) { sfx('miss'); await say(host, 'Time\'s up! You found ' + found.length + ' of ' + h.list.length + '. ' + (host ? (found.length ? 'Nice seeking!' : 'We were too sneaky this time!') + ' Let\'s play again another day!' : 'Your neighbors had fun hiding. Maybe next time!')); }
  else { sfx('star'); await say(host, fillT('You found everybody! You\'re a hide-and-seek champion, {p}!')); }
  for (const s of found) { if (S.vill[s.id]) S.vill[s.id].fr += 2; }
  if (found.length) { giveItem('present', found.length); await itemCard('present', 'You got ' + (found.length > 1 ? found.length + ' presents' : 'a present') + ' for finding ' + (found.length > 1 ? found.length + ' neighbors' : 'a neighbor') + '!', null); }
  if (all) { S.acorns += 1000; sfx('coins'); toast('Bonus for finding everyone: 1,000 acorns!', 'task'); stat('hidewin'); }
  G.hide = null;
}
function drawHideBush(n, t) {
  if (n.hiding !== 'bush') return;
  const x = n.x, y = n.y, wob = Math.sin(t * 3 + x) * 2, G1 = '#4f9a48', G2 = '#68b25c';
  const blobs = [[-32, -14, 30], [32, -14, 30], [0, -8, 32], [-26, -52, 32], [26, -52, 32], [0, -84, 34]];
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.16)'; ell(0, 4, 60, 14); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#2f6a34';
  for (const [bx, by, r] of blobs) { ctx.fillStyle = G1; circ(bx + wob, by, r); ctx.fill(); ctx.stroke(); }
  for (const [bx, by, r] of blobs) { ctx.fillStyle = G2; circ(bx + wob - 4, by - 4, r - 8); ctx.fill(); }
  if (PAL.snow) { ctx.fillStyle = '#ffffff'; for (const [bx, by, r] of blobs.slice(3)) { ell(bx + wob, by - r + 10, r * 0.7, 10); ctx.fill(); } }
  ctx.restore();
}
function drawHideHud() {
  const h = G.hide; if (!h || h.done || h.s !== S) return;
  const left = Math.max(0, Math.ceil(h.t)), found = h.list.filter(x => x.found).length;
  const w = 640, x = W / 2 - w / 2, y = 30;
  panel(x, y, w, 96, { r: 32, fill: left <= 30 ? '#ffe4d8' : PANEL });
  text('Hide-and-seek', x + 34, y + 48, 34, INK, 'left', 900);
  text('Found ' + found + ' of ' + h.list.length, x + 34, y + 80, 26, INK2, 'left', 800);
  text(Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'), x + w - 34, y + 64, 56, left <= 30 ? BAD : INK, 'right', 900);
}

// ---------- snowmen ----------
const SNOWMAN_NAMES = ['Flurry', 'Pebble', 'Drift', 'Sleet', 'Button', 'Puff', 'Mitten', 'Crumpet'];
function snowDaily(R) {
  const balls = [], men = [];
  for (const o of OBJ.values()) { if (o.t === 'snowball') balls.push(o); if (o.t === 'snowman') men.push(o); }
  if (!TM.snowGround) { for (const o of balls.concat(men)) setObj(o.x, o.y, null); return; }
  // snowmen slowly melt after a week
  const age = o => (new Date(TM.dayKey) - new Date(o.day || TM.dayKey)) / 864e5;
  for (const o of men) if (age(o) >= 7) setObj(o.x, o.y, null);
  for (const o of balls) { if (!o.day) o.day = TM.dayKey; if (age(o) >= 3 || doorAt(o.x, o.y - 1)) setObj(o.x, o.y, null); }
  // fresh snowballs near the plaza and your house
  const spots = [[PLAZA.x, PLAZA.y, 5, 12], [PLAZA.x, PLAZA.y, 5, 12], [BUILD[3].dx, BUILD[3].dy, 3, 9], [PLAZA.x, PLAZA.y, 8, 16]];
  let have = balls.filter(o => objAt(o.x, o.y) === o).length;
  for (const [cx, cy, r0, r1] of spots) {
    if (have >= 4) break;
    const p = emptyTiles((x, y) => { const d = Math.hypot(x - cx, y - cy); return d >= r0 && d <= r1 && freeGround(x, y) && ballRoom(x, y); }, R, 400);
    if (p) { setObj(p[0], p[1], { t: 'snowball', sz: 1, day: TM.dayKey }); have++; }
  }
}
function ballRoom(x, y) { let n = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (ballFree(x + dx, y + dy)) n++; return n >= 3; }
function ballFree(x, y) { const t = ter(x, y); return (t === T_GRASS || t === T_SAND || t === T_DIRT || t === T_PATH || t === T_BRICK) && !BLK[y * MW + x] && !objAt(x, y) && !PROPAT[y * MW + x] && !doorAt(x, y) && !doorAt(x, y - 1); }
function pushSnow() {
  const p = G.p; if (G.room !== 'out' || (G.rollCd || 0) > G.t) return;
  const [fx, fy] = frontTile(), o = objAt(fx, fy);
  if (!o || o.t !== 'snowball') return;
  const [dx, dy] = DIRV[p.dir], nx = fx + dx, ny = fy + dy, tg = objAt(nx, ny);
  G.rollCd = G.t + 0.3; p.push = 0;
  if (tg && tg.t === 'snowball') {
    if (o.sz < 2 && tg.sz < 2) { sfx('thud'); floatText('Roll them bigger first!'); return; }
    if (o.sz >= tg.sz) { sfx('thud'); floatText('Push the smaller ball onto the bigger one!'); return; }
    setObj(fx, fy, null);
    const man = { t: 'snowman', body: tg.sz, head: o.sz, day: TM.dayKey, name: pick(SNOWMAN_NAMES), scarf: pick(['#e0483c', '#3a7fd0', '#4cb84c', '#ffb43a', '#c06ad0']) };
    setObj(nx, ny, man);
    sfx('star'); burst((nx + 0.5) * TS, (ny + 0.2) * TS, 'sparkle', 18, '#ffffff'); stat('snowman');
    floatText(snowGrade(man) === 'perfect' ? 'A perfect snowman!' : 'You made a snowman!', '#e8f6ff');
    return;
  }
  if (!ballFree(nx, ny)) { sfx('thud'); return; }
  setObj(fx, fy, null); o.x = nx; o.y = ny; o.day = TM.dayKey; o.rt = G.t; o.rdx = dx; o.rdy = dy; setObj(nx, ny, o);
  o.sz = Math.min(5, Math.round((o.sz + 0.4) * 10) / 10);
  sfx('rustle'); burst((nx + 0.5) * TS, (ny + 0.8) * TS, 'dot', 5, '#ffffff');
}
async function snowballTalk(o) {
  const k = await choose('', 'A snowball! Walk into it to roll it, and it grows as it rolls. Push a smaller ball into a bigger one to make a snowman.', ['Leave it', 'Break it up'], { cancel: 0 });
  if (k === 1) { setObj(o.x, o.y, null); sfx('rustle'); burst((o.x + 0.5) * TS, (o.y + 0.5) * TS, 'dot', 14, '#ffffff'); }
}
function snowGrade(m) { const r = m.head / m.body; return m.body >= 4 && r >= 0.55 && r <= 0.8 ? 'perfect' : m.body >= 2.5 && r >= 0.4 && r <= 0.9 ? 'good' : 'small'; }
async function snowmanTalk(o) {
  const g = snowGrade(o), r = o.head / o.body;
  if (g === 'perfect') {
    await say(o.name, 'Brrr-illiant! I\'m ' + o.name + ', and I am a PERFECT snowman! Look at my proportions!');
    if (!o.gave) {
      o.gave = 1;
      const pool = ['snowman', 'icelamp', 'snowflakerug'].filter(id => IT[id] && REC[id] && !S.recipes.includes(id));
      giveItem('snowflake', 3); sfx('sparkle');
      if (pool.length) { const id = pool[0]; S.recipes.push(id); sfx('star'); await say(o.name, 'Here, take these snowflakes. And let me tell you a secret recipe I know...'); await banner(id, 'You learned to make ' + aName(IT[id].name) + '!', 'Craft it at any workbench.', true); }
      else await itemCard('snowflake', o.name + ' gave you 3 snowflakes!', null);
    } else await say(o.name, 'Come back any time. I\'ll be right here... until I melt!');
  } else if (g === 'good') {
    await say(o.name, 'Hi! I\'m ' + o.name + '. I\'m a pretty good snowman, but ' + (r > 0.8 ? 'my head is a little too big for my body.' : r < 0.55 ? 'my head is a little small for my body.' : 'I wish my body were a little bigger.') + ' Try rolling the big ball a long way!');
    if (!o.gave) { o.gave = 1; giveItem('snowflake', 1); await itemCard('snowflake', o.name + ' gave you a snowflake!', null); }
  } else await say(o.name, 'I\'m ' + o.name + ', a teeny tiny snowman! Roll the snowballs farther to make them bigger. A big body and a slightly smaller head make the best snowman!');
}
function drawSnowball(o, px, py, t) {
  let ox = 0, oy = 0; const a = G.t - (o.rt || -9);
  if (a >= 0 && a < 0.25) { const k = 1 - a / 0.25; ox = -o.rdx * TS * k; oy = -o.rdy * TS * k; }
  const r = 14 + o.sz * 8, cx = px + TS / 2 + ox, cy = py + TS * 0.78 + oy;
  ctx.fillStyle = 'rgba(60,80,120,0.18)'; ell(cx, cy, r * 0.95, r * 0.32); ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = '#9ab0cc'; circ(cx, cy - r * 0.92, r); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(160,190,230,0.35)'; ell(cx + r * 0.2, cy - r * 0.6, r * 0.75, r * 0.5); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; circ(cx - r * 0.35, cy - r * 1.3, r * 0.22); ctx.fill();
}
function drawSnowman(o, px, py, t) {
  const cx = px + TS / 2, cy = py + TS * 0.78, rb = 16 + o.body * 8, rh = 12 + o.head * 7;
  ctx.fillStyle = 'rgba(60,80,120,0.18)'; ell(cx, cy, rb, rb * 0.32); ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = '#9ab0cc';
  circ(cx, cy - rb * 0.92, rb); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
  const hy = cy - rb * 1.8 - rh * 0.85;
  // twig arms
  for (const s of [-1, 1]) { line(cx + s * rb * 0.8, cy - rb * 1.1, cx + s * (rb + 26), cy - rb * 1.5 - 10, '#7a5a3a', 5); line(cx + s * (rb + 14), cy - rb * 1.3 - 6, cx + s * (rb + 18), cy - rb * 1.3 - 20, '#7a5a3a', 4); }
  ctx.fillStyle = '#2a2430'; for (let i = 0; i < 3; i++) { circ(cx, cy - rb * 1.45 + i * rb * 0.38, 4); ctx.fill(); }
  ctx.strokeStyle = '#9ab0cc'; circ(cx, hy, rh); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
  // scarf
  ctx.fillStyle = o.scarf; rr(cx - rh * 0.95, hy + rh * 0.62, rh * 1.9, 12, 6); ctx.fill(); rr(cx + rh * 0.3, hy + rh * 0.7, 12, 28, 5); ctx.fill();
  // face
  ctx.fillStyle = '#2a2430'; circ(cx - rh * 0.33, hy - rh * 0.18, 3.8); ctx.fill(); circ(cx + rh * 0.33, hy - rh * 0.18, 3.8); ctx.fill();
  ctx.fillStyle = '#ff8a2a'; poly([cx - 3, hy + 2, cx + 3, hy + 2, cx + rh * 0.55 + 10, hy + 6]); ctx.fill();
  for (let i = -2; i <= 2; i++) { ctx.fillStyle = '#2a2430'; circ(cx + i * rh * 0.16, hy + rh * 0.38 + Math.abs(i) * -2.5, 2.2); ctx.fill(); }
  if (snowGrade(o) === 'perfect' && Math.sin(t * 2 + px) > 0.6) { ctx.fillStyle = '#fff6a0'; starPath(cx + rh + 10, hy - rh - 6, 9, 4); ctx.fill(); }
}

// ---------- island paths ----------
const PATH_STYLES = { stone: ['stone path', T_PATH], brick: ['brick path', T_BRICK], dirt: ['dirt path', T_DIRT] };
defItem({ id: 'pathkit', name: 'path kit', cat: 'tool', tool: 'path', dur: 999, price: 0 });
function applyPaths() {
  // undo the last island's paths, then lay this island's
  if (G.pathsOn) for (const i in G.pathsOn) TER[i] = T_GRASS;
  G.pathsOn = {};
  for (const i in (S && S.paths) || {}) { const st = PATH_STYLES[S.paths[i]]; if (st && TER[i] === T_GRASS) { TER[i] = st[1]; G.pathsOn[i] = 1; } }
  G.pathsFor = S; invalidateChunks();
}
function pathChunks(x, y) {
  for (let yy = y - 1; yy <= y + 1; yy++) for (let xx = x - 1; xx <= x + 1; xx++) CHUNKS.delete(chunkKey(Math.floor(xx / CH), Math.floor(yy / CH)));
}
function pathLabel() {
  const [x, y] = frontTile(), i = y * MW + x;
  if (S.paths[i]) return S.paths[i] === S.pathStyle ? 'Remove path' : 'Change to ' + PATH_STYLES[S.pathStyle][0];
  return pathCanLay(x, y) ? 'Lay ' + PATH_STYLES[S.pathStyle][0] : null;
}
function pathCanLay(x, y) { const i = y * MW + x; return ter(x, y) === T_GRASS && !BLK[i] && !PROPAT[i] && !objAt(x, y) && !doorAt(x, y); }
function layPath() {
  const [x, y] = frontTile(), i = y * MW + x, st = S.pathStyle || 'stone';
  if (S.paths[i]) {
    if (S.paths[i] === st) { delete S.paths[i]; delete G.pathsOn[i]; TER[i] = T_GRASS; sfx('dig'); burst((x + 0.5) * TS, (y + 0.6) * TS, 'dot', 6, '#6ab04a'); }
    else { S.paths[i] = st; TER[i] = PATH_STYLES[st][1]; sfx('rock'); burst((x + 0.5) * TS, (y + 0.6) * TS, 'dot', 6, '#c8b89a'); }
  } else if (pathCanLay(x, y)) {
    S.paths[i] = st; G.pathsOn[i] = 1; TER[i] = PATH_STYLES[st][1]; sfx(st === 'dirt' ? 'dig' : 'rock'); burst((x + 0.5) * TS, (y + 0.6) * TS, 'dot', 8, st === 'brick' ? '#c0684a' : st === 'dirt' ? '#a07850' : '#c8c0b0'); stat('path');
  } else { sfx('error'); floatText('You can only lay paths on open grass.'); return; }
  pathChunks(x, y);
}
async function pathStyleMenu() {
  const keys = Object.keys(PATH_STYLES);
  const k = await choose('', 'Which kind of path should the kit lay?', keys.map(s => cap(PATH_STYLES[s][0]) + (s === S.pathStyle ? '  (now)' : '')).concat(['Never mind']), { cancel: keys.length });
  if (k < keys.length) { S.pathStyle = keys[k]; sfx('select'); toast('The path kit now lays ' + PATH_STYLES[keys[k]][0] + '. Face open grass and press X!', 'tool'); }
}
function brickLayer(x0, y0, x1, y1) {
  const isB = (x, y) => ter(x, y) === T_BRICK;
  blobLayer(x0, y0, x1, y1, isB, '#8a5a44', 24, -2);
  blobLayer(x0, y0, x1, y1, isB, PAL.snow ? '#dca698' : '#c4785a', 24, -8);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (isB(x, y)) {
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const bx = x * TS + c * 24 + (r % 2 ? -12 : 0) + 2, by = y * TS - 8 + r * 24 + 2;
      if (!isB(Math.floor((bx + 10) / TS), Math.floor((by + 18) / TS))) continue;
      ctx.fillStyle = shade(PAL.snow ? '#d88a78' : '#c8684a', (hash2(x * 3 + c, y * 3 + r, 5) - 0.5) * 0.16); rr(bx, by, 21, 20, 4); ctx.fill();
    }
  }
}

// ---------- news, daily hooks, Juniper ----------
function extrasDaily(R) {
  const res = RES();
  if (res.length) S.daily.hideHost = pick(res, R).id;
  S.daily.hideDone = false;
  snowDaily(R);
}
function extrasNews() {
  if (!S || S.news12) return;
  S.news12 = 1;
  if (S.daily && !S.daily.hideHost && RES().length) { S.daily.hideHost = pick(RES()).id; S.daily.hideDone = false; }
  for (const r of COOK_START) if (!S.recipes.includes(r)) S.recipes.push(r);
  addMail('Juniper', fillT('Dear {p}, so much is new at Acorn Cove! A litter of kittens and puppies needs homes, so come see me at Cove Hall if you\'d like a pet. I also made you a path kit: hold it, face open grass and press X to lay stone, brick or dirt paths. Your workbench knows four new cooking recipes, and neighbors adore home-cooked food as gifts. Oh, and someone is always up for a game of hide-and-seek! Warmly, Juniper'), { id: 'pathkit', n: 1 });
}
function hasPathKit() { return findTool('path') >= 0 || S.storage.some(x => x && x.id === 'pathkit') || S.mail.some(m => m.att && m.att.id === 'pathkit'); }
function pathKitIcon(F) {
  for (const [x, y, c] of [[-22, 22, '#c8c0b0'], [16, 28, '#c4785a'], [0, -8, '#d8cfb8']]) { rr(x - 20, y - 14, 40, 28, 10); F(c); }
  ctx.save(); ctx.translate(26, -24); ctx.rotate(0.6); rr(-6, -34, 12, 34, 5); F('#a87040'); poly([-14, 0, 14, 0, 0, 30]); F('#b8c0c8'); ctx.restore();
}
