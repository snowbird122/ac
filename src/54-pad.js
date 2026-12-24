// ===== Cove Pad: map, critter log, stamps, to-do, recipes, neighbors, wardrobe, settings =====
const PAD_APPS = [
  { id: 'map', name: 'Map', col: '#4cb8a0' },
  { id: 'log', name: 'Critter Log', col: '#5a9ae0' },
  { id: 'stamps', name: 'Stamps', col: '#e8a030' },
  { id: 'todo', name: 'To-Do', col: '#4cb84c' },
  { id: 'recipes', name: 'Recipes', col: '#b07840' },
  { id: 'friends', name: 'Neighbors', col: '#ff7a9a' },
  { id: 'closet', name: 'Wardrobe', col: '#9a7ad0' },
  { id: 'settings', name: 'Settings', col: '#7a8a9a' },
  { id: 'save', name: 'Save', col: '#e0604a' },
];
let PAD_SEL = 0;

function padReady(id) {
  if (id === 'stamps') return STAMPS.some(st => { const c = S.stampsClaimed[st.id] || 0, tr = st.tiers[c]; return tr != null && (S.stats[st.stat] || 0) >= tr; });
  return false;
}
function padIcon(id, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const W2 = '#fff';
  ctx.fillStyle = W2; ctx.strokeStyle = W2; ctx.lineWidth = 6;
  if (id === 'map') { poly([-30, -24, -10, -30, 10, -24, 30, -30, 30, 24, 10, 30, -10, 24, -30, 30]); ctx.fill(); line(-10, -30, -10, 24, 'rgba(0,0,0,0.15)', 3); line(10, -24, 10, 30, 'rgba(0,0,0,0.15)', 3); ctx.fillStyle = '#e0483c'; circ(2, -2, 7); ctx.fill(); }
  else if (id === 'log') { fishPath('round', '#fff', '#dff', 1.1); }
  else if (id === 'stamps') { starPath(0, 0, 30, 14); ctx.fill(); }
  else if (id === 'todo') { rr(-24, -30, 48, 60, 8); ctx.fill(); ctx.strokeStyle = '#4cb84c'; ctx.lineWidth = 5; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-14, -14 + i * 16); ctx.lineTo(-9, -9 + i * 16); ctx.lineTo(-1, -19 + i * 16); ctx.stroke(); line(5, -14 + i * 16, 16, -14 + i * 16, '#4cb84c', 4); } }
  else if (id === 'recipes') { rr(-26, -30, 52, 60, 6); ctx.fill(); ctx.fillStyle = '#b07840'; ctx.fillRect(-26, -30, 10, 60); line(-6, -14, 16, -14, '#d8b080', 4); line(-6, 0, 16, 0, '#d8b080', 4); line(-6, 14, 10, 14, '#d8b080', 4); }
  else if (id === 'friends') { drawHeart(0, 2, 30, '#fff'); }
  else if (id === 'closet') { poly([-14, -28, -30, -18, -24, -4, -16, -8, -16, 28, 16, 28, 16, -8, 24, -4, 30, -18, 14, -28, 8, -20, -8, -20]); ctx.fill(); }
  else if (id === 'settings') { for (let i = 0; i < 8; i++) { ctx.save(); ctx.rotate(i * Math.PI / 4 + t * 0.4); ctx.fillRect(-7, -32, 14, 16); ctx.restore(); } circ(0, 0, 22); ctx.fill(); ctx.fillStyle = '#7a8a9a'; circ(0, 0, 9); ctx.fill(); }
  else if (id === 'save') { rr(-26, -26, 52, 52, 8); ctx.fill(); ctx.fillStyle = '#e0604a'; ctx.fillRect(-14, -26, 28, 18); ctx.fillStyle = '#fff'; ctx.fillRect(4, -22, 6, 10); ctx.fillStyle = '#e0604a'; rr(-16, 4, 32, 18, 3); ctx.fill(); }
  ctx.restore();
}

