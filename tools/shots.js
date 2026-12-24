// Screenshot tour: builds tools/shot.html (index.html minus the password screen, plus a scene driver)
// and captures each scene with Playwright's headless shell into tools/shots/.
// Usage: node tools/shots.js [scene ...]
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const root = path.join(__dirname, '..');
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
html = html.replace(/<script>[\s\S]*?<\/script>/, '<script>/* lock removed for screenshots */</script>');
const driver = `
(function () {
  var s = new URLSearchParams(location.search).get('s'); if (!s) return;
  var A = window.__game, G = A.G;
  // headless screenshot mode barely runs requestAnimationFrame, so pump frames on a timer
  setInterval(function () { try { A.tick(1 / 30); } catch (e) { console.log('TICKERR ' + (e && e.stack)); } }, 33);
  function key(code, k) { dispatchEvent(new KeyboardEvent('keydown', { code: code, key: k || ' ' })); setTimeout(function () { dispatchEvent(new KeyboardEvent('keyup', { code: code, key: k || ' ' })); }, 40); }
  function at(y, m, d, h, mi) { A.CLK.fixed = new Date(y, m - 1, d, h, mi || 0).getTime(); }
  var SC = {
    title: [2026, 6, 15, 10], titlenight: [2026, 6, 15, 21, 30], creator: [2026, 6, 15, 10],
    plaza: [2026, 6, 15, 10, 30], beach: [2026, 7, 8, 13], movecode: [2026, 7, 8, 13], movekbd: [2026, 7, 8, 13], river: [2026, 7, 8, 13], autumn: [2026, 10, 24, 17, 15], winter: [2026, 1, 15, 19, 30],
    rain: [2026, 6, 16, 14], spring: [2026, 4, 5, 11], fireworks: [2026, 8, 2, 20, 40], lights: [2026, 12, 18, 18, 30],
    store: [2026, 6, 15, 10], museum: [2026, 6, 15, 10], home: [2026, 6, 15, 10], pad: [2026, 6, 15, 10],
    talk: [2026, 6, 15, 10, 30], visitor: [2026, 6, 15, 10, 30], visitorask: [2026, 6, 15, 10, 30], lot: [2026, 6, 15, 16, 30], newnbrs: [2026, 6, 15, 11], newtalk: [2026, 6, 15, 11], pockets: [2026, 6, 15, 10], log: [2026, 6, 15, 10], intro: [2026, 6, 15, 9],
    tinsel: [2026, 12, 24, 13], house5: [2026, 12, 24, 13], xmasroom: [2026, 12, 24, 13],
    swim: [2026, 6, 15, 13], tmap: [2026, 6, 15, 13], contest: [2026, 6, 14, 11], rowan: [2026, 6, 13, 20, 30], react: [2026, 6, 15, 11], reactdone: [2026, 6, 15, 11], seatab: [2026, 6, 15, 11],
    pet: [2026, 12, 15, 11], puppy: [2026, 12, 15, 11], snow: [2026, 12, 15, 11], hide: [2026, 12, 15, 11], dishes: [2026, 12, 15, 11]
  }[s] || [2026, 6, 15, 10];
  at.apply(null, SC);
  if (s === 'winter') A.CLK.forceWx = 'rain';
  if (s === 'rain') A.CLK.forceWx = 'rain';
  if (/^(newnbrs|newtalk|lot|visitor|visitorask|pet|puppy|snow|hide|dishes)$/.test(s)) A.CLK.forceWx = 'sun';
  if (s === 'title' || s === 'titlenight') return;
  if (s === 'creator') { setTimeout(function () { A.creator(); }, 300); return; }
  setTimeout(function () {
    A.startNewGame({ name: 'Mia', skin: 1, hair: 2, hairCol: 3, eyes: 1, top: 'tee', bday: [5, 12] });
    if (/^(furn|furn2|sit[0-3]|lie[0-3]|swim|tmap|contest|tinsel|house5|xmasroom|rowan|react|reactdone|seatab)$/.test(s)) { A.S.intro = true; G.ui.length = 0; G.busy = false; scene(); return; }
    if (s === 'intro') { var n = 0, iv0 = setInterval(function () { key('Space'); if (++n > 9) clearInterval(iv0); }, 220); return; }
    var iv = setInterval(function () {
      if (A.S.intro && !G.busy && !G.ui.length) { clearInterval(iv); scene(); return; }
      key('Space');
    }, 120);
  }, 300);
  function place(tx, ty, dir) { G.p.x = tx * A.TS; G.p.y = ty * A.TS; G.p.dir = dir == null ? 0 : dir; }
  function scene() {
    ['apple', 'dace', 'wood', 'shell', 'peach'].forEach(function (id, i) { try { A.giveItem(id, i + 1); } catch (e) {} });
    A.S.acorns = 4820;
    if (s === 'beach') place(40, 46, 0);
    if (s === 'movecode') setTimeout(function () { A.moveSend(JSON.stringify(A.S)).then(function (c) { A.moveShowCode(c); }, function (e) { document.title = 'SEND FAILED ' + e; A.moveShowCode('FAILFAIL'); }); }, 300);
    if (s === 'movekbd') setTimeout(function () { A.nameKeyboard('', { title: 'Type the island code', max: 8, upper: true }); setTimeout(function () { var t = G.ui[G.ui.length - 1]; t.name = 'KTPR'; t.sel = 22; }, 200); }, 300);
    if (s === 'river') { place(44, 30, 3); A.CLK.forceWx = 'sun'; var fk = 0, fiv = setInterval(function () { G.fishT = 0; if (++fk > 12) clearInterval(fiv); }, 90); }
    else if (s === 'autumn' || s === 'spring') place(22, 26, 0);
    else place(28.5, 34, 1);
    if (s === 'store' || s === 'museum' || s === 'home') { A.setRoom(s); }
    if (s === 'pad') setTimeout(function () { A.openPad(); }, 400);
    if (s === 'pockets') setTimeout(function () { A.openPockets(); }, 400);
    if (s === 'log') { A.S.caught.dace = 1; A.S.caught.carp = 2; A.S.caught.koi = 1; setTimeout(function () { A.padLoop(); setTimeout(function () { G.ui[G.ui.length - 1].sel = 1; key('Space'); }, 500); }, 400); }
    var NCIDS = ['fennel', 'waffle', 'parsnip', 'tansy', 'fern', 'percival', 'wattle', 'puddle'];
    function nearest(f) { return G.npcs.filter(f).sort(function (a, b) { return Math.hypot(a.x - G.p.x, a.y - G.p.y) - Math.hypot(b.x - G.p.x, b.y - G.p.y); })[0]; }
    if (s === 'visitor' || s === 'visitorask') {
      A.S.visitor = { id: s === 'visitor' ? 'fennel' : 'fern', day: A.TM.dayKey, req: { cat: 'fruit', n: 1, text: 'a piece of fruit', kind: 'fruit', done: false }, agreed: false, talked: false };
      A.refreshNpcs(true);
      setTimeout(function () {
        var n = nearest(function (n) { return n.visitor; });
        if (n) { place(n.x / A.TS, n.y / A.TS + 0.85, 1); A.talkTo(n); }
        if (s === 'visitorask') { var k = 0, iv2 = setInterval(function () { var t = G.ui[G.ui.length - 1]; if (t && t.opts) { clearInterval(iv2); return; } key('Space'); if (++k > 30) clearInterval(iv2); }, 260); }
      }, 600);
    }
    if (/^(pet|puppy|snow|hide|dishes)$/.test(s)) A.S.pet = { kind: s === 'puppy' ? 'dog' : 'cat', coat: s === 'puppy' ? 2 : 0, name: 'Mochi', bond: 3, findDay: A.TM.dayKey };
    if (s === 'pet' || s === 'puppy') { place(28.5, 36, 3); setTimeout(function () { if (G.pet) { G.pet.x = G.p.x + 100; G.pet.y = G.p.y + 6; G.pet.face = -1; G.pet.sitT = s === 'pet' ? 3 : 0; } }, 700); }
    if (s === 'snow') {
      place(24.5, 36.6, 3);
      for (var x = 19; x < 30; x++) A.S.paths[38 * 80 + x] = x < 23 ? 'stone' : x < 26 ? 'brick' : 'dirt';
      G.pathsFor = null;
      A.setObj(27, 35, { t: 'snowball', sz: 2.4 }); A.setObj(29, 36, { t: 'snowball', sz: 1 });
      A.setObj(21, 35, { t: 'snowman', body: 4.6, head: 3, name: 'Pebble', scarf: '#e0483c', day: A.TM.dayKey });
    }
    if (s === 'hide') setTimeout(function () {
      var m = G.npcs.filter(function (n) { return n.v && !n.visitor; });
      A.hideStart(m[0], m.slice(1, 3));
      var h = G.hide.list[G.hide.list.length - 1]; h.x = Math.floor(G.p.x / A.TS) + 3; h.y = Math.floor(G.p.y / A.TS) - 1; h.how = 'bush'; A.hideApply();
      G.hide.t = 134;
    }, 700);
    if (s === 'dishes') { ['smoothie', 'fruitpie', 'chowder', 'snowcone', 'flowertea', 'grilledfish', 'acorncookie', 'pumpkinsoup', 'pathkit'].forEach(function (id) { A.giveItem(id, 1); }); setTimeout(function () { A.openPockets(); }, 400); }
    if (/^(furn|furn2|sit[0-3]|lie[0-3])$/.test(s)) {
      A.S.houseLv = 3;
      var I = [], R = [0, 1, 2, 3], seat = null;
      var row = function (id, y) { I.push({ id: id, x: 0, y: y, r: 0 }, { id: id, x: 3, y: y - 1, r: 1 }, { id: id, x: 5, y: y, r: 2 }, { id: id, x: 8, y: y - 1, r: 3 }); };
      if (s === 'furn') { R.forEach(function (r, i) { I.push({ id: 'whitebed', x: i * 3, y: 0, r: r }, { id: 'logchair', x: i, y: 3, r: r }, { id: 'cabinchair', x: 5 + i, y: 3, r: r }); }); I.push({ id: 'whitesofa', x: 0, y: 5, r: 0 }, { id: 'whitesofa', x: 3, y: 4, r: 1 }, { id: 'whitesofa', x: 8, y: 5, r: 2 }, { id: 'whitesofa', x: 11, y: 4, r: 3 }); }
      if (s === 'furn2') { row('cabinshelf', 1); row('moderntv', 3); row('deskwood', 5); I.push({ id: 'fridge', x: 10, y: 0, r: 1 }, { id: 'fridge', x: 11, y: 0, r: 2 }, { id: 'arcade', x: 10, y: 2, r: 1 }, { id: 'arcade', x: 11, y: 2, r: 3 }, { id: 'grandclock', x: 10, y: 4, r: 2 }, { id: 'bathtub', x: 11, y: 4, r: 1 }); }
      var m = /^(sit|lie)([0-3])$/.exec(s);
      if (m) { var r = +m[2], id = m[1] === 'lie' ? 'whitebed' : ['whitesofa', 'cabinchair', 'logchair', 'whitesofa'][r]; seat = { id: id, x: 5, y: (r & 1) && id !== 'cabinchair' ? 2 : 3, r: r }; I.push(seat, { id: 'rugblue', x: 3, y: 4 }); }
      A.S.home.items = I; A.setRoom('home'); place(6.5, 6.7, 1);
      if (seat) setTimeout(function () { try { A.sitOn(seat, 5, 3, false); } catch (e) { console.log('SITERR ' + (e && e.stack)); } console.log('SCENE items=' + A.S.home.items.length + ' room=' + G.room + ' sit=' + JSON.stringify(G.p.sit)); }, 400);
    }
    if (s === 'tinsel') { A.S.news13 = 1; A.S.newsXmas = 2026; A.refreshNpcs(true); var tn = G.npcs.filter(function (n) { return n.id === 'tinsel'; })[0]; if (tn) place(tn.x / A.TS - 1.2, tn.y / A.TS + 1.4, 3); }
    if (s === 'house5') { A.S.news13 = 1; A.S.newsXmas = 2026; A.S.houseLv = 5; A.S.loan = 0; A.invalidateSprites(); place(16.5, 37.5, 3); }
    if (s === 'xmasroom') { A.S.news13 = 1; A.S.newsXmas = 2026; A.S.houseLv = 5; A.S.home.items = [{ id: 'orntree', x: 1, y: 1 }, { id: 'ornwreath', x: 3, y: 0 }, { id: 'stocking', x: 4, y: 0 }, { id: 'sleigh', x: 6, y: 1 }, { id: 'toytrain', x: 9, y: 2 }, { id: 'ornrug', x: 5, y: 4 }, { id: 'tinselphoto', x: 11, y: 0 }]; A.setRoom('home'); G.npcs = []; place(7.5, 6.5, 0); }
    if (s === 'swim') {
      A.S.top = 'wetsuitblue'; var bx = 0;
      for (var x = 30; x < 70 && !bx; x++) { var sy0 = A.shoreY(x); if (A.walkable(x, sy0 - 1) && A.seaTile(x, sy0 + 1) && A.seaTile(x, sy0 + 3)) bx = x; }
      var sy = A.shoreY(bx); place(bx + 0.5, sy + 2.2, 3); G.p.swim = true; A.S.news13 = 1;
      setTimeout(function () { G.sea = [['octopus', 3, 2.6, 1.2], ['seastar', 2, -2.4, 1.6], ['lobster', 4, 1.2, 3.2]].map(function (c) { return { id: c[0], sz: c[1], spd: 0, x: G.p.x + c[2] * A.TS, y: G.p.y + c[3] * A.TS, a: 0, t: 3, life: 99, wt: 9, flee: 0 }; }); }, 500);
    }
    if (s === 'tmap') { A.S.news13 = 1; A.S.tmap = null; A.giveItem('tmap', 1); place(30, 36, 0); setTimeout(function () { A.uiRun(A.readTreasureMap); }, 400); }
    if (s === 'contest') { A.S.news13 = 1; A.refreshNpcs(true); var ro = G.npcs.filter(function (n) { return n.id === 'rocco'; })[0]; if (ro) place(ro.x / A.TS - 1.4, ro.y / A.TS + 0.4, 3); A.giveItem('rod', 1); A.S.eq = A.S.inv.findIndex(function (q) { return q && q.id === 'rod'; }); G.contest = { k: 'fish', t: 134, pts: 56, n: 4, over: false }; }
    if (s === 'rowan') { A.S.news13 = 1; A.refreshNpcs(true); var rw = G.npcs.filter(function (n) { return n.id === 'rowan'; })[0]; if (rw) place(rw.x / A.TS - 1.6, rw.y / A.TS + 0.6, 3); G.concert = { song: 'r_porch', t: 0, dur: 999 }; }
    if (s === 'react') { A.S.news13 = 1; A.S.reacts = Object.keys(A.REACTS); place(28.5, 34, 0); setTimeout(function () { A.uiRun(A.reactWheel); }, 400); }
    if (s === 'reactdone') { A.S.news13 = 1; place(28.5, 34, 0); setTimeout(function () { var nb = G.npcs.filter(function (n) { return n.v; }); nb.slice(0, 2).forEach(function (n, i) { n.x = G.p.x + (i ? -150 : 150); n.y = G.p.y - 20; n.still = true; n.tx = null; }); }, 13500); setTimeout(function () { A.doReact('dance'); }, 14800); }
    if (s === 'seatab') { A.S.news13 = 1; ['octopus', 'seastar', 'seaurchin', 'shorecrab', 'giantclam', 'seagrapes', 'moonjelly', 'anemone'].forEach(function (id) { A.S.caught[id] = 1; }); setTimeout(function () { A.uiRun(A.padLog); setTimeout(function () { key('KeyR'); setTimeout(function () { key('KeyR'); }, 300); }, 400); }, 400); }
    if (s === 'lot') { A.S.moveIn = { id: 'tansy', day: A.TM.dayKey }; place(42, 31.2, 1); }
    if (s === 'newnbrs' || s === 'newtalk') {
      NCIDS.forEach(function (id) { A.S.moved[id] = A.TM.dayKey; A.S.vill[id].met = true; });
      A.refreshNpcs(true); place(29, 30.6, 0);
      G.npcs.forEach(function (n, i) { if (n.v && NCIDS.indexOf(n.v.id) >= 0) { var j = NCIDS.indexOf(n.v.id); n.x = (24.6 + (j % 4) * 2.7 + (j >= 4 ? 1.3 : 0)) * A.TS; n.y = (33.4 + Math.floor(j / 4) * 2.4) * A.TS; n.tx = null; n.still = true; n.dir = 0; } });
      if (s === 'newtalk') setTimeout(function () { var n = nearest(function (n) { return n.v && n.v.id === 'parsnip'; }); if (n) { n.tx = null; place(n.x / A.TS, n.y / A.TS + 0.85, 1); A.talkTo(n); } }, 600);
    }
    if (s === 'talk') setTimeout(function () {
      var n = G.npcs.filter(function (n) { return n.v; }).sort(function (a, b) { return Math.hypot(a.x - G.p.x, a.y - G.p.y) - Math.hypot(b.x - G.p.x, b.y - G.p.y); })[0];
      if (n) { n.tx = null; place(n.x / A.TS, n.y / A.TS + 0.85, 1); A.talkTo(n); }
    }, 600);
  }
})();
`;
html = html.replace(/<\/body>/, '<script>' + driver + '</script></body>');
const shotHtml = path.join(__dirname, 'shot.html');
fs.writeFileSync(shotHtml, html);
const outDir = path.join(__dirname, 'shots'); fs.mkdirSync(outDir, { recursive: true });
const exe = path.join(process.env.USERPROFILE || process.env.HOME, 'AppData/Local/ms-playwright/chromium_headless_shell-1223/chrome-headless-shell-win64/chrome-headless-shell.exe');
const scenes = process.argv.slice(2).length ? process.argv.slice(2) : ['title', 'titlenight', 'creator', 'intro', 'plaza', 'talk', 'beach', 'spring', 'autumn', 'rain', 'winter', 'fireworks', 'lights', 'store', 'museum', 'home', 'pad', 'pockets', 'log'];
const url = 'file:///' + shotHtml.replace(/\\/g, '/');
for (const sc of scenes) {
  const out = path.join(outDir, sc + '.png');
  try {
    execFileSync(exe, ['--headless', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--window-size=1920,1080', '--virtual-time-budget=' + (/title|creator/.test(sc) ? 4000 : 16000), '--screenshot=' + out, url + '?s=' + sc], { stdio: 'pipe', timeout: +(process.env.SHOT_TIMEOUT || 120000) });
    console.log('shot ' + sc);
  } catch (e) { console.log('FAILED ' + sc + ': ' + (e.status) + ' ' + (e.signal) + ' ' + String(e.stderr || e.message).slice(-600)); }
}
// lock screen from the real build
try { execFileSync(exe, ['--headless', '--disable-gpu', '--hide-scrollbars', '--window-size=1920,1080', '--virtual-time-budget=2000', '--screenshot=' + path.join(outDir, 'lock.png'), 'file:///' + path.join(root, 'index.html').replace(/\\/g, '/')], { stdio: 'pipe', timeout: 60000 }); console.log('shot lock'); } catch (e) { console.log('FAILED lock'); }
