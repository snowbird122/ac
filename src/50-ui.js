// ===== UI: modal stack, dialogue, choices, item grids, lists, cards, HUD, toasts =====
const PANEL = '#fff6e2', PANEL2 = '#f4e6c8', INK = '#4a3626', INK2 = '#8a6a4a', EDGE = '#8a6440', ACC = '#ffb43a', GOOD = '#4cb84c', BAD = '#e0483c';
const GLY = { A: '#4cb84c', B: '#e0483c', X: '#3a78e0', Y: '#e8b818' };
const KEYN = { A: 'Space', B: 'Esc', X: 'F', Y: 'I', LB: 'Q', RB: 'R', LT: 'M', RT: 'J', RS: 'V' };

// ---- modal stack ----
function pushUI(el) { el.t = 0; G.ui.push(el); return el; }
function popUI(el) { const i = G.ui.indexOf(el); if (i >= 0) G.ui.splice(i, 1); }
function uiTop() { return G.ui[G.ui.length - 1] || null; }
function modal(el) { return new Promise(res => { el.done = v => { if (el.closed) return; el.closed = true; popUI(el); res(v); }; pushUI(el); }); }
function updateUI(dt) { for (const el of G.ui) el.t += dt; const top = uiTop(); if (top && top.update) top.update(dt); }
function drawUI(t) { for (const el of G.ui.slice()) if (el.draw) { ctx.save(); try { el.draw(t); } catch (e) { console.error(e); } ctx.restore(); } }
function uiFull() { return G.ui.some(e => e.full); }

// async scene guard: one scene at a time; never let a scene crash the game
function run(fn) {
  if (G.busy) return false;
  G.busy = 1; if (G.p) { G.p.walk = -1; }
  Promise.resolve().then(fn).catch(e => { console.error(e); G.err = G.err || e; }).finally(() => {
    G.busy = 0; clearTaps();
    for (const n of G.npcs) { n.talk = false; n.talking = false; n.happy = false; }
    if (G.p) G.p.hold = null;
  });
  return true;
}
function wait(sec) { return modal({ kind: 'wait', update() { if (this.t >= sec) this.done(); } }); }

// ---- drawing helpers ----
function panel(x, y, w, h, o) {
  o = o || {}; const r = o.r == null ? 28 : o.r;
  ctx.save();
  ctx.fillStyle = 'rgba(50,30,10,0.25)'; rr(x + 4, y + 10, w, h, r); ctx.fill();
  rr(x, y, w, h, r); ctx.fillStyle = o.fill || PANEL; ctx.fill();
  if (!o.flat) {
    ctx.save(); rr(x, y, w, h, r); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(x, y, w, 8);
    ctx.fillStyle = o.dots || 'rgba(200,160,100,0.10)';
    for (let yy = y + 26; yy < y + h; yy += 34) for (let xx = x + 20 + ((yy / 34 | 0) % 2) * 17; xx < x + w; xx += 34) { circ(xx, yy, 3.5); ctx.fill(); }
    ctx.restore();
  }
  rr(x, y, w, h, r); ctx.lineWidth = o.lw || 6; ctx.strokeStyle = o.edge || EDGE; ctx.stroke();
  ctx.restore();
}
function tab(x, y, s, col, sz) {
  sz = sz || 40; font(sz, 900); const w = ctx.measureText(s).width + sz * 1.4, h = sz * 1.6;
  rr(x, y - h / 2, w, h, h / 2); ctx.fillStyle = col || '#e8884a'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.stroke();
  text(s, x + w / 2, y + 2, sz, '#fff', 'center', 900, OUT, 5);
  return w;
}
function dim(a) { ctx.fillStyle = `rgba(30,20,10,${a})`; ctx.fillRect(0, 0, W, H); }
function glyph(b, x, y, r) {
  r = r || 26;
  if (!inp.padSeen) {
    const s = KEYN[b] || b; font(r * 0.8, 800); const w = Math.max(r * 2, ctx.measureText(s).width + r * 0.9);
    rr(x - w / 2, y - r, w, r * 2, r * 0.45); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.stroke();
    text(s, x, y + 1, r * 0.8, OUT, 'center', 800); return w;
  }
  if (GLY[b]) { circ(x, y, r); ctx.fillStyle = GLY[b]; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.stroke(); text(b, x, y + 2, r * 1.1, '#fff', 'center', 900, OUT, 4); return r * 2; }
  const w = r * 2.7; rr(x - w / 2, y - r * 0.82, w, r * 1.64, r * 0.55); ctx.fillStyle = '#5a5a6a'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.stroke();
  text(b, x, y + 2, r * 0.85, '#fff', 'center', 900); return w;
}
// a row of button hints, right-aligned at (x, y)
function hints(list, x, y, align) {
  font(34, 800); let total = 0; const parts = [];
  for (const [b, s] of list) { const gw = !inp.padSeen ? Math.max(52, (font(21, 800), ctx.measureText(KEYN[b] || b).width + 24)) : GLY[b] ? 52 : 70; font(34, 800); const tw = ctx.measureText(s).width; parts.push([b, s, gw, tw]); total += gw + tw + 50; }
  let cx = align === 'center' ? x - total / 2 : align === 'left' ? x : x - total;
  for (const [b, s, gw, tw] of parts) { glyph(b, cx + gw / 2, y, 26); text(s, cx + gw + 12, y + 2, 34, '#fff', 'left', 800, OUT, 7); cx += gw + tw + 50; }
}
function heartsRow(x, y, n, max, sz) { for (let i = 0; i < max; i++) drawHeart(x + i * sz * 1.25, y, sz * 0.55, i < n ? '#ff5a8a' : 'rgba(120,90,70,0.25)'); }
function itemName(id) { if (ANY[id]) return ANY[id][1]; const it = IT[id]; return it ? it.name : id; }
function cap(s) { return s ? s[0].toUpperCase() + s.slice(1) : s; }