function openPad() {
  sfx('open');
  return modal({
    kind: 'pad', full: true, sel: PAD_SEL,
    update() {
      const [nx, ny] = nav();
      if (nx || ny) { const c = this.sel % 3, r = Math.floor(this.sel / 3); this.sel = ((r + ny + 3) % 3) * 3 + (c + nx + 3) % 3; sfx('move'); }
      if (tap('A')) { sfx('select'); PAD_SEL = this.sel; this.done(PAD_APPS[this.sel].id); }
      else if (tap('B') || tap('LT') || tap('RT')) { sfx('close'); this.done(null); }
    },
    draw(t) {
      dim(0.55);
      const pw = 1240, ph = 900, px = (W - pw) / 2, py = (H - ph) / 2 + Math.max(0, 1 - this.t * 5) * 200;
      // tablet body
      ctx.fillStyle = 'rgba(30,20,10,0.3)'; rr(px + 8, py + 16, pw, ph, 70); ctx.fill();
      ctx.fillStyle = '#ffcf6a'; rr(px, py, pw, ph, 70); ctx.fill();
      ctx.fillStyle = '#fff6e2'; rr(px + 30, py + 30, pw - 60, ph - 60, 48); ctx.fill();
      ctx.fillStyle = '#ffe9b8'; rr(px + 30, py + 30, pw - 60, 120, 48); ctx.fill(); ctx.fillRect(px + 30, py + 110, pw - 60, 40);
      drawAcorn(px + 100, py + 90, 1.4);
      text('Cove Pad', px + 150, py + 90, 52, INK, 'left', 900);
      text(clockStr(TM.hour, TM.min) + '  ·  ' + WDAYS[TM.dwd] + ', ' + MONTHS[TM.dmonth - 1] + ' ' + TM.ddate, px + pw - 80, py + 92, 36, INK2, 'right', 800);
      const gx = px + 150, gy = py + 210, cw = 330, chh = 210;
      for (let i = 0; i < PAD_APPS.length; i++) {
        const a = PAD_APPS[i], c = i % 3, r = Math.floor(i / 3), x = gx + c * cw, y = gy + r * chh, on = i === this.sel;
        const bob = on ? Math.sin(t * 5) * 4 : 0;
        ctx.save(); ctx.translate(x + 140, y + 70 + bob);
        if (on) { ctx.fillStyle = 'rgba(255,180,60,0.35)'; rr(-130, -78, 260, 196, 40); ctx.fill(); }
        ctx.fillStyle = 'rgba(0,0,0,0.12)'; rr(-62, -52, 124, 124, 34); ctx.fill();
        ctx.fillStyle = a.col; rr(-62, -60, 124, 124, 34); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.22)'; rr(-62, -60, 124, 50, 34); ctx.fill();
        padIcon(a.id, 0, 2, 1.25, t);
        if (padReady(a.id)) { ctx.fillStyle = '#e0483c'; circ(56, -54, 18); ctx.fill(); text('!', 56, -53, 26, '#fff', 'center', 900); }
        text(a.name, 0, 100, 34, on ? INK : INK2, 'center', 900);
        ctx.restore();
      }
      hints([['A', 'Open'], ['B', 'Close']], W / 2, py + ph + 40 > H - 30 ? H - 40 : py + ph + 40, 'center');
    },
  });
}

async function padLoop() {
  for (;;) {
    const app = await openPad();
    if (!app) return;
    if (app === 'map') await padMap();
    else if (app === 'log') await padLog();
    else if (app === 'stamps') await padStamps();
    else if (app === 'todo') await padTodo();
    else if (app === 'recipes') await padRecipes();
    else if (app === 'friends') await padFriends();
    else if (app === 'closet') await padCloset();
    else if (app === 'settings') { const r = await padSettings(); if (r === 'title') return 'title'; }
    else if (app === 'save') { const r = await padSave(); if (r === 'title') return 'title'; }
  }
}

