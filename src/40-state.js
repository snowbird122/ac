// ===== State: save data, runtime, pockets, stats, saving =====
let S = null;
const G = {
  mode: 'boot', room: 'out', p: null, cam: { x: 0, y: 0 }, parts: [], npcs: [], ui: [], toasts: [], bugs: [], fish: [], wasps: null, balloon: null, star: null, bobber: null,
  t: 0, wx: 0, wy: 0, busy: 0, place: null, fade: 0, fadeTo: 0, banner: null, shakeTree: null, pellet: null, rockBounce: null, balloonT: 120, starT: 8, bugT: 0, fishT: 0, npcT: 0, saveT: 30, hint: null, xHint: null, homeSong: null, title: { t: 0 }, err: null,
};
const OPT_KEY = 'acorncove-opts', SAVE_KEY = 'acorncove-save';
const OPTS = { music: 7, sfx: 8, amb: 7, textSpeed: 1, shiftH: 0 };
function loadOpts() { try { Object.assign(OPTS, JSON.parse(localStorage.getItem(OPT_KEY) || '{}')); } catch (e) {} applyOpts(); }
function saveOpts() { try { localStorage.setItem(OPT_KEY, JSON.stringify(OPTS)); } catch (e) {} }
function applyOpts() { AUD.music = OPTS.music; AUD.sfx = OPTS.sfx; AUD.amb = OPTS.amb; CLK.shiftH = OPTS.shiftH; try { applyVolumes(); } catch (e) {} }

function newState(o) {
  const s = {
    v: 1, seed: o.seed || ((Math.random() * 1e9) | 0), name: o.name || 'Sunny', skin: o.skin || 0, hair: o.hair || 0, hairCol: o.hairCol || 0, eyes: o.eyes || 0,
    top: o.top || 'tee', hat: null, specs: null, bday: o.bday || [1, 1], acorns: 1000, loan: 5000, houseLv: 0, roof: '#d0603a', day: null,
    inv: Array(20).fill(null), eq: -1, storage: [], recipes: START_RECIPES.slice(), mus: { fish: [], bug: [], fossil: [], sea: [] }, caught: {}, stats: {}, stampsClaimed: {}, todo: {},
    vill: {}, mail: [], mailFlags: {}, home: { wall: 'wplain', floor: 'fwood', items: [] }, objs: null, pos: null, room: 'out', wishes: 0, stock: null, req: {}, tasks: [], talked: {}, gifted: {},
    festDone: null, daily: {}, native: null, newHybrid: 0, morningCard: false, intro: 0, wardrobe: ['tee', o.top || 'tee'], swollen: false, played: 0, stampSeen: {},
    moved: {}, moveIn: null, visitor: null, nextVisit: null, newNeighbor: null, lotsClear: 1,
    pet: null, paths: {}, pathStyle: 'stone', news12: 0,
    news13: 0, tmap: null, contest: {}, records: [], homeSong: null, reacts: ['wave', 'happy', 'laugh'], rowanMet: 0, gotPlayer: 0, xmas: null, newsXmas: 0,
  };
  for (const v of VILL) s.vill[v.id] = { fr: 0, met: false, thank: false, photo: false };
  return s;
}