// ---- speakers ----
function speaker(who) {
  if (!who) return null;
  if (typeof who === 'string') {
    const st = Object.values(STAFF).find(s => s.name === who), v = VILL.find(v => v.name === who), src = st || v;
    return { name: who, pitch: src ? src.pitch : 300, col: src ? src.shirt : '#8a6440', npc: null, kind: src && src.sp === 'bird' ? 'square' : null };
  }
  const src = who.v || (who.staff && STAFF[who.staff]) || {};
  return { name: who.name, pitch: who.pitch || src.pitch || 300, col: src.shirt || '#8a6440', npc: who, kind: src.sp === 'bird' ? 'square' : null };
}
function cps() { return [28, 52, 120][OPTS.textSpeed] || 52; }
function paginate(textStr) {
  const pages = [];
  for (const chunk of String(textStr).split('|')) {
    const lines = wrapText(chunk.trim(), 1300, 46, 600);
    for (let i = 0; i < lines.length; i += 3) pages.push(lines.slice(i, i + 3));
  }
  return pages.length ? pages : [['']];
}
// a talking element: typewriter over pages; options appear on the final page
function talkEl(who, textStr, options, o) {
  o = o || {};
  const sp = speaker(who), pages = textStr ? paginate(textStr) : null;
  const el = {
    kind: 'say', sp, pages, pi: 0, shown: 0, lastC: -1, opts: options, sel: o.sel || 0, o,
    len() { return this.pages ? this.pages[this.pi].join('').length : 0; },
    typing() { return this.pages && this.shown < this.len(); },
    last() { return !this.pages || this.pi >= this.pages.length - 1; },
    update(dt) {
      if (this.pages && this.typing()) {
        const fast = inp.held.A || inp.held.B;
        this.shown = Math.min(this.len(), this.shown + dt * cps() * (fast ? 2.5 : 1));
        const c = Math.floor(this.shown);
        if (c !== this.lastC) { const s = this.pages[this.pi].join(''); for (let k = this.lastC + 1; k <= c && k < s.length; k++) if (sp && sp.pitch && k % 2 === 0) babble(s[k], sp.pitch, sp.kind); this.lastC = c; }
      }
      if (sp && sp.npc) sp.npc.talking = this.typing();
      if (this.typing()) { if (this.t > 0.15 && (tap('A') || tap('B'))) this.shown = this.len(); return; }
      if (this.opts && this.last()) {
        const [, ny] = nav();
        if (ny) { this.sel = (this.sel + ny + this.opts.length) % this.opts.length; sfx('move'); }
        if (tap('A')) { sfx('select'); this.done(this.sel); }
        else if (tap('B')) { sfx('back'); this.done(this.o.cancel != null ? this.o.cancel : this.opts.length - 1); }
        return;
      }
      if (this.t > 0.15 && (tap('A') || tap('B'))) {
        if (!this.last()) { this.pi++; this.shown = 0; this.lastC = -1; sfx('blip'); }
        else { if (sp && sp.npc) sp.npc.talking = false; this.done(); }
      }
    },
    draw(t) { drawTalk(this, t); },
  };
  return el;
}
function say(who, textStr, o) { return modal(talkEl(who, textStr, null, o)); }
function choose(who, textStr, options, o) { return modal(talkEl(who, textStr, options, o)); }
async function sayAll(who, lines) { for (const l of lines) await say(who, l); }
function drawTalk(el, t) {
  const x = 240, y = 810, w = 1440, h = 230;
  if (el.pages) {
    panel(x, y, w, h, { r: 70, fill: '#fffaf0', edge: '#a07a50' });
    if (el.sp) {
      font(40, 900); const tw = ctx.measureText(el.sp.name).width;
      ctx.save(); ctx.translate(x + 80, y - 6); ctx.rotate(-0.04);
      rr(0, -38, tw + 64, 72, 36); ctx.fillStyle = el.sp.col; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.stroke();
      text(el.sp.name, 32, 0, 40, '#fff', 'left', 900, OUT, 6); ctx.restore();
    }
    const lines = el.pages[el.pi]; let left = Math.floor(el.shown);
    for (let i = 0; i < lines.length; i++) {
      const s = lines[i].slice(0, Math.max(0, left)); left -= lines[i].length;
      text(s, x + 90, y + 66 + i * 58, 46, INK, 'left', 600);
    }
    if (!el.typing() && !(el.opts && el.last())) {
      const by = y + h - 40 + Math.sin(t * 7) * 6;
      ctx.fillStyle = ACC; poly([x + w - 96, by - 12, x + w - 64, by - 12, x + w - 80, by + 10]); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.stroke();
    }
  }
  if (el.opts && el.last() && !el.typing()) {
    font(42, 800); let bw = 0; for (const s of el.opts) bw = Math.max(bw, ctx.measureText(s).width); bw += 140;
    const rh = 74, bh = el.opts.length * rh + 40, bx = el.pages ? 1700 - bw : (W - bw) / 2, by = el.pages ? 790 - bh : (H - bh) / 2;
    panel(bx, by, bw, bh, { r: 36, fill: '#fffaf0', edge: '#a07a50' });
    for (let i = 0; i < el.opts.length; i++) {
      const yy = by + 20 + i * rh + rh / 2, on = i === el.sel;
      if (on) { rr(bx + 16, yy - rh / 2 + 6, bw - 32, rh - 12, 24); ctx.fillStyle = '#ffe2a8'; ctx.fill(); const hx = bx + 44 + Math.sin(t * 8) * 4; ctx.fillStyle = ACC; poly([hx - 12, yy - 14, hx + 12, yy, hx - 12, yy + 14]); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke(); }
      text(el.opts[i], bx + 76, yy + 2, 42, on ? INK : INK2, 'left', 800);
    }
  }
}

