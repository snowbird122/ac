// ===== Furnishing: turn furniture, sit on chairs and sofas, lie in bed =====
// A placed piece may carry r: 0 faces down (front), 1 faces left, 2 faces up (back), 3 faces right.

const SEAT_SH = { chair: 1, armchair: 1, sofa: 1, bench: 1, stump: 1, cushion: 1, beanbag: 1 };
// pieces that look the same from every side
const ROUND_SH = { lamp: 1, lantern: 1, mushlamp: 1, starlamp: 1, plant: 1, rug: 1, rugRd: 1, vase: 1, crystal: 1, cactus: 1, bonsai: 1, pumpkin: 1,
  xmastree: 1, fountain: 1, hay: 1, leafpile: 1, campfire: 1, snowman: 1, gifts: 1, globe: 1, sunflower: 1, barrel: 1, crate: 1, tableRd: 1,
  stump: 1, cushion: 1, beanbag: 1, statue: 1, trophy: 1, books: 1, wand: 1, cornucopia: 1 };
// side view of long pieces: height, and how deep they are front to back
const SIDE_H = { tableSq: 70, desk: 70, dresser: 96, shelf: 100, bookshelf: 150, tv: 86, piano: 110, kitchen: 100, fireplace: 120, drums: 80, bathtub: 58 };
const SIDE_D = { tv: 26, shelf: 40, bookshelf: 46, fireplace: 56, dresser: 56, piano: 58, kitchen: 58 };
const FACE_DIR = [0, 2, 1, 3];   // which way you face when sitting on a piece turned r

function furnTurns(f) { return !!f && !f.floor && !ROUND_SH[f.sh]; }
function furnUse(f) { return !f ? null : f.sh === 'bed' ? 'lie' : SEAT_SH[f.sh] ? 'sit' : null; }
function fwh(id, r) { const f = IT[id]; if (!f) return [1, 1]; return (r & 1) ? [f.h, f.w] : [f.w, f.h]; }
function itemWH(it) { return fwh(it.id, it.r || 0); }

// ---------- drawing ----------
function gbox(x, w, g0, g1, h, top, front) { box3(x, g0 - h, w, h, g1 - g0, top, front); }
function mirrorAt(cx, fn) { ctx.save(); ctx.translate(cx, 0); ctx.scale(-1, 1); ctx.translate(-cx, 0); fn(); ctx.restore(); }
function furnShadow(cx, yb, fw, fh) { ctx.fillStyle = 'rgba(40,30,20,0.2)'; ell(cx, yb - 2, fw * 0.42, Math.min(18, fh * 0.25)); ctx.fill(); }

function drawFurnR(f, x, y, t, r) {
  r = (r || 0) & 3;
  if (!r || !furnTurns(f)) return drawFurn(f, x, y, t);
  const [w, h] = fwh(f.id, r), fw = w * TS, fh = h * TS, cx = x + fw / 2, yb = y + fh - 6;
  ctx.lineJoin = 'round';
  if (f.sh === 'bed') return bedArt(f, x, y, fw, fh, cx, yb, r);
  if (f.sh === 'chair' || f.sh === 'armchair' || f.sh === 'sofa' || f.sh === 'bench') return seatArt(f, x, y, fw, fh, cx, yb, r, t);
  if (r === 2) return backArt(f, x, y);
  if (f.w !== f.h) return sideBox(f, x, fw, fh, cx, yb, r);
  // a small piece seen from the side: narrower
  ctx.save(); ctx.translate(cx, 0); ctx.scale(r === 1 ? 0.8 : -0.8, 1); ctx.translate(-cx, 0); drawFurn(f, x, y, t); ctx.restore();
}

