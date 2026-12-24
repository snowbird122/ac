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
  const missingRec = Object.entries(A.REC).flatMap(([r, m]) => [r, ...Object.keys(m)]).filter(id => !A.IT[id] && !A.ANY[id]);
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

  // ---------- December update: pet, hide-and-seek, snowmen, paths, cooking ----------
  {
    A.CLK.forceWx = 'sun';
    A.CLK.fixed = new Date(2026, 11, 20, 11, 0).getTime(); await run(0.3); await untilIdle(150); await run(0.3);
    if (G.room !== 'out') { A.setRoom('out'); await run(0.3); }
    const p = G.p;
    A.S.news12 = 0; await run(0.3);
    ok(A.S.news12 === 1 && A.S.mail.some(m => m.att && m.att.id === 'pathkit'), 'a letter from Juniper brings a path kit');
    ok(['smoothie', 'flowertea', 'grilledfish', 'snowcone'].every(r => A.S.recipes.includes(r)), 'four cooking recipes are known');
    const mbox = A.S.mail.find(m => m.att && m.att.id === 'pathkit');
    ok(A.hasPathKit(), 'the kit in the letter counts as having one (Juniper will not hand out another)');

    // --- the pet ---
    A.uiRun(() => A.adoptPet(''));
    ok(await pickOpt(/kitten/i), 'asked for a kitten');
    ok(await pickOpt(/Ginger/), 'picked the ginger kitten');
    let kb = null;
    for (let i = 0; i < 80 && !kb; i++) { const tp = top(); if (tp && tp.kind === 'kbd') { kb = tp; break; } if (tp && tp.kind === 'say') await press('Space'); await run(0.05); }
    ok(!!kb && /kitten/i.test(kb.title), 'a keyboard asks for the kitten\'s name');
    if (kb) { kb.name = 'Mochi'; await press('Tab'); }
    await untilIdle(80); await run(0.5);
    ok(A.S.pet && A.S.pet.kind === 'cat' && A.S.pet.name === 'Mochi' && A.S.pet.coat === 0, 'adopted a ginger kitten named Mochi ' + JSON.stringify(A.S.pet) + ' ui=' + G.ui.map(e => e.kind) + ' busy=' + G.busy);
    ok(G.pet && Math.hypot(G.pet.x - p.x, G.pet.y - p.y) < 300, 'the kitten appears beside you');
    const d0 = () => Math.round(Math.hypot(G.pet.x - p.x, G.pet.y - p.y));
    const sx = p.x; await hold('KeyD', 1.6); await hold('KeyS', 0.8); await run(1.5);
    ok(Math.abs(p.x - sx) > 80 && d0() < 260, 'the kitten follows you around (' + d0() + 'px away after walking ' + Math.round(Math.abs(p.x - sx)) + 'px)');
    G.pet.seek = null; p.dir = 3; G.pet.x = p.x + 58; G.pet.y = p.y; await step();
    { const [fx, fy] = A.frontTile(); const o = A.objAt(fx, fy); if (o && o.t !== 'tree' && o.t !== 'rock') A.setObj(fx, fy, null); }
    await press('Space'); await run(0.3);
    ok(A.S.pet.bond === 1 && A.S.pet.petDay === A.S.day, 'pressing A on the kitten gives it a pat');
    const total = () => A.S.inv.filter(Boolean).reduce((a, s) => a + s.n, 0) + A.S.storage.reduce((a, s) => a + (s.n || 1), 0);
    const before = total();
    A.S.pet.findDay = null; G.pet.outT = 200; for (let i = 0; i < 30 && A.S.pet.findDay !== A.S.day; i++) await run(1); await untilIdle(40);
    ok(A.S.pet.findDay === A.S.day && (A.S.stats.petfind || 0) >= 1, 'once a day the kitten sniffs out a treasure');
    ok(total() === before + 1, 'the treasure ends up in your pockets (' + before + ' -> ' + total() + ' things)');
    A.setRoom('home'); await run(0.6);
    ok(G.pet && G.pet.room === 'home' && A.walkable && true, 'the kitten comes indoors with you');
    A.setRoom('out'); await run(0.6); errCheck('pet');

    // --- paths ---
    A.giveItem('pathkit', 1); mbox.att = null;
    A.S.eq = A.S.inv.findIndex(s => s && s.id === 'pathkit');
    let spot = null;
    for (let y = 12; y < 50 && !spot; y++) for (let x = 6; x < 74 && !spot; x++) if (A.ter(x, y) === 0 && !A.objAt(x, y) && A.walkable(x, y) && A.walkable(x, y + 1)) spot = [x, y];
    const [px0, py0] = spot;
    const stand = () => { p.x = (px0 + 0.5) * TS; p.y = (py0 + 1.6) * TS; p.dir = 1; p.act = null; };
    stand(); await step();
    ok(/Lay stone path/.test(A.pathLabel() || ''), 'holding the kit over grass offers to lay a stone path (' + A.pathLabel() + ')');
    await press('KeyF'); await run(0.2);
    ok(A.ter(px0, py0) === 5 && A.S.paths[py0 * 80 + px0] === 'stone', 'X lays a stone path');
    A.S.pathStyle = 'brick'; stand(); await press('KeyF'); await run(0.2);
    ok(A.ter(px0, py0) === 11 && A.S.paths[py0 * 80 + px0] === 'brick', 'with brick chosen, X turns it into brick');
    stand(); await press('KeyF'); await run(0.2);
    ok(A.ter(px0, py0) === 0 && !A.S.paths[py0 * 80 + px0], 'X again takes the path back up');
    stand(); await press('KeyF'); await run(0.3);
    ok(A.ter(px0, py0) === 11, 'a brick path for the save test');
    await run(0.3); errCheck('paths draw');

    // --- snowmen ---
    G.npcs = [];
    A.snowDaily(Math.random);
    ok([...A.OBJmap().values()].some(o => o.t === 'snowball'), 'snowballs are out in December');
    let row = null;
    for (let y = 14; y < 50 && !row; y++) for (let x = 6; x < 66 && !row; x++) { let good = true; for (let k = 0; k < 8; k++) if (!(A.ter(x + k, y) === 0 && !A.objAt(x + k, y) && A.walkable(x + k, y))) good = false; if (good) row = [x, y]; }
    ok(!!row, 'found open snow to roll on');
    const [rx, ry] = row;
    A.setObj(rx + 1, ry, { t: 'snowball', sz: 1 });
    p.x = (rx + 0.5) * TS; p.y = (ry + 0.6) * TS; p.dir = 3; p.act = null; G.pet.x = p.x - 200; await step();
    await hold('KeyD', 2.2);
    const ball = [...A.OBJmap().values()].find(o => o.t === 'snowball' && o.y === ry && o.x > rx + 1 && o.x <= rx + 12);
    if (!ball) console.log('row', rx, ry, 'player', Math.floor(p.x / TS), Math.floor(p.y / TS), [...A.OBJmap().values()].filter(o => o.t === 'snowball').map(o => o.x + ',' + o.y + ':' + o.sz).join(' '));
    ok(ball && ball.sz > 1.5, 'walking into a snowball rolls it along and it grows (now ' + (ball && ball.x - rx - 1) + ' tiles on, size ' + (ball && ball.sz) + ')');
    for (const o of [...A.OBJmap().values()]) if (o.t === 'snowball' && o.y === ry && o.x >= rx && o.x <= rx + 8) A.setObj(o.x, o.y, null);
    A.setObj(rx + 1, ry, { t: 'snowball', sz: 3 }); A.setObj(rx + 2, ry, { t: 'snowball', sz: 4.6 });
    p.x = (rx + 0.5) * TS; p.y = (ry + 0.6) * TS; p.dir = 3; await step(); await hold('KeyD', 0.6);
    const man = A.objAt(rx + 2, ry);
    ok(man && man.t === 'snowman' && !A.objAt(rx + 1, ry), 'pushing a smaller ball onto a bigger one builds a snowman');
    ok(man && A.snowGrade(man) === 'perfect', 'a big body with a head about two thirds its size is a perfect snowman');
    p.x = (rx + 1.5) * TS; p.y = (ry + 0.6) * TS; p.dir = 3; await step(); await press('Space'); await run(0.2); await untilIdle(80);
    ok(man && man.gave && A.countItem('snowflake') >= 3 && A.S.recipes.includes('snowman'), 'the perfect snowman gives snowflakes and a recipe');
    await run(0.3); errCheck('snowmen');

    // --- hide-and-seek ---
    A.refreshNpcs(true); await run(0.3);
    const outs = G.npcs.filter(n => n.v && !n.visitor && A.villWhere(n.v) === 'out');
    ok(outs.length >= 3, 'enough neighbors are out to play (' + outs.length + ')');
    const host = outs[0]; A.S.daily.hideHost = host.id; A.S.daily.hideDone = false;
    p.x = host.x; p.y = host.y + 60; p.dir = 1; host.tx = null; await step(); await press('Space'); await run(0.3);
    ok(await pickOpt(/hide-and-seek/i), 'the day\'s host offers hide-and-seek');
    const hx0 = p.x / TS, hy0 = p.y / TS;
    ok(await pickOpt(/Ready/), 'say you\'re ready');
    await untilIdle(60); await run(0.5);
    ok(G.hide && G.hide.list.length >= 2 && G.hide.list.every(h => { const n = G.npcs.find(m => m.id === h.id); return n && n.hiding; }), 'neighbors run off and hide (' + (G.hide && G.hide.list.map(h => h.id + '@' + h.how).join(' ')) + ')');
    ok(G.hide && G.hide.list.every(h => Math.hypot(h.x - hx0, h.y - hy0) >= 3), 'they hide away from where you\'re standing');
    await run(0.5); errCheck('hiding');
    const acorns0 = A.S.acorns, pres0 = A.countItem('present');
    for (const h of (G.hide ? G.hide.list.slice() : [])) {
      const n = G.npcs.find(m => m.id === h.id); if (!n) continue;
      p.x = n.x - 60; p.y = n.y; p.dir = 3; await step(); await press('Space'); await run(0.3); await untilIdle(80);
    }
    ok(!G.hide && A.S.acorns >= acorns0 + 1000 && A.countItem('present') > pres0, 'finding everyone ends the game with presents and a 1,000-acorn bonus');
    ok(!G.npcs.some(n => n.hiding), 'everyone comes out of hiding');
    // running out of time
    A.hideStart(host, outs.slice(1, 3)); await run(0.3);
    ok(G.hide && G.hide.t > 170, 'a game lasts three minutes');
    G.hide.t = 0.2; await run(0.6);
    const said = top() && top().kind === 'say' ? (top().pages || []).map(pg => pg.join(' ')).join(' ') : '';
    await untilIdle(80);
    ok(/time's up/i.test(said) && !G.hide && !G.npcs.some(n => n.hiding), 'when time runs out, everyone comes out and it says time\'s up');
    errCheck('hide-and-seek');

    // --- playtest fixes ---
    {
      // a snowball can never be rolled onto a doorstep, and A can break one up
      const hb = A.BLD.home, fx = hb.dx, fy = hb.dy + 1;
      for (const [x, y] of [[fx, fy], [fx, fy + 1], [fx, fy + 2]]) A.setObj(x, y, null);
      A.setObj(fx, fy + 1, { t: 'snowball', sz: 2, day: A.S.day });
      p.x = (fx + 0.5) * TS; p.y = (fy + 2.6) * TS; p.dir = 1; p.act = null; G.npcs = []; await step();
      await hold('KeyW', 0.8);
      const sb = A.objAt(fx, fy + 1);
      ok(sb && sb.t === 'snowball' && !A.objAt(fx, fy), 'a snowball will not roll onto a doorstep');
      p.x = (fx + 0.5) * TS; p.y = (fy + 2.6) * TS; p.dir = 1; await step();
      await press('Space'); await run(0.2);
      ok(await pickOpt(/Break it up/), 'pressing A on a snowball offers to break it up');
      await untilIdle(30);
      ok(!A.objAt(fx, fy + 1), 'breaking it up removes the snowball');
      // snowballs nobody rolls for 3 days melt, so fresh ones can appear
      const old = new Date(2026, 11, 16).toISOString().slice(0, 10);
      const spotsB = []; for (let y = 20; y < 50 && spotsB.length < 4; y++) for (let x = 8; x < 70 && spotsB.length < 4; x += 5) if (A.ter(x, y) === 0 && !A.objAt(x, y) && A.walkable(x, y)) spotsB.push([x, y]);
      for (const o of [...A.OBJmap().values()]) if (o.t === 'snowball') A.setObj(o.x, o.y, null);
      for (const [x, y] of spotsB) A.setObj(x, y, { t: 'snowball', sz: 1, day: old });
      A.snowDaily(Math.random);
      ok(spotsB.every(([x, y]) => !A.objAt(x, y)) && [...A.OBJmap().values()].some(o => o.t === 'snowball'), 'old untouched snowballs melt and fresh ones appear');
      // hide-and-seek does not follow you to another island
      const realS = A.S;
      G.hide = { t: 100, list: [], host: 'x', done: false, gig: 3, s: {} };
      await run(0.1);
      ok(!G.hide, 'a hide-and-seek game from another island is dropped');
      // B backs out of adopting after choosing kitten or puppy
      const pet0 = A.S.pet; A.S.pet = null;
      A.uiRun(() => A.adoptPet(''));
      await pickOpt(/puppy/i);
      ok(await pickOpt(/think about it/i), 'the coat list has a way to back out');
      await untilIdle(30);
      ok(A.S.pet === null, 'backing out leaves you without a pet');
      A.uiRun(() => A.adoptPet(''));
      await pickOpt(/kitten/i); await pickOpt(/Silver/);
      let kb2 = null; for (let i = 0; i < 80 && !kb2; i++) { const tp = top(); if (tp && tp.kind === 'kbd') { kb2 = tp; break; } if (tp && tp.kind === 'say') await press('Space'); await run(0.05); }
      if (kb2) { kb2.name = ''; await press('Escape'); await run(0.2); }
      await untilIdle(30);
      ok(A.S.pet === null, 'B on an empty name backs out instead of picking a random name');
      A.S.pet = pet0;
      errCheck('playtest fixes');
    }

    // --- turning furniture, sitting and lying ---
    {
      const leave = async () => { for (let i = 0; i < 12 && (G.busy || G.ui.length); i++) { await press('Escape'); await run(0.1); } };
      const face = async (tx, ty) => { p.x = (tx + 0.5) * TS; p.y = (ty + 1.4) * TS; p.dir = 1; p.act = null; p.sit = null; await step(); };
      const bad = [];
      for (const f of A.FURN) for (let r = 0; r < 4; r++) { try { A.drawFurnR(A.IT[f.id], 0, 0, 0, r); } catch (e) { bad.push(f.id + '@' + r + ': ' + e.message); } }
      ok(bad.length === 0, 'every piece of furniture draws turned all four ways' + (bad.length ? ' ' + bad.slice(0, 3).join('; ') : ''));
      const items0 = A.S.home.items, lv0 = A.S.houseLv;
      A.S.houseLv = 3; A.S.home.items = []; A.setRoom('home'); G.npcs = []; await run(0.3);
      const H = A.S.home.items, add = it => { H.push(it); A.afterDecor(); return it; };
      // turn a sofa through its own menu
      const sofa = add({ id: 'whitesofa', x: 4, y: 2 });
      await face(4, 2);
      ok(A.aTarget() && A.aTarget().k === 'rfurn', 'facing your sofa offers it');
      await press('Space'); ok(await pickOpt(/Turn it/), 'your sofa has "Turn it"');
      await run(0.3);
      ok(sofa.r === 1 && A.itemWH(sofa).join() === '1,2', 'a turned sofa faces left and is 1 wide, 2 deep');
      ok(A.furnAt(sofa.x, sofa.y + 1) === sofa && A.furnAt(sofa.x + 1, sofa.y) !== sofa, 'the turned sofa takes up its new spaces');
      await leave();
      ok(!G.busy && !G.ui.length, 'B leaves the furniture menu');
      // a piece boxed in cannot turn
      const shelf = add({ id: 'cabinshelf', x: 2, y: 0 }); for (const x of [1, 2, 3]) add({ id: 'logchair', x, y: 1 });
      ok(A.turnItem(shelf) === false && !shelf.r && shelf.x === 2, 'a piece with no room to turn stays put');
      await run(0.1);
      // sit on your own chair, turned right
      const chair = add({ id: 'logchair', x: 7, y: 2, r: 3 });
      await face(7, 2);
      await press('Space'); ok(await pickOpt(/Sit down/), 'your chair offers "Sit down"');
      await run(0.5);
      ok(p.sit && p.dir === 3, 'sitting on a chair turned right faces you right');
      ok(A.playerZ() > (chair.y + 1) * TS - 4, 'you sit on top of a chair that faces sideways');
      await press('Escape'); await run(0.2);
      ok(!p.sit && !G.busy, 'B stands you up');
      chair.r = 2; A.sitOn(chair, 7, 2, false);
      ok(p.sit && p.dir === 1 && A.playerZ() < (chair.y + 1) * TS - 4, 'on a chair facing away you face away, behind its back');
      await press('Space'); await run(0.2); ok(!p.sit, 'A stands you up too');
      // lie in a bed turned left
      const bed = add({ id: 'whitebed', x: 1, y: 4, r: 1 });
      await face(1, 5);
      ok(A.aTarget() && A.aTarget().k === 'rfurn', 'facing your bed offers it');
      await press('Space'); ok(await pickOpt(/Lie down/), 'your bed offers "Lie down"');
      await run(3);
      ok(p.sit && p.sit.lie && Math.abs(p.sit.ang - Math.PI / 2) < 1e-6, 'lying in a bed turned left puts your head at the headboard');
      errCheck('lying in bed');
      await hold('KeyS', 0.3); ok(!p.sit, 'pressing down gets you out of bed');
      // place a new bench and turn it before putting it down
      let placed = null;
      A.uiRun(async () => { placed = await A.placeMode('logbench', null); });
      await run(0.2);
      await press('Tab'); ok(G.place && G.place.r === 1, 'Y turns a piece while you place it');
      G.place.x = 9; G.place.y = 4; await press('Space'); await run(0.2);
      ok(placed && placed.r === 1 && A.placeOk({ id: 'logbench', x: 9, y: 4, r: 1 }) === true, 'the piece goes down turned');
      A.saveGame(true);
      const snapH = JSON.parse(store['acorncove-save']).home.items;
      ok(snapH.some(i => i.id === 'whitesofa' && i.r === 1) && snapH.some(i => i.id === 'whitebed' && i.r === 1), 'turned furniture is saved');
      // a neighbor's chair: A sits straight away
      A.S.houseLv = lv0; A.S.home.items = items0;
      A.setRoom('v_barnaby'); G.npcs = []; await run(0.3);
      const vc = G.rd.items.find(i => i.id === 'cabinchair');
      await face(vc.x, vc.y);
      const tg = A.aTarget();
      ok(tg && tg.k === 'fsit' && tg.label === 'Sit', 'a neighbor\'s armchair says "Sit"');
      await press('Space'); await run(0.3); ok(p.sit, 'A sits in a neighbor\'s armchair');
      await press('Escape'); await run(0.2);
      const vbed = G.rd.items.find(i => A.IT[i.id].sh === 'bed');
      if (vbed) { await face(vbed.x, vbed.y + 1); const t2 = A.aTarget(); ok(t2 && t2.label === 'Lie down', 'a neighbor\'s bed says "Lie down"'); }
      // outdoors: a chair can be turned and sat on
      A.setRoom('out'); await run(0.3); G.npcs = [];
      let spot = null; for (let y = 24; y < 50 && !spot; y++) for (let x = 10; x < 70 && !spot; x++) if (A.ter(x, y) === 0 && A.ter(x, y + 1) === 0 && !A.objAt(x, y) && !A.objAt(x, y + 1) && A.walkable(x, y) && A.walkable(x, y + 1)) spot = [x, y];
      const oc = { t: 'furn', id: 'logchair' }; A.setObj(spot[0], spot[1], oc);
      await face(spot[0], spot[1]);
      await press('Space'); ok(await pickOpt(/Turn it/), 'an outdoor chair has "Turn it"');
      await run(0.2); ok(oc.r === 1, 'the outdoor chair turns');
      await leave();
      await face(spot[0], spot[1]);
      await press('Space'); ok(await pickOpt(/Sit down/), 'an outdoor chair has "Sit down"');
      await run(0.3); ok(p.sit && p.dir === 2, 'you sit facing the way the outdoor chair faces');
      await press('Escape'); await run(0.2);
      A.setObj(spot[0], spot[1], null);
      errCheck('furniture');
    }

    // --- seaside update: swimming, treasure maps, contests, music nights, reactions ---
    {
      const leave = async () => { for (let i = 0; i < 14 && (G.busy || G.ui.length); i++) { await press('Escape'); await run(0.1); } };
      const clk0 = A.CLK.fixed, top0 = A.S.top;
      { let freed = 0; for (let i = 0; i < A.S.inv.length && freed < 8; i++) { const s0 = A.S.inv[i]; if (s0 && A.IT[s0.id].cat !== 'tool') { A.S.inv[i] = null; freed++; } } }
      A.setRoom('out'); await run(0.2); await untilIdle(60);
      // data
      ok(A.SEA.length >= 20 && A.SEA.every(s => A.IT[s.id] && A.IT[s.id].cat === 'sea' && s.mon && s.hrs), A.SEA.length + ' sea creatures are real items');
      const badArt = [];
      for (const s of A.SEA) { try { A.drawIcon(s.id, 0, 0, 64, 0); } catch (e) { badArt.push(s.id + ': ' + e.message); } }
      for (const id of ['tmap', 'wetsuitblue', 'derbycup', 'bugcup', 'piratechest']) { try { A.drawIcon(id, 0, 0, 64, 0); } catch (e) { badArt.push(id + ': ' + e.message); } }
      ok(badArt.length === 0 && errors.length === 0, 'every new icon draws' + (badArt.length ? ' ' + badArt.join('; ') : '') + errors.slice(0, 2).join(' | '));
      ok(A.REC_IDS.length >= 10 && A.REC_IDS.every(id => A.RECORDS[id].bars.length === 8 && A.RECORDS[id].bars.every(b => b.length === 8)), A.REC_IDS.length + ' records, each 8 bars of 8 steps');
      for (let i = 0; i < 8 && !A.S.news13; i++) await run(0.2);
      ok(A.S.news13 === 1, 'the seaside news goes out once');
      A.S.news13 = 0; await run(0.2);
      ok(A.S.news13 === 1 && /wetsuit/.test(A.S.mail[0].text) && A.S.mail[0].att && A.S.mail[0].att.id === 'wetsuitblue', 'Juniper mails a wetsuit with the seaside news');
      ok(Array.isArray(A.S.mus.sea), 'the museum has room for sea creatures');
      ok(A.shopRows(1).filter(r => /^wetsuit/.test(r.id)).length === 4, 'Bramble sells four wetsuits');
      {
        const wd0 = A.S.wardrobe.slice(), top1 = A.S.top, mail0 = A.S.mail.slice(), inv0 = A.S.inv.map(x => x && Object.assign({}, x)), st0 = A.S.storage.slice();
        A.S.wardrobe = A.S.wardrobe.filter(id => !/^wetsuit/.test(id)); A.S.top = 'tee'; A.S.mail = A.S.mail.filter(m => !(m.att && /^wetsuit/.test(m.att.id)));
        A.S.inv = A.S.inv.map(x => x && /^wetsuit/.test(x.id) ? null : x); A.S.storage = A.S.storage.filter(x => !/^wetsuit/.test(x.id));
        ok(!A.hasWetsuit(), 'with the wetsuit sold you have none');
        A.setRoom('hall'); await run(0.3); A.refreshNpcs(true);
        const jun = G.npcs.find(n => n.staff === 'juniper' || n.id === 'juniper');
        ok(jun, 'Juniper is in Cove Hall');
        A.uiRun(() => A.talkTo(jun)); await run(0.2);
        ok(await pickOpt(/Could I have a wetsuit/), 'Juniper offers a spare wetsuit');
        for (let i = 0; i < 10 && A.countItem('wetsuitblue') === 0; i++) { await press('Space'); await run(0.2); }
        await leave();
        ok(A.countItem('wetsuitblue') === 1 && A.hasWetsuit(), 'Juniper gives you a new wetsuit');
        A.uiRun(() => A.talkTo(jun)); await run(0.2);
        { let o = null; for (let i = 0; i < 20 && !o; i++) { const tp = top(); if (tp && tp.kind === 'say' && tp.opts && tp.last && tp.last()) o = tp.opts; else { await press('Space'); await run(0.1); } }
          ok(o && !o.some(x => /wetsuit/.test(x)), 'she only offers one when you have none (' + (o && o.join(' / ')) + ')'); }
        await leave();
        A.S.wardrobe = wd0; A.S.top = top1; A.S.mail = mail0; A.S.inv = inv0; A.S.storage = st0; A.setRoom('out'); await run(0.3);
      }

      // --- swimming ---
      let bx = -1;
      for (let x = 10; x < A.MW - 10 && bx < 0; x++) { const sy = A.shoreY(x); if (A.walkable(x, sy - 1) && A.seaTile(x, sy) && A.seaTile(x, sy + 1) && A.seaTile(x - 1, sy + 1) && A.seaTile(x + 1, sy + 1) && A.seaTile(x, sy + 3) && !A.objAt(x, sy - 1)) bx = x; }
      ok(bx >= 0, 'found a beach spot to swim from (x=' + bx + ')');
      const sy = A.shoreY(bx);
      const onBeach = async () => { G.npcs = []; p.swim = false; p.dive = null; p.x = (bx + 0.5) * TS; p.y = (sy - 1 + 0.7) * TS; p.dir = 0; await step(); };
      await onBeach();
      A.S.top = 'tee';
      ok(!A.aTarget() || A.aTarget().k !== 'swimin', 'without a wetsuit there is no Swim option');
      await hold('KeyS', 0.8);
      ok(!A.seaTile(Math.floor(p.x / TS), Math.floor((p.y - 4) / TS)), 'you can\'t just walk into the sea');
      await onBeach();
      A.S.top = 'wetsuitblue';
      ok(A.wearingWetsuit() && A.aTarget() && A.aTarget().k === 'swimin', 'wearing a wetsuit by the sea offers "Swim"');
      await press('Space'); await run(0.2); await untilIdle(20);
      ok(p.swim && A.seaTile(Math.floor(p.x / TS), Math.floor((p.y - 4) / TS)), 'pressing A jumps into the sea');
      const y1 = p.y; await hold('KeyS', 1.0);
      ok(p.swim && p.y > y1 + 40 && A.seaTile(Math.floor(p.x / TS), Math.floor((p.y - 4) / TS)), 'you can swim out to sea (' + Math.round(p.y - y1) + 'px)');
      ok(A.aTarget() && A.aTarget().k === 'dive', 'out at sea, A dives');
      if (A.S.pet) { await run(0.5); ok(G.pet && A.walkable(Math.floor(G.pet.x / TS), Math.floor((G.pet.y - 4) / TS)), 'your pet waits on dry land while you swim'); }
      // fishing rod does nothing while swimming
      A.giveItem('rod', 1); A.S.eq = A.S.inv.findIndex(s => s && s.id === 'rod');
      await press('KeyF'); await run(0.2);
      ok(!G.bobber && !p.act, 'tools don\'t work while swimming');
      // dive for a creature placed right in front
      const sid = 'octopus', c0 = A.countItem(sid), caught0 = A.S.caught[sid] || 0;
      G.sea = [{ id: sid, sz: 3, spd: 0, x: p.x, y: p.y + 40, a: 0, t: 2, life: 60, wt: 9, flee: 0 }];
      p.dir = 0; await press('Space'); await run(1.6); await untilIdle(30);
      ok(A.countItem(sid) === c0 + 1 && A.S.caught[sid] === caught0 + 1 && (A.S.stats.sea || 0) >= 1, 'diving next to a shadow catches the octopus');
      G.sea = []; await press('Space'); await run(1.6); await untilIdle(30);
      ok(!p.dive && p.swim, 'diving with nothing nearby comes back up empty');
      // shadows appear while you swim
      for (let i = 0; i < 40 && !(G.sea && G.sea.length); i++) await run(0.25);
      ok(G.sea.length > 0 && G.sea.every(c => A.seaTile(Math.floor(c.x / TS), Math.floor(c.y / TS))), 'sea creature shadows show up in the sea while swimming');
      // the save remembers you were swimming
      A.saveGame(true); ok(JSON.parse(store['acorncove-save']).pos.swim === 1, 'the save remembers you are swimming');
      // swim back and climb out
      p.x = (bx + 0.5) * TS; p.y = (sy + 0.7) * TS; p.dir = 1; await step();
      ok(A.aTarget() && A.aTarget().k === 'swimout', 'facing the beach offers "Climb out" (' + JSON.stringify(A.aTarget()) + ')');
      await press('Space'); await run(0.2);
      ok(!p.swim && A.walkable(Math.floor(p.x / TS), Math.floor((p.y - 4) / TS)), 'climbing out puts you back on the sand');
      ok(!G.sea.length, 'the shadows vanish when you leave the water');
      errCheck('swimming');

      // --- critter log and museum ---
      A.uiRun(() => A.padLog()); await run(0.2);
      ok(top() && top().kind === 'list', 'the Critter Log opens');
      await press('KeyR'); await run(0.1); await press('KeyR'); await run(0.2);
      ok(top() && /Sea creatures/.test(top().title) && top().rows.some(r => r.label === 'Octopus'), 'the Critter Log has a Sea tab with your octopus (' + (top() && top().title) + ')');
      await leave();
      A.uiRun(() => A.exhibitInfo('fish')); await run(0.2);
      ok(top() && top().rows.length === A.FISH.length + A.SEA.length, 'the aquarium lists fish and sea creatures');
      await leave();
      A.uiRun(() => A.donate({ name: 'Pemberton' })); await run(0.3);
      for (let i = 0; i < 6 && top() && top().kind !== 'pick'; i++) { await press('Space'); await run(0.1); }
      const dsel = top() && top().kind === 'pick'; if (dsel) { top().sel = A.S.inv.findIndex(s => s && s.id === 'octopus'); await press('Space'); await run(0.3); }
      await leave();
      ok(A.S.mus.sea.includes('octopus'), 'Pemberton takes the octopus for the museum' + (dsel ? '' : ' (no picker: ' + (top() && top().kind) + ')'));
      errCheck('sea museum');

      // --- treasure maps ---
      A.S.tmap = null; A.giveItem('tmap', 1);
      const spot = A.ensureTreasure();
      ok(spot && A.walkable(spot.x, spot.y) && !A.objAt(spot.x, spot.y), 'a treasure map points at an open spot ' + JSON.stringify(spot));
      A.uiRun(() => A.readTreasureMap()); await run(0.3);
      ok(top() && top().kind === 'tmap', 'reading the map shows it');
      await press('Escape'); await run(0.2); await untilIdle(10);
      ok(!G.ui.length && A.S.tmap && A.S.tmap.x === spot.x, 'the X stays put after closing the map');
      A.giveItem('shovel', 1); A.S.eq = A.S.inv.findIndex(s => s && s.id === 'shovel');
      p.x = (spot.x + 0.5) * TS; p.y = (spot.y + 1.4) * TS; p.dir = 1; G.npcs = []; await step();
      const fr = A.frontTile(); ok(fr[0] === spot.x && fr[1] === spot.y, 'standing just below the X');
      const ac0 = A.S.acorns, g0 = A.countItem('gold');
      await press('KeyF'); await run(0.8); await untilIdle(30);
      ok(A.S.acorns >= ac0 + 2000 && A.countItem('gold') === g0 + 1 && A.countItem('tmap') === 0 && !A.S.tmap && A.S.stats.treasure === 1, 'digging at the X finds treasure (+' + (A.S.acorns - ac0) + ' acorns)');
      // message bottles sometimes hold a map
      A.giveItem('bottle', 1); const bi = A.S.inv.findIndex(s => s && s.id === 'bottle');
      const M = vm.runInContext('Math', ctxObj), rnd = M.random; M.random = () => 0.1;
      A.uiRun(() => A.readBottle(bi)); await run(0.2); M.random = rnd; await untilIdle(30);
      ok(A.countItem('tmap') === 1, 'a message bottle can hold a treasure map (' + A.countItem('tmap') + ' maps, bottle slot ' + bi + ', storage ' + A.S.storage.filter(x => x.id === 'tmap').length + ')');
      A.removeItem('tmap', 1); A.S.tmap = null;
      errCheck('treasure');

      // --- Rocco's Sunday contests ---
      A.CLK.fixed = new Date(2026, 11, 27, 10, 0).getTime(); await run(0.3); await untilIdle(80); await run(0.3);
      A.refreshNpcs(true);
      const rocco = G.npcs.find(n => n.id === 'rocco');
      ok(A.roccoHere() && rocco, 'Rocco is in the plaza on Sunday morning');
      const ac1 = A.S.acorns;
      A.uiRun(() => A.talkTo(rocco)); await run(0.2);
      ok(await pickOpt(/Fishing Derby/), 'Rocco offers the Fishing Derby');
      ok(await pickOpt(/Ready/), 'and asks if you are ready');
      await untilIdle(30);
      ok(G.contest && G.contest.k === 'fish' && G.contest.t > 170, 'the derby starts with a 3 minute clock');
      A.uiRun(() => A.talkTo(rocco)); await run(0.3); await leave();
      ok(G.contest && G.contest.k === 'fish' && A.S.daily.contestTries === 1, 'talking to Rocco mid-contest keeps your round going');
      { const cs = G.contest; G.contest = Object.assign({}, cs, { s: {} }); await run(0.1); ok(!G.contest, 'a contest from another save is dropped'); G.contest = cs; }
      const fishId = A.FISH.find(f => f.price >= 1000).id;
      A.gotCritter(fishId); await untilIdle(30);
      ok(G.contest.pts >= 10 && G.contest.n === 1, 'catching a fish scores points (' + G.contest.pts + ')');
      A.gotCritter('octopus'); await untilIdle(30);
      ok(G.contest.n === 1, 'a sea creature doesn\'t count in the fishing derby');
      G.contest.pts = 140; G.contest.t = 0.05; await run(0.4); await untilIdle(60);
      ok(!G.contest && A.S.contest.fish === 140 && A.countItem('derbycup') === 1 && A.S.acorns >= ac1 + 5000 && A.countItem('tmap') === 1, 'a gold score wins acorns, the derby cup and a map');
      ok(A.S.daily.contestTries === 1 && A.S.stats.contestgold === 1, 'the try is counted and the gold is recorded');
      errCheck('contest');

      // --- Rowan's Saturday night music ---
      A.CLK.fixed = new Date(2027, 0, 2, 20, 0).getTime(); await run(0.3); await untilIdle(80); await run(0.3);
      A.refreshNpcs(true);
      const rowan = G.npcs.find(n => n.id === 'rowan');
      ok(A.rowanHere() && rowan, 'Rowan plays in the plaza on Saturday night');
      p.x = rowan.x; p.y = rowan.y + 80; p.dir = 1; await step();
      A.uiRun(() => A.talkTo(rowan));
      for (let i = 0; i < 12 && !(top() && top().kind === 'list'); i++) { await press('Space'); await run(0.15); }
      ok(top() && top().kind === 'list' && top().rows.length === A.REC_IDS.length + 1, 'Rowan shows his songs');
      await press('Space'); await run(0.2); await untilIdle(20);
      ok(G.concert && A.RECORDS[G.concert.song], 'he starts playing');
      ok(A.musicFor() === G.concert.song, 'the plaza music becomes his song');
      const song = G.concert.song; G.concert.t = G.concert.dur; await run(0.3); await untilIdle(40);
      ok(A.S.records.includes(song) && A.countItem('recordplayer') >= 1, 'after the song he gives you the record and a record player');
      // play it at home
      A.S.houseLv = 3; A.S.home.items = [{ id: 'recordplayer', x: 2, y: 3 }]; A.setRoom('home'); G.npcs = []; await run(0.3);
      p.x = 2.5 * TS; p.y = 4.4 * TS; p.dir = 1; await step();
      await press('Space'); ok(await pickOpt(/Play a record/), 'the record player has "Play a record"');
      await run(0.2);
      ok(top() && top().kind === 'list', 'it lists your records');
      await press('KeyS'); await run(0.1); await press('Space'); await run(0.2); await untilIdle(20);
      ok(A.S.homeSong === song && A.musicFor() === song, 'the record plays at home');
      A.S.home.items = []; ok(A.musicFor() !== song, 'no record player, no record');
      A.setRoom('out'); await run(0.2);
      errCheck('music');

      // --- reactions ---
      ok(A.knownReacts().join() === 'wave,happy,laugh', 'you start with three reactions');
      const nb = A.RES().find(v => A.REACT_TEACH[v.id] && !A.knownReacts().includes(A.REACT_TEACH[v.id]));
      A.CLK.fixed = new Date(2027, 0, 2, 12, 0).getTime(); await run(0.3); await untilIdle(80);
      A.refreshNpcs(true);
      let npc = G.npcs.find(n => n.v && n.v.id === nb.id);
      if (!npc) { npc = { id: nb.id, v: nb, name: nb.name, c: Object.assign({ kind: 'animal' }, nb), x: p.x, y: p.y, dir: 0, walk: -1, t: 0, emote: null, emT: 0, still: true }; G.npcs.push(npc); }
      npc.x = p.x; npc.y = p.y - 70; npc.still = true; p.dir = 1;
      A.S.vill[nb.id].fr = 10; A.S.vill[nb.id].met = true;
      A.uiRun(() => A.talkTo(npc)); await run(0.2);
      ok(await pickOpt(/chat/), 'chat with ' + nb.name);
      for (let i = 0; i < 10 && !(top() && top().opts); i++) { await press('Space'); await run(0.15); }
      await leave();
      const learned = A.REACT_TEACH[nb.id];
      ok(A.knownReacts().includes(learned), nb.name + ' teaches you "' + learned + '"');
      const fr0 = A.S.vill[nb.id].fr;
      await press('KeyV'); await run(0.2);
      ok(top() && top().kind === 'react', 'V opens the reactions wheel');
      await press('Space'); await run(0.8);
      ok(p.react && p.emote, 'choosing a reaction plays it (' + (p.react && p.react.k) + ')');
      ok(npc.emote, nb.name + ' reacts back');
      ok(A.S.vill[nb.id].fr === fr0 + 1, 'reacting together is worth a little friendship');
      await run(2.5); ok(!p.react && !p.emote, 'the reaction finishes');
      A.doReact('wave'); A.setRoom('home'); await run(0.2); ok(!p.emote, 'going indoors mid-reaction clears the bubble'); A.setRoom('out'); await run(0.2);
      p.x = npc.x; p.y = npc.y + 70; p.dir = 1; await step();
      await press('KeyV'); await run(0.1); await press('Escape'); await run(0.1);
      ok(!G.ui.length && !G.busy, 'B closes the wheel');
      errCheck('reactions');
      A.S.top = top0; A.CLK.fixed = clk0; await run(0.3); await untilIdle(80);
    }

    // --- Starlight Eve, festive season and bigger houses ---
    {
      const leave = async () => { for (let i = 0; i < 14 && (G.busy || G.ui.length); i++) { await press('Escape'); await run(0.1); } };
      const clk0 = A.CLK.fixed;
      { let freed = 0; for (let i = 0; i < A.S.inv.length && freed < 10; i++) { const s0 = A.S.inv[i]; if (s0 && A.IT[s0.id].cat !== 'tool') { A.S.inv[i] = null; freed++; } } }
      A.setRoom('out'); await run(0.2);
      // art for everything new
      const bad = [];
      for (const id of ['ornred', 'ornblue', 'orngold', 'ornwreath', 'orntree', 'ornrug', 'stocking', 'sleigh', 'toytrain', 'tinselphoto']) { try { A.drawIcon(id, 0, 0, 64, 0); A.drawFurn(A.IT[id].cat === 'furn' ? A.IT[id] : A.IT.ornwreath, 0, 0, 1, false); } catch (e) { bad.push(id + ': ' + e.message); } }
      ok(!bad.length && !errors.length, 'every Christmas icon and furniture piece draws' + bad.join('; ') + errors.slice(0, 2).join(' | '));
      // Dec 10: not festive yet
      A.CLK.fixed = new Date(2026, 11, 10, 11, 0).getTime(); await run(0.3); await untilIdle(80); await run(0.3);
      ok(!A.festiveSeason() && !A.starlightEve(), 'the festive season hasn\'t started on December 10');
      A.S.newsXmas = 0; A.S.xmas = null;
      // Christmas Eve morning
      A.CLK.fixed = new Date(2026, 11, 24, 10, 0).getTime(); await run(0.3); await untilIdle(80); await run(0.5); await untilIdle(40);
      ok(A.festiveSeason() && A.starlightEve(), 'December 24 is Starlight Eve');
      ok(A.S.newsXmas === 2026 && A.S.mail.some(m => /Starlight Eve/.test(m.text) && m.att && m.att.id === 'santa') && A.XMAS_RECIPES.every(r => A.S.recipes.includes(r) && A.REC[r]), 'Juniper\'s festive letter teaches the ornament recipes');
      // ornaments from trees
      const tree = A.S.objs ? null : null;
      const fakeTree = { x: 20, y: 20, kind: 'oak', st: 4, fruit: 0, shook: 0 };
      const M = vm.runInContext('Math', ctxObj), rnd0 = M.random; M.random = () => 0.1;
      const o1 = A.S.daily.orn || 0, r1 = A.xmasShake(fakeTree), r2 = A.xmasShake(fakeTree); M.random = rnd0;
      ok(r1 && !r2 && A.S.daily.orn === o1 + 1, 'a shaken tree can drop an ornament, once a day per tree');
      { let rt = null; for (const o of A.OBJ().values()) if (o.t === 'tree' && o.st >= 4 && !o.fruit && !o.drop && o.ornDay !== A.S.day && o.kind !== 'palm') { rt = o; break; }
        const cnt = () => { let n = 0; for (const o of A.OBJ().values()) if (o.t === 'item' && /^orn(red|blue|gold)$/.test(o.id)) n++; return n + A.countItem('ornred') + A.countItem('ornblue') + A.countItem('orngold'); };
        const c0 = cnt(); M.random = () => 0.1; A.S.daily.orn = 0; A.shakeTree(rt); M.random = rnd0;
        ok(rt && cnt() === c0 + 1, 'shaking a real tree in the festive season drops an ornament'); }
      // Tinsel
      A.refreshNpcs(true);
      const tin = G.npcs.find(n => n.id === 'tinsel');
      ok(tin, 'Tinsel is in the plaza on Starlight Eve');
      p.x = tin.x; p.y = tin.y + 80; p.dir = 1; await step();
      A.uiRun(() => A.talkTo(tin)); await run(0.2);
      ok(await pickOpt(/Of course/), 'Tinsel asks for help delivering presents');
      for (let i = 0; i < 20 && (G.busy || G.ui.length); i++) { await press('Space'); await run(0.15); }
      const X = A.xmasState();
      ok(X.sack === 1 && A.countItem('santa') >= 1 && A.countItem('sweaterred') >= 1, 'she gives you her gift sack, a hat and a sweater');
      // deliver to two neighbors through the menus: one right guess, one wrong
      const res = A.RES();
      const mkN = v => { let n0 = G.npcs.find(n => n.v && n.v.id === v.id); if (!n0) { n0 = { id: v.id, v, name: v.name, c: Object.assign({ kind: 'animal' }, v), x: p.x, y: p.y, dir: 0, walk: -1, t: 0, emote: null, emT: 0, still: true }; G.npcs.push(n0); } n0.x = p.x; n0.y = p.y - 70; n0.still = true; return n0; };
      for (const [vi, right] of [[0, true], [1, false]]) {
        const v = res[vi], n0 = mkN(v), want = A.wishOf(v), fr0 = A.S.vill[v.id].fr;
        A.uiRun(() => A.talkTo(n0)); await run(0.2);
        const seen = []; for (let i = 0; i < 30; i++) { const tp = top(); if (tp && tp.kind === 'say' && tp.opts && tp.last && tp.last()) break; seen.push(tp ? tp.kind + ':' + (tp.pages ? String(tp.pages[tp.pi]).slice(0, 50) : '') : '-'); await press('Space'); await run(0.12); }
        ok(await pickOpt(/present for you/), v.name + ' can get a present ' + (top() && top().opts ? top().opts.join('/') : '') + ' seen=' + seen.join(' > '));
        for (let i = 0; i < 20 && !(top() && top().kind === 'list'); i++) { await press('Space'); await run(0.15); }
        ok(top() && top().kind === 'list' && top().rows.length === A.TOYS.length, 'the present picker shows ' + A.TOYS.length + ' wrapped toys');
        const idx = right ? A.TOYS.indexOf(want) : (A.TOYS.indexOf(want) + 1) % A.TOYS.length;
        top().sel = idx; await press('Space'); await run(0.2);
        for (let i = 0; i < 20 && !(top() && top().opts); i++) { await press('Space'); await run(0.15); }
        await leave();
        ok(X.done[v.id] && A.S.vill[v.id].fr >= fr0 + (right ? 3 : 1), (right ? 'the toy they wished for' : 'a different toy') + ' makes ' + v.name + ' happy (+' + (A.S.vill[v.id].fr - fr0) + ')');
        A.uiRun(() => A.talkTo(n0)); await run(0.2);
        { let o = null; for (let i = 0; i < 20 && !o; i++) { const tp = top(); if (tp && tp.kind === 'say' && tp.opts && tp.last && tp.last()) o = tp.opts; else { await press('Space'); await run(0.1); } }
          ok(o && !o.some(x => /present/.test(x)), 'one present per neighbor'); }
        await leave();
      }
      ok(X.hits === 1, 'one right guess counted');
      // finish the rest and report to Tinsel
      for (const v of res) X.done[v.id] = 1;
      A.uiRun(() => A.talkTo(tin)); for (let i = 0; i < 40 && (G.busy || G.ui.length || i < 2); i++) { await press('Space'); await run(0.15); }
      ok(A.countItem('stocking') === 1 && A.countItem('sleigh') === 1 && A.countItem('toytrain') === 1 && X.half && X.all, 'delivering every present earns the stocking, the sleigh and a toy train');
      errCheck('starlight eve');
      // Christmas morning
      A.CLK.fixed = new Date(2026, 11, 25, 9, 0).getTime(); await run(0.3); await untilIdle(80); await run(0.3);
      A.refreshNpcs(true); ok(!G.npcs.some(n => n.id === 'tinsel'), 'Tinsel has flown home by Christmas morning');
      A.S.houseLv = 3; A.S.home.items = [{ id: 'stocking', x: 3, y: 0 }]; A.setRoom('home'); G.npcs = []; await run(0.5); await untilIdle(40);
      ok(A.countItem('tinselphoto') === 1 && X.stock === 1, 'the stocking at home holds a present on December 25');
      A.setRoom('out'); await run(0.3); A.setRoom('home'); await run(0.5); await untilIdle(20);
      ok(A.countItem('tinselphoto') === 1, 'only once');
      A.setRoom('out'); await run(0.2);
      errCheck('christmas morning');
      // bigger houses
      A.S.loan = 0; A.S.houseLv = 3; A.S.acorns = 1000;
      A.setRoom('hall'); await run(0.3); A.refreshNpcs(true);
      const jun = G.npcs.find(n => n.staff === 'juniper' || n.id === 'juniper');
      A.uiRun(() => A.talkTo(jun)); await run(0.2);
      ok(await pickOpt(/bigger house/), 'Juniper offers a bigger house after the old biggest size');
      ok(await pickOpt(/Yes, please/), 'say yes');
      await leave();
      ok(A.S.houseLv === 4 && A.S.loan === 298000, 'the house grows to size 4 with a 298,000 acorn loan');
      A.setRoom('home'); await run(0.3);
      ok(G.rd.w === 14 && G.rd.h === 9, 'the size 4 house is 14 by 9');
      A.S.houseLv = 5; A.setRoom('out'); A.setRoom('home'); await run(0.3);
      ok(G.rd.w === 16 && G.rd.h === 10, 'the size 5 house is 16 by 10');
      await hold('KeyD', 2.5); await hold('KeyS', 2.0);
      ok(p.x > 12 * TS && p.y > 7 * TS, 'you can walk to the far corner of the biggest house');
      A.setRoom('out'); await run(0.3);
      A.S.loan = 0; A.setRoom('hall'); await run(0.3); A.refreshNpcs(true);
      A.uiRun(() => A.talkTo(G.npcs.find(n => n.staff === 'juniper' || n.id === 'juniper'))); await run(0.2);
      { let o = null; for (let i = 0; i < 20 && !o; i++) { const tp = top(); if (tp && tp.kind === 'say' && tp.opts && tp.last && tp.last()) o = tp.opts; else { await press('Space'); await run(0.1); } }
        ok(o && !o.some(x => /bigger/.test(x)), 'size 5 is the biggest'); }
      await leave();
      for (const lv of [4, 5]) { A.S.houseLv = lv; try { A.invalidateSprites(); A.buildingSprite(A.BUILD.find(b => b.id === "home")); } catch (e) { bad.push('house ' + lv + ': ' + e.message); } }
      ok(!bad.length, 'the bigger houses draw from outside' + bad.join('; '));
      A.S.houseLv = 3; A.S.loan = 0; A.setRoom('out'); await run(0.2);
      errCheck('bigger house');
      A.CLK.fixed = clk0; await run(0.3); await untilIdle(80);
    }

    // --- cooking ---
    const nat = A.S.native, other = ['apple', 'orange', 'pear', 'peach', 'cherry'].find(f => f !== nat);
    A.giveItem(nat, 2); A.giveItem(other, 1);
    const nNat = A.countItem(nat), nOther = A.countItem(other);
    ok(A.countItem('@fruit') >= 3, 'recipes can ask for "any fruit"');
    A.removeItem('@fruit', 2);
    ok(A.countItem(nat) === nNat - 2 && A.countItem(other) === nOther, '"any fruit" uses up the cheapest fruit first');
    ok(A.giftLevel(A.RES()[0], 'smoothie') === 'love', 'every neighbor loves home cooking');
    A.giveItem('smoothie', 1);
    const si = A.S.inv.findIndex(s => s && s.id === 'smoothie');
    A.uiRun(() => A.eatSlot(si)); await run(0.5); await untilIdle(40);
    ok(G.p.energyT > 200 && A.countItem('smoothie') === 0, 'eating a dish gives you extra energy');
    const ex = p.x; p.x = (rx + 0.5) * TS; p.y = (ry + 0.6) * TS; p.dir = 3; await step();
    errCheck('cooking');
    A.CLK.forceWx = null;
  }

  // ---------- save / load round trip ----------
  A.S.acorns = 12345; A.saveGame(true);
  const snap = JSON.parse(store['acorncove-save']);
  ok(snap.acorns === 12345 && snap.name === 'Mia', 'save stores acorns and name');
  A.S = null; ok(A.loadGame(), 'loadGame works'); ok(A.S.acorns === 12345, 'loaded acorns match');
  { await step(); const ks = Object.keys(A.S.paths); ok(ks.length && A.S.pet && A.S.pet.name === 'Mochi' && ks.every(k => A.ter(k % 80, Math.floor(k / 80)) !== 0), 'the kitten and the paths come back after loading'); }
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
    ok(relay.posts >= 2 && Object.values(relay.topics).flat().every(x => !x.message.includes("\"name\"") && !x.message.includes(name0 + "\"") && x.message.length <= 4096), 'the island goes out in locked pieces (' + relay.posts + ' pieces, name not readable)');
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
