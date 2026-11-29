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
    plaza: [2026, 6, 15, 10, 30], beach: [2026, 7, 8, 13], autumn: [2026, 10, 24, 17, 15], winter: [2026, 1, 15, 19, 30],
    rain: [2026, 6, 16, 14], spring: [2026, 4, 5, 11], fireworks: [2026, 8, 2, 20, 40], lights: [2026, 12, 18, 18, 30],
    store: [2026, 6, 15, 10], museum: [2026, 6, 15, 10], home: [2026, 6, 15, 10], pad: [2026, 6, 15, 10],
    talk: [2026, 6, 15, 10, 30], pockets: [2026, 6, 15, 10], log: [2026, 6, 15, 10], intro: [2026, 6, 15, 9]
  }[s] || [2026, 6, 15, 10];
  at.apply(null, SC);
  if (s === 'winter') A.CLK.forceWx = 'rain';
  if (s === 'rain') A.CLK.forceWx = 'rain';
  if (s === 'title' || s === 'titlenight') return;
  if (s === 'creator') { setTimeout(function () { A.creator(); }, 300); return; }
  setTimeout(function () {
    A.startNewGame({ name: 'Mia', skin: 1, hair: 2, hairCol: 3, eyes: 1, top: 'tee', bday: [5, 12] });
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
    else if (s === 'autumn' || s === 'spring') place(22, 26, 0);
    else place(28.5, 34, 1);
    if (s === 'store' || s === 'museum' || s === 'home') { A.setRoom(s); }
    if (s === 'pad') setTimeout(function () { A.openPad(); }, 400);
    if (s === 'pockets') setTimeout(function () { A.openPockets(); }, 400);
    if (s === 'log') { A.S.caught.dace = 1; A.S.caught.carp = 2; A.S.caught.koi = 1; setTimeout(function () { A.padLoop(); setTimeout(function () { G.ui[G.ui.length - 1].sel = 1; key('Space'); }, 500); }, 400); }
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
    execFileSync(exe, ['--headless', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--window-size=1920,1080', '--virtual-time-budget=' + (/title|creator/.test(sc) ? 4000 : 16000), '--screenshot=' + out, url + '?s=' + sc], { stdio: 'pipe', timeout: 120000 });
    console.log('shot ' + sc);
  } catch (e) { console.log('FAILED ' + sc + ': ' + String(e.stderr || e.message).slice(0, 300)); }
}
// lock screen from the real build
try { execFileSync(exe, ['--headless', '--disable-gpu', '--hide-scrollbars', '--window-size=1920,1080', '--virtual-time-budget=2000', '--screenshot=' + path.join(outDir, 'lock.png'), 'file:///' + path.join(root, 'index.html').replace(/\\/g, '/')], { stdio: 'pipe', timeout: 60000 }); console.log('shot lock'); } catch (e) { console.log('FAILED lock'); }