// ---- item descriptions ----
function itemDesc(s) {
  const it = IT[s.id]; if (!it) return '';
  const p = sellPrice(s.id), ps = p > 0 ? ' Sells for ' + fmt(p) + ' acorns.' : '';
  switch (it.cat) {
    case 'fish': return (S.mus.fish.includes(s.id) ? 'Donated to the museum.' : 'Not in the museum yet!') + ps;
    case 'bug': return (S.mus.bug.includes(s.id) ? 'Donated to the museum.' : 'Not in the museum yet!') + ps;
    case 'fossil': return (S.mus.fossil.includes(s.id) ? 'Already on display.' : 'The museum would love this!') + ps;
    case 'fossilU': return 'A mystery fossil. Ask Pemberton at the museum to look at it.';
    case 'fruit': return 'Juicy! Eat it, or plant it to grow a tree.' + ps;
    case 'mush': return 'A wild mushroom. Tasty, and useful for crafts.' + ps;
    case 'mat': return 'A crafting material.' + ps;
    case 'shell': return 'A pretty shell from the beach.' + ps;
    case 'seed': return 'Plant it on grass to grow flowers.' + ps;
    case 'flower': return 'Plant it on grass. Water it for new colors!' + ps;
    case 'sapling': return 'Plant it on grass with a little room all around.' + ps;
    case 'tool': if (it.tool === 'path') return 'Face open grass and press X to lay a ' + PATH_STYLES[S.pathStyle || 'stone'][0] + '. It never wears out.';
      return 'Uses left: ' + (s.uses == null ? it.dur : s.uses) + ' of ' + it.dur + '.' + (S.inv[S.eq] === s ? ' (Holding it)' : '');
    case 'furn': return (it.w > 1 || it.h > 1 ? 'Furniture for your house.' : 'Furniture for your house or outside.') + ps;
    case 'top': case 'hat': case 'specs': return 'Something to wear!' + ps;
    case 'wall': return 'Wallpaper for your house.' + ps;
    case 'floor': return 'Flooring for your house.' + ps;
    case 'present': return 'A wrapped present! Open it, or give it to a neighbor.';
    case 'bottle': return 'A message in a bottle! I wonder who sent it?';
    case 'pouch': return 'It jingles with acorns!';
    case 'recipe': return 'Teaches the recipe for ' + (s.rec && IT[s.rec] ? IT[s.rec].name : 'something') + '.';
    case 'misc':
      if (s.id === 'medicine') return 'Soothes bee stings. Eat it if your face is puffy.' + ps;
      if (s.id === 'wrap') return 'Wrap an item to make a present.' + ps;
      if (s.id === 'popper') return 'Pop! Celebrate anything.' + ps;
      if (s.id === 'sparkler') return 'A crackly sparkler for night time.' + ps;
  }
  return ps.trim();
}