// ---- pockets ----
const STACK = { dish: 10, mat: 30, fruit: 10, shell: 10, mush: 10, seed: 10, flower: 10, sapling: 10, misc: 10 };
function maxStack(id) { const it = IT[id]; return it ? (STACK[it.cat] || 1) : 1; }
function invSize() { return S.houseLv >= 1 ? 30 : 20; }
function fixInv() { while (S.inv.length < invSize()) S.inv.push(null); }
function freeSlots() { let n = 0; for (let i = 0; i < invSize(); i++) if (!S.inv[i]) n++; return n; }
function addItem(id, n, uses) {
  n = n || 1; if (!IT[id]) return n;
  const mx = maxStack(id);
  if (mx > 1) for (let i = 0; i < invSize() && n > 0; i++) { const s = S.inv[i]; if (s && s.id === id && s.n < mx) { const k = Math.min(n, mx - s.n); s.n += k; n -= k; } }
  for (let i = 0; i < invSize() && n > 0; i++) if (!S.inv[i]) { const k = Math.min(n, mx); S.inv[i] = { id, n: k }; if (IT[id].cat === 'tool') S.inv[i].uses = uses != null ? uses : IT[id].dur; n -= k; }
  if (IT[id].cat === 'fish' || IT[id].cat === 'bug') { /* counted on catch */ }
  return n;
}
function canFit(id, n) { n = n || 1; const mx = maxStack(id); let room = 0; for (let i = 0; i < invSize(); i++) { const s = S.inv[i]; if (!s) room += mx; else if (s.id === id && mx > 1) room += mx - s.n; } return room >= n; }
function countItem(id) { const c = anyCat(id); let n = 0; for (const s of S.inv) if (s && (c ? IT[s.id] && IT[s.id].cat === c : s.id === id)) n += s.n; return n; }
function removeItem(id, n) {
  n = n || 1;
  const c = anyCat(id);
  if (c) {
    // 'any fruit' etc: use up the cheapest ones first
    const sl = []; for (let i = 0; i < invSize(); i++) { const s = S.inv[i]; if (s && IT[s.id] && IT[s.id].cat === c) sl.push(i); }
    sl.sort((a, b) => sellPrice(S.inv[a].id) - sellPrice(S.inv[b].id));
    for (const i of sl) { if (n <= 0) break; const s = S.inv[i], k = Math.min(n, s.n); s.n -= k; n -= k; if (s.n <= 0) clearSlot(i); }
    return;
  }
  for (let i = invSize() - 1; i >= 0 && n > 0; i--) { const s = S.inv[i]; if (s && s.id === id) { const k = Math.min(n, s.n); s.n -= k; n -= k; if (s.n <= 0) clearSlot(i); } } }
function removeSlot(i, n) { const s = S.inv[i]; if (!s) return; s.n -= n || s.n; if (s.n <= 0) clearSlot(i); }
function clearSlot(i) { S.inv[i] = null; if (S.eq === i) S.eq = -1; }
function eqTool() { const s = S.eq >= 0 ? S.inv[S.eq] : null; return s && IT[s.id] && IT[s.id].cat === 'tool' ? s : null; }
function eqKind() { const s = eqTool(); return s ? IT[s.id].tool : null; }
function findTool(kind) { for (let i = 0; i < invSize(); i++) { const s = S.inv[i]; if (s && IT[s.id].cat === 'tool' && IT[s.id].tool === kind) return i; } return -1; }
function useTool() {
  const s = eqTool(); if (!s) return;
  s.uses = (s.uses == null ? IT[s.id].dur : s.uses) - 1;
  if (s.uses <= 0) {
    const name = IT[s.id].name, kind = IT[s.id].tool; clearSlot(S.inv.indexOf(s));
    sfx('thud'); burst(G.p.x, G.p.y - 60, 'spark', 10, '#c0c0c0');
    toast('Oh no! Your ' + name + ' broke!', 'tool');
    const j = findTool(kind); if (j >= 0) S.eq = j;
  }
}
// give with overflow onto the ground / storage
function giveItem(id, n, uses) {
  if (!IT[id]) { if (window.__dev) console.error("giveItem: unknown item " + id); return 0; }
  const left = addItem(id, n, uses);
  if (left > 0) {
    if (G.room === 'out' && dropNear(id, left)) toast('Your pockets are full, so it\'s on the ground.', 'info');
    else { S.storage.push({ id, n: left, uses }); toast('Pockets full! Sent to your house storage.', 'info'); }
  }
}
function dropNear(id, n) {
  const p = playerTile();
  for (let r = 0; r <= 3; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
    const x = p[0] + dx, y = p[1] + dy;
    if (walkable(x, y) && !objAt(x, y) && ter(x, y) !== T_BRIDGE && ter(x, y) !== T_PIER) { setObj(x, y, { t: 'item', id, n }); return true; }
  }
  return false;
}