// back view: the piece's own outline, filled flat like the back of a cabinet
const BACKS = {};
function backArt(f, x, y) {
  let b = BACKS[f.id];
  if (!b) {
    const padX = 24, top = 280, cw = f.w * TS + padX * 2, chh = f.h * TS + top + 24;
    const art = mkCanvas(cw, chh), save = ctx;
    ctx = art.getContext('2d'); ctx.translate(padX, top);
    try { drawFurn(f, 0, 0, 0, true); } catch (e) { }
    ctx = save;
    const flat = col => { const c = mkCanvas(cw, chh), g = c.getContext('2d'); g.drawImage(art, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, cw, chh); return c; };
    const ol = flat(OUT), body = flat(shade(f.c, -0.14)), lit = flat(shade(f.c, 0.06));
    const comp = mkCanvas(cw, chh), g = comp.getContext('2d');
    for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3], [-2, -2], [2, -2], [-2, 2], [2, 2]]) g.drawImage(ol, dx, dy);
    g.drawImage(body, 0, 0);
    g.save(); g.beginPath(); g.rect(0, 0, cw, top - 40); g.clip(); g.drawImage(lit, 0, 0); g.restore();
    b = BACKS[f.id] = { c: comp, padX, top };
  }
  furnShadow(x + f.w * TS / 2, y + f.h * TS - 6, f.w * TS, f.h * TS);
  ctx.drawImage(b.c, x - b.padX, y - b.top);
}

// a long piece turned sideways: a box seen end-on
function sideBox(f, x, fw, fh, cx, yb, r) {
  const c = f.c, H = SIDE_H[f.sh] || 90, g0 = yb - fh + 30, th = SIDE_D[f.sh] || fw - 16;
  furnShadow(cx, yb, fw, fh);
  const bx = r === 1 ? x + fw - 8 - th : x + 8;   // stands against its back wall side
  if (f.sh === 'tableSq' || f.sh === 'desk') {
    legsAt(x + 18, x + fw - 18, yb, H - 12, shade(c, -0.2));
    box3(x + 4, g0 - H, fw - 8, 14, yb - g0, c, shade(c, -0.25));
    if (f.sh === 'desk') { ctx.fillStyle = OUT; rr(cx - 12, g0 - H - 12, 24, 30, 4); ctx.fill(); ctx.fillStyle = '#ffd860'; rr(cx - 8, g0 - H - 8, 16, 22, 3); ctx.fill(); }
    return;
  }
  if (f.sh === 'bathtub') {
    gbox(x + 6, fw - 12, g0, yb, H, '#ffffff', shade(c, -0.05));
    ctx.fillStyle = '#8ad0f0'; rr(x + 16, g0 - H + 8, fw - 32, yb - g0 - 16, 12); ctx.fill();
    return;
  }
  gbox(bx, th, g0, yb, H, shade(c, 0.12), c);
  // a seam or two down the side so it reads as furniture
  ctx.strokeStyle = shade(c, -0.25); ctx.lineWidth = 3;
  const fy0 = yb - H + 6; line(bx + 6, fy0 + (H - 6) * 0.45, bx + th - 6, fy0 + (H - 6) * 0.45, shade(c, -0.25), 3);
  if (f.sh === 'tv') { ctx.fillStyle = OUT; rr(bx + th / 2 - 5, yb - 26, 10, 22, 3); ctx.fill(); }
}

