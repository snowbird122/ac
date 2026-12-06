// ===== World: island map, objects, buildings, daily reset, weather =====
const MW = 80, MH = 64;
const T_GRASS = 0, T_SAND = 1, T_RIVER = 2, T_POND = 3, T_SEA = 4, T_PATH = 5, T_BRIDGE = 6, T_ROCK = 7, T_FOREST = 8, T_DIRT = 9, T_PIER = 10, T_BRICK = 11;
const TER = new Uint8Array(MW * MH);
const BLK = new Uint8Array(MW * MH);
function ter(x, y) { return (x < 0 || y < 0 || x >= MW || y >= MH) ? T_SEA : TER[y * MW + x]; }
const isWaterT = t => t === T_RIVER || t === T_POND || t === T_SEA;
function isWater(x, y) { return isWaterT(ter(x, y)); }
function isLandT(t) { return t === T_GRASS || t === T_SAND || t === T_PATH || t === T_DIRT || t === T_BRIDGE || t === T_PIER || t === T_BRICK; }
function riverCX(y) { return 46 + 5 * Math.sin(y * 0.08) + 2 * Math.sin(y * 0.21); }
function riverHalf(y) { return 1.55 + (y > 46 ? (y - 46) * 0.35 : 0); }
function shoreY(x) { return 57 + Math.round(1.2 * Math.sin(x * 0.21) + 0.8 * Math.sin(x * 0.5 + 1)); }
function beachY(x) { return 50 + Math.round(1.1 * Math.sin(x * 0.17 + 2) + 0.7 * Math.sin(x * 0.41)); }
const PONDS = [{ x: 14, y: 18, rx: 3.1, ry: 2.3 }, { x: 67, y: 41, rx: 2.7, ry: 2.0 }];
const PLAZA = { x: 28, y: 31, r: 4.6 };
const BRIDGES = [15, 34, 51];
const PIER = { x: 30, w: 2, len: 5 };

// buildings: footprint tiles, door = (x + (w>>1), y + h - 1)
const BUILD = [
  { id: 'hall', kind: 'hall', x: 25, y: 20, w: 5, h: 4, name: 'Cove Hall' },
  { id: 'store', kind: 'store', x: 34, y: 25, w: 5, h: 4, name: 'Bramble & Co.' },
  { id: 'museum', kind: 'museum', x: 56, y: 8, w: 7, h: 5, name: 'Acorn Cove Museum' },
  { id: 'home', kind: 'home', x: 15, y: 33, w: 3, h: 3, name: 'Your house' },
];
const VHOUSE = { pippa: [7, 25], barnaby: [55, 29], tofu: [21, 44], juno: [63, 21], clover: [9, 41], rococo: [35, 39], mossy: [67, 11], ziggy: [59, 44],
  // lots for newcomers (stay empty until someone moves in)
  fennel: [13, 8], waffle: [38, 9], parsnip: [17, 26], tansy: [42, 26], fern: [65, 30], percival: [6, 33], wattle: [55, 37], puddle: [70, 17] };
for (const v of VILL) { const [x, y] = VHOUSE[v.id]; BUILD.push({ id: 'v_' + v.id, kind: 'vhouse', vid: v.id, x, y, w: 3, h: 3, name: v.name + '\'s house' }); }
for (const b of BUILD) { b.dx = b.x + (b.w >> 1); b.dy = b.y + b.h - 1; }
const BLD = {}; for (const b of BUILD) BLD[b.id] = b;
// trees and rocks never start right beside a house, so they can't hide its front
const NEARB = new Uint8Array(MW * MH); for (const b of BUILD) for (let y = b.y - 1; y <= b.y + b.h + 2; y++) for (let x = b.x - 1; x <= b.x + b.w; x++) if (x >= 0 && y >= 0 && x < MW && y < MH) NEARB[y * MW + x] = 1;
// residents: the first eight plus any newcomer who has moved in
function isResident(v) { return !v.nc || !!(S && S.moved && S.moved[v.id]); }
function RES() { return VILL.filter(isResident); }
function NEWCOMERS() { return VILL.filter(v => v.nc); }
// an empty lot (null when someone lives there): 'sold' once a newcomer has agreed to move in
function lotState(b) {
  if (b.kind !== 'vhouse') return null;
  const v = VILL.find(x => x.id === b.vid);
  if (isResident(v)) return null;
  return S && S.moveIn && S.moveIn.id === v.id ? 'sold' : 'sale';
}
// clear anything that grew on a newcomer's lot in an older save (never the island's fixed props)
const FIXED_OBJ = { board: 1, bench: 1, lamp: 1, mailbox: 1, oak: 1, sellbox: 1, sign: 1 };
function clearLots(list) {
  for (const v of list || NEWCOMERS()) {
    const b = BLD['v_' + v.id];
    for (let y = b.y - 1; y <= b.y + b.h + 2; y++) for (let x = b.x - 1; x <= b.x + b.w; x++) {
      const o = objAt(x, y); if (!o || FIXED_OBJ[o.t]) continue;
      if (o.t === 'furn' || (o.t === 'item' && !o.beach)) S.storage.push({ id: o.id, n: o.n || 1 });
      OBJ.delete(y * MW + x); markDirty(x, y);
    }
  }
}
// static props (block one tile each)
const PROPS = [
  { t: 'board', x: 25, y: 28 }, { t: 'lamp', x: 24, y: 27 }, { t: 'lamp', x: 32, y: 27 }, { t: 'lamp', x: 24, y: 35 }, { t: 'lamp', x: 32, y: 35 },
  { t: 'oak', x: 28, y: 30 }, { t: 'mailbox', x: 18, y: 35 }, { t: 'bench', x: 31, y: 22 }, { t: 'sellbox', x: 39, y: 28 },
  { t: 'lamp', x: 26, y: 24 }, { t: 'lamp', x: 35, y: 29 }, { t: 'lamp', x: 58, y: 13 }, { t: 'lamp', x: 15, y: 36 },
  { t: 'sign', x: 29, y: 49 }, { t: 'lamp', x: 31, y: 50 },
];
const PROPAT = {}; for (const p of PROPS) PROPAT[p.y * MW + p.x] = p;

