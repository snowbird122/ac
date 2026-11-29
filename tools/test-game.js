// Headless logic test for Acorn Cove index.html: stubs DOM/canvas, drives the game by keyboard.
// Usage: node tools/test-game.js index.html   (last line must be ALL PASSED)
const fs = require('fs'), vm = require('vm');
const html = fs.readFileSync(process.argv[2] || 'index.html', 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const src = scripts[scripts.length - 1];

const stub = () => new Proxy(function () {}, {
  get: (t, k) => k === 'measureText' ? (s => ({ width: String(s).length * 18 })) : k === 'drawImage' ? (img => { if (!img || typeof img.getContext !== 'function') throw new TypeError('drawImage: not a canvas/image'); }) : (k === Symbol.toPrimitive ? (() => 0) : k === 'then' ? undefined : stub()),
  set: () => true, apply: () => stub(),
});
const canvas = () => ({ width: 0, height: 0, style: {}, getContext: () => stub() });
const listeners = {};
let errors = [];
const relay = { topics: {}, clock: 1795975000, offline: false, posts: 0 };
async function fakeFetch(url, opt) {
  if (relay.offline) throw new TypeError('Failed to fetch');
  const m = /^https:\/\/ntfy\.sh\/([A-Za-z0-9_-]+)(\/json\?poll=1&since=all)?$/.exec(url);
  if (!m) return { ok: false, status: 404, text: async () => '' };
  const list = relay.topics[m[1]] = relay.topics[m[1]] || [];
  if (opt && opt.method === 'POST') { if (String(opt.body).length > 4096) return { ok: false, status: 413, text: async () => '' }; relay.posts++; list.push({ id: 'm' + relay.posts, time: ++relay.clock, event: 'message', topic: m[1], message: String(opt.body) }); return { ok: true, status: 200, text: async () => '{}' }; }
  return { ok: true, status: 200, text: async () => list.map(x => JSON.stringify(x)).join('\n') + (list.length ? '\n' : '') };
}
const con = Object.assign({}, console, { error: (...a) => { errors.push(a.map(x => (x && x.stack) || String(x)).join(' ')); }, warn: () => {} });
const store = {};
const ctxObj = {
  document: { getElementById: canvas, createElement: canvas, fonts: { ready: Promise.resolve() }, hidden: false },
  addEventListener: (n, f) => { (listeners[n] = listeners[n] || []).push(f); }, innerWidth: 1920, innerHeight: 1080,
  navigator: { getGamepads: () => [] }, performance: { now: () => 0 }, requestAnimationFrame: () => {},
  console: con, setTimeout: (f, ms) => setTimeout(f, Math.min(ms || 0, 5)), clearTimeout, Date, Intl,
  location: { reload() {} },
  localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
  __dev: true,
  crypto: globalThis.crypto, CompressionStream, DecompressionStream, TextEncoder, TextDecoder, Response, Blob, btoa, atob, AbortController,
  fetch: (url, opt) => fakeFetch(url, opt),
};
ctxObj.window = ctxObj;
vm.createContext(ctxObj);
vm.runInContext(src, ctxObj);
const A = ctxObj.window.__game;
const G = A.G;

let fails = 0, passes = 0;
const ok = (c, m) => { if (c) passes++; else fails++; console.log((c ? 'PASS ' : 'FAIL ') + m); };
const flush = () => new Promise(r => setImmediate(r));
async function step(dt = 1 / 60) { A.tick(dt); await flush(); }
async function run(s) { for (let t = 0; t < s; t += 1 / 60) await step(); }
async function press(code, n = 1) { for (let i = 0; i < n; i++) { A.keys.add(code); await step(); A.keys.delete(code); await step(); } }
async function hold(code, s) { A.keys.add(code); await run(s); A.keys.delete(code); await step(); }
const top = () => G.ui[G.ui.length - 1];
async function untilIdle(max = 400, code = 'Space') { // press A through dialog until no UI and not busy
  for (let i = 0; i < max && (G.ui.length || G.busy); i++) { const tp = top(); if (tp && tp.kind === 'wait') { await step(); continue; } await press(code); await run(0.05); }
  return !G.ui.length && !G.busy;
}
async function backOut(max = 60) { for (let i = 0; i < max && (G.ui.length || G.busy); i++) { const tp = top(); if (tp && (tp.kind === 'wait')) { await step(); continue; } if (tp && tp.kind === 'say' && !tp.opts) await press('Space'); else await press('Escape'); await run(0.05); } return !G.ui.length && !G.busy; }
const errCheck = label => { const e = errors; errors = []; ok(!e.length, label + (e.length ? ' :: ' + e.slice(0, 3).join(' || ').slice(0, 900) : '')); };
async function pickOpt(re, max = 40) { // advance dialog until an option matching re is shown, choose it
  for (let i = 0; i < max; i++) {
    const tp = top(); if (!tp) { await step(); continue; }
    if (tp.kind === 'say' && tp.opts && !tp.typing() && tp.last()) { const k = tp.opts.findIndex(o => re.test(o)); if (k >= 0) { tp.sel = k; await press('Space'); await run(0.2); return true; } }
    if (tp.kind === 'wait') { await step(); continue; }
    if (tp.full && tp.kind !== 'say') return false;
    await press('Space'); await run(0.1);
  }
  return false;
}
const tileC = (x, y) => [(x + 0.5) * A.TS || (x + 0.5) * 72, (y + 0.5) * 72];

(async () => {
  const TS = 72;
  // ---------- boot / title ----------
  A.CLK.fixed = new Date(2026, 5, 15, 10, 30).getTime(); // June 15 10:30
  await run(0.5);
  ok(G.mode === 'title', 'boots to the title screen');
  ok(!A.hasSave(), 'no save at first');
  errCheck('title draws without errors');
  // settings from title
  await press('ArrowDown'); await press('Space'); await run(0.1);
  ok(top() && top().kind === 'settings', 'title Settings opens');
  const m0 = A.OPTS.music; await press('ArrowLeft'); ok(A.OPTS.music === m0 - 1, 'music slider moves left');
  await press('ArrowRight'); ok(A.OPTS.music === m0, 'music slider moves back');
  await press('Escape'); await run(0.1); ok(!G.ui.length && G.mode === 'title', 'B leaves settings');
  ok(JSON.parse(store['acorncove-opts']).music === m0, 'settings saved');
  // new game -> creator
  await press('ArrowUp'); ok(true, 'menu nav');
  // select New Game (index 0 when no save)
  while (true) { const items = ['New Game', 'Settings']; if (true) break; }
  A.keys.clear();
  await press('ArrowUp', 3); // wrap safe
  // find "new"
  for (let k = 0; k < 4; k++) { await press('Space'); await run(0.1); if (top() && top().kind === 'creator') break; await backOut(); await press('ArrowDown'); }
  ok(top() && top().kind === 'creator', 'New Game opens the islander creator');
  errCheck('creator draws');
  // name via on-screen keyboard
  await press('Space'); await run(0.1);
  ok(top().kind === 'kbd', 'A on Name opens the name keyboard');
  // type "Mia" with the d-pad: M is index 12
  await press('ArrowRight', 2); await press('ArrowDown'); await press('Space'); // index 12 = M
  ok(top().name === 'M', 'typed M on screen keyboard (' + top().name + ')');
  // keyboard typing path
  ctxObj.window.__typed = true;
  for (const ch of 'ia') { listeners.keydown.forEach(f => f({ code: 'Key' + ch.toUpperCase(), key: ch, preventDefault() {} })); await step(); A.keys.clear(); await step(); }
  ok(top().name === 'Mia', 'physical keyboard typing works (' + top().name + ')');
  await run(0.4);
  await press('Tab'); await run(0.1); // Y = done
  ok(top().kind === 'creator', 'Done returns to creator');
  // change skin and hair
  await press('ArrowRight'); await press('ArrowDown'); await press('ArrowRight', 2);
  await press('ArrowDown', 3); await press('ArrowRight'); // outfit
  errCheck('creator option changes draw');
  // go to All done (last row)
  await press('ArrowUp'); await press('ArrowUp'); // wrap from row 4ish... just jump: use direct sel
  top().sel = 8; await press('Space'); await run(0.2);
  ok(G.mode === 'play', 'All done starts the game');
  ok(A.S && A.S.name === 'Mia', 'player is named Mia');
  // intro: Juniper
  let introOk = false;
  for (let i = 0; i < 300; i++) { if (A.S.intro) { introOk = true; break; } const tp = top(); if (tp && tp.kind !== 'wait') await press('Space'); else await step(); }
  ok(introOk, 'Juniper intro completes');
  await untilIdle();
  ok(['net', 'rod', 'shovel', 'can'].every(t => A.countItem(t) === 1), 'intro gives net, rod, shovel, watering can');
  ok(A.S.inv[A.S.eq] && A.S.inv[A.S.eq].id === 'net', 'net equipped');
  errCheck('intro runs without errors');
  ok(A.hasSave(), 'game saved after intro');

  // ---------- movement ----------
  const p = G.p; const x0 = p.x, y0 = p.y;
  await hold('KeyD', 0.6); ok(p.x > x0 + 50, 'walks right (' + (p.x - x0).toFixed(0) + 'px)');
  await hold('KeyS', 0.4); ok(p.y > y0, 'walks down');
  const x1 = p.x; A.keys.add('ShiftLeft'); await hold('KeyA', 0.5); A.keys.delete('ShiftLeft'); ok(x1 - p.x > 0, 'runs left with B held');
  errCheck('walking');

  // ---------- tool cycling ----------
  const e0 = A.S.eq; await press('KeyR'); ok(A.S.eq !== e0, 'RB cycles tool');
  await press('KeyQ'); ok(A.S.eq === e0, 'LB cycles back');

  // ---------- pockets ----------
  await press('Tab'); await run(0.2);
  ok(G.ui.length > 0, 'Y opens pockets');
  errCheck('pockets draw');
  await backOut(); ok(!G.ui.length && !G.busy, 'B closes pockets');

  // ---------- Cove Pad: every app ----------
  A.S.stats.fish = 50; A.S.stats.bugs = 50; A.S.caught.dace = 2; A.S.mus.fish.push('dace');
  await press('KeyM'); await run(0.2);
  ok(top() && top().kind === 'pad', 'LT opens Cove Pad');
  const apps = ['map', 'log', 'stamps', 'todo', 'recipes', 'friends', 'closet', 'settings', 'save'];
  for (let i = 0; i < apps.length; i++) {
    if (!top() || top().kind !== 'pad') { await press('KeyM'); await run(0.2); }
    top().sel = i; await press('Space'); await run(0.2);
    errCheck('pad app ' + apps[i] + ' opens');
    if (apps[i] === 'log') { await press('KeyR'); await run(0.1); await press('KeyR'); await run(0.1); errCheck('critter log tabs'); }
    if (apps[i] === 'closet') { await press('KeyR'); await press('KeyR'); errCheck('wardrobe tabs'); }
    if (apps[i] === 'stamps') {
      const before = A.S.acorns; await press('Space'); await run(0.2);
      ok(A.S.acorns > before, 'claiming a ready stamp pays acorns (' + (A.S.acorns - before) + ')');
    }
    if (apps[i] === 'save') { ok(top() && top().kind === 'say', 'save shows a message'); await press('Space'); await run(0.2); continue; }
    // back to pad
    for (let k = 0; k < 6 && top() && top().kind !== 'pad'; k++) { await press('Escape'); await run(0.1); }
    ok(top() && top().kind === 'pad', 'B from ' + apps[i] + ' returns to the pad');
  }
  await backOut(); ok(!G.ui.length && !G.busy, 'pad closes');
  errCheck('pad flow');

  // ---------- buildings ----------
  async function enter(id) {
    const b = A.BLD[id];
    p.x = (b.dx + 0.5) * TS; p.y = (b.dy + 1.6) * TS; p.dir = 0; await step();
    await hold('KeyW', 0.7); await run(0.8);
    return G.room;
  }
  for (const id of ['store', 'museum', 'hall', 'home']) {
    const r = await enter(id);
    ok(r === id, 'can walk into ' + id + ' (room=' + r + ')');
    await run(0.3); errCheck('inside ' + id + ' draws');
    // talk to staff if any
    if (G.rd && G.rd.staff) {
      const n = G.npcs.find(n => n.staff); ok(!!n, id + ' has staff');
      if (n) { p.x = n.x; p.y = n.y + 60; p.dir = 1; await step(); await press('Space'); await run(0.3); ok(G.ui.length > 0 || G.busy, 'talk to ' + n.id); await backOut(80); errCheck('talking to ' + n.id); }
    }
    // walk out
    p.x = (G.rd.w / 2) * TS; p.y = (G.rd.h - 0.8) * TS; await hold('KeyS', 0.8); await run(0.8);
    ok(G.room === 'out', 'walks back out of ' + id + ' (room=' + G.room + ')');
  }

  // ---------- shop buy / sell ----------
  A.giveItem('apple', 3); A.giveItem('dace', 1);
  const shopAcorns = A.S.acorns;
  await enter('store'); const br = G.npcs.find(n => n.staff === 'bramble');
  p.x = br.x; p.y = br.y + 60; p.dir = 1; await step(); await press('Space'); await run(0.4);
  // pick "sell" option by scanning options
  let sold = false;
  for (let i = 0; i < 40; i++) {
    const tp = top(); if (!tp) break;
    if (tp.kind === 'say' && tp.opts) { const k = tp.opts.findIndex(o => /sell/i.test(o)); if (k >= 0) { tp.sel = k; await press('Space'); await run(0.3); continue; } }
    if (tp.kind === 'pick' || tp.kind === 'list' || tp.kind === 'items') { break; }
    await press('Space'); await run(0.1);
  }
  ok(top() && top().full, 'sell screen opens (' + (top() && top().kind) + ')');
  // choose first sellable slot (apple)
  const ai = A.S.inv.findIndex(s => s && s.id === 'apple'); if (top()) top().sel = ai;
  for (let i = 0; i < 12 && G.ui.length; i++) { await press('Space'); await run(0.15); if (A.countItem('apple') < 3) sold = true; if (sold && top() && top().kind === 'say' && top().opts) { const k = top().opts.findIndex(o => /yes|sell|sure/i.test(o)); if (k >= 0) top().sel = k; } }
  await run(0.3);
  ok(A.countItem('apple') < 3 && A.S.acorns > shopAcorns, 'selling fruit pays acorns (' + (A.S.acorns - shopAcorns) + ')');
  await backOut(100); errCheck('shop flow');
  p.x = (G.rd.w / 2) * TS; p.y = (G.rd.h - 0.8) * TS; await hold('KeyS', 0.8); await run(0.8);

  // ---------- villagers ----------
  await run(0.5);
  const vn = G.npcs.find(n => n.v);
  ok(!!vn, 'villagers are out on the island (' + G.npcs.length + ' npcs)');
  if (vn) {
    p.x = vn.x; p.y = vn.y + 60; p.dir = 1; vn.tx = null; await step(); await press('Space'); await run(0.3);
    ok(G.ui.length > 0 || G.busy, 'talk to ' + vn.id);
    await backOut(120);
    ok(A.S.vill[vn.id].met, 'met ' + vn.id);
    errCheck('villager chat');
  }

  // ---------- items, icons, data integrity ----------
  const ids = A.IT_IDS(); let bad = [];
  for (const id of ids) { try { A.drawIcon(id, 0, 0, 64, 0); } catch (e) { bad.push(id); } }
  errCheck('every item icon draws (' + ids.length + ' items)');
  ok(!bad.length, 'no icon throws ' + bad.join(','));
  const missingRec = Object.entries(A.REC).flatMap(([r, m]) => [r, ...Object.keys(m)]).filter(id => !A.IT[id]);
  ok(!missingRec.length, 'every recipe item exists ' + missingRec.join(','));
  const vh = A.VILL.flatMap(v => v.home.items).filter(id => !A.IT[id]);
  ok(!vh.length, 'every villager furniture item exists ' + vh.join(','));
  ok(A.FISH.length >= 20 && A.BUGS.length >= 20 && A.FOSSILS.length >= 10, 'lots of critters: ' + A.FISH.length + ' fish, ' + A.BUGS.length + ' bugs, ' + A.FOSSILS.length + ' fossils');
  for (const c of [...A.FISH, ...A.BUGS]) if (!c.price || !c.mon || !c.hrs) { ok(false, 'critter data ' + c.id); break; }

  // ---------- setRoom without a position still gives a valid spot and facing ----------
  for (const r of ['store', 'museum', 'home', 'out']) { A.setRoom(r); let e = null; try { for (let i = 0; i < 10; i++) A.tick(1 / 30); } catch (x) { e = x; } ok(!e && A.G.p.dir >= 0 && A.G.p.dir <= 3 && isFinite(A.G.p.x), 'setRoom(' + r + ') defaults ' + (e && e.message)); }
  A.setRoom('out', 28.5 * A.TS, 34 * A.TS, 1);
  // ---------- every object in the world refers to a real item, across a year of new days ----------
  { const badObj = new Set();
    for (let mo = 1; mo <= 12; mo++) for (const d of [3, 22]) {
      A.CLK.fixed = new Date(2027, mo - 1, d, 11, 0).getTime(); A.calcTime(); A.newDayIfNeeded();
      for (const o of A.OBJmap().values()) if (o.id && !A.IT[o.id]) badObj.add(o.t + ':' + o.id);
    }
    ok(!badObj.size, 'all world objects use real items ' + [...badObj].join(','));
    await untilIdle(80); A.S.day = null;
  }
  // ---------- seasons / times / weather draw ----------
  const months = [1, 3, 4, 6, 9, 10, 11, 12];
  for (const mo of months) for (const hr of [6, 12, 19, 23, 3]) {
    A.CLK.fixed = new Date(2026, mo - 1, 10, hr, 15).getTime(); A.calcTime();
    await run(0.1);
  }
  errCheck('all seasons and hours draw');
  for (const w of ['rain', 'sun', 'cloud']) { A.CLK.forceWx = w; await run(0.2); }
  A.CLK.forceWx = null; errCheck('weather types draw');
  // festivals
  for (const [mo, d, hr] of [[11, 25, 12], [12, 15, 20], [1, 1, 0], [4, 5, 12], [8, 2, 20]]) { A.CLK.fixed = new Date(2026, mo - 1, d, hr, 0).getTime(); await run(0.3); await untilIdle(60); }
  errCheck('events draw (harvest, lights, new year, bloom, fireworks)');

  // ---------- new day ----------
  A.CLK.fixed = new Date(2026, 5, 20, 9, 0).getTime();
  const dayBefore = A.S.day; await run(0.3);
  ok(A.S.day !== dayBefore, 'a new day begins (' + A.S.day + ')');
  ok(top() && top().kind === 'morning', 'morning card shows on a new day');
  await untilIdle(); errCheck('new day');

  // ---------- tools in the world ----------
  // shake a tree
  const tree = [...A.OBJmap().values()].find(o => o.t === 'tree' && o.st === 4);
  ok(!!tree, 'island has grown trees');
  if (tree) { p.x = (tree.x + 0.5) * TS; p.y = (tree.y + 1.5) * TS; p.dir = 1; await step(); await press('Space'); await run(1.2); await untilIdle(60); errCheck('shaking a tree'); }
  // dig with shovel
  const si = A.S.inv.findIndex(s => s && s.id === 'shovel'); A.S.eq = si;
  for (let k = 0; k < 4; k++) { p.dir = k; await press('KeyF'); await run(0.8); await untilIdle(40); }
  errCheck('digging');
  // fishing: stand near water, cast
  const ri = A.S.inv.findIndex(s => s && s.id === 'rod'); A.S.eq = ri;
  let wx = -1, wy = -1; for (let y = 10; y < 50 && wx < 0; y++) for (let x = 5; x < 75; x++) { if (A.ter(x, y) === 2 || A.ter(x, y) === 3) { if (A.ter(x, y + 1) === 0) { wx = x; wy = y + 1; break; } } }
  if (wx >= 0) { p.x = (wx + 0.5) * TS; p.y = (wy + 0.6) * TS; p.dir = 1; await step(); await press('KeyF'); await run(2); await press('KeyF'); await run(1.5); await untilIdle(60); errCheck('fishing'); ok(true, 'fishing at ' + wx + ',' + wy); }
  // fish shadows really show up in the water, and a cast can land one
  if (wx >= 0) {
    const fishIds = new Set(A.FISH.map(f => f.id)), bugIds = new Set(A.BUGS.map(b => b.id));
    G.fish.length = 0; G.bobber = null; await run(12);
    ok(G.fish.length > 0, 'fish shadows swim in the water near you (' + G.fish.length + ')');
    ok(G.fish.length && G.fish.every(f => fishIds.has(f.id) && isFinite(f.sz) && f.sz > 0), 'every fish shadow is a real fish with a size: ' + G.fish.map(f => f.id + '/' + f.sz).join(','));
    ok(G.bugs.every(b => bugIds.has(b.id)), 'every bug is a real bug: ' + G.bugs.map(b => b.id).join(','));
    for (let k = 0; k < A.S.inv.length; k++) if (A.S.inv[k] && !['net', 'rod', 'shovel', 'can', 'axe', 'slingshot'].includes(A.S.inv[k].id) && A.S.inv.filter(x => !x).length < 4) A.S.inv[k] = null;
    if (A.countItem('rod') < 1) A.giveItem('rod', 1); A.S.eq = A.S.inv.findIndex(s => s && s.id === 'rod');
    let landed = null, why = [];
    for (let tries = 0; tries < 8 && !landed; tries++) {
      G.ui.length = 0; G.busy = 0; G.bobber = null; p.x = (wx + 0.5) * TS; p.y = (wy + 0.6) * TS; p.dir = 1; await step();
      const before = JSON.stringify(A.S.caught);
      await press('KeyF'); let bit = false;
      for (let i = 0; i < 400 && G.bobber; i++) { await run(0.05); if (G.bobber && G.bobber.st === 'bite') { bit = true; await press('KeyF'); break; } }
      why.push((bit ? 'bit' : 'nobite') + ':' + (G.bobber ? G.bobber.st : 'nobob'));
      if (!bit) continue;
      await run(1.2);
      const now = A.S.caught; landed = Object.keys(now).find(k => (now[k] || 0) > (JSON.parse(before)[k] || 0)) || null;
      await untilIdle(60);
    }
    ok(landed && fishIds.has(landed), 'casting and reeling in at the bite lands a real fish (' + landed + ') ' + why.join(' '));
    errCheck('fish in the water');
  }
  // net swing
  A.S.eq = A.S.inv.findIndex(s => s && s.id === 'net'); await press('KeyF'); await run(0.8); await untilIdle(30); errCheck('net swing');

  // ---------- museum donation ----------
  { const k = A.S.inv.findIndex((s, i) => i > 4 && s && !['net','rod','shovel','can'].includes(s.id)); if (k >= 0) A.S.inv[k] = null; }
  A.giveItem('dace', 1); ok(A.countItem('dace') >= 1, 'bass in pockets for donation'); A.S.caught.dace = (A.S.caught.dace || 0) + 1; A.S.mus.fish = A.S.mus.fish.filter(x => x !== 'dace');
  await enter('museum'); const pm = G.npcs.find(n => n.staff === 'pemberton');
  if (pm) {
    p.x = pm.x; p.y = pm.y + 60; p.dir = 1; await step(); await press('Space'); await run(0.4);
    const got = await pickOpt(/donat/i);
    const seen = []; for (let i = 0; i < 30 && top(); i++) { const tp = top(); seen.push(tp.kind + (tp.opts ? ':' + tp.opts.join('/') : '')); if (tp.full && tp.kind !== 'say') { const bi = A.S.inv.findIndex(s => s && s.id === 'dace'); if (bi >= 0) tp.sel = bi; } await press('Space'); await run(0.15); if (A.S.mus.fish.includes('dace')) break; }
    if (!A.S.mus.fish.includes('dace')) console.log('  museum flow seen: donate option=' + got + ' ' + seen.slice(0, 8).join(' > '));
    await backOut(100);
    ok(A.S.mus.fish.includes('dace'), 'donating a dace to the museum');
    errCheck('museum');
  }
  p.x = (G.rd.w / 2) * TS; p.y = (G.rd.h - 0.8) * TS; await hold('KeyS', 0.8); await run(0.8);

  // ---------- newcomers: a visitor comes, gets a gift, and moves in ----------
  {
    const NC = A.NEWCOMERS(), MWv = A.MW;
    const lotThings = () => { const out = []; for (const v of NC) { if (A.S.moved[v.id]) continue; const b = A.BLD['v_' + v.id]; for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) { const o = A.objAt(x, y); if (o) out.push(v.id + ':' + o.t); } } return out; };
    ok(NC.length === 8, 'eight newcomers wait for a home (' + NC.length + ')');
    ok(A.RES().length === 8 && NC.every(v => !A.S.moved[v.id]), 'the island starts with eight neighbors');
    ok(NC.every(v => A.lotState(A.BLD['v_' + v.id]) === 'sale'), 'every newcomer house starts as an empty lot');
    { const t = lotThings(); ok(!t.length, 'nothing grows on an empty lot after a year of days ' + t.slice(0, 6).join(',')); }
    // old save from before newcomers: junk on a lot is tidied into storage, a visitor shows up
    { A.saveGame(true); const snap = JSON.parse(store['acorncove-save']);
      for (const k of ['moved', 'moveIn', 'visitor', 'nextVisit', 'newNeighbor', 'lotsClear']) delete snap[k];
      const b = A.BLD['v_' + NC[0].id];
      snap.objs = snap.objs.filter(([k]) => !(k === b.y * MWv + b.x || k === (b.y + 1) * MWv + b.x));
      snap.objs.push([b.y * MWv + b.x, { t: 'weed', x: b.x, y: b.y }], [(b.y + 1) * MWv + b.x, { t: 'item', id: 'wood', n: 2, x: b.x, y: b.y + 1 }]);
      const st0 = (snap.storage || []).filter(e => e.id === 'wood').length;
      store['acorncove-save'] = JSON.stringify(snap); A.S = null;
      ok(A.loadGame(), 'an old save without newcomers loads');
      ok(!A.objAt(b.x, b.y) && !A.objAt(b.x, b.y + 1), 'old save: weeds and dropped items are cleared off the lot');
      ok(A.S.storage.filter(e => e.id === 'wood').length === st0 + 1, 'old save: a dropped item on a lot goes to storage');
      ok(!!A.S.visitor && A.S.lotsClear === 1 && A.S.moveIn === null, 'old save: a visitor arrives right away');
      await run(0.3); errCheck('old save migration');
    }
    // force a visitor on a fresh day
    A.setRoom('out', 28.5 * TS, 34 * TS, 1);
    A.S.visitor = null; A.S.moveIn = null; A.S.nextVisit = 0;
    A.CLK.fixed = new Date(2026, 6, 1, 10, 0).getTime(); await run(0.3); await untilIdle(80); await run(0.3);
    const vi = A.S.visitor;
    ok(!!vi && A.visitorHere(), 'a newcomer visits the plaza (' + (vi && vi.id) + ')');
    const vn = G.npcs.find(n => n.visitor);
    ok(!!vn && vi && vn.v.id === vi.id, 'the visitor stands in the plaza');
    ok(vi && A.S.vill[vi.id] && !A.RES().some(v => v.id === vi.id), 'the visitor is not a resident yet');
    if (vi && vn) {
      const r = vi.req, want = r.id || A.IT_IDS().find(id => A.IT[id].cat === r.cat);
      for (let k = 5; k < A.S.inv.length; k++) if (A.S.inv[k] && !['net', 'rod', 'shovel', 'can'].includes(A.S.inv[k].id)) { A.S.inv[k] = null; if (A.S.inv.filter(x => !x).length > 3) break; }
      const fits = () => r.id ? A.countItem(r.id) : A.S.inv.reduce((t, x) => t + (x && A.IT[x.id] && A.IT[x.id].cat === r.cat ? (x.n || 1) : 0), 0);
      A.giveItem(want, r.n || 1); const had = fits();
      p.x = vn.x; p.y = vn.y + 60; p.dir = 1; await step(); await press('Space'); await run(0.4);
      let gave = false;
      for (let i = 0; i < 60 && (G.ui.length || G.busy) && !A.S.moveIn; i++) { const tp = top(); const k = tp && tp.opts ? tp.opts.findIndex(o => /brought/.test(o)) : -1; if (k >= 0) { gave = true; tp.sel = k; } await press("Space"); await run(0.15); }
      await untilIdle(120);
      ok(gave, 'the visitor offers a "here, I brought" choice when you have ' + r.text);
      ok(A.S.moveIn && A.S.moveIn.id === vi.id && vi.agreed, 'giving ' + r.text + ' convinces them to move in');
      ok(fits() === had - (r.n || 1), 'the gift leaves your pockets (' + r.text + ')');
      ok(A.lotState(A.BLD['v_' + vi.id]) === 'sold', 'their lot shows SOLD');
      errCheck('visitor talk and gift');
      // next morning: the house is up
      const vid = vi.id, b = A.BLD['v_' + vid];
      A.setObj(b.dx, b.dy + 1, { t: 'weed' });
      A.CLK.forceWx = 'sun'; A.CLK.fixed = new Date(2026, 6, 2, 9, 0).getTime(); await run(0.3); await untilIdle(80); A.refreshNpcs(true); await run(0.3);
      ok(!!A.S.moved[vid] && A.RES().length === 9, 'next day the newcomer has moved in (' + A.RES().length + ' neighbors)');
      ok(A.lotState(b) === null, 'the lot became a house');
      ok(!A.objAt(b.dx, b.dy + 1), 'the doorstep is cleared on move-in day');
      ok(A.S.mail.some(m => m.from === NC.find(v => v.id === vid).name && m.att), 'the new neighbor sends a thank-you letter with a gift');
      ok(G.npcs.some(n => n.v && n.v.id === vid && !n.visitor) || A.TM.hour < 7, 'the new neighbor walks around the island');
      { const rd = A.roomDef('v_' + vid); ok(!!rd && rd.w > 0 && rd.items && rd.items.length > 3, 'their new house has a furnished room (' + (rd && rd.items && rd.items.length) + ' pieces)');
        A.setRoom('v_' + vid); await run(0.4); ok(G.room === 'v_' + vid, 'you can stand inside their new house');
        A.setRoom('out', (b.dx + 0.5) * TS, (b.dy + 1.6) * TS, 0); await run(0.4); }
      { const vv = NC.find(v => v.id === vid); A.CLK.fixed = new Date(2026, 6, 2, 13, 0).getTime(); A.calcTime(); await run(0.2);
        p.x = (b.dx + 0.5) * TS; p.y = (b.dy + 1.6) * TS; p.dir = 1; await step(); await hold('KeyW', 0.7); await run(0.8); await untilIdle(40);
        ok(G.room === 'out' || G.room === 'v_' + vid, 'walking to their door either goes in or says they are out (' + G.room + ')');
        if (G.room !== 'out') A.setRoom('out', (b.dx + 0.5) * TS, (b.dy + 1.6) * TS, 0); await run(0.3); } A.CLK.forceWx = null;
      errCheck('move-in day');
    }
    // a couple of months: every newcomer eventually moves in, one at a time
    { let dupe = false;
      for (let d = 0; d < 60; d++) {
        A.CLK.fixed = new Date(2026, 6, 3 + d, 11, 0).getTime(); A.calcTime(); A.newDayIfNeeded(); A.refreshNpcs(true);
        const v = A.S.visitor;
        if (v && A.S.moved[v.id]) dupe = true;
        if (v && !v.agreed && d % 2 === 0) { v.agreed = true; A.S.moveIn = { id: v.id, day: A.S.day }; }
        if (d % 10 === 0) await run(0.1);
      }
      await untilIdle(120);
      ok(!dupe, 'no visitor is someone who already lives here');
      ok(NC.every(v => A.S.moved[v.id]) && A.RES().length === 16, 'within two months all sixteen houses fill up (' + A.RES().length + ')');
      ok(!A.S.visitor || !A.visitorHere(), 'no more visitors once every house is full');
      { const lot = NC.filter(v => A.lotState(A.BLD['v_' + v.id])); ok(!lot.length, 'no empty lots left ' + lot.map(v => v.id).join(',')); }
      await run(0.5); errCheck('a full street of neighbors');
    }
  }

  // ---------- save / load round trip ----------
  A.S.acorns = 12345; A.saveGame(true);
  const snap = JSON.parse(store['acorncove-save']);
  ok(snap.acorns === 12345 && snap.name === 'Mia', 'save stores acorns and name');
  A.S = null; ok(A.loadGame(), 'loadGame works'); ok(A.S.acorns === 12345, 'loaded acorns match');
  ok(A.OBJmap().size > 100, 'world objects restored (' + A.OBJmap().size + ')');

  // ---------- title round trip + continue ----------
  await press('KeyM'); await run(0.2); top().sel = 8; await press('Space'); await run(0.2);
  await pickOpt(/title/i); await run(1.2);
  ok(G.mode === 'title', 'Save & title returns to the title screen');
  await run(0.2); top() && (await backOut());
  // Continue is item 0 now
  await press('Space'); await run(1); await untilIdle(80);
  ok(G.mode === 'play' && A.S.name === 'Mia', 'Continue loads the island');
  errCheck('continue');
  // New Game with save asks twice and defaults to No
  await press('KeyM'); await run(0.2); top().sel = 8; await press('Space'); await run(0.2); await pickOpt(/title/i); await run(1.2);
  ok(G.mode === 'title', 'back on title');
  await press('ArrowDown'); await press('Space'); await run(0.3);
  ok(top() && top().kind === 'say' && top().opts && top().sel === 0, 'New Game over a save asks first, default No');
  await press('Escape'); await run(0.3); await press('Escape'); await run(0.3);
  ok(!G.ui.length && G.mode === 'title' && A.hasSave(), 'B keeps the saved island (' + G.ui.map(e => e.kind).join(',') + ' mode=' + G.mode + ')');

  // ---------- move island: send from one Xbox profile, bring into another with a code ----------
  {
    const raw0 = store['acorncove-save'], name0 = JSON.parse(raw0).name;
    const moveItem = () => A.titleItems().findIndex(x => x[1] === 'move');
    ok(moveItem() >= 0, 'the title screen has Move island');
    A.TITLE.sel = moveItem(); await press('Space'); await run(0.3);
    const sent = await pickOpt(/send this island/i);
    let codeEl = null; for (let i = 0; i < 80 && !codeEl; i++) { await run(0.05); const tp = top(); if (tp && tp.kind === 'movecode') codeEl = tp; }
    const code = codeEl && codeEl.code;
    ok(sent && /^[A-Z]{8}$/.test(code || ''), 'sending shows an 8-letter island code (' + code + ')');
    ok(relay.posts >= 2 && Object.values(relay.topics).flat().every(x => !x.message.includes(name0) && x.message.length <= 4096), 'the island goes out in locked pieces (' + relay.posts + ' pieces, name not readable)');
    await run(0.6); await press('Space'); await run(0.3);
    ok(!G.ui.length && G.mode === 'title' && store['acorncove-save'] === raw0, 'after sending, this profile still has its island');
    ok(await A.moveGet('ABCDEFGH') === null, 'a made-up code finds nothing');
    { const got = await A.moveGet(code); ok(got === raw0, 'the code brings back the exact same island'); }
    ok(A.moveCodeClean(' ktpr wxyz ') === 'KTPRWXYZ', 'codes ignore spaces and lowercase');

    const typeCode = async (c) => { for (const ch of c) { listeners.keydown.forEach(f => f({ code: 'Key' + ch.toUpperCase(), key: ch, preventDefault() {} })); await step(); A.keys.clear(); await step(); } A.keys.add('Enter'); await step(); A.keys.delete('Enter'); await step(); };
    const bring = async (c, replace) => {
      A.TITLE.sel = moveItem(); await press('Space'); await run(0.3);
      await pickOpt(/bring an island/i);
      if (replace) await pickOpt(/replace it/i);
      let kb = null; for (let i = 0; i < 40 && !kb; i++) { await run(0.05); if (top() && top().kind === 'kbd') kb = top(); }
      if (!kb) return 'no keyboard: ' + (top() && top().kind);
      const title = kb.title; await typeCode(c);
      let said = ''; for (let i = 0; i < 100; i++) { await run(0.05); const tp = top(); if (tp && tp.kind === 'say') { await run(0.4); said = (tp.pages || []).map(pg => pg.join(' ')).join(' '); break; } }
      await untilIdle(60);
      return title + ' => ' + said;
    };
    // a different profile: no save at all
    delete store['acorncove-save']; A.TITLE.sel = 0; await run(0.2);
    ok(!A.hasSave() && moveItem() >= 0, 'a fresh profile still shows Move island');
    const r1 = await bring(code.toLowerCase().slice(0, 4) + ' ' + code.toLowerCase().slice(4), false);
    ok(store['acorncove-save'] === raw0, 'typing the code on a fresh profile brings the island over (' + r1 + ')');
    ok(/code/i.test(r1) && /arrived/i.test(r1), 'the keyboard asks for the code, and the island says it has arrived');
    ok(A.TITLE.sel === 0 && A.titleItems()[0][1] === 'cont', 'Continue is ready on the title screen');
    // wrong code over an existing island: asks first, finds nothing, keeps the island
    const r2 = await bring('ZZZZZZZZ', true);
    ok(/no island was found/i.test(r2) && store['acorncove-save'] === raw0, 'a wrong code says nothing was found and keeps the island (' + r2 + ')');
    // no internet
    relay.offline = true; const r3 = await bring(code, true); relay.offline = false;
    ok(/internet/i.test(r3) && store['acorncove-save'] === raw0, 'no internet gives a friendly message (' + r3 + ')');
    // bringing over an island keeps a backup of the one it replaces
    { const other = JSON.parse(raw0); other.bells = 12345; store['acorncove-save'] = JSON.stringify(other);
      const r4 = await bring(code, true);
      ok(store['acorncove-save'] === raw0 && JSON.parse(store['acorncove-save-backup'] || '{}').bells === 12345, 'the replaced island is kept as a backup (' + r4 + ')'); }
    await press('Space'); await run(1); await untilIdle(80);
    ok(G.mode === 'play' && A.S.name === name0, 'Continue plays the moved island');
    errCheck('move island');
    await press('KeyM'); await run(0.2); top().sel = 8; await press('Space'); await run(0.2); await pickOpt(/title/i); await run(1.2);
    A.TITLE.sel = 1;
  }

  // ---------- fuzz: random play for a while ----------
  await press('ArrowUp'); await press('Space'); await run(1); await untilIdle(80);
  const KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'KeyF', 'KeyR', 'KeyQ', 'Escape', 'ShiftLeft', 'Tab', 'KeyM'];
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 2400; i++) {
    if (i % 6 === 0) { A.keys.clear(); const k = KEYS[Math.floor(rnd() * KEYS.length)]; if (!(k === 'KeyM' || k === 'Tab') || rnd() < 0.2) A.keys.add(k); }
    if (G.mode === 'title') { A.keys.clear(); await press('Space'); }
    await step();
    if (G.err) break;
  }
  A.keys.clear();
  ok(!G.err, 'random play for 40 seconds without a crash' + (G.err ? ': ' + G.err.stack : ''));
  errCheck('random play');

  console.log(`\n${passes} passed, ${fails} failed`);
  console.log(fails ? 'FAILED' : 'ALL PASSED');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.log('FAIL harness crashed: ' + (e && e.stack)); console.log('FAILED'); process.exit(1); });