function seatArt(f, x, y, fw, fh, cx, yb, r, t) {
  const c = f.c, c2 = f.c2 || shade(c, 0.2), sh = f.sh;
  if (r === 2) {
    if (sh === 'bench') return drawFurn(f, x, y, t);
    furnShadow(cx, yb, fw, fh);
    if (sh === 'chair') {
      legsAt(x + 16, x + fw - 16, yb, 28, shade(c, -0.25));
      blk(x + 10, yb, fw - 20, 40, 22, c2, shade(c, -0.25));
      ctx.fillStyle = OUT; rr(x + 12, yb - 104, fw - 24, 80, 10); ctx.fill();
      ctx.fillStyle = shade(c, -0.12); rr(x + 16, yb - 100, fw - 32, 72, 8); ctx.fill();
      ctx.fillStyle = shade(c, 0.08); rr(x + 16, yb - 100, fw - 32, 14, 7); ctx.fill();
      return;
    }
    ctx.fillStyle = OUT; rr(x + 2, yb - 92, fw - 4, 90, 18); ctx.fill();
    ctx.fillStyle = shade(c, -0.16); rr(x + 6, yb - 88, fw - 12, 82, 16); ctx.fill();
    ctx.fillStyle = shade(c, 0.04); rr(x + 10, yb - 86, fw - 20, 22, 10); ctx.fill();
    if (sh === 'sofa') line(cx, yb - 62, cx, yb - 12, shade(c, -0.3), 3);
    return;
  }
  const draw = () => {
    furnShadow(cx, yb, fw, fh);
    const g0 = yb - fh + 34;
    if (sh === 'chair') {
      legsAt(x + 18, x + fw - 18, yb, 28, shade(c, -0.25));
      blk(x + 10, yb, fw - 20, 40, 22, c2, shade(c, -0.25));
      ctx.fillStyle = OUT; rr(x + 10, yb - 104, 20, 76, 9); ctx.fill();
      ctx.fillStyle = c; rr(x + 13, yb - 101, 14, 70, 7); ctx.fill();
      return;
    }
    if (sh === 'bench') {
      legsAt(x + 18, x + fw - 18, yb, 26, shade(c, -0.25));
      gbox(x + 10, fw - 26, g0, yb, 34, c2, shade(c, -0.2));
      gbox(x + 8, 16, g0, yb, 80, c, shade(c, -0.2));
      return;
    }
    // armchair and sofa: arm at the far end, the seat, the back, then the near arm
    gbox(x + 8, fw - 14, g0, g0 + 18, 62, c, shade(c, -0.2));
    gbox(x + 26, fw - 34, g0, yb, 44, c2, shade(c, -0.15));
    if (sh === 'sofa') line(x + 30, g0 - 44 + (yb - g0) / 2, x + fw - 12, g0 - 44 + (yb - g0) / 2, shade(c2, -0.2), 3);
    gbox(x + 6, 24, g0, yb, 92, c, shade(c, -0.2));
    gbox(x + 8, fw - 14, yb - 18, yb, 62, c, shade(c, -0.2));
  };
  // drawn facing right (back on the left); mirror it to face left
  if (r === 1) mirrorAt(cx, draw); else draw();
}

function bedArt(f, x, y, fw, fh, cx, yb, r) {
  const c = f.c, c2 = f.c2, g0 = y + 26;
  furnShadow(cx, yb, fw, fh);
  if (r === 2) {
    gbox(x + 8, fw - 16, g0, yb, 34, '#ffffff', shade(c, -0.2));
    ctx.fillStyle = OUT; rr(x + 8, g0 - 36, fw - 16, yb - g0 - 30, 12); ctx.fill();
    ctx.fillStyle = c2; rr(x + 11, g0 - 33, fw - 22, yb - g0 - 36, 10); ctx.fill();
    ctx.fillStyle = shade(c2, 0.15); rr(x + 11, yb - 96, fw - 22, 14, 7); ctx.fill();
    ctx.fillStyle = OUT; rr(x + 20, yb - 84, fw - 40, 32, 14); ctx.fill(); ctx.fillStyle = '#ffffff'; rr(x + 23, yb - 81, fw - 46, 26, 12); ctx.fill();
    gbox(x + 2, fw - 4, yb - 16, yb, 50, shade(c, 0.12), c);
    return;
  }
  const draw = () => {   // drawn with the headboard on the right (faces left)
    gbox(x + 6, fw - 30, g0, yb, 34, '#ffffff', shade(c, -0.2));
    ctx.fillStyle = OUT; rr(x + 6, g0 - 36, (fw - 30) * 0.66, yb - g0 + 4, 12); ctx.fill();
    ctx.fillStyle = c2; rr(x + 9, g0 - 33, (fw - 30) * 0.66 - 6, yb - g0 - 2, 10); ctx.fill();
    ctx.fillStyle = shade(c2, 0.15); rr(x + (fw - 30) * 0.66 - 14, g0 - 33, 12, yb - g0 - 2, 6); ctx.fill();
    ctx.fillStyle = OUT; rr(x + fw - 66, g0 - 24, 36, yb - g0 - 30, 14); ctx.fill(); ctx.fillStyle = '#ffffff'; rr(x + fw - 63, g0 - 21, 30, yb - g0 - 36, 12); ctx.fill();
    gbox(x + fw - 26, 20, g0 - 8, yb, 92, shade(c, 0.12), c);
  };
  if (r === 3) mirrorAt(cx, draw); else draw();
}