function genTerrain() {
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    let t = T_GRASS;
    const sy = shoreY(x), by = beachY(x);
    const edgeW = 3 + Math.round(0.8 * Math.sin(y * 0.31) + 0.5 * Math.sin(y * 0.77));
    const edgeN = 3 + Math.round(0.8 * Math.sin(x * 0.27) + 0.5 * Math.sin(x * 0.63));
    if (y >= sy) t = T_SEA;
    else if (y >= by) t = T_SAND;
    else if (x < edgeW || x >= MW - edgeW || y < edgeN) t = T_FOREST;
    if (t === T_SAND && (x < 2 || x >= MW - 2)) t = T_ROCK;
    // river
    if (y < sy + 1) { const c = riverCX(y), hw = riverHalf(y); if (x + 0.5 > c - hw && x + 0.5 < c + hw) t = (y >= by - 1) ? T_SEA : T_RIVER; }
    if (t === T_SEA && y < sy && Math.abs(x + 0.5 - riverCX(y)) < riverHalf(y)) t = (y >= by) ? T_SEA : T_RIVER;
    for (const p of PONDS) { const dx = (x + 0.5 - p.x) / p.rx, dy = (y + 0.5 - p.y) / p.ry; if (dx * dx + dy * dy < 1) t = T_POND; }
    const pd = Math.hypot(x + 0.5 - PLAZA.x - 0.5, y + 0.5 - PLAZA.y - 0.5);
    if (pd < PLAZA.r && t === T_GRASS) t = T_PATH;
    TER[y * MW + x] = t;
  }
  // river mouth: make the river tiles touching the beach part of the sea channel
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (ter(x, y) === T_RIVER && y >= beachY(x) - 1) TER[y * MW + x] = T_SEA;
  // bridges (2 rows tall)
  for (const by of BRIDGES) for (let y = by; y <= by + 1; y++) for (let x = 0; x < MW; x++) if (isWater(x, y) && Math.abs(x + 0.5 - riverCX(y)) < riverHalf(y) + 0.6) TER[y * MW + x] = T_BRIDGE;
  // pier
  for (let x = PIER.x; x < PIER.x + PIER.w; x++) { const sy = shoreY(x); for (let y = sy - 1; y < sy + PIER.len; y++) if (ter(x, y) === T_SEA) TER[y * MW + x] = T_PIER; }
  // beach boulders
  for (const [x, y] of [[6, 54], [7, 54], [6, 55], [72, 52], [73, 52], [73, 53], [52, 55]]) if (ter(x, y) === T_SAND) TER[y * MW + x] = T_ROCK;
  // dirt paths
  const path = (pts, wdt) => { for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1]; const n = Math.ceil(Math.hypot(bx - ax, by - ay) * 3); for (let k = 0; k <= n; k++) { const px = lerp(ax, bx, k / n), py = lerp(ay, by, k / n); for (let oy = 0; oy < wdt; oy++) for (let ox = 0; ox < wdt; ox++) { const tx = Math.round(px) + ox, ty = Math.round(py) + oy; if (ter(tx, ty) === T_GRASS) TER[ty * MW + tx] = T_DIRT; } } } };
  path([[27, 24], [27, 27]], 1); path([[36, 29], [33, 30]], 1); path([[28, 36], [28, 41], [29, 48]], 2);
  path([[16, 36], [17, 38], [21, 36], [24, 33]], 1); path([[33, 34], [42, 34], [44, 34]], 1); path([[51, 34], [55, 33], [56, 32]], 1);
  path([[52, 15], [58, 14], [59, 13]], 1); path([[40, 15], [44, 15]], 1); path([[27, 20], [28, 17], [36, 15], [40, 15]], 1);
  // building footprints
  BLK.fill(0);
  for (const b of BUILD) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) BLK[y * MW + x] = 1;
  for (const p of PROPS) BLK[p.y * MW + p.x] = 2;
}