// ---- slot drawing ----
function drawSlot(s, x, y, sz, t, on, dis, i) {
  ctx.save();
  if (dis) ctx.globalAlpha = 0.32;
  const b = on ? Math.sin(t * 7) * 3 : 0;
  rr(x, y - b, sz, sz, 22); ctx.fillStyle = on ? '#ffe9b8' : s ? '#fffdf6' : '#f3e6c8'; ctx.fill();
  ctx.lineWidth = on ? 7 : 4; ctx.strokeStyle = on ? ACC : '#d8bf92'; ctx.stroke();
  if (s && IT[s.id]) {
    drawIcon(s.id, x + sz / 2, y + sz / 2 - b - 2, sz * 0.74, t);
    if (s.n > 1) text('' + s.n, x + sz - 14, y + sz - 18 - b, 30, '#fff', 'right', 900, OUT, 6);
    if (IT[s.id].cat === 'tool') { const u = (s.uses == null ? IT[s.id].dur : s.uses) / IT[s.id].dur; rr(x + 14, y + sz - 16 - b, sz - 28, 9, 4); ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fill(); rr(x + 14, y + sz - 16 - b, (sz - 28) * u, 9, 4); ctx.fillStyle = u > 0.3 ? '#5cc85c' : '#ff7a4a'; ctx.fill(); }
    if (i != null && S.eq === i) { circ(x + 18, y + 18 - b, 14); ctx.fillStyle = GOOD; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke(); line(x + 11, y + 18 - b, x + 16, y + 24 - b, '#fff', 4); line(x + 16, y + 24 - b, x + 26, y + 12 - b, '#fff', 4); }
    const it = IT[s.id];
    if (MUSCAT[it.cat] && !S.mus[it.cat].includes(s.id)) { ctx.fillStyle = '#6ab0ff'; starPath(x + sz - 18, y + 18 - b, 11, 5); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke(); }
  }
  ctx.restore();
}

// ---- pocket grid picker ----
// returns slot index or -1. o: { price: fn(slot)->number|null, sel, hint, pockets: bool }
function pickItem(title, filter, o) {
  o = o || {};
  const ok = i => S.inv[i] && (!filter || filter(S.inv[i], i));
  let sel = o.sel != null ? o.sel : -1;
  if (sel < 0 || (!o.pockets && !ok(sel))) { sel = 0; for (let i = 0; i < invSize(); i++) if (ok(i)) { sel = i; break; } }
  return modal({
    kind: 'pick', full: true, sel, title, o,
    update() {
      const n = invSize(), cols = 10, [nx, ny] = nav();
      if (nx || ny) {
        let c = this.sel % cols, r = Math.floor(this.sel / cols); const rows = n / cols;
        c = (c + nx + cols) % cols; r = (r + ny + rows) % rows; this.sel = r * cols + c; sfx('move');
      }
      if (tap('A')) { if (this.o.pockets ? S.inv[this.sel] : ok(this.sel)) { sfx('select'); this.done(this.sel); } else sfx('error'); }
      else if (tap('B') || (this.o.pockets && tap('Y'))) { sfx('close'); this.done(-1); }
    },
    draw(t) {
      dim(0.45);
      const n = invSize(), cols = 10, sz = 112, gap = 14, gw = cols * sz + (cols - 1) * gap, rows = n / cols;
      const pw = gw + 90, ph = rows * (sz + gap) + 330, px = (W - pw) / 2, py = Math.max(60, (H - ph) / 2 - 40);
      panel(px, py, pw, ph, { r: 50 });
      tab(px + 50, py, this.title, this.o.col || '#e8884a', 42);
      text(fmt(S.acorns), px + pw - 60, py + 50, 38, INK, 'right', 900); drawAcorn(px + pw - 60 - ctx.measureText(fmt(S.acorns)).width - 34, py + 50, 1);
      for (let i = 0; i < n; i++) {
        const c = i % cols, r = Math.floor(i / cols), x = px + 45 + c * (sz + gap), y = py + 90 + r * (sz + gap);
        drawSlot(S.inv[i], x, y, sz, t, i === this.sel, S.inv[i] && !this.o.pockets && !ok(i), i);
      }
      const s = S.inv[this.sel], iy = py + 110 + rows * (sz + gap);
      rr(px + 40, iy, pw - 80, 150, 26); ctx.fillStyle = PANEL2; ctx.fill();
      if (s && IT[s.id]) {
        drawIcon(s.id, px + 120, iy + 75, 110, t);
        text(cap(IT[s.id].name) + (s.n > 1 ? '  ×' + s.n : ''), px + 200, iy + 46, 48, INK, 'left', 900);
        const lines = wrapText(itemDesc(s), pw - 600, 32, 600);
        for (let k = 0; k < Math.min(2, lines.length); k++) text(lines[k], px + 200, iy + 96 + k * 38, 32, INK2, 'left', 600);
        if (this.o.price) { const pr = this.o.price(s); if (pr != null) { text(pr > 0 ? fmt(pr) : '—', px + pw - 80, iy + 75, 52, pr > 0 ? '#2a8a3a' : INK2, 'right', 900); if (pr > 0) { font(52, 900); drawAcorn(px + pw - 110 - ctx.measureText(fmt(pr)).width, iy + 75, 1.3); } } }
      } else text('(empty)', px + 120, iy + 75, 40, INK2, 'left', 700);
      hints(this.o.hint || [['A', 'Choose'], ['B', 'Back']], W / 2, py + ph + 50, 'center');
    },
  });
}