// ---- map ----
const MAPC = ['#7cc65a', '#f3dda3', '#5cc4df', '#4cbad6', '#3a9ad0', '#d8c088', '#b08850', '#9a9aa0', '#4e9a48', '#b89060', '#b08850'];
function mapCanvas() {
  const c = mkCanvas(MW, MH), x = c.getContext('2d');
  for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) { x.fillStyle = MAPC[ter(tx, ty)] || '#7cc65a'; x.fillRect(tx, ty, 1, 1); }
  for (const o of OBJ.values()) if (o.t === 'tree') { x.fillStyle = 'rgba(40,110,50,0.75)'; x.fillRect(o.x, o.y, 1, 1); }
  return c;
}
function padMap() {
  const mc = mapCanvas();
  return modal({
    kind: 'map', full: true,
    update() { if (tap('A') || tap('B')) { sfx('close'); this.done(); } },
    draw(t) {
      dim(0.6);
      const sc = 12, mw = MW * sc, mh = MH * sc, mx = (W - mw) / 2, my = 140;
      panel(mx - 40, my - 100, mw + 80, mh + 150, { r: 50 });
      text('Acorn Cove', W / 2, my - 48, 50, INK, 'center', 900);
      ctx.save(); rr(mx, my, mw, mh, 26); ctx.clip(); ctx.imageSmoothingEnabled = false; ctx.drawImage(mc, mx, my, mw, mh); ctx.imageSmoothingEnabled = true; ctx.restore();
      ctx.lineWidth = 6; ctx.strokeStyle = EDGE; rr(mx, my, mw, mh, 26); ctx.stroke();
      for (const b of BUILD) {
        const bx = mx + (b.x + b.w / 2) * sc, by = my + (b.y + b.h / 2) * sc;
        const lot = lotState(b), col = lot ? '#d8b88a' : b.kind === 'vhouse' ? '#ff9ab0' : b.kind === 'home' ? '#ffd040' : '#ffffff';
        ctx.fillStyle = 'rgba(0,0,0,0.25)'; rr(bx - 15, by - 11, 32, 28, 6); ctx.fill();
        ctx.fillStyle = col; rr(bx - 16, by - 14, 32, 28, 6); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke();
        const lab = lot ? (lot === 'sold' ? 'Sold!' : 'Empty lot') : b.kind === 'vhouse' ? VILL.find(v => v.id === b.vid).name : b.kind === 'home' ? 'Home' : b.name;
        text(lab, bx, by + 34, b.kind === 'vhouse' ? 22 : 26, '#fff', 'center', 900, OUT, 6);
      }
      // player
      let ptx, pty;
      if (G.room === 'out') { ptx = G.p.x / TS; pty = G.p.y / TS; }
      else { const b = BUILD.find(b => b.id === G.room || 'v_' + G.rd.vid === b.id) || BLD.home; ptx = b.dx + 0.5; pty = b.dy + 1.2; }
      const ppx = mx + ptx * sc, ppy = my + pty * sc, pul = 1 + Math.sin(t * 6) * 0.15;
      ctx.fillStyle = 'rgba(224,72,60,0.35)'; circ(ppx, ppy, 26 * pul); ctx.fill();
      ctx.fillStyle = '#e0483c'; circ(ppx, ppy, 14); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke();
      text('You', ppx, ppy - 30, 26, '#fff', 'center', 900, OUT, 6);
      hints([['B', 'Close']], W / 2, H - 40, 'center');
    },
  });
}

// ---- critter log ----
function availNow(it) { return inRange(it.mon, TM.dmonth) && hourOk(it.hrs, TM.hour); }
async function padLog() {
  let tab = 0; const cats = ['fish', 'bug', 'sea', 'fossil'];
  for (;;) {
    const cat = cats[tab], list = cat === 'fish' ? FISH : cat === 'bug' ? BUGS : cat === 'sea' ? SEA : FOSSILS;
    const rows = list.map(it => {
      const got = cat === 'fossil' ? (S.mus.fossil.includes(it.id) || countItem(it.id) > 0) : !!S.caught[it.id];
      const don = S.mus[cat].includes(it.id), now = cat !== 'fossil' && availNow(it);
      if (!got) return { label: '???', sub: cat === 'fossil' ? 'Not found yet' : now ? 'Around right now!' : 'Not caught yet', tag: now ? 'NOW' : null, tagCol: '#4cb84c', iconFn: (x, y, sz) => { ctx.save(); ctx.globalAlpha = 0.25; drawIcon(it.id, x, y, sz, 0); ctx.restore(); }, detail: [now ? 'This one is out there right now. Keep looking!' : 'Not around at the moment.'] };
      const det = [it.q || '', 'Sells for ' + fmt(it.price) + ' acorns.' + (don ? '  Donated to the museum!' : '')];
      if (cat !== 'fossil') det.push((LOCN[it.loc] || '') + (it.rain ? ' (rainy days)' : ''), monthsText(it.mon) + '  ·  ' + hoursText(it.hrs));
      return { label: cap(it.name), sub: cat === 'fossil' ? 'Found' : (LOCN[it.loc] || '') + '  ·  caught ' + S.caught[it.id] + '×', icon: it.id, check: don, tag: now ? 'NOW' : null, tagCol: '#4cb84c', detail: det };
    });
    const n = rows.filter(r => r.label !== '???').length;
    const r = await openList(['Fish', 'Bugs', 'Sea creatures', 'Fossils'][tab] + '  ' + n + '/' + list.length, rows, { tabs: ['Fish', 'Bugs', 'Sea', 'Fossils'], tab, view: true, col: '#5a9ae0' });
    if (r && r.tab) { tab = (tab + r.tab + 4) % 4; continue; }
    return;
  }
}