// ---- objects ----
let OBJ = new Map();
const ok = (x, y) => y * MW + x;
function objAt(x, y) { return OBJ.get(y * MW + x) || null; }
function setObj(x, y, o) { if (o) { o.x = x; o.y = y; OBJ.set(y * MW + x, o); } else OBJ.delete(y * MW + x); markDirty(x, y); }
let _dirtyHook = null;
function markDirty(x, y) { if (_dirtyHook) _dirtyHook(x, y); }
function blocksObj(o) { return !!o && (o.t === 'tree' && o.st >= 2 || o.t === 'rock' || o.t === 'furn' && !IT[o.id]?.floor || o.t === 'snowball' || o.t === 'snowman'); }
function walkable(x, y) {
  const t = ter(x, y); if (!isLandT(t)) return false;
  if (BLK[y * MW + x]) return false;
  return !blocksObj(objAt(x, y));
}
function freeGround(x, y, allowSand) {
  const t = ter(x, y);
  if (!(t === T_GRASS || (allowSand && t === T_SAND))) return false;
  if (BLK[y * MW + x] || objAt(x, y)) return false;
  for (const b of BUILD) if (x >= b.x - 1 && x <= b.x + b.w && y >= b.y - 1 && y <= b.y + b.h) return false;
  return true;
}
function nearType(x, y, r, fn) { for (let yy = y - r; yy <= y + r; yy++) for (let xx = x - r; xx <= x + r; xx++) if (fn(ter(xx, yy), xx, yy)) return true; return false; }

function genObjects(seed) {
  OBJ = new Map();
  const R = rng(seed);
  const native = pick(['apple', 'orange', 'pear', 'peach', 'cherry'], R);
  S.native = native;
  const okTree = (x, y) => freeGround(x, y) && !nearType(x, y, 1, t => t !== T_GRASS) && !nearType(x, y, 1, (t, xx, yy) => { const o = objAt(xx, yy); return o && o.t === 'tree'; }) && !PROPAT[y * MW + x] && !NEARB[y * MW + x];
  const place = (n, x0, y0, x1, y1, mk, test) => { let c = 0; for (let i = 0; i < n * 40 && c < n; i++) { const x = Math.floor(lerp(x0, x1, R())), y = Math.floor(lerp(y0, y1, R())); if ((test || okTree)(x, y)) { setObj(x, y, mk(x, y)); c++; } } };
  const tree = (kind, fr) => () => ({ t: 'tree', kind, fr: fr || null, fruit: fr ? 3 : 0, st: 4, wood: 0, shook: 0 });
  place(10, 9, 26, 40, 48, tree('fruit', native));
  place(4, 50, 24, 74, 48, tree('fruit', native));
  place(26, 4, 4, 76, 24, tree('pine'));
  place(8, 4, 24, 76, 48, tree('pine'));
  place(12, 4, 6, 76, 48, tree('maple'));
  place(7, 6, 20, 76, 48, tree('cherry'));
  place(62, 4, 4, 76, 49, tree('oak'));
  // palms on the sand
  place(9, 3, 49, 77, 56, tree('palm', 'coconut'), (x, y) => ter(x, y) === T_SAND && ter(x, y + 1) === T_SAND && ter(x, y - 1) !== T_FOREST && !BLK[y * MW + x] && !objAt(x, y) && !objAt(x - 1, y) && !objAt(x + 1, y) && Math.abs(x - PIER.x) > 2 && !nearType(x, y, 1, t => t === T_RIVER || t === T_SEA && false));
  // rocks
  place(7, 5, 5, 75, 48, () => ({ t: 'rock', hits: 0, money: false }), (x, y) => okTree(x, y) && nearType(x, y, 0, () => true));
  // flower patches near houses and plaza
  const cols = ['red', 'yellow', 'white'];
  const patches = [[20, 38], [12, 30], [33, 37], [24, 25], [53, 26], [62, 40], [40, 22], [15, 46], [64, 17], [70, 30]];
  patches.forEach(([px, py], i) => {
    const sp = FLOWER_SP[i % FLOWER_SP.length];
    for (let k = 0; k < 7; k++) { const x = px + Math.floor(R() * 4) - 1, y = py + Math.floor(R() * 3) - 1; if (freeGround(x, y)) setObj(x, y, { t: 'flower', sp, col: cols[Math.floor(R() * 3)], st: 3, w: 0 }); }
  });
  // starting weeds
  for (let i = 0; i < 26; i++) { const x = 4 + Math.floor(R() * 72), y = 4 + Math.floor(R() * 44); if (freeGround(x, y)) setObj(x, y, { t: 'weed', v: Math.floor(R() * 3) }); }
}