// ---- stats, daily tasks, stamps, to-do ----
function stat(k, n) {
  S.stats[k] = (S.stats[k] || 0) + (n == null ? 1 : n);
  for (const t of S.tasks || []) if (!t.done && t.stat === k && (S.stats[k] || 0) - t.base >= t.n) { t.done = true; S.acorns += 300; sfx('star'); toast('Cove task done: ' + t.text + '! +300 acorns', 'task'); }
  for (const st of STAMPS) if (st.stat === k) { const c = S.stampsClaimed[st.id] || 0, tier = st.tiers[c]; if (tier != null && S.stats[k] >= tier && S.stampSeen[st.id] !== c) { S.stampSeen[st.id] = c; toast('New stamp ready: ' + st.name + '! Claim it on your Cove Pad.', 'stamp'); } }
}
function todo(id) { if (S.todo[id]) return; S.todo[id] = true; sfx('sparkle'); const t = TODO.find(x => x.id === id); if (t) toast('To-Do done: ' + t.text, 'task'); }
function stampReward(tierIdx) { return [500, 1000, 2000, 3000, 5000][tierIdx] || 5000; }

// ---- toasts ----
function toast(msg, kind) { G.toasts.push({ msg, kind: kind || 'info', t: 0, life: 4.2 + msg.length * 0.02 }); if (G.toasts.length > 4) G.toasts.shift(); }

// ---- save / load ----
function serialize() {
  if (!S) return null;
  S.objs = []; for (const [k, o] of OBJ) S.objs.push([k, o]);
  if (G.p) S.pos = { x: G.p.x, y: G.p.y, dir: G.p.dir, swim: G.p.swim && G.room === 'out' ? 1 : 0 }; S.room = G.room;
  return JSON.stringify(S);
}
function saveGame(quiet) {
  if (!S || G.mode !== 'play') return false;
  try { localStorage.setItem(SAVE_KEY, serialize()); if (!quiet) toast('Game saved!', 'save'); return true; } catch (e) { if (!quiet) toast('Could not save on this device.', 'info'); return false; }
}
function hasSave() { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } }
function loadGame() {
  let raw = null; try { raw = localStorage.getItem(SAVE_KEY); } catch (e) {}
  if (!raw) return false;
  try {
    const s = JSON.parse(raw), base = newState({ name: s.name });
    const before = s.moved === undefined, dirtyLots = !s.lotsClear;
    for (const k in base) if (s[k] === undefined) s[k] = base[k];
    for (const v of VILL) if (!s.vill[v.id]) s.vill[v.id] = { fr: 0, met: false, thank: false, photo: false };
    S = s; fixInv();
    if (!S.mus.sea) S.mus.sea = [];
    OBJ = new Map();
    if (s.objs) for (const [k, o] of s.objs) OBJ.set(k, o); else genObjects(S.seed);
    S.objs = null;
    if (dirtyLots) { clearLots(); S.lotsClear = 1; }
    // a save from before newcomers existed: the first visitor shows up right away
    if (before && S.day) { S.nextVisit = (S.stats.days || 1) + 1; startVisitor(Math.random, S.day); }
    return true;
  } catch (e) { console.error('load failed', e); return false; }
}
function onBlur() { if (G.mode === 'play') saveGame(true); }
addEventListener('visibilitychange', () => { if (document.hidden) onBlur(); });
addEventListener('pagehide', () => onBlur());

// ---- prices ----
function sellPrice(id) {
  const it = IT[id]; if (!it) return 0;
  if (it.cat === 'fruit') return id === S.native ? 100 : id === 'coconut' ? 250 : 500;
  if (['furn', 'top', 'hat', 'specs', 'wall', 'floor', 'tool'].includes(it.cat)) return Math.floor((it.price || 0) / 4);
  if (it.cat === 'sapling') return 100;
  if (it.cat === 'present' || it.cat === 'bottle' || it.cat === 'pouch') return 0;
  return it.price || 0;
}
function buyPrice(id) { const it = IT[id]; if (it.cat === 'sapling') return 400; if (it.cat === 'tool') return it.gold ? 0 : ({ net: 500, rod: 500, shovel: 800, axe: 800, can: 600, sling: 600 })[it.id] || 500; return it.price || 100; }
