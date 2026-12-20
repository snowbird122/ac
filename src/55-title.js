// ===== Title screen, character creator, new game, continue, morning card =====
const TITLE = { sel: 0, t: 0, clouds: null, confirm: false };
function titleItems() { const a = []; if (hasSave()) a.push(['Continue', 'cont']); a.push(['New Game', 'new'], ['Settings', 'set'], ['Move island', 'move']); return a; }

function enterTitle() {
  G.mode = 'title'; G.ui = []; G.npcs = []; G.parts = []; G.toasts = []; TITLE.sel = 0; TITLE.t = 0;
  setMusic('title');
}

function updateTitle(dt) {
  TITLE.t += dt;
  if (G.busy || G.ui.length) return;
  const items = titleItems();
  const [, ny] = nav();
  if (ny) { TITLE.sel = (TITLE.sel + ny + items.length) % items.length; sfx('move'); }
  if (tap('A')) {
    sfx('select');
    const k = items[TITLE.sel][1];
    if (k === 'cont') run(continueGame);
    else if (k === 'new') run(newGameFlow);
    else if (k === 'set') run(titleSettings);
    else if (k === 'move') run(moveIsland);
  }
}
async function titleSettings() { await padSettings(true); }

// ---- painted title scene ----
function drawTitleScene(t) {
  const hr = TM.h;
  const night = hr >= 19.5 || hr < 5.5, eve = hr >= 16.5 && hr < 19.5;
  const g = ctx.createLinearGradient(0, 0, 0, 700);
  if (night) { g.addColorStop(0, '#1a2050'); g.addColorStop(1, '#4a4a90'); }
  else if (eve) { g.addColorStop(0, '#6a7ad0'); g.addColorStop(0.6, '#ffa090'); g.addColorStop(1, '#ffd0a0'); }
  else { g.addColorStop(0, '#6ac4f8'); g.addColorStop(1, '#c8ecff'); }
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (night) { for (let i = 0; i < 90; i++) { const x = hash2(i, 1, 9) * W, y = hash2(i, 2, 9) * 560, tw = 0.5 + 0.5 * Math.sin(t * 2 + i); ctx.fillStyle = `rgba(255,255,230,${0.3 + 0.6 * tw})`; circ(x, y, 1.5 + hash2(i, 3, 9) * 2); ctx.fill(); } ctx.fillStyle = '#fff8d8'; circ(1560, 170, 60); ctx.fill(); ctx.fillStyle = night ? '#2a3068' : '#fff'; circ(1585, 155, 52); ctx.fill(); }
  else { ctx.fillStyle = eve ? 'rgba(255,220,140,0.9)' : 'rgba(255,250,210,0.95)'; circ(1560, eve ? 420 : 170, 80); ctx.fill(); ctx.fillStyle = 'rgba(255,250,210,0.25)'; circ(1560, eve ? 420 : 170, 130); ctx.fill(); }
  // clouds
  for (let i = 0; i < 6; i++) {
    const x = ((hash2(i, 5, 1) * W + t * (12 + i * 4)) % (W + 500)) - 250, y = 80 + hash2(i, 6, 1) * 280, s = 0.7 + hash2(i, 7, 1) * 0.8;
    ctx.fillStyle = night ? 'rgba(160,170,220,0.25)' : eve ? 'rgba(255,230,220,0.85)' : 'rgba(255,255,255,0.92)';
    for (const [dx, dy, r] of [[0, 0, 50], [50, -20, 60], [110, 0, 48], [60, 18, 44]]) { circ(x + dx * s, y + dy * s, r * s); ctx.fill(); }
  }
  // sea
  const sg = ctx.createLinearGradient(0, 600, 0, H);
  sg.addColorStop(0, night ? '#203a78' : SEA2); sg.addColorStop(1, night ? '#142a5a' : SEA3);
  ctx.fillStyle = sg; ctx.fillRect(0, 600, W, H - 600);
  ctx.strokeStyle = night ? 'rgba(180,200,255,0.25)' : 'rgba(255,255,255,0.45)'; ctx.lineWidth = 4;
  for (let i = 0; i < 14; i++) { const y = 630 + i * 32, ph = t * 1.2 + i; ctx.beginPath(); for (let x = -40; x <= W + 40; x += 40) ctx.lineTo(x, y + Math.sin(x * 0.012 + ph) * 5); ctx.globalAlpha = 0.5 - i * 0.025; ctx.stroke(); }
  ctx.globalAlpha = 1;
  // island
  const isl = (cx, cy, rx, ry, col) => { ctx.fillStyle = col; ell(cx, cy, rx, ry); ctx.fill(); };
  isl(960, 820, 860, 170, night ? '#c8b888' : SANDC);
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(960, 830, 870 + Math.sin(t * 1.5) * 8, 178 + Math.sin(t * 1.5) * 4, 0, 0, Math.PI * 2); ctx.stroke();
  isl(960, 790, 760, 140, night ? '#3e7a4a' : PAL.g);
  isl(780, 760, 420, 90, night ? '#4a8a55' : PAL.gh);
  // trees
  const trees = [['palm', 260, 820], ['oak', 480, 760], ['fruit', 1380, 770], ['pine', 1560, 790], ['cherry', 640, 730], ['maple', 1240, 730], ['palm', 1700, 830]];
  for (const [k, x, y] of trees) { const s = treeSprite(k, 4); ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.3 + x) * 0.012); ctx.drawImage(s.c, -s.ox, -s.oy); ctx.restore(); }
  // a little house
  ctx.save(); ctx.translate(1040, 770);
  ctx.fillStyle = '#f8ecd0'; ctx.strokeStyle = OUT; ctx.lineWidth = 6; rr(-80, -110, 160, 110, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d0603a'; poly([-110, -100, 0, -190, 110, -100]); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#8a5a30'; rr(-22, -68, 44, 68, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = night ? '#ffe070' : '#9ad8ff'; rr(36, -80, 30, 30, 4); ctx.fill(); ctx.stroke(); rr(-66, -80, 30, 30, 4); ctx.fill(); ctx.stroke();
  ctx.restore();
  if (night) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const lg = ctx.createRadialGradient(1040, 710, 10, 1040, 710, 220); lg.addColorStop(0, 'rgba(255,200,100,0.35)'); lg.addColorStop(1, 'rgba(255,200,100,0)'); ctx.fillStyle = lg; ctx.fillRect(800, 500, 480, 420); ctx.restore(); }
  // neighbors waving
  const demo = [VILL[0], VILL[3], VILL[6]];
  const xs = [820, 900, 1180];
  for (let i = 0; i < demo.length; i++) { const hop = Math.abs(Math.sin(t * 2.2 + i * 1.7)) * 14; drawChar(villChar(demo[i]), xs[i], 860 - hop, 0, { t: t + i, walk: -1, blink: blinkAt(t, i * 1.3), happy: true }); }
  // butterflies / petals
  for (let i = 0; i < 8; i++) { const x = (hash2(i, 9, 2) * W + t * 40) % W, y = 400 + Math.sin(t * 1.5 + i) * 60 + hash2(i, 8, 2) * 300; ctx.fillStyle = night ? 'rgba(220,255,120,' + (0.4 + 0.4 * Math.sin(t * 3 + i)) + ')' : ['#ffd0e0', '#fff4a0', '#ffffff'][i % 3]; circ(x, y, night ? 5 : 6); ctx.fill(); }
}