// ---- weather ----
function dayRng(tag) { return rng(hashStr(tag + '|' + TM.dayKey + '|' + (S ? S.seed : 0))); }
function dayWeather(dk) {
  const r = rng(hashStr('wx|' + dk + '|' + (S ? S.seed : 0)));
  const v = r(); let type;
  if (v < 0.42) type = 'sun'; else if (v < 0.66) type = 'cloud'; else if (v < 0.86) type = 'showers'; else type = 'rain';
  const from = 6 + Math.floor(r() * 10), len = 3 + Math.floor(r() * 6);
  return { type, from, to: (from + len) % 24, stars: r() < 0.38, rainbow: r() < 0.5 };
}
const WX = { cur: 'sun', snow: false, amt: 0, dark: 0, festivalHall: false };
function weatherNow() {
  const w = dayWeather(TM.dayKey);
  let cur = w.type === 'cloud' ? 'cloud' : 'sun';
  if (w.type === 'rain') cur = 'rain';
  if (w.type === 'showers') cur = hourOk(w.from + '-' + w.to, TM.hour) ? 'rain' : 'cloud';
  if (cur === 'rain' && (eventNow() === 'fireworks' || eventNow() === 'newyear') && TM.hour >= 17) cur = 'cloud'; // festival nights stay dry
  if (CLK.forceWx) cur = CLK.forceWx;
  WX.cur = cur; WX.snow = (TM.snowGround || TM.dmonth === 12 || TM.dmonth === 1 || TM.dmonth === 2);
  WX.stars = w.stars && cur !== 'rain' && TM.night;
  WX.rainbow = w.type === 'showers' && w.rainbow && cur !== 'rain' && TM.hour === w.to && !TM.night;
  return cur;
}
const isRaining = () => WX.cur === 'rain';

// ---- events calendar ----
function eventNow() {
  const m = TM.dmonth, d = TM.ddate;
  if (m === 11 && d >= 20) return 'harvest';
  if (m === 12 && d >= 1 && d <= 31) return 'lights';
  if (m === 1 && d <= 3) return 'newyear';
  if (m === 4 && d <= 12) return 'bloom';
  if (m === 8 && TM.dwd === 0) return 'fireworks';
  return null;
}
function festivalActive() { return eventNow() === 'harvest' && TM.hour >= 9 && TM.hour < 21; }
function wrenHere() { return (TM.dwd === 3 || TM.dwd === 6) && TM.hour >= 8 && TM.hour < 22; }
function storeOpen() { return TM.hour >= 8 && TM.hour < 22; }

// ---- spawn tables ----
function waterLoc(x, y) {
  const t = ter(x, y);
  if (t === T_POND) return 'P';
  if (t === T_SEA) return 'S';
  if (t === T_RIVER) return y < 20 ? 'U' : y > 44 ? 'M' : 'R';
  return null;
}
function fishFits(f, loc) { if (f.loc === loc) return true; if (f.loc === 'R' && (loc === 'U' || loc === 'M')) return true; return false; }
function rarityW(price) { return price < 500 ? 10 : price < 1500 ? 6 : price < 4000 ? 3 : price < 8000 ? 1.4 : 0.55; }
function availFish(loc) { return FISH.filter(f => fishFits(f, loc) && inRange(f.mon, TM.month) && hourOk(f.hrs, TM.hour) && (!f.rain || isRaining())); }
function availBugs(loc) { return BUGS.filter(b => b.loc === loc && inRange(b.mon, TM.month) && hourOk(b.hrs, TM.hour) && (!b.rain || isRaining()) && !(isRaining() && loc === 'F' && b.id !== 'moth')); }
function weightedPick(list, r) {
  if (!list.length) return null;
  let tot = 0; for (const x of list) tot += rarityW(x.price);
  let v = (r || Math.random)() * tot;
  for (const x of list) { v -= rarityW(x.price); if (v <= 0) return x; }
  return list[list.length - 1];
}