// ---------- sitting and lying ----------
function sitOn(it, tx, ty, out) {
  const f = IT[it.id], use = furnUse(f); if (!use) return false;
  const p = G.p, r = it.r || 0, [w, h] = itemWH(it), x = it.x * TS, y = it.y * TS, fw = w * TS, fh = h * TS;
  const key = out ? y + 60 : (it.y + h) * TS - 4;
  p.walk = -1; p.act = null;
  const back = { x: p.x, y: p.y };
  if (use === 'lie') {
    let hx = x + fw / 2, hy = y + 24, ang = 0;
    if (r === 2) { hy = y + fh - 62; ang = Math.PI; }
    if (r === 1) { hx = x + fw - 40; hy = y + fh / 2 - 10; ang = Math.PI / 2; }
    if (r === 3) { hx = x + 40; hy = y + fh / 2 - 10; ang = -Math.PI / 2; }
    p.sit = { x: back.x, y: back.y, lie: true, hx, hy, ang, sc: r & 1 ? 0.7 : 0.82, bl: r === 2 ? 112 : 150, col: f.c2 || '#ffffff', z: key + 1, t0: G.t };
    p.x = x + fw / 2; p.y = y + fh * 0.6; p.dir = 0;
    sfx('hop'); stat('lie');
    return true;
  }
  tx = clamp(tx, it.x, it.x + w - 1); ty = clamp(ty, it.y, it.y + h - 1);
  const sx = (tx + 0.5 + (r === 1 ? 0.08 : r === 3 ? -0.08 : 0)) * TS, sy = (ty + (r === 2 ? 0.55 : 0.72)) * TS;
  p.sit = { x: back.x, y: back.y, z: r === 2 ? key - 1 : key + 1 };
  if (f.sh === 'stump' || f.sh === 'cushion' || f.sh === 'beanbag') p.sit.z = key + 1;
  p.x = sx; p.y = sy; p.dir = FACE_DIR[r];
  sfx('hop'); stat('sit');
  return true;
}
function playerZ() { return G.p.sit && G.p.sit.z != null ? G.p.sit.z : G.p.y; }
function drawLying(t) {
  const p = G.p, s = p.sit, bl = s.bl || 150;
  ctx.save(); ctx.translate(s.hx, s.hy); ctx.rotate(s.ang); ctx.scale(s.sc || 0.82, s.sc || 0.82);
  ctx.save(); ctx.beginPath(); ctx.rect(-90, -200, 180, 200 + bl - 20); ctx.clip();
  drawChar(playerChar(), 0, 128, 0, { t: 0, walk: -1, blink: true });
  ctx.restore();
  // the blanket, tucked up to the chin
  ctx.fillStyle = OUT; rr(-54, 66, 108, bl - 62, 20); ctx.fill();
  ctx.fillStyle = s.col; rr(-50, 70, 100, bl - 70, 17); ctx.fill();
  ctx.fillStyle = shade(s.col, 0.18); rr(-50, 70, 100, 20, 10); ctx.fill();
  ctx.fillStyle = shade(s.col, -0.12); rr(-50, bl - 20, 100, 20, 10); ctx.fill();
  ctx.restore();
  const k = G.t - (s.t0 || 0);
  if (k > 2.5) for (let i = 0; i < 3; i++) {
    const ph = ((k * 0.5) + i / 3) % 1;
    ctx.globalAlpha = Math.sin(ph * Math.PI);
    text('z', s.hx + 40 + ph * 40 + i * 6, s.hy - 40 - ph * 90, 34 + i * 6, '#ffffff', 'center', 900);
  }
  ctx.globalAlpha = 1;
}

// ---------- turning ----------
function turnSpot(it, r) {
  // the turned piece keeps its corner if it fits; otherwise try a nearby spot
  const id = it.id;
  for (const [dx, dy] of [[0, 0], [-1, 0], [0, -1], [-1, -1], [1, 0], [0, 1]]) {
    const pl = { id, x: it.x + dx, y: it.y + dy, item: it, r };
    if (placeOk(pl)) return pl;
  }
  return null;
}
function turnItem(it) {
  const r = ((it.r || 0) + 1) & 3, pl = turnSpot(it, r);
  if (!pl) { sfx('error'); toast('There isn\'t room to turn it here.', 'info'); return false; }
  it.x = pl.x; it.y = pl.y; it.r = r;
  sfx('thud'); afterDecor();
  return true;
}
function turnOutdoor(o) { o.r = ((o.r || 0) + 1) & 3; sfx('thud'); }