function drawLogo(t) {
  const cx = W / 2, cy = 210, bob = Math.sin(t * 1.6) * 6;
  ctx.save(); ctx.translate(cx, cy + bob);
  const word = 'Acorn Cove';
  font(150, 900);
  const tw = ctx.measureText(word).width;
  // leaf banner behind
  ctx.fillStyle = 'rgba(60,40,20,0.25)'; rr(-tw / 2 - 70, -88, tw + 140, 190, 95); ctx.fill();
  ctx.fillStyle = '#fff6e2'; rr(-tw / 2 - 70, -100, tw + 140, 190, 95); ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = '#8a6440'; ctx.stroke();
  const cols = ['#e8702a', '#e8a030', '#5aa84a', '#3a9ad0', '#e0607a', '#9a7ad0'];
  let x = -tw / 2;
  for (let i = 0; i < word.length; i++) {
    const ch = word[i], w = ctx.measureText(ch).width, wob = Math.sin(t * 3 + i * 0.7) * 5;
    text(ch, x + w / 2, wob - 4, 150, cols[i % cols.length], 'center', 900, OUT, 16);
    x += w;
  }
  drawAcorn(-tw / 2 - 30, -70, 2.4);
  ctx.restore();
  text('a cozy island life', cx, cy + 135 + bob, 44, '#fff', 'center', 800, OUT, 9);
}