// ---- scrolling list with a detail panel ----
// rows: {label, sub, icon, iconFn(x,y,sz,t), right, rightCol, dis, check, tag, detail:[lines], drawDetail(x,y,w,h,t)}
// returns index, -1 for back, or {tab:+-1} when o.tabs is set and LB/RB pressed
function openList(title, rows, o) {
  o = o || {};
  return modal({
    kind: 'list', full: true, title, rows, o, sel: clamp(o.sel || 0, 0, Math.max(0, rows.length - 1)), top: 0,
    update() {
      const [nx, ny] = nav(), n = this.rows.length;
      if (n && (ny || nx)) { const step = ny || nx * 6; const s2 = clamp(this.sel + step, 0, n - 1); if (ny && s2 === this.sel) this.sel = (this.sel + ny + n) % n; else this.sel = s2; sfx('move'); }
      if (this.o.tabs) { if (tap('LB')) { sfx('move'); this.done({ tab: -1 }); return; } if (tap('RB')) { sfx('move'); this.done({ tab: 1 }); return; } }
      if (tap('A')) { const r = this.rows[this.sel]; if (!r || this.o.view) { sfx('back'); this.done(-1); return; } if (r.dis) { sfx('error'); if (this.o.onDis) this.o.onDis(r); } else { sfx('select'); this.done(this.sel); } }
      else if (tap('B')) { sfx('close'); this.done(-1); }
    },
    draw(t) {
      dim(0.5);
      const lx = 110, ly = 110, lw = 1010, lh = 850, rh = 92, vis = Math.floor((lh - 120) / rh);
      if (this.sel < this.top) this.top = this.sel; if (this.sel >= this.top + vis) this.top = this.sel - vis + 1;
      panel(lx, ly, lw, lh, { r: 44 });
      tab(lx + 40, ly, this.title, this.o.col || '#e8884a', 42);
      if (this.o.tabs) { let tx = lx + lw - 30; for (let k = this.o.tabs.length - 1; k >= 0; k--) { font(32, 900); const tw = ctx.measureText(this.o.tabs[k]).width + 44; tx -= tw + 10; rr(tx, ly + 22, tw, 52, 26); ctx.fillStyle = k === this.o.tab ? '#e8884a' : '#ead8b4'; ctx.fill(); text(this.o.tabs[k], tx + tw / 2, ly + 49, 32, k === this.o.tab ? '#fff' : INK2, 'center', 900); } glyph('LB', tx - 54, ly + 48, 22); glyph('RB', lx + lw - 2, ly + 48, 22); }
      if (!this.rows.length) text(this.o.empty || 'Nothing here yet!', lx + lw / 2, ly + lh / 2, 42, INK2, 'center', 700);
      ctx.save(); rr(lx + 10, ly + 90, lw - 20, lh - 110, 30); ctx.clip();
      for (let k = 0; k < vis + 1; k++) {
        const i = this.top + k, r = this.rows[i]; if (!r) break;
        const y = ly + 100 + k * rh, on = i === this.sel;
        if (on) { rr(lx + 24, y, lw - 48, rh - 8, 24); ctx.fillStyle = '#ffe2a8'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = ACC; ctx.stroke(); }
        ctx.globalAlpha = r.dis ? 0.45 : 1;
        let tx = lx + 50;
        if (r.icon || r.iconFn) { if (r.iconFn) r.iconFn(lx + 86, y + rh / 2 - 4, 74, t); else drawIcon(r.icon, lx + 86, y + rh / 2 - 4, 74, t); tx = lx + 140; }
        text(r.label, tx, y + (r.sub ? 30 : rh / 2 - 3), 38, INK, 'left', 800);
        if (r.sub) text(r.sub, tx, y + 66, 27, INK2, 'left', 600);
        if (r.right != null) text(r.right, lx + lw - 56, y + rh / 2 - 3, 36, r.rightCol || INK, 'right', 900);
        if (r.check) { circ(lx + lw - 70, y + rh / 2 - 4, 20); ctx.fillStyle = GOOD; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke(); line(lx + lw - 80, y + rh / 2 - 4, lx + lw - 72, y + rh / 2 + 4, '#fff', 5); line(lx + lw - 72, y + rh / 2 + 4, lx + lw - 58, y + rh / 2 - 12, '#fff', 5); }
        if (r.tag) { font(24, 900); const tw = ctx.measureText(r.tag).width + 24; rr(lx + lw - 70 - tw - (r.right != null ? 200 : r.check ? 50 : 0), y + 26, tw, 36, 18); ctx.fillStyle = r.tagCol || '#ff6a8a'; ctx.fill(); text(r.tag, lx + lw - 70 - tw / 2 - (r.right != null ? 200 : r.check ? 50 : 0), y + 45, 24, '#fff', 'center', 900); }
        ctx.globalAlpha = 1;
      }
      ctx.restore();
      if (this.rows.length > vis) { const sh = (lh - 140) * vis / this.rows.length, sy = ly + 100 + (lh - 140 - sh) * (this.top / Math.max(1, this.rows.length - vis)); rr(lx + lw - 22, sy, 10, sh, 5); ctx.fillStyle = 'rgba(138,100,64,0.5)'; ctx.fill(); }
      // detail panel
      const dx = 1150, dy = 110, dw = 660, dh = 850, r = this.rows[this.sel];
      panel(dx, dy, dw, dh, { r: 44, fill: '#fffaf0' });
      if (r) {
        if (r.drawDetail) r.drawDetail(dx, dy, dw, dh, t);
        else {
          let yy = dy + 60;
          if (r.icon || r.iconFn) { ctx.save(); ctx.fillStyle = '#ffeccc'; circ(dx + dw / 2, dy + 200, 140); ctx.fill(); ctx.restore(); if (r.iconFn) r.iconFn(dx + dw / 2, dy + 200, 230, t); else drawIcon(r.icon, dx + dw / 2, dy + 200, 230, t); yy = dy + 380; }
          for (const l of wrapText(r.title || r.label, dw - 80, 50, 900)) { text(l, dx + dw / 2, yy, 50, INK, 'center', 900); yy += 60; }
          yy += 10;
          for (const para of r.detail || []) { for (const l of wrapText(para, dw - 90, 34, 600)) { if (yy > dy + dh - 40) break; text(l, dx + dw / 2, yy, 34, INK2, 'center', 600); yy += 44; } yy += 12; }
        }
      }
      hints(this.o.view ? [['B', 'Back']] : [['A', this.o.aLabel || 'Choose'], ['B', 'Back']], W / 2, H - 52, 'center');
    },
  });
}