// ---- stamps ----
async function padStamps() {
  let sel = 0;
  for (;;) {
    const rows = STAMPS.map(st => {
      const c = S.stampsClaimed[st.id] || 0, tr = st.tiers[c], v = S.stats[st.stat] || 0, ready = tr != null && v >= tr;
      return {
        st, ready, label: st.name + (c ? '  ' + '★'.repeat(c) : ''), sub: tr == null ? 'All stamps earned!' : st.desc + ': ' + fmt(Math.min(v, tr)) + ' / ' + fmt(tr),
        iconFn: (x, y, sz) => { ctx.fillStyle = ready ? '#ffc830' : c ? '#e8a030' : 'rgba(160,130,90,0.35)'; starPath(x, y, sz * 0.36, sz * 0.17); ctx.fill(); if (ready) { ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke(); } },
        tag: ready ? 'CLAIM' : null, tagCol: '#e8a030', check: tr == null, right: ready ? '+' + fmt(stampReward(c)) : null, rightCol: '#2a8a3a',
        detail: [st.desc + '.', 'Stamps earned: ' + c + ' of ' + st.tiers.length, tr == null ? 'You did it all!' : 'Next stamp at ' + fmt(tr) + '. Reward: ' + fmt(stampReward(c)) + ' acorns.'],
      };
    });
    rows.sort((a, b) => b.ready - a.ready);
    const r = await openList('Stamps', rows, { aLabel: 'Claim', sel, col: '#e8a030' });
    if (r < 0) return;
    sel = r; const row = rows[r];
    if (!row.ready) { sfx('error'); toast('Keep going! You\'ll get this stamp soon.', 'info'); continue; }
    const c = S.stampsClaimed[row.st.id] || 0, amt = stampReward(c);
    S.stampsClaimed[row.st.id] = c + 1; S.acorns += amt; sfx('stamp'); setTimeout(() => sfx('coins'), 250);
    burst(W / 2, H / 2, 'star', 16, '#ffd040');
    toast('Stamp claimed: ' + row.st.name + '! +' + fmt(amt) + ' acorns', 'stamp');
  }
}

// ---- to-do and tasks ----
async function padTodo() {
  const rows = [];
  for (const t of S.tasks || []) rows.push({ label: t.text, sub: t.done ? 'Cove Task done! +300' : 'Cove Task  ·  ' + Math.min(t.n, (S.stats[t.stat] || 0) - t.base) + ' / ' + t.n, check: t.done, tag: 'TODAY', tagCol: '#4cb84c', detail: ['Daily Cove Tasks reset every morning. Each one is worth 300 acorns.'] });
  for (const t of TODO) rows.push({ label: t.text, sub: S.todo[t.id] ? 'Done!' : 'Getting started', check: !!S.todo[t.id], detail: [S.todo[t.id] ? 'Nicely done!' : 'A good first goal on Acorn Cove.'] });
  const loanRow = S.loan > 0 ? { label: 'Home loan: ' + fmt(S.loan) + ' acorns', sub: 'Pay Juniper at Cove Hall any time. No interest!', detail: ['Pay it off and Juniper can make your house bigger.'] } : { label: S.houseLv >= UPGRADE_LOANS.length ? 'Your house is the biggest it can be!' : 'Loan paid off!', sub: S.houseLv >= UPGRADE_LOANS.length ? 'Wow!' : 'Ask Juniper for a bigger house.', check: true, detail: ['Great work!'] };
  rows.push(loanRow);
  await openList('To-Do', rows, { view: true, col: '#4cb84c' });
}