function drawTitle(t) {
  drawTitleScene(t);
  drawLogo(t);
  if (G.busy && G.ui.length && G.ui.some(e => e.full)) return;
  const items = titleItems(), mw = 520, mx = W / 2 - mw / 2, my = 480;
  panel(mx, my, mw, 60 + items.length * 92, { r: 44 });
  for (let i = 0; i < items.length; i++) {
    const y = my + 66 + i * 92, on = i === TITLE.sel && !G.busy;
    if (on) { ctx.fillStyle = '#ffe2a8'; rr(mx + 30, y - 38, mw - 60, 76, 38); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = ACC; ctx.stroke(); drawAcorn(mx + 70 + Math.sin(t * 6) * 4, y, 1.1); }
    text(items[i][0], W / 2, y, 50, on ? INK : INK2, 'center', 900);
  }
  // Xbox tip
  const tip = 'On Xbox: hold the Menu button, choose "Use game controls"';
  font(32, 800); const tw = ctx.measureText(tip).width + 80;
  ctx.fillStyle = 'rgba(40,30,20,0.72)'; rr(W / 2 - tw / 2, H - 150, tw, 64, 32); ctx.fill();
  text(tip, W / 2, H - 117, 32, '#fff', 'center', 800);
  hints([['A', 'Choose']], W / 2, H - 50, 'center');
  text('An original game', W - 30, H - 24, 24, 'rgba(255,255,255,0.7)', 'right', 700);
}

// ---- continue ----
async function continueGame() {
  if (!loadGame()) { sfx('error'); await say('', 'Hmm, the saved game could not be loaded.'); return; }
  G.mode = 'play'; G.ui = [];
  G.p = newPlayer(28.5 * TS, 33 * TS, 0);
  const pos = S.pos || { x: 28.5 * TS, y: 33 * TS, dir: 0 };
  newDayIfNeeded();
  fadeIn();
  setRoom(S.room || 'out', pos.x, pos.y, pos.dir || 0);
  if (pos.swim && G.room === 'out' && seaTile(Math.floor(pos.x / TS), Math.floor(pos.y / TS))) G.p.swim = true;
  if (S.morningCard) { S.morningCard = false; await morningCard(); }
  else await welcomeBack();
}
async function welcomeBack() {
  const unread = S.mail.filter(m => !m.read).length;
  const ms = ['Welcome back to Acorn Cove, ' + S.name + '!'];
  if (unread) ms.push('You have ' + unread + ' new letter' + (unread > 1 ? 's' : '') + ' in your mailbox.');
  toast(ms.join(' '), 'mail');
}
function fadeIn() { G.fade = 1; G.fadeTo = 0; }

// ---- new game ----
async function newGameFlow() {
  if (hasSave()) {
    const k = await choose('', 'Start a brand new island? Your saved island will be replaced forever.', ['No, keep my island', 'Yes, start fresh'], { cancel: 0 });
    if (k !== 1) return;
    const k2 = await choose('', 'Are you really sure? This can\'t be undone.', ['No, go back', 'Yes, I\'m sure'], { cancel: 0 });
    if (k2 !== 1) return;
  }
  const o = await creator();
  if (!o) return;
  await startNewGame(o);
}