// ---- big item cards ----
function banner(id, title, quote, first, art) {
  if (G.p) G.p.hold = art ? null : id;
  if (first) setTimeout(() => sfx('sparkle'), 200);
  return modal({
    kind: 'banner', id, title, quote, first, art,
    update() { if (this.t > 0.5 && (tap('A') || tap('B'))) { sfx('close'); if (G.p) G.p.hold = null; this.done(); } },
    draw(t) {
      const e = Math.min(1, this.t / 0.35), pop = 1 + Math.sin(e * Math.PI) * 0.18;
      dim(0.35 * e);
      const cx = W / 2, cy = 380;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.4); ctx.globalAlpha = 0.5 * e;
      for (let i = 0; i < 14; i++) { ctx.rotate(Math.PI / 7); ctx.fillStyle = i % 2 ? '#fff3b0' : '#ffd66a'; poly([0, 0, -50, -360, 50, -360]); ctx.fill(); }
      ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; circ(cx, cy, 160 * e); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#ffc860'; ctx.stroke();
      ctx.save(); ctx.translate(cx, cy + Math.sin(t * 3) * 8); ctx.scale(pop * e, pop * e); if (this.art) this.art(t); else drawIcon(this.id, 0, 0, 250, t); ctx.restore();
      if (this.first) { ctx.save(); ctx.translate(cx + 150, cy - 130); ctx.rotate(0.25); rr(-80, -32, 160, 64, 20); ctx.fillStyle = '#ff5a7a'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.stroke(); text('NEW!', 0, 2, 40, '#fff', 'center', 900); ctx.restore(); }
      const lines = wrapText(this.title, 1500, 66, 900);
      lines.forEach((l, k) => text(l, cx, 620 + k * 76, 66, '#fff', 'center', 900, OUT, 12));
      if (this.quote) { const ql = wrapText(this.quote, 1200, 40, 600), qy = 640 + lines.length * 76; panel(cx - 680, qy - 20, 1360, ql.length * 50 + 50, { r: 30, fill: '#fffaf0' }); ql.forEach((l, k) => text(l, cx, qy + 25 + k * 50, 40, INK, 'center', 600)); }
      if (this.t > 0.5) hints([['A', 'OK']], W / 2, H - 60, 'center');
    },
  });
}
function itemCard(id, title, textStr) { sfx('pickup'); return banner(id, title, textStr, false); }