// ---- flower hybrids ----
const HYB = { 'red+yellow': 'orange', 'red+white': 'pink', 'white+white': 'purple', 'yellow+yellow': 'orange', 'red+red': 'black', 'orange+purple': 'blue', 'pink+purple': 'blue', 'white+yellow': 'white', 'pink+pink': 'purple', 'orange+orange': 'red', 'purple+purple': 'blue', 'black+white': 'purple', 'blue+blue': 'black' };
function hybridOf(a, b) { return HYB[a + '+' + b] || HYB[b + '+' + a] || (Math.random() < 0.5 ? a : b); }

// ---- daily reset (runs at 5 AM, catches up missed days) ----
function newDayIfNeeded() {
  calcTime();
  if (!S || S.day === TM.dayKey) return false;
  const first = !S.day;
  // growth catch-up for missed days (max 4)
  let n = 1;
  if (S.day) { const a = new Date(S.day + 'T12:00:00'), b = new Date(TM.dayKey + 'T12:00:00'); n = clamp(Math.round((b - a) / 864e5), 1, 4); }
  for (let i = 0; i < n; i++) growDay(i === n - 1);
  S.day = TM.dayKey; S.stats.days = (S.stats.days || 0) + 1;
  dailySpawns(first);
  return true;
}
function emptyTiles(fn, R, tries) { for (let i = 0; i < (tries || 200); i++) { const x = Math.floor(R() * MW), y = Math.floor(R() * MH); if (fn(x, y)) return [x, y]; } return null; }
function growDay(last) {
  const R = Math.random;
  const adds = [];
  for (const o of [...OBJ.values()]) {
    if (o.t === 'flower') {
      if (o.st < 3) { o.st++; }
      else if (o.w && R() < 0.5) {
        let mate = null;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const m = objAt(o.x + dx, o.y + dy); if (m && m.t === 'flower' && m.sp === o.sp && m.st >= 3 && m !== o) { mate = m; break; } }
        const col = mate ? hybridOf(o.col, mate.col) : o.col;
        const spots = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]].map(([dx, dy]) => [o.x + dx, o.y + dy]).filter(([x, y]) => freeGround(x, y));
        if (spots.length && (mate || R() < 0.15)) adds.push([pick(spots, R), { t: 'flower', sp: o.sp, col, st: 3, w: 0, hyb: col !== o.col && col !== (mate && mate.col) }]);
      }
      o.w = 0;
    } else if (o.t === 'tree') {
      if (o.st < 4) { if (o.st < 4) o.st++; if (o.st === 4 && o.fr) o.fruit = 0; o.fday = 0; }
      if (o.st === 4 && o.fr && o.fruit < 3) { o.fday = (o.fday || 0) + 1; if (o.fday >= 3) { o.fruit = 3; o.fday = 0; } }
      o.wood = 0; o.shook = 0; o.drop = null;
    } else if (o.t === 'rock') { o.hits = 0; o.money = false; }
    else if (o.t === 'crack' || o.t === 'hole') OBJ.delete(ok(o.x, o.y));
    else if (o.t === 'item' && o.beach) OBJ.delete(ok(o.x, o.y));
  }
  for (const [[x, y], f] of adds) if (freeGround(x, y)) { setObj(x, y, f); if (f.hyb) S.newHybrid = (S.newHybrid || 0) + 1; }
  // weeds creep back
  let weeds = 0; for (const o of OBJ.values()) if (o.t === 'weed') weeds++;
  const R2 = rng(hashStr('weeds' + TM.dayKey + S.seed));
  for (let i = 0; i < 4 && weeds < 36; i++) { const p = emptyTiles((x, y) => freeGround(x, y) && y < 49, R2); if (p) { setObj(p[0], p[1], { t: 'weed', v: Math.floor(R2() * 3) }); weeds++; } }
  if (last) OBJ.forEach(o => markDirty(o.x, o.y));
}
function dailySpawns(first) {
  const R = rng(hashStr('day|' + TM.dayKey + '|' + S.seed));
  const sand = (x, y) => ter(x, y) === T_SAND && !objAt(x, y) && !BLK[y * MW + x] && ter(x, y + 1) !== T_FOREST;
  // dig spots
  for (let i = 0; i < 4; i++) { const p = emptyTiles((x, y) => freeGround(x, y) && y > 4, R); if (p) setObj(p[0], p[1], { t: 'crack', k: 'fossil' }); }
  { const p = emptyTiles((x, y) => freeGround(x, y), R); if (p) setObj(p[0], p[1], { t: 'crack', k: 'money' }); }
  if (TM.month >= 11 || TM.month <= 5) for (let i = 0; i < 2; i++) { const p = emptyTiles((x, y) => freeGround(x, y), R); if (p) setObj(p[0], p[1], { t: 'crack', k: 'mole', hidden: true }); }
  // shells
  for (let i = 0; i < 7; i++) { const p = emptyTiles(sand, R); if (p) setObj(p[0], p[1], { t: 'item', id: pick(['cowrie', 'cowrie', 'cowrie', 'sanddollar', 'sanddollar', 'conch', 'coral', 'scallop', 'seaglass'], R), n: 1, beach: true }); }
  if (R() < 0.7 || first) { const p = emptyTiles((x, y) => sand(x, y) && ter(x, y + 1) === T_SEA, R, 400); if (p) setObj(p[0], p[1], { t: 'item', id: 'bottle', n: 1, beach: true }); }
  if (S.wishes > 0) { for (let i = 0; i < Math.min(8, S.wishes); i++) { const p = emptyTiles(sand, R); if (p) setObj(p[0], p[1], { t: 'item', id: 'starfrag', n: 1, beach: true }); } S.wishes = 0; }
  // seasonal ground pickups
  if (TM.month >= 9 && TM.month <= 11) for (let i = 0; i < 4; i++) { const tr = pickTree(R, o => o.kind !== 'palm'); if (tr) { const p = [[1, 0], [-1, 0], [0, 1]].map(([dx, dy]) => [tr.x + dx, tr.y + dy]).find(([x, y]) => freeGround(x, y)); if (p) setObj(p[0], p[1], { t: 'item', id: pick(['roundmush', 'roundmush', 'flatmush', 'skinnymush', R() < 0.06 ? 'raremush' : 'flatmush'], R), n: 1, beach: true }); } }
  if (eventNow() === 'harvest') for (let i = 0; i < 6; i++) { const p = emptyTiles((x, y) => freeGround(x, y), R); if (p) setObj(p[0], p[1], { t: 'item', id: 'pumpkin', n: 1, beach: true }); }
  // trees: special shake drops for today
  const trees = [...OBJ.values()].filter(o => o.t === 'tree' && o.st === 4 && o.kind !== 'palm');
  shuffle(trees, R);
  const furnPool = FURN.filter(f => f.src === 'shop' && f.price <= 3000);
  const drops = ['nest', 'nest', 'bag', 'spider', 'furn', 'furn', 'pouch', 'pouch'];
  drops.forEach((d, i) => { if (trees[i]) trees[i].drop = d === 'furn' ? 'furn:' + pick(furnPool, R).id : d; });
  // money rock
  const rocks = [...OBJ.values()].filter(o => o.t === 'rock'); if (rocks.length) pick(rocks, R).money = true;
  // store stock
  const shopF = FURN.filter(f => f.src === 'shop');
  S.stock = {
    furn: shuffle(shopF.slice(), R).slice(0, 6).map(f => f.id),
    tops: shuffle(TOPS.slice(), R).slice(0, 3).map(t => t.id),
    hats: shuffle(HATS.concat(SPECS).slice(), R).slice(0, 2).map(t => t.id),
    wall: pick(WALLS, R).id, floor: pick(FLOORS, R).id,
    seeds: shuffle(FLOWER_SP.slice(), R).slice(0, 3).map(s => s + 'seed'),
    wren: shuffle(FURN.filter(f => f.src === 'wren').map(f => f.id), R).slice(0, 2).concat(pick(FURN.filter(f => f.src === 'shop' && f.price >= 4000), R).id),
    sold: {},
  };
  // newcomers: yesterday's agreement becomes a house; a new visitor may come
  newcomerDay(R, first);
  // villager requests + daily cove tasks
  const vs = shuffle(RES().map(v => v.id), R);
  S.req = {};
  for (let i = 0; i < 2; i++) S.req[vs[i]] = makeRequest(vs[i], R);
  S.tasks = makeTasks(R);
  S.talked = {}; S.gifted = {}; S.festDone = S.festDone && S.festDone.day === TM.dayKey ? S.festDone : { day: TM.dayKey, n: 0 };
  S.daily = { balloons: 0, rockHits: {}, moneyDug: false, wren: {} };
  extrasDaily(R);
  queueMail(R, first);
  S.morningCard = !first;
}
// ---- newcomers ----
const VISIT_REQ = [
  { cat: 'fruit', n: 1, text: 'a piece of fruit', kind: 'fruit' }, { cat: 'flower', n: 1, text: 'a flower', kind: 'flower' }, { cat: 'fish', n: 1, text: 'a fish', kind: 'fish' },
  { cat: 'bug', n: 1, text: 'a bug', kind: 'bug' }, { cat: 'shell', n: 1, text: 'a seashell', kind: 'shell' }, { id: 'wood', n: 3, text: '3 pieces of wood', kind: 'wood' },
];
function visitorHere() { const vi = S && S.visitor; return !!vi && vi.day === TM.dayKey && TM.hour >= 7 && TM.hour < 21 && !S.moved[vi.id]; }
function startVisitor(R, day) {
  const pool = NEWCOMERS().filter(v => !S.moved[v.id] && !(S.moveIn && S.moveIn.id === v.id));
  if (!pool.length) return false;
  // newcomers you have never met come first, then anyone who left without moving in
  const fresh = pool.filter(v => !S.vill[v.id].met);
  const v = pick(fresh.length ? fresh : pool, R);
  S.visitor = { id: v.id, day: day || TM.dayKey, req: { ...pick(VISIT_REQ, R), done: false }, agreed: false, talked: false };
  return true;
}
function newcomerDay(R, first) {
  if (S.moveIn && S.moveIn.day !== TM.dayKey) {
    const v = VILL.find(x => x.id === S.moveIn.id);
    S.moved[v.id] = TM.dayKey; S.moveIn = null; S.newNeighbor = v.id; clearLots([v]);
    addMail('Juniper', 'Wonderful news, ' + S.name + '! ' + v.name + ' the ' + v.sp + ' moved into their new house last night. Do go and say hello!');
    addMail(v.name, fillT('Hi, {p}! I\'m all moved in! Thanks for helping me find my new home. Come visit any time, {cp}!', { cp: v.cp }), { id: pick(FURN.filter(f => f.src === 'shop' && f.price < 3000), R).id, n: 1 });
    invalidateSprites();
  } else S.newNeighbor = null;
  if (S.visitor && S.visitor.day !== TM.dayKey) S.visitor = null;
  if (first) { S.nextVisit = (S.stats.days || 1) + 1; return; }
  if (S.nextVisit == null) S.nextVisit = S.stats.days;
  if (!S.visitor && !S.moveIn && S.stats.days >= S.nextVisit && startVisitor(R)) S.nextVisit = S.stats.days + 2 + Math.floor(R() * 2);
}
function pickTree(R, f) { const ts = [...OBJ.values()].filter(o => o.t === 'tree' && o.st === 4 && (!f || f(o))); return ts.length ? pick(ts, R) : null; }
function makeRequest(vid, R) {
  const kinds = ['fish', 'bug', 'fruit', 'wood', 'flower', 'shell'];
  const k = pick(kinds, R);
  const want = { fish: { cat: 'fish', n: 1, text: 'a fish' }, bug: { cat: 'bug', n: 1, text: 'a bug' }, fruit: { cat: 'fruit', n: 1, text: 'some fruit' }, wood: { id: 'wood', n: 3, text: '3 pieces of wood' }, flower: { cat: 'flower', n: 1, text: 'a flower' }, shell: { cat: 'shell', n: 1, text: 'a seashell' } }[k];
  const rewardPool = FURN.filter(f => f.src === 'shop' && f.price <= 4000).map(f => f.id).concat(TOPS.map(t => t.id), HATS.map(h => h.id));
  return { ...want, kind: k, reward: pick(rewardPool, R), done: false, asked: false };
}
const TASK_POOL = [
  { id: 'fish', text: 'Catch 3 fish', stat: 'fish', n: 3 }, { id: 'bug', text: 'Catch 3 bugs', stat: 'bug', n: 3 }, { id: 'weed', text: 'Pull 5 weeds', stat: 'weed', n: 5 },
  { id: 'shake', text: 'Shake 5 trees', stat: 'shake', n: 5 }, { id: 'talk', text: 'Chat with 3 neighbors', stat: 'talk', n: 3 }, { id: 'sell', text: 'Sell 5 items', stat: 'sold', n: 5 },
  { id: 'wood', text: 'Chop 6 wood', stat: 'wood', n: 6 }, { id: 'rock', text: 'Hit rocks 4 times', stat: 'rock', n: 4 }, { id: 'shell', text: 'Pick up 3 shells', stat: 'shell', n: 3 },
  { id: 'craft', text: 'Craft 2 things', stat: 'craft', n: 2 }, { id: 'water', text: 'Water 4 flowers', stat: 'water', n: 4 }, { id: 'fruit', text: 'Eat a piece of fruit', stat: 'eat', n: 1 },
  { id: 'dig', text: 'Dig up a fossil', stat: 'fossil', n: 1 }, { id: 'plant', text: 'Plant something', stat: 'plant', n: 1 }, { id: 'gift', text: 'Give a gift', stat: 'gift', n: 1 },
];
function makeTasks(R) { return shuffle(TASK_POOL.slice(), R).slice(0, 5).map(t => ({ ...t, base: S.stats[t.stat] || 0, done: false })); }