const NAME_KEYS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
function nameKeyboard(start, o) {
  o = o || {};
  return modal({
    kind: 'kbd', full: true, name: start || '', sel: 0, caps: true, max: o.max || 10, upper: !!o.upper, title: o.title || 'What\'s your name?',
    update(dt) {
      // physical keyboard typing
      if (typed.length) {
        for (const ch of typed.splice(0)) { if (ch === '\b') this.name = this.name.slice(0, -1); else if (/^[A-Za-z0-9 '\-]$/.test(ch) && this.name.length < this.max && !(this.upper && !/[A-Za-z]/.test(ch))) this.name += this.upper ? ch.toUpperCase() : ch; }
        sfx('blip'); clearTaps(); this.kb = 0.3; return;
      }
      if (this.kb > 0) { this.kb -= dt; if (keys.has('Enter') && this.name.trim()) { sfx('select'); this.done(this.name.trim()); } clearTaps(); return; }
      const cols = 10, n = NAME_KEYS.length + 3;
      const [nx, ny] = nav();
      if (nx || ny) { let s = this.sel + nx + ny * cols; if (s < 0) s += n + (cols - n % cols); s = ((s % n) + n) % n; this.sel = s; sfx('move'); }
      if (tap('B') && !keys.has('ShiftLeft') && !keys.has('ShiftRight')) { if (this.name.length) { this.name = this.name.slice(0, -1); sfx('back'); } else { sfx('close'); this.done(null); } return; }
      if (tap('X') && !this.upper) { this.caps = !this.caps; sfx('blip'); }
      if (tap('Y')) { if (this.name.trim()) { sfx('select'); this.done(this.name.trim()); } else sfx('error'); }
      if (tap('A')) {
        if (this.sel < NAME_KEYS.length) { if (this.name.length < this.max) { const ch = NAME_KEYS[this.sel]; this.name += this.caps || this.upper ? ch : ch.toLowerCase(); if (this.caps && this.name.length === 1) this.caps = false; sfx('blip'); } else sfx('error'); }
        else if (this.sel === NAME_KEYS.length) { if (this.name.length < this.max && this.name.length && !this.upper) { this.name += ' '; sfx('blip'); } }
        else if (this.sel === NAME_KEYS.length + 1) { this.name = this.name.slice(0, -1); sfx('back'); }
        else { if (this.name.trim()) { sfx('select'); this.done(this.name.trim()); } else sfx('error'); }
      }
    },
    draw(t) {
      dim(0.6);
      const pw = 1300, ph = 720, px = (W - pw) / 2, py = (H - ph) / 2;
      panel(px, py, pw, ph, { r: 50 });
      text(this.title, W / 2, py + 70, 50, INK, 'center', 900);
      ctx.fillStyle = '#fffaf0'; rr(px + 300, py + 120, pw - 600, 100, 30); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = ACC; ctx.stroke();
      text(this.name + (Math.floor(t * 2) % 2 ? '|' : ' '), W / 2, py + 172, 60, INK, 'center', 900);
      const cols = 10, kw = 104, kh = 88, kx = px + (pw - cols * kw) / 2, ky = py + 260;
      const keysL = NAME_KEYS.map(k => this.caps || this.upper ? k : k.toLowerCase()).concat(['Space', 'Delete', 'Done!']);
      for (let i = 0; i < keysL.length; i++) {
        const c = i % cols, r = Math.floor(i / cols); let x = kx + c * kw, y = ky + r * kh, w = kw - 12;
        if (i >= NAME_KEYS.length) { const j = i - NAME_KEYS.length; x = kx + (6 + j * 1) * kw - (j ? 0 : 0); w = kw - 12; }
        const on = i === this.sel, special = i >= NAME_KEYS.length;
        ctx.fillStyle = on ? ACC : special ? '#ead8b4' : '#fff'; rr(x, y, w, kh - 12, 18); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = EDGE; ctx.stroke();
        text(keysL[i], x + w / 2, y + (kh - 12) / 2 + 2, special ? 22 : 40, on ? '#fff' : INK, 'center', 900);
      }
      text('You can also type on a keyboard.', W / 2, py + ph - 110, 28, INK2, 'center', 700);
      hints(this.upper ? [['A', 'Type'], ['B', 'Delete'], ['Y', 'Done']] : [['A', 'Type'], ['B', 'Delete'], ['X', this.caps ? 'lowercase' : 'UPPERCASE'], ['Y', 'Done']], W / 2, py + ph - 50, 'center');
    },
  });
}

function creator() {
  const rows = [
    { k: 'name', name: 'Name' },
    { k: 'skin', name: 'Skin tone', n: SKINS.length },
    { k: 'hair', name: 'Hairstyle', n: HAIRS.length },
    { k: 'hairCol', name: 'Hair color', n: HAIRC.length },
    { k: 'eyes', name: 'Eyes', n: EYES.length },
    { k: 'top', name: 'Outfit', list: TOPS.slice(0, 10).map(t => t.id) },
    { k: 'bm', name: 'Birthday month', n: 12 },
    { k: 'bd', name: 'Birthday day', n: 31 },
    { k: 'go', name: 'All done!' },
  ];
  const o = { name: '', skin: 1, hair: 0, hairCol: 1, eyes: 0, top: TOPS[0].id, bm: TM.dmonth - 1, bd: TM.ddate - 1 };
  return modal({
    kind: 'creator', full: true, sel: 0, dir: 0, busy: false,
    async edit() {
      this.busy = true; const nm = await nameKeyboard(o.name); if (nm) o.name = nm; this.busy = false;
      if (nm && this.sel === 0) this.sel = 1;
    },
    update() {
      if (this.busy) return;
      const [nx, ny] = nav(), r = rows[this.sel];
      if (ny) { this.sel = (this.sel + ny + rows.length) % rows.length; sfx('move'); }
      if (nx && r.n) { o[r.k] = (o[r.k] + nx + r.n) % r.n; sfx('blip'); }
      if (nx && r.list) { const i = r.list.indexOf(o.top); o.top = r.list[(i + nx + r.list.length) % r.list.length]; sfx('blip'); }
      if (tap('LB')) this.dir = (this.dir + 3) % 4; if (tap('RB')) this.dir = (this.dir + 1) % 4;
      if (tap('A')) {
        if (r.k === 'name') { sfx('select'); this.edit(); }
        else if (r.k === 'go') {
          if (!o.name.trim()) { sfx('error'); this.sel = 0; toast('Pick a name first!', 'info'); return; }
          const dim2 = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][o.bm];
          sfx('select'); this.done({ name: o.name, skin: o.skin, hair: o.hair, hairCol: o.hairCol, eyes: o.eyes, top: o.top, bday: [o.bm + 1, Math.min(o.bd + 1, dim2)] });
        } else { this.sel = Math.min(rows.length - 1, this.sel + 1); sfx('move'); }
      }
      if (tap('B')) { sfx('close'); this.done(null); }
    },
    draw(t) {
      drawTitleScene(t); dim(0.35);
      const px = 120, py = 80, pw = 1000, ph = 920;
      panel(px, py, pw, ph, { r: 50 });
      text('Make your islander', px + pw / 2, py + 64, 50, INK, 'center', 900);
      for (let i = 0; i < rows.length; i++) {
        const r = rows[i], y = py + 150 + i * 84, on = i === this.sel;
        if (on) { ctx.fillStyle = '#ffe2a8'; rr(px + 36, y - 36, pw - 72, 72, 30); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = ACC; ctx.stroke(); }
        if (r.k === 'go') { text(r.name, px + pw / 2, y, 44, on ? '#2a8a3a' : INK2, 'center', 900); continue; }
        text(r.name, px + 70, y, 36, on ? INK : INK2, 'left', 900);
        let val = '';
        const vx = px + pw - 260;
        if (r.k === 'name') val = o.name || (on ? 'Press A to type' : '...');
        else if (r.k === 'skin') { ctx.fillStyle = SKINS[o.skin]; circ(vx, y, 24); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.stroke(); }
        else if (r.k === 'hairCol') { ctx.fillStyle = HAIRC[o.hairCol]; circ(vx, y, 24); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.stroke(); }
        else if (r.k === 'hair') val = cap(HAIRS[o.hair]);
        else if (r.k === 'eyes') val = cap(EYES[o.eyes]);
        else if (r.k === 'top') val = cap(IT[o.top].name);
        else if (r.k === 'bm') val = MONTHS[o.bm];
        else if (r.k === 'bd') val = String(o.bd + 1);
        if (val) text(val, vx, y, 34, INK, 'center', 800);
        if (on && (r.n || r.list)) { text('◀', vx - 170, y, 34, ACC, 'center', 900); text('▶', vx + 170, y, 34, ACC, 'center', 900); }
      }
      // preview
      const cx = 1500, cy = 760;
      ctx.fillStyle = 'rgba(255,250,236,0.85)'; circ(cx, cy - 210, 300); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#ffd66a'; ctx.stroke();
      ctx.fillStyle = 'rgba(60,40,20,0.15)'; ell(cx, cy + 6, 120, 30); ctx.fill();
      ctx.save(); ctx.translate(cx, cy); ctx.scale(2.6, 2.6);
      drawChar({ kind: 'human', skin: o.skin, hair: o.hair, hairCol: o.hairCol, eyes: o.eyes, top: o.top }, 0, 0, this.dir, { t, walk: -1, blink: blinkAt(t, 0) });
      ctx.restore();
      if (o.name) text(o.name, cx, cy + 90, 56, '#fff', 'center', 900, OUT, 10);
      glyph('LB', cx - 120, cy + 170, 26); glyph('RB', cx + 120, cy + 170, 26); text('Turn', cx, cy + 170, 30, '#fff', 'center', 800, OUT, 6);
      hints([['A', 'Choose'], ['◀▶', 'Change'], ['B', 'Back']], W / 2, H - 40, 'center');
    },
  });
}

async function startNewGame(o) {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
  S = newState(o);
  genObjects(S.seed);
  G.mode = 'play'; G.ui = []; G.toasts = [];
  calcTime(); weatherNow();
  newDayIfNeeded();
  S.morningCard = false;
  G.p = newPlayer(28.5 * TS, 34 * TS, 1);
  fadeIn();
  setRoom('out', 28.5 * TS, 34 * TS, 1);
  await wait(0.8);
  await introScene();
}

async function introScene() {
  const J = 'Juniper';
  G.p.dir = 2; const n = mkNpc({ id: 'juniper', staff: 'juniper', c: staffChar('juniper'), x: G.p.x - 120, y: G.p.y + 4, dir: 3, still: true });
  G.npcs.push(n); burst(n.x, n.y - 60, 'leaf', 14, PAL.lf);
  sfx('pop');
  await say(J, 'Oh! Hello, hello! You must be ' + S.name + '! Welcome to Acorn Cove!');
  await say(J, 'I\'m Juniper. I look after Cove Hall and help everyone settle in. This little island is your new home!');
  await say(J, 'Eight neighbors already live here, and they\'ve all been so excited to meet you. Go say hello when you can!');
  await say(J, 'Your house is just down the path to the southwest. Yes, it\'s small... but it\'s all yours!|It costs 5,000 acorns. Pay me back whenever you like. There\'s no interest and no rush.');
  await say(J, 'Now, island life needs good tools. Here, take these!');
  for (const id of ['net', 'rod', 'shovel', 'can']) { giveItem(id, 1); }
  sfx('star');
  await banner('net', 'You got a bug net, a fishing rod, a shovel, and a watering can!', 'Press LB / RB to switch tools. X uses them.', true);
  S.eq = S.inv.findIndex(s => s && s.id === 'net');
  await say(J, 'You can make an axe and a slingshot at any workbench, too. There\'s one inside Cove Hall, and one in your house.');
  await say(J, 'Catch fish and bugs, dig up fossils, shake trees, and pick flowers. Bramble at the shop will buy anything!|And Pemberton at the museum would love any fish, bugs, or fossils you donate.');
  await say(J, 'Press Y to look in your pockets. Press LT or RT to open your Cove Pad. It has a map, a critter log, and more!');
  await say(J, 'Time here follows the real clock, so every morning brings something new. Have fun, ' + S.name + '!');
  emote(n, 'heart', 2); sfx('sparkle');
  await wait(0.6);
  const i = G.npcs.indexOf(n); if (i >= 0) G.npcs.splice(i, 1);
  burst(n.x, n.y - 60, 'leaf', 14, PAL.lf); sfx('pop');
  S.intro = 1; saveGame(true);
  toast('Tip: walk up to things and press A to interact.', 'info');
}

// ---- morning card ----
function morningCard() {
  const lines = [];
  const ev = eventNow();
  const evN = { harvest: 'It\'s the Harvest Festival! Hazel is cooking in the plaza.', lights: 'Winter Lights are twinkling all over the island.', newyear: 'Happy New Year!', bloom: 'It\'s Bloom Week! Cherry blossoms everywhere.', fireworks: 'Fireworks tonight over the plaza!' };
  if (ev && evN[ev]) lines.push(evN[ev]);
  if (wrenHere()) lines.push('Wren the traveling merchant is visiting the plaza!');
  if (S.newNeighbor) { const nv = VILL.find(v => v.id === S.newNeighbor); if (nv) lines.push(nv.name + ' the ' + nv.sp + ' just moved in! Go say hello.'); }
  if (S.visitor && S.visitor.day === TM.dayKey && !S.moved[S.visitor.id]) { const vv = VILL.find(v => v.id === S.visitor.id); lines.push((S.vill[vv.id].met ? vv.name + ' is' : 'Someone new is') + ' visiting the plaza today!'); }
  { const hv = S.daily && RES().find(v => v.id === S.daily.hideHost); if (hv && !S.daily.hideDone) lines.push(hv.name + ' wants to play hide-and-seek today!'); }
  if (TM.snowGround) lines.push('Fresh snowballs are waiting near the plaza. Roll them into snowmen!');
  const bd = RES().find(v => isBday(v)); if (bd) lines.push('It\'s ' + bd.name + '\'s birthday today!');
  if (playerBday()) lines.push('Happy birthday, ' + S.name + '!');
  const unread = S.mail.filter(m => !m.read).length; if (unread) lines.push('You have ' + unread + ' new letter' + (unread > 1 ? 's' : '') + '.');
  lines.push(pick(['Fresh stock at Bramble & Co. today.', 'New shells washed up on the beach.', 'There are new Cove Tasks on your Cove Pad.', 'Fossils have been spotted around the island.']));
  sfx('newday');
  return modal({
    kind: 'morning', full: true,
    update() { if (this.t > 0.8 && (tap('A') || tap('B'))) { sfx('close'); this.done(); } },
    draw(t) {
      const e = Math.min(1, this.t / 0.5);
      ctx.fillStyle = `rgba(255,236,190,${0.85 * e})`; ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = e;
      const g = TM.hour < 11 ? 'Good morning' : TM.hour < 17 ? 'Good afternoon' : 'Good evening';
      ctx.save(); ctx.translate(W / 2, 260); ctx.rotate(t * 0.3);
      for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.fillStyle = 'rgba(255,200,80,0.35)'; poly([0, 0, -30, -260, 30, -260]); ctx.fill(); }
      ctx.restore();
      ctx.fillStyle = '#ffd040'; circ(W / 2, 260, 90); ctx.fill();
      text(g + ', ' + S.name + '!', W / 2, 440, 76, INK, 'center', 900);
      text(WDAYS[TM.dwd] + ', ' + MONTHS[TM.dmonth - 1] + ' ' + TM.ddate, W / 2, 520, 48, INK2, 'center', 800);
      let y = 620;
      for (const l of lines) { text('•  ' + l, W / 2, y, 38, INK, 'center', 700); y += 62; }
      if (this.t > 0.8) hints([['A', 'Let\'s go!']], W / 2, H - 70, 'center');
      ctx.globalAlpha = 1;
    },
  });
}