// ---- letter view ----
function letterView(m) {
  sfx('letter');
  return modal({
    kind: 'letter', full: true, m,
    update() { if (this.t > 0.4 && (tap('A') || tap('B'))) { sfx('close'); this.done(); } },
    draw(t) {
      dim(0.55);
      const x = 360, y = 90, w = 1200, h = 860, e = Math.min(1, this.t / 0.25);
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-0.015); ctx.scale(0.9 + 0.1 * e, 0.9 + 0.1 * e); ctx.translate(-W / 2, -H / 2);
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; rr(x + 10, y + 14, w, h, 18); ctx.fill();
      rr(x, y, w, h, 18); ctx.fillStyle = '#fffdf4'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#d8b880'; ctx.stroke();
      ctx.save(); rr(x, y, w, h, 18); ctx.clip();
      ctx.fillStyle = '#ffe6ee'; ctx.fillRect(x, y, w, 70); ctx.fillStyle = '#ffb8cc';
      for (let k = 0; k < 14; k++) drawHeart(x + 50 + k * 86, y + 36, 14, k % 2 ? '#ffb8cc' : '#ffd0de');
      ctx.strokeStyle = '#d8e8f8'; ctx.lineWidth = 3;
      for (let yy = y + 200; yy < y + h - 60; yy += 62) { ctx.beginPath(); ctx.moveTo(x + 60, yy + 26); ctx.lineTo(x + w - 60, yy + 26); ctx.stroke(); }
      ctx.restore();
      text('Dear ' + S.name + ',', x + 80, y + 140, 46, '#5a4a7a', 'left', 800);
      const ls = wrapText(this.m.text, w - 180, 40, 600);
      ls.slice(0, 9).forEach((l, k) => text(l, x + 80, y + 216 + k * 62, 40, '#4a4a6a', 'left', 600));
      text('— ' + this.m.from, x + w - 90, y + h - 110, 44, '#5a4a7a', 'right', 800);
      if (this.m.att) { circ(x + 140, y + h - 110, 70); ctx.fillStyle = '#fff2c8'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#e8c070'; ctx.stroke(); drawIcon(this.m.att.id, x + 140, y + h - 110, 110, t); }
      ctx.restore();
      if (this.t > 0.4) hints([['A', 'Close']], W / 2, H - 50, 'center');
    },
  });
}

// ---- toasts ----
const TOAST_COL = { info: '#6a8ad0', task: '#4cb84c', stamp: '#e8884a', save: '#8a6ad0', tool: '#e0603c', mail: '#ff6a8a' };
function updateToasts(dt) { for (const q of G.toasts) q.t += dt; G.toasts = G.toasts.filter(q => q.t < q.life); }
function drawToasts() {
  let y = 70;
  for (const q of G.toasts) {
    const a = Math.min(1, q.t / 0.2, (q.life - q.t) / 0.4), slide = (1 - Math.min(1, q.t / 0.2)) * -40;
    const lines = wrapText(q.msg, 1000, 34, 800), w = Math.min(1100, Math.max(...lines.map(l => (font(34, 800), ctx.measureText(l).width))) + 110), h = lines.length * 42 + 34;
    ctx.save(); ctx.globalAlpha = a;
    const x = W / 2 - w / 2;
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; rr(x + 3, y + slide + 7, w, h, 26); ctx.fill();
    rr(x, y + slide, w, h, 26); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = TOAST_COL[q.kind] || EDGE; ctx.stroke();
    circ(x + 38, y + slide + h / 2, 15); ctx.fillStyle = TOAST_COL[q.kind] || EDGE; ctx.fill();
    lines.forEach((l, k) => text(l, x + 70, y + slide + 38 + k * 42, 34, INK, 'left', 800));
    ctx.restore();
    y += h + 14;
  }
}