// ---- mail ----
const MOM_LETTERS = [
  'Hi sweetie! I hope island life is treating you well. I made too many cookies, so I\'m sending something along. Eat your vegetables!',
  'Dear {p}, the garden here misses you. Don\'t forget to wear a coat when it gets chilly! Love, Mom',
  'Hello from home! Your dad says hi. He tried fishing yesterday and caught a boot. Send pictures! Love, Mom',
  'Just thinking of you. Remember to rest, drink water and say hello to your neighbors for me. Love, Mom',
];
const VLETTERS = [
  'Hey {p}! Thanks for being such a great neighbor. Here\'s a little something I found. {cp}!',
  'Dear {p}, I wrote you a letter because talking is hard sometimes. You\'re a good friend. {cp}.',
  'Hi {p}! I was cleaning and found this. I think it suits you better than me! {cp}!',
  'To my pal {p}: Acorn Cove is so much better with you here. Enjoy this gift! {cp}.',
];
function addMail(from, text, att) { S.mail.unshift({ from, text, att: att || null, read: false, day: TM.dayKey }); if (S.mail.length > 40) S.mail.length = 40; }
function fillT(s, extra) { return s.replace(/\{p\}/g, S.name).replace(/\{cp\}/g, extra && extra.cp || '').replace(/\{v\}/g, extra && extra.v || 'Juniper').replace(/\{f\}/g, S.native || 'apple'); }
function queueMail(R, first) {
  if (first) { addMail('Mom', fillT('Dear {p}, I\'m so proud of you for moving to Acorn Cove! I tucked a little gift in with this letter. Make lots of friends! Love, Mom'), { id: 'cherrylamp', n: 1 }); return; }
  if (R() < 0.3) addMail('Mom', fillT(pick(MOM_LETTERS, R)), R() < 0.6 ? { id: pick(['medicine', 'apple', 'popper', 'cushion', 'flowervase', 'lantern', 'sweatercream', 'beanie'], R), n: 1 } : null);
  for (const v of RES()) {
    const vs = S.vill[v.id];
    if (vs && vs.fr >= 20 && R() < 0.12) addMail(v.name, fillT(pick(VLETTERS, R), { cp: v.cp }), { id: pick(FURN.filter(f => f.src === 'shop' && f.price < 3000), R).id, n: 1 });
    if (vs && vs.thank) { addMail(v.name, fillT('Thanks for the gift yesterday, {p}! I put it somewhere special. Here\'s something back! {cp}!', { cp: v.cp }), { id: pick(TOPS.concat(HATS), R).id, n: 1 }); vs.thank = false; }
  }
  const ev = eventNow();
  if (ev === 'harvest' && !S.mailFlags.harvest) { S.mailFlags.harvest = 1; addMail('Juniper', 'Hello, everyone! The Harvest Festival is here! Hazel the chef is cooking a feast in the plaza from 9 AM to 9 PM. Pumpkins are popping up all over the island. Come help her cook!'); }
  if (ev === 'lights' && !S.mailFlags.lights) { S.mailFlags.lights = 1; addMail('Juniper', 'Winter Lights season has begun! The island is twinkling every night this month. On December 24 and 25, look out for presents!'); }
  if (ev === 'bloom' && !S.mailFlags.bloom) { S.mailFlags.bloom = 1; addMail('Juniper', 'Bloom Week is here! The cherry trees are in full flower, and petals are drifting on the breeze. Catch some with your net for blossom crafts!'); }
  if (TM.dmonth === S.bday[0] && TM.ddate === S.bday[1]) for (const v of RES()) addMail(v.name, fillT('HAPPY BIRTHDAY, {p}!! I hope today is as wonderful as you are! {cp}!', { cp: v.cp }), { id: pick(FURN.filter(f => f.src === 'shop'), R).id, n: 1 });
  if (TM.dmonth === 12 && (TM.ddate === 24 || TM.ddate === 25) && !S.mailFlags['xmas' + TM.ddate]) { S.mailFlags['xmas' + TM.ddate] = 1; addMail('The Winter Lights', 'A little present, left by the lights. Happy holidays!', { id: TM.ddate === 24 ? 'giftpile' : 'wintertree', n: 1 }); }
}