// ---- recipes ----
async function padRecipes() {
  const rs = Object.keys(REC).filter(r => IT[r]);
  const rows = rs.map(r => {
    const k = S.recipes.includes(r);
    if (!k) return { label: '???', sub: 'Not learned yet', iconFn: (x, y, sz) => { ctx.save(); ctx.globalAlpha = 0.2; drawIcon(r, x, y, sz, 0); ctx.restore(); }, detail: ['Learn recipes from neighbors, message bottles on the beach, and more.'] };
    return { label: cap(IT[r].name), sub: Object.entries(REC[r]).map(([id, n]) => n + ' ' + itemName(id)).join(', '), icon: r, check: canCraft(r), detail: ['Needs: ' + Object.entries(REC[r]).map(([id, n]) => n + ' ' + itemName(id)).join(', '), canCraft(r) ? 'You have everything! Head to a workbench.' : 'Gather more materials first.'] };
  });
  rows.sort((a, b) => (a.label === '???') - (b.label === '???'));
  await openList('Recipes  ' + S.recipes.filter(r => REC[r]).length + '/' + rs.length, rows, { view: true, col: '#b07840' });
}

// ---- neighbors ----
async function padFriends() {
  const rows = RES().map(v => {
    const vs = S.vill[v.id], h = hearts(v.id);
    return {
      label: vs.met ? v.name : '???', sub: vs.met ? cap(v.sp) + '  ·  birthday ' + MON3[v.bday[0] - 1] + ' ' + v.bday[1] : 'Haven\'t met yet',
      iconFn: (x, y, sz) => { if (!vs.met) { text('?', x, y, sz * 0.5, 'rgba(120,90,70,0.5)', 'center', 900); return; } ctx.save(); ctx.translate(x, y + sz * 0.38); ctx.scale(0.42, 0.42); drawChar(villChar(v), 0, 0, 0, { t: 0 }); ctx.restore(); },
      drawDetail: vs.met ? (dx, dy, dw, dh, t) => {
        ctx.fillStyle = '#ffeccc'; circ(dx + dw / 2, dy + 210, 150); ctx.fill();
        ctx.save(); ctx.translate(dx + dw / 2, dy + 330); ctx.scale(1.1, 1.1); drawChar(villChar(v), 0, 0, 0, { t, blink: blinkAt(t, v.id.length) }); ctx.restore();
        text(v.name, dx + dw / 2, dy + 420, 54, INK, 'center', 900);
        heartsRow(dx + dw / 2 - 5 * 46 * 1.25 / 2 + 23, dy + 490, h, 5, 46);
        let yy = dy + 570;
        for (const para of ['Loves: ' + v.likes.map(l => ({ furn: 'furniture', top: 'clothes', mat: 'materials' })[l] || l).join(', '), 'Hobby: ' + v.hobby + '  ·  Birthday: ' + MONTHS[v.bday[0] - 1] + ' ' + v.bday[1], isBday(v) ? "It's their birthday today! Bring a gift!" : h >= 5 ? 'Best friends forever!' : 'Chat every day and give gifts to grow closer.'])
          for (const l of wrapText(para, dw - 90, 32, 700)) { text(l, dx + dw / 2, yy, 32, INK2, 'center', 700); yy += 42; }
      } : null,
      detail: vs.met ? ['Loves: ' + v.likes.join(', '), 'Hobby: ' + v.hobby, isBday(v) ? 'It\'s their birthday today!' : h >= 5 ? 'Best friends forever!' : 'Talk every day and give gifts to grow closer.'] : ['Go say hello!'],
      tag: vs.met && isBday(v) ? 'B-DAY' : null, tagCol: '#ff7a9a',
    };
  });
  await openList('Neighbors', rows, { view: true, col: '#ff7a9a' });
}

// ---- wardrobe ----
async function padCloset() {
  let tab = 0, sel = 0; const cats = ['top', 'hat', 'specs'];
  for (;;) {
    const c = cats[tab];
    const ids = S.wardrobe.filter(id => IT[id] && IT[id].cat === c);
    const rows = (c === 'top' ? [] : [{ id: null, label: c === 'hat' ? 'No hat' : 'No glasses', sub: 'Take it off', check: S[c] == null, iconFn: (x, y, sz) => text('—', x, y, sz * 0.5, INK2, 'center', 900) }])
      .concat(ids.map(id => ({ id, label: cap(IT[id].name), sub: S[c] === id ? 'Wearing it' : 'In your closet', icon: id, check: S[c] === id })));
    const r = await openList('Wardrobe', rows, {
      tabs: ['Tops', 'Hats', 'Glasses'], tab, sel, aLabel: 'Wear', col: '#9a7ad0', empty: 'Nothing here yet. Buy clothes at Bramble & Co.!',
      drawSide: true,
    });
    if (r && r.tab) { tab = (tab + r.tab + 3) % 3; sel = 0; continue; }
    if (r < 0) return;
    sel = r; S[c] = rows[r].id; sfx('sparkle'); G.p.happyT = 0.8;
    toast(rows[r].id ? 'Now wearing: ' + IT[rows[r].id].name : 'Took it off.', 'info');
  }
}