// ---- HUD ----
function wxIcon(x, y, s, t) {
  const c = WX.cur, snow = WX.snow && c === 'rain';
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (c === 'sun' && !TM.night) { ctx.save(); ctx.rotate(t * 0.5); ctx.fillStyle = '#ffc23a'; for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); poly([-6, -24, 6, -24, 0, -36]); ctx.fill(); } ctx.restore(); circ(0, 0, 20); ctx.fillStyle = '#ffd84a'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke(); }
  else if (c === 'sun') { ctx.fillStyle = '#fff2a8'; ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.arc(10, -8, 18, 0, Math.PI * 2, true); ctx.fill('evenodd'); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke(); }
  else {
    ctx.fillStyle = c === 'rain' ? '#b8c4d4' : '#f4f8ff'; ctx.beginPath(); ctx.arc(-14, 4, 15, 0, 7); ctx.arc(4, -6, 19, 0, 7); ctx.arc(20, 6, 13, 0, 7); ctx.rect(-14, 4, 34, 15); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke();
    if (c === 'rain') for (let i = 0; i < 3; i++) { if (snow) { ctx.fillStyle = '#fff'; circ(-12 + i * 12, 30 + ((t * 20 + i * 7) % 10), 4); ctx.fill(); } else line(-12 + i * 12, 26, -16 + i * 12, 38, '#5aa0ff', 4); }
  }
  ctx.restore();
}
function drawHUD(t) {
  // clock
  const h12 = TM.hour % 12 === 0 ? 12 : TM.hour % 12, ap = TM.hour < 12 ? 'AM' : 'PM';
  const x = 34, y = 30;
  font(76, 900); const tw = ctx.measureText(h12 + ':' + String(TM.min).padStart(2, '0')).width;
  font(34, 900); const apw = ctx.measureText(ap).width;
  const wxX = x + 44 + tw + apw + 74, pw = Math.max(400, wxX - x + 74);
  panel(x, y, pw, 156, { r: 40, fill: TM.night ? '#e8e4f8' : PANEL });
  text(h12 + ':' + String(TM.min).padStart(2, '0'), x + 34, y + 62, 76, INK, 'left', 900);
  text(ap, x + 44 + tw, y + 74, 34, INK2, 'left', 900);
  text(WDAYS[TM.dwd].slice(0, 3) + ', ' + MON3[TM.dmonth - 1] + ' ' + TM.ddate, x + 34, y + 124, 36, INK2, 'left', 800);
  wxIcon(wxX, y + 70, 1.35, t);
  // acorns
  const s = fmt(S.acorns); font(48, 900); const aw = ctx.measureText(s).width + 120;
  panel(W - 34 - aw, y, aw, 90, { r: 45 });
  drawAcorn(W - 34 - aw + 52, y + 46, 1.5); text(s, W - 34 - 30, y + 48, 48, INK, 'right', 900);
  // equipped tool
  const tl = eqTool(), tx = 110, ty = H - 120;
  ctx.save(); circ(tx, ty, 72); ctx.fillStyle = 'rgba(255,250,236,0.92)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = EDGE; ctx.stroke();
  if (tl) { drawIcon(tl.id, tx, ty, 108, t); const u = (tl.uses == null ? IT[tl.id].dur : tl.uses) / IT[tl.id].dur; ctx.lineWidth = 8; ctx.strokeStyle = u > 0.3 ? '#5cc85c' : '#ff7a4a'; ctx.beginPath(); ctx.arc(tx, ty, 80, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * u); ctx.stroke(); }
  else text('no tool', tx, ty, 26, INK2, 'center', 800);
  ctx.restore();
  glyph('LB', tx - 22, ty - 102, 22); glyph('RB', tx + 52, ty - 102, 22);
  // action hints
  const list = [];
  if (G.p.sit) list.push(['B', G.p.sit.lie ? 'Get up' : 'Stand up']);
  else if (G.p.dive) list.push(['A', 'Diving...']);
  else { const tg = G.trans ? null : aTarget(); if (tg) list.push(['A', tg.label]); const xl = xLabel(); if (xl) list.push(['X', xl]); }
  list.push(['Y', 'Pockets'], ['LT', 'Cove Pad']);
  hints(list, W - 40, H - 54, 'right');
  if (S.swollen) text('Ouch! Puffy face... (eat medicine)', W - 40, H - 120, 30, '#fff', 'right', 800, OUT, 6);
  // room name flash
  if (G.locT > 0) { const a = Math.min(1, G.locT, (3 - (3 - G.locT)) ); ctx.globalAlpha = clamp(G.locT, 0, 1); text(G.locName || '', W / 2, 200, 64, '#fff', 'center', 900, OUT, 12); ctx.globalAlpha = 1; }
}