// ---- settings ----
function padSettings(fromTitle) {
  const items = [
    { k: 'music', name: 'Music volume', min: 0, max: 10 },
    { k: 'sfx', name: 'Sound effects', min: 0, max: 10 },
    { k: 'amb', name: 'Nature sounds', min: 0, max: 10 },
    { k: 'textSpeed', name: 'Text speed', min: 0, max: 2, lab: ['Slow', 'Normal', 'Fast'] },
    { k: 'shiftH', name: 'Island clock', min: -12, max: 12, lab: null },
    { k: 'title', name: 'Save and go to title screen', act: true },
  ].filter(it => !(fromTitle && it.act));
  sfx('open');
  return modal({
    kind: 'settings', full: true, sel: 0,
    update() {
      const [nx, ny] = nav();
      if (ny) { this.sel = (this.sel + ny + items.length) % items.length; sfx('move'); }
      const it = items[this.sel];
      if (nx && !it.act) { OPTS[it.k] = clamp(OPTS[it.k] + nx, it.min, it.max); applyOpts(); saveOpts(); sfx('blip'); if (it.k === 'shiftH') { calcTime(); weatherNow(); } }
      if (tap('A') && it.act) { sfx('select'); saveGame(true); this.done('title'); return; }
      if (tap('B')) { sfx('close'); saveOpts(); this.done(null); }
    },
    draw(t) {
      dim(0.55);
      const pw = 1100, ph = 760, px = (W - pw) / 2, py = (H - ph) / 2;
      panel(px, py, pw, ph, { r: 50 });
      text('Settings', W / 2, py + 70, 54, INK, 'center', 900);
      for (let i = 0; i < items.length; i++) {
        const it = items[i], y = py + 170 + i * 100, on = i === this.sel;
        if (on) { ctx.fillStyle = 'rgba(255,180,60,0.3)'; rr(px + 40, y - 42, pw - 80, 84, 30); ctx.fill(); }
        if (it.act) { text(it.name, W / 2, y, 38, on ? INK : INK2, 'center', 900); continue; }
        text(it.name, px + 80, y, 38, on ? INK : INK2, 'left', 900);
        const v = OPTS[it.k];
        if (it.k === 'shiftH') {
          const s = v === 0 ? 'Real time' : (v > 0 ? '+' : '') + v + ' hour' + (Math.abs(v) === 1 ? '' : 's');
          text('◀  ' + s + '  ▶', px + pw - 280, y, 36, INK, 'center', 900);
        } else if (it.lab) text('◀  ' + it.lab[v] + '  ▶', px + pw - 280, y, 36, INK, 'center', 900);
        else {
          const bx = px + pw - 480, bw = 400;
          ctx.fillStyle = PANEL2; rr(bx, y - 12, bw, 24, 12); ctx.fill();
          ctx.fillStyle = ACC; rr(bx, y - 12, Math.max(24, bw * v / it.max), 24, 12); ctx.fill();
          ctx.fillStyle = '#fff'; circ(bx + bw * v / it.max, y, 20); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = EDGE; ctx.stroke();
          text(String(v), bx + bw + 40, y, 34, INK, 'center', 900);
        }
      }
      const it = items[this.sel];
      text(it.k === 'shiftH' ? 'The island follows the real clock. Shift it if you usually play at a certain time.' : it.act ? 'Your game is saved automatically too.' : 'Use left and right to change.', W / 2, py + ph - 70, 28, INK2, 'center', 700);
      hints([['A', it.act ? 'Select' : 'OK'], ['B', 'Back']], W / 2, H - 40, 'center');
    },
  });
}
async function padSave() {
  const ok = saveGame(true);
  sfx(ok ? 'stamp' : 'error');
  const k = await choose('', ok ? 'Your game is saved! (Acorn Cove also saves by itself every so often.)' : 'Hmm, the game could not be saved on this device.', ['Keep playing', 'Go to the title screen'], { cancel: 0 });
  return k === 1 ? 'title' : null;
}
