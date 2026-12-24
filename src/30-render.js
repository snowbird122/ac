// ===== Render: terrain chunks, water, world objects, buildings, lighting, weather =====
const PALS = {
  spring: { g: '#88d05e', g2: '#76bd4e', gh: '#a6e27e', lf: '#5ab24c', lf2: '#3f9142', lfh: '#8cd66c', bank: '#9c7a4e', speck: ['#ffffff', '#ffd0e0', '#ffe680'] },
  summer: { g: '#70c150', g2: '#5faf44', gh: '#90d66c', lf: '#42a046', lf2: '#2f8339', lfh: '#70c75c', bank: '#957248', speck: ['#ffffff', '#ffe680'] },
  early: { g: '#8ec456', g2: '#7db348', gh: '#aad46e', lf: '#76ac42', lf2: '#568d36', lfh: '#a6d05c', bank: '#957248', speck: ['#ffe680'] },
  fall: { g: '#a6bf5a', g2: '#95ad4c', gh: '#bdd072', lf: '#e4902f', lf2: '#c4642a', lfh: '#f8bb4e', bank: '#8f6c44', speck: ['#f0a030', '#e06020', '#d84a28'] },
  late: { g: '#97aa62', g2: '#879a54', gh: '#abbd76', lf: '#b07a3c', lf2: '#8a5c30', lfh: '#cc9c52', bank: '#8a6a46', speck: ['#c08040'] },
  snow: { g: '#eef5fb', g2: '#dce8f3', gh: '#ffffff', lf: '#4f8c5c', lf2: '#3a6e48', lfh: '#6aa474', bank: '#8a8fa6', speck: [], snow: true },
};
PALS.bloom = PALS.spring;
let PAL = PALS.summer, FOL = 'summer';
const SANDC = '#f3dda3', WETSAND = '#d8bb7e', SEA1 = '#74d9d8', SEA2 = '#42b5d0', SEA3 = '#2b87be', RIVERC = '#5cc4df', PONDC = '#4cbad6', OUT = '#3b2a22';
const PINE = { lf: '#3d8a58', lf2: '#2c6a44', lfh: '#5aa872' };

function rrc(x, y, w, h, tl, tr, br, bl) {
  ctx.beginPath(); ctx.moveTo(x + tl, y); ctx.lineTo(x + w - tr, y); if (tr) ctx.arcTo(x + w, y, x + w, y + tr, tr); else ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + h - br); if (br) ctx.arcTo(x + w, y + h, x + w - br, y + h, br); else ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + bl, y + h); if (bl) ctx.arcTo(x, y + h, x, y + h - bl, bl); else ctx.lineTo(x, y + h);
  ctx.lineTo(x, y + tl); if (tl) ctx.arcTo(x, y, x + tl, y, tl); else ctx.lineTo(x, y); ctx.closePath();
}
function fillet(px, py, r, corner) {
  ctx.beginPath();
  if (corner === 0) { ctx.moveTo(px, py); ctx.lineTo(px + r, py); ctx.arc(px + r, py + r, r, -Math.PI / 2, Math.PI, true); }
  else if (corner === 1) { ctx.moveTo(px, py); ctx.lineTo(px, py + r); ctx.arc(px - r, py + r, r, 0, -Math.PI / 2, true); }
  else if (corner === 2) { ctx.moveTo(px, py); ctx.lineTo(px - r, py); ctx.arc(px - r, py - r, r, Math.PI / 2, 0, true); }
  else { ctx.moveTo(px, py); ctx.lineTo(px, py - r); ctx.arc(px + r, py - r, r, Math.PI, Math.PI / 2, true); }
  ctx.closePath(); ctx.fill();
}
// draw a rounded union of the tiles for which member(x,y) is true
function blobLayer(x0, y0, x1, y1, member, color, r, dy) {
  ctx.fillStyle = color; dy = dy || 0;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const L = member(x - 1, y), R = member(x + 1, y), U = member(x, y - 1), D = member(x, y + 1);
    const px = x * TS, py = y * TS + dy;
    if (member(x, y)) { rrc(px - 0.5, py - 0.5, TS + 1, TS + 1, !L && !U ? r : 0, !R && !U ? r : 0, !R && !D ? r : 0, !L && !D ? r : 0); ctx.fill(); }
    else {
      if (L && U) fillet(px, py, r, 0);
      if (R && U) fillet(px + TS, py, r, 1);
      if (R && D) fillet(px + TS, py + TS, r, 2);
      if (L && D) fillet(px, py + TS, r, 3);
    }
  }
}
function seaCol(x, y) { const d = clamp((y - shoreY(x) + 0.3) / 6, 0, 1); return d < 0.45 ? mix(SEA1, SEA2, d / 0.45) : mix(SEA2, SEA3, (d - 0.45) / 0.55); }
const isGrassish = (x, y) => { const t = ter(x, y); return t === T_GRASS || t === T_PATH || t === T_DIRT || t === T_FOREST || t === T_BRICK; };
const isLandish = (x, y) => { const t = ter(x, y); return !isWaterT(t) && t !== T_BRIDGE && t !== T_PIER; };

// ---- terrain chunk cache ----
const CHUNKS = new Map();
function chunkKey(cx, cy) { return cx + ',' + cy + ',' + FOL; }
function getChunk(cx, cy) {
  const k = chunkKey(cx, cy);
  let c = CHUNKS.get(k);
  if (c) { CHUNKS.delete(k); CHUNKS.set(k, c); return c; }
  c = renderChunk(cx, cy); CHUNKS.set(k, c);
  while (CHUNKS.size > 28) CHUNKS.delete(CHUNKS.keys().next().value);
  return c;
}
function renderChunk(cx, cy) {
  const c = mkCanvas(CH * TS, CH * TS), save = ctx;
  ctx = c.getContext('2d');
  ctx.translate(-cx * CH * TS, -cy * CH * TS);
  const x0 = cx * CH - 1, y0 = cy * CH - 1, x1 = x0 + CH + 1, y1 = y0 + CH + 1;
  // water base
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const t = ter(x, y);
    if (t === T_SEA || t === T_PIER) { for (let s = 0; s < 4; s++) { const sx = s & 1, sy = s >> 1; ctx.fillStyle = seaCol(x + sx * 0.5, y + sy * 0.5); ctx.fillRect(x * TS + sx * TS / 2, y * TS + sy * TS / 2, TS / 2 + 1, TS / 2 + 1); } }
    else { ctx.fillStyle = t === T_POND ? PONDC : RIVERC; ctx.fillRect(x * TS, y * TS, TS + 1, TS + 1); }
  }
  // river / pond depth: darker centre
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const t = ter(x, y); if (t !== T_RIVER && t !== T_POND) continue;
    let n = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (isWater(x + dx, y + dy) || ter(x + dx, y + dy) === T_BRIDGE) n++;
    if (n === 4) { ctx.fillStyle = 'rgba(20,90,150,0.18)'; ctx.fillRect(x * TS, y * TS, TS, TS); }
  }
  // sand (with wet band at the bottom)
  blobLayer(x0, y0, x1, y1, isLandish, WETSAND, 26, 0);
  blobLayer(x0, y0, x1, y1, isLandish, SANDC, 26, -8);
  // sand speckle
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (ter(x, y) === T_SAND) {
    for (let i = 0; i < 5; i++) { const h = hash2(x * 7 + i, y * 13, 3); ctx.fillStyle = i % 2 ? 'rgba(190,150,90,0.35)' : 'rgba(255,255,240,0.6)'; circ(x * TS + hash2(x, y, i) * TS, y * TS + hash2(y, x, i + 9) * TS - 6, 2 + h * 2); ctx.fill(); }
  }
  // grass (with earthy bank showing below)
  blobLayer(x0, y0, x1, y1, isGrassish, PAL.bank, 30, 4);
  blobLayer(x0, y0, x1, y1, isGrassish, shade(PAL.bank, -0.18), 30, 12);
  blobLayer(x0, y0, x1, y1, isGrassish, PAL.bank, 30, 4);
  blobLayer(x0, y0, x1, y1, isGrassish, PAL.g, 30, -8);
  // grass shading patches + tufts
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const t = ter(x, y); if (t !== T_GRASS) continue;
    const px = x * TS, py = y * TS - 8, h = hash2(x, y, 11);
    if (h < 0.35) { ctx.fillStyle = rgba(PAL.g2, 0.55); ell(px + TS * hash2(x, y, 2), py + TS * hash2(x, y, 3), 24 + 14 * h, 14 + 8 * h); ctx.fill(); }
    if (h > 0.8) { ctx.fillStyle = rgba(PAL.gh, 0.5); ell(px + TS * hash2(x, y, 4), py + TS * hash2(x, y, 5), 18, 10); ctx.fill(); }
    const nt = 1 + Math.floor(hash2(x, y, 6) * 3);
    for (let i = 0; i < nt; i++) {
      const tx = px + 10 + hash2(x, y, 20 + i) * (TS - 20), ty = py + 14 + hash2(x, y, 30 + i) * (TS - 22);
      ctx.strokeStyle = PAL.snow ? 'rgba(160,180,205,0.55)' : PAL.g2; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(tx - 6, ty - 7); ctx.lineTo(tx - 2, ty + 2); ctx.lineTo(tx + 1, ty - 9); ctx.moveTo(tx + 1, ty - 9); ctx.lineTo(tx + 3, ty + 2); ctx.lineTo(tx + 8, ty - 6); ctx.stroke();
    }
    const sp = PAL.speck; if (sp.length && hash2(x, y, 40) < 0.22) { ctx.fillStyle = pick(sp, () => hash2(x, y, 41)); for (let i = 0; i < 3; i++) { circ(px + hash2(x, y, 50 + i) * TS, py + hash2(x, y, 60 + i) * TS, 3); ctx.fill(); } }
    if (PAL.snow && hash2(x, y, 70) < 0.3) { ctx.fillStyle = '#ffffff'; circ(px + hash2(x, y, 71) * TS, py + hash2(x, y, 72) * TS, 2.5); ctx.fill(); }
  }
  // plaza stone
  const isPath = (x, y) => ter(x, y) === T_PATH;
  blobLayer(x0, y0, x1, y1, isPath, '#b9a98c', 24, -2);
  blobLayer(x0, y0, x1, y1, isPath, PAL.snow ? '#e6e6ea' : '#dccfb2', 24, -8);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (isPath(x, y)) {
    for (let s = 0; s < 4; s++) {
      const sx = x * TS + (s & 1) * 36 + 3 + ((y & 1) ? 10 : 0) * ((s & 1) ? -1 : 1), sy = y * TS - 8 + (s >> 1) * 36 + 3;
      if (!isPath(Math.floor((sx + 15) / TS), Math.floor((sy + 22) / TS))) continue;
      ctx.fillStyle = shade(PAL.snow ? '#e6e6ea' : '#dccfb2', (hash2(x * 2 + s, y, 8) - 0.5) * 0.12); rr(sx, sy, 30, 30, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(120,100,70,0.25)'; ctx.lineWidth = 2; ctx.stroke();
    }
  }
  brickLayer(x0, y0, x1, y1);
  // dirt paths
  const isDirt = (x, y) => ter(x, y) === T_DIRT;
  blobLayer(x0, y0, x1, y1, isDirt, PAL.snow ? '#d6d9e2' : '#c69c66', 30, -8);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (isDirt(x, y)) for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(120,85,50,0.3)'; circ(x * TS + hash2(x, y, 80 + i) * TS, y * TS - 8 + hash2(x, y, 90 + i) * TS, 2 + hash2(x, y, i) * 2.5); ctx.fill(); }
  // bridges
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const t = ter(x, y), px = x * TS, py = y * TS;
    if (t === T_BRIDGE) {
      const top = ter(x, y - 1) !== T_BRIDGE, bot = ter(x, y + 1) !== T_BRIDGE;
      ctx.fillStyle = 'rgba(0,40,80,0.25)'; ctx.fillRect(px, py + 10, TS, TS);
      for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? '#c08a52' : '#b27c46'; ctx.fillRect(px + i * 18, py - (top ? 10 : 0), 17, TS + (top ? 10 : 0)); }
      ctx.fillStyle = 'rgba(80,50,20,0.35)'; for (let i = 0; i < 4; i++) ctx.fillRect(px + i * 18 + 16, py - (top ? 10 : 0), 2, TS + (top ? 10 : 0));
      if (top) { ctx.fillStyle = '#7a5230'; ctx.fillRect(px, py - 20, TS + 1, 10); if (x % 2 === 0) { rr(px + 30, py - 40, 12, 30, 4); ctx.fill(); } }
      if (bot) { ctx.fillStyle = '#7a5230'; ctx.fillRect(px, py + TS - 8, TS + 1, 12); ctx.fillStyle = '#5a3a20'; ctx.fillRect(px, py + TS + 4, TS + 1, 4); }
    } else if (t === T_PIER) {
      const bot = ter(x, y + 1) !== T_PIER;
      ctx.fillStyle = 'rgba(0,40,80,0.25)'; ctx.fillRect(px + 6, py + 8, TS, TS);
      for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? '#c49058' : '#b58048'; ctx.fillRect(px, py + i * 18, TS + 1, 17); }
      if (ter(x - 1, y) !== T_PIER) { ctx.fillStyle = '#6a4626'; rr(px - 4, py + 10, 12, 30, 4); ctx.fill(); }
      if (ter(x + 1, y) !== T_PIER) { ctx.fillStyle = '#6a4626'; rr(px + TS - 8, py + 10, 12, 30, 4); ctx.fill(); }
      if (bot) { ctx.fillStyle = '#7a5230'; ctx.fillRect(px, py + TS - 4, TS + 1, 10); }
    } else if (t === T_ROCK) {
      const h = hash2(x, y, 5);
      ctx.fillStyle = 'rgba(60,50,30,0.25)'; ell(px + 36, py + 60, 36, 12); ctx.fill();
      ctx.fillStyle = '#8f8a86'; ell(px + 36, py + 34, 36 + h * 4, 30); ctx.fill(); ctx.strokeStyle = '#4e4846'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#b0aba6'; ell(px + 28, py + 24, 20, 14); ctx.fill();
      ctx.fillStyle = '#d0ccc8'; ell(px + 22, py + 18, 8, 5); ctx.fill();
    }
  }
  // forest canopy (dense border trees)
  for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
    if (ter(x, y) !== T_FOREST) continue;
    const h = hash2(x, y, 99), px = x * TS + 36 + (h - 0.5) * 20, py = y * TS + 20 + (hash2(x, y, 98) - 0.5) * 16;
    const pine = hash2(x, y, 97) < 0.45, col = pine ? PINE : PAL;
    const r = 46 + h * 12;
    if (pine) { ctx.fillStyle = col.lf2; poly([px, py - r * 1.25, px + r * 0.95, py + r * 0.55, px - r * 0.95, py + r * 0.55]); ctx.fill(); ctx.fillStyle = col.lf; poly([px - 4, py - r * 1.2, px + r * 0.6, py + r * 0.3, px - r * 0.85, py + r * 0.35]); ctx.fill(); if (PAL.snow) { ctx.fillStyle = '#fff'; poly([px, py - r * 1.25, px + r * 0.35, py - r * 0.5, px - r * 0.38, py - r * 0.48]); ctx.fill(); } }
    else { ctx.fillStyle = col.lf2; circ(px, py, r); ctx.fill(); ctx.fillStyle = col.lf; circ(px - 6, py - 8, r - 8); ctx.fill(); ctx.fillStyle = col.lfh; circ(px - 16, py - 20, r * 0.4); ctx.fill(); if (PAL.snow) { ctx.fillStyle = '#fff'; ell(px - 6, py - r + 14, r * 0.7, 12); ctx.fill(); } }
  }
  ctx = save; return c;
}
function invalidateChunks() { CHUNKS.clear(); }

// ---- water animation overlay ----
function drawWaterFX(tx0, ty0, tx1, ty1, t) {
  for (let y = ty0; y <= ty1; y++) for (let x = tx0; x <= tx1; x++) {
    const tt = ter(x, y); if (!isWaterT(tt)) continue;
    const px = x * TS, py = y * TS, h = hash2(x, y, 17);
    if (tt === T_SEA) {
      const ph = (t * 0.35 + h * 7) % 3;
      if (ph < 1) { ctx.strokeStyle = `rgba(255,255,255,${0.35 * Math.sin(ph * Math.PI)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(px + h * 50 + 10, py + 30 + ph * 6, 14, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
      if (isLandish(x, y - 1) && ter(x, y - 1) !== T_PIER) {
        const o = Math.sin(t * 1.3 + x * 0.55) * 6;
        ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(px - 2, py + 4 + o + Math.sin(x) * 2); ctx.quadraticCurveTo(px + 36, py + 10 + o, px + TS + 2, py + 4 + o + Math.sin(x + 1) * 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(px + 4, py + 20 + o * 1.4); ctx.quadraticCurveTo(px + 36, py + 25 + o * 1.4, px + TS - 4, py + 20 + o * 1.4); ctx.stroke();
      }
    } else if (tt === T_RIVER) {
      for (let i = 0; i < 2; i++) {
        const oy = ((t * 46 + hash2(x, y, i) * TS) % TS), ox = 12 + hash2(x, y, i + 5) * 48;
        ctx.strokeStyle = 'rgba(255,255,255,0.32)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(px + ox, py + oy); ctx.lineTo(px + ox + 2, py + oy + 14); ctx.stroke();
      }
      if (y <= 4 && ter(x, y - 1) !== T_RIVER || y <= 2) {
        for (let i = 0; i < 5; i++) { const oy = (t * 260 + i * 37 + h * 80) % TS; ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(px + 6 + i * 13, py + oy - 10, 5, 20); }
      }
      if (ter(x, y - 1) === T_FOREST || y === 3) { ctx.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 4; i++) { circ(px + 10 + i * 18, py + TS + Math.sin(t * 6 + i) * 4, 10); ctx.fill(); } }
    } else {
      const ph = (t * 0.5 + h * 5) % 4;
      if (ph < 1.5 && h < 0.4) { ctx.strokeStyle = `rgba(255,255,255,${0.4 * (1 - ph / 1.5)})`; ctx.lineWidth = 2; ell(px + 36, py + 36, 6 + ph * 16, (6 + ph * 16) * 0.5); ctx.stroke(); }
    }
    if (h > 0.85) { const s = (Math.sin(t * 3 + h * 40) + 1) / 2; ctx.fillStyle = `rgba(255,255,255,${s * 0.8})`; poly([px + 40, py + 30 - 6 * s, px + 43, py + 33, px + 40, py + 36 + 6 * s, px + 37, py + 33]); ctx.fill(); }
  }
}

// ---- tree sprites ----
const TREE_SPR = {};
function canopyBlobs(blobs, c1, c2, ch, snow) {
  ctx.fillStyle = OUT; for (const [x, y, r] of blobs) { circ(x, y, r + 4); ctx.fill(); }
  ctx.fillStyle = c2; for (const [x, y, r] of blobs) { circ(x, y, r); ctx.fill(); }
  ctx.fillStyle = c1; for (const [x, y, r] of blobs) { circ(x - 3, y - 6, r - 5); ctx.fill(); }
  ctx.fillStyle = ch; for (const [x, y, r] of blobs) { circ(x - r * 0.35, y - r * 0.4, r * 0.32); ctx.fill(); }
  if (snow) { ctx.fillStyle = '#ffffff'; for (const [x, y, r] of blobs) if (y < blobs[0][1] + 10) { ell(x - 2, y - r * 0.62, r * 0.72, r * 0.3); ctx.fill(); } }
}
function treeColors(kind) {
  const p = PAL;
  if (kind === 'pine') return [PINE.lf, PINE.lf2, PINE.lfh];
  if (kind === 'palm') return ['#58b04a', '#3a8c3a', '#86d066'];
  if (kind === 'cherry') { if (FOL === 'bloom') return ['#ffb8d0', '#f08cb0', '#ffe0ec']; if (FOL === 'fall' || FOL === 'late') return ['#e46a3a', '#b84a2a', '#f8a060']; }
  if (kind === 'maple' && (FOL === 'fall' || FOL === 'early' || FOL === 'late')) return FOL === 'early' ? ['#d8a03a', '#b8782c', '#f0c860'] : ['#e2452a', '#b02e22', '#f88a50'];
  if (kind === 'fruit' && (FOL === 'fall' || FOL === 'late')) return ['#c8b046', '#9c8a34', '#e0d070'];
  return [p.lf, p.lf2, p.lfh];
}
function treeSprite(kind, st) {
  const key = kind + st + FOL; if (TREE_SPR[key]) return TREE_SPR[key];
  const c = mkCanvas(220, 280), save = ctx; ctx = c.getContext('2d'); ctx.translate(110, 262);
  const sc = st >= 4 ? 1 : st === 3 ? 0.78 : st === 2 ? 0.55 : 0.35;
  ctx.scale(sc, sc);
  const [c1, c2, ch] = treeColors(kind), snow = PAL.snow;
  if (st <= 0) {
    ctx.scale(1 / sc, 1 / sc); ctx.fillStyle = '#7a5a3a'; ell(0, -4, 14, 6); ctx.fill();
    line(0, -4, 0, -26, '#4a8a3a', 5); ctx.fillStyle = '#6ac050'; ell(-9, -28, 10, 6, -0.5); ctx.fill(); ell(9, -30, 10, 6, 0.5); ctx.fill();
  } else if (kind === 'palm') {
    ctx.strokeStyle = OUT; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(18, -80, 6, -168); ctx.stroke();
    ctx.strokeStyle = '#a87a4a'; ctx.lineWidth = 19; ctx.stroke();
    for (let i = 0; i < 8; i++) { const yy = -14 - i * 20, xx = Math.sin(i * 0.4) * 12 + 8 * (i / 8); line(xx - 9, yy, xx + 9, yy - 4, '#8a5e34', 3); }
    const fr = [[-1, 0.2], [1, 0.2], [-0.7, -0.6], [0.7, -0.6], [0, -1], [-1, 0.9], [1, 0.9]];
    for (const [dx, dy] of fr) {
      const ang = Math.atan2(dy, dx); ctx.save(); ctx.translate(6, -170); ctx.rotate(ang);
      ctx.fillStyle = OUT; ell(48, 6, 54, 18, 0.15); ctx.fill(); ctx.fillStyle = c2; ell(48, 6, 50, 14, 0.15); ctx.fill(); ctx.fillStyle = c1; ell(46, 2, 44, 9, 0.15); ctx.fill();
      ctx.strokeStyle = shade(c2, -0.2); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(4, 2); ctx.lineTo(94, 12); ctx.stroke();
      if (snow) { ctx.fillStyle = '#fff'; ell(46, -2, 30, 5, 0.15); ctx.fill(); }
      ctx.restore();
    }
  } else if (kind === 'pine') {
    ctx.fillStyle = OUT; rr(-14, -46, 28, 50, 8); ctx.fill(); ctx.fillStyle = '#8a5a34'; rr(-10, -46, 20, 46, 6); ctx.fill();
    const tiers = [[-40, 76, 56], [-92, 62, 52], [-140, 46, 48], [-182, 28, 40]];
    for (const [y, w, h] of tiers) { ctx.fillStyle = OUT; rr(-w - 5, y - h - 4, 2 * w + 10, h + 9, 18); ctx.fill(); }
    for (const [y, w, h] of tiers) {
      ctx.fillStyle = c2; ctx.beginPath(); ctx.moveTo(0, y - h - 26); ctx.quadraticCurveTo(w * 0.4, y - h * 0.6, w, y); ctx.quadraticCurveTo(0, y + 10, -w, y); ctx.quadraticCurveTo(-w * 0.4, y - h * 0.6, 0, y - h - 26); ctx.fill();
      ctx.fillStyle = c1; ctx.beginPath(); ctx.moveTo(-3, y - h - 22); ctx.quadraticCurveTo(w * 0.2, y - h * 0.6, w * 0.55, y - 4); ctx.quadraticCurveTo(-w * 0.3, y + 2, -w + 8, y - 4); ctx.quadraticCurveTo(-w * 0.4, y - h * 0.6, -3, y - h - 22); ctx.fill();
      ctx.fillStyle = ch; ell(-w * 0.35, y - h * 0.35, w * 0.18, h * 0.16, -0.5); ctx.fill();
      if (snow) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(0, y - h - 24); ctx.quadraticCurveTo(w * 0.3, y - h * 0.5, w * 0.55, y - h * 0.3); ctx.quadraticCurveTo(0, y - h * 0.2, -w * 0.55, y - h * 0.3); ctx.quadraticCurveTo(-w * 0.3, y - h * 0.5, 0, y - h - 24); ctx.fill(); }
    }
  } else {
    // broadleaf: oak / fruit / maple / cherry
    ctx.fillStyle = OUT; rr(-17, -70, 34, 74, 10); ctx.fill();
    ctx.fillStyle = '#8f6038'; rr(-13, -70, 26, 70, 8); ctx.fill();
    ctx.fillStyle = '#a87448'; rr(-9, -64, 7, 58, 4); ctx.fill();
    ctx.fillStyle = OUT; ctx.beginPath(); ctx.moveTo(-26, 2); ctx.quadraticCurveTo(-16, -4, -12, -14); ctx.lineTo(12, -14); ctx.quadraticCurveTo(16, -4, 26, 2); ctx.closePath(); ctx.fill();
    const big = kind === 'oak' ? 1.06 : kind === 'maple' ? 1 : 0.94;
    let blobs = [[0, -160, 52], [-44, -128, 44], [44, -128, 44], [-20, -100, 40], [22, -100, 42], [0, -126, 50]];
    if (kind === 'maple') blobs = [[0, -168, 44], [-48, -136, 40], [48, -136, 40], [-28, -100, 38], [28, -100, 38], [0, -128, 50], [-20, -186, 28], [24, -184, 28]];
    if (kind === 'cherry') blobs = [[0, -150, 48], [-50, -122, 40], [50, -122, 40], [-22, -96, 36], [24, -96, 38], [0, -120, 46]];
    blobs = blobs.map(([x, y, r]) => [x * big, y * big, r * big]);
    blobs.sort((a, b) => a[1] - b[1]);
    canopyBlobs(blobs, c1, c2, ch, snow);
    if (kind === 'cherry' && FOL === 'bloom') { ctx.fillStyle = '#ffffff'; for (let i = 0; i < 26; i++) { circ((hash2(i, 1, 3) - 0.5) * 140, -90 - hash2(i, 2, 3) * 100, 3); ctx.fill(); } }
    else { ctx.fillStyle = rgba(c2, 0.6); for (let i = 0; i < 18; i++) { const a = hash2(i, 5, 7) * 6.28, d = hash2(i, 6, 7) * 50; ctx.beginPath(); ctx.arc(Math.cos(a) * d, -128 + Math.sin(a) * d * 0.8, 7, 0.2, Math.PI - 0.2); ctx.lineWidth = 3; ctx.strokeStyle = rgba(c2, 0.7); ctx.stroke(); } }
  }
  ctx = save;
  return (TREE_SPR[key] = { c, ox: 110, oy: 262 });
}
const FRUIT_POS = { fruit: [[-36, -122], [32, -130], [2, -96]], palm: [[-8, -158], [12, -156], [2, -146]] };

// ---- flower sprites ----
const FLOWER_SPR = {};
function flowerSprite(sp, col, st) {
  const key = sp + col + st + (PAL.snow ? 's' : ''); if (FLOWER_SPR[key]) return FLOWER_SPR[key];
  const c = mkCanvas(80, 100), save = ctx; ctx = c.getContext('2d'); ctx.translate(40, 88);
  const C = FCOL[col], d = shade(C, -0.35), stemC = '#4a9a3a';
  if (st === 0) { ctx.fillStyle = '#6a4a2a'; ell(0, 0, 12, 5); ctx.fill(); line(0, 0, 0, -10, stemC, 4); ctx.fillStyle = '#7ad060'; ell(-6, -12, 7, 4, -0.4); ctx.fill(); ell(6, -12, 7, 4, 0.4); ctx.fill(); }
  else {
    const hgt = st === 1 ? 20 : st === 2 ? 34 : 44;
    ctx.strokeStyle = OUT; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -hgt); ctx.stroke();
    line(0, 0, 0, -hgt, stemC, 4);
    for (const s of [-1, 1]) { ctx.fillStyle = OUT; ell(s * 12, -10, 13, 7, s * 0.5); ctx.fill(); ctx.fillStyle = '#5cb848'; ell(s * 12, -10, 10, 5, s * 0.5); ctx.fill(); }
    if (st === 2) { ctx.fillStyle = OUT; ell(0, -hgt - 4, 9, 12); ctx.fill(); ctx.fillStyle = '#6ac050'; ell(0, -hgt - 4, 6, 9); ctx.fill(); ctx.fillStyle = C; ell(0, -hgt - 10, 4, 5); ctx.fill(); }
    else if (st >= 3) {
      const y = -hgt - 8; ctx.lineWidth = 3; ctx.strokeStyle = OUT;
      const petal = (x, yy, rx, ry, rot, col2) => { ell(x, yy, rx, ry, rot); ctx.fillStyle = col2 || C; ctx.fill(); ctx.stroke(); };
      if (sp === 'tulip') { ctx.fillStyle = C; ctx.beginPath(); ctx.moveTo(-14, y - 12); ctx.lineTo(-7, y - 4); ctx.lineTo(0, y - 14); ctx.lineTo(7, y - 4); ctx.lineTo(14, y - 12); ctx.quadraticCurveTo(16, y + 12, 0, y + 12); ctx.quadraticCurveTo(-16, y + 12, -14, y - 12); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ell(-6, y, 3, 6); ctx.fill(); }
      else if (sp === 'rose') { circ(0, y, 15); ctx.fillStyle = C; ctx.fill(); ctx.stroke(); ctx.strokeStyle = d; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, y, 9, 0.5, 5.2); ctx.stroke(); ctx.beginPath(); ctx.arc(1, y - 1, 4, 2, 7); ctx.stroke(); }
      else if (sp === 'cosmos') { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; petal(Math.cos(a) * 11, y + Math.sin(a) * 11, 8, 5, a); } circ(0, y, 6); ctx.fillStyle = '#ffd040'; ctx.fill(); ctx.stroke(); }
      else if (sp === 'pansy') { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 - 1.57; petal(Math.cos(a) * 9, y + Math.sin(a) * 9, 9, 8, a); } ctx.fillStyle = d; circ(0, y + 2, 6); ctx.fill(); ctx.fillStyle = '#ffe060'; circ(0, y, 3); ctx.fill(); }
      else if (sp === 'lily') { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; ctx.save(); ctx.translate(0, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(7, -10, 0, -19); ctx.quadraticCurveTo(-7, -10, 0, 0); ctx.fillStyle = C; ctx.fill(); ctx.stroke(); ctx.restore(); } ctx.fillStyle = '#e0a020'; circ(0, y, 4); ctx.fill(); }
      else { for (let i = 0; i < 7; i++) { const yy = y + 12 - i * 4.5, xx = (i % 2 ? 6 : -6) * (1 - i / 9); petal(xx, yy, 6, 5, 0); } petal(0, y - 18, 5, 5, 0); }
    }
  }
  if (PAL.snow && st >= 1) { ctx.fillStyle = '#ffffff'; ell(-12, -12, 7, 3); ctx.fill(); }
  ctx = save; return (FLOWER_SPR[key] = c);
}

// ---- buildings ----
const BSPR = {};
const WALLC = ['#f6ead2', '#ead6b6', '#dbe9f2', '#f2dee2', '#e2ecd4', '#f0e2c4', '#e6dcf0', '#f6e8d8', '#f4e4cc', '#fff0d4', '#f6e0e4', '#e8dcc4', '#fbeef0', '#e4ecf4', '#eef0e2', '#e0eef0'];
function bColors(b) {
  if (b.kind === 'home') return { wall: '#f8ecd4', roof: S && S.roof || '#5a86d0', trim: '#8a5a3a' };
  if (b.kind === 'vhouse') { const v = VILL.find(v => v.id === b.vid); return { wall: WALLC[VILL.indexOf(v) % WALLC.length], roof: v.roof, trim: shade(v.roof, -0.35) }; }
  return { wall: '#f0e4cc', roof: '#4f9a6a', trim: '#6a4a2e' };
}
function roofShape(x, y, w, h, col, snow, ridge) {
  ctx.fillStyle = OUT; rr(x - 6, y - 6, w + 12, h + 12, 16); ctx.fill();
  ctx.fillStyle = shade(col, -0.25); rr(x, y, w, h, 12); ctx.fill();
  ctx.fillStyle = col; rr(x, y, w, h - 12, 12); ctx.fill();
  ctx.strokeStyle = shade(col, -0.18); ctx.lineWidth = 3;
  for (let yy = y + 18; yy < y + h - 16; yy += 18) { ctx.beginPath(); ctx.moveTo(x + 10, yy); ctx.lineTo(x + w - 10, yy); ctx.stroke(); for (let xx = x + 14 + (yy / 18 % 2) * 14; xx < x + w - 10; xx += 28) { ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, yy + 18); ctx.stroke(); } }
  if (ridge) { ctx.fillStyle = shade(col, 0.2); rr(x + 8, y + 4, w - 16, 10, 5); ctx.fill(); }
  if (snow) { ctx.fillStyle = '#ffffff'; rr(x - 4, y - 4, w + 8, h * 0.55, 14); ctx.fill(); ctx.fillStyle = '#dfe9f5'; for (let xx = x + 10; xx < x + w; xx += 34) { ell(xx, y + h * 0.55 - 4, 16, 9); ctx.fill(); } }
}
function drawDoor(x, y, w, h, col) {
  ctx.fillStyle = OUT; rr(x - 4, y - 4, w + 8, h + 4, w / 2); ctx.fill();
  ctx.fillStyle = col; rr(x, y, w, h, w / 2 - 2); ctx.fill();
  ctx.fillStyle = shade(col, 0.15); rr(x + 6, y + 10, w / 2 - 9, h - 18, 6); ctx.fill(); rr(x + w / 2 + 3, y + 10, w / 2 - 9, h - 18, 6); ctx.fill();
  ctx.fillStyle = '#ffd040'; circ(x + w - 10, y + h * 0.55, 4); ctx.fill();
}
function drawWin(x, y, w, h, frame) {
  ctx.fillStyle = OUT; rr(x - 4, y - 4, w + 8, h + 8, 8); ctx.fill();
  ctx.fillStyle = '#7cc6e8'; rr(x, y, w, h, 5); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; poly([x + 4, y + h - 6, x + w * 0.5, y + 4, x + w * 0.7, y + 4, x + 12, y + h - 4]); ctx.fill();
  ctx.fillStyle = frame; ctx.fillRect(x + w / 2 - 2, y, 4, h); ctx.fillRect(x, y + h / 2 - 2, w, 4);
}
function buildingSprite(b) {
  const lv = b.kind === 'home' ? (S ? S.houseLv : 0) : 0;
  const lot = lotState(b);
  const fest = (b.kind === 'home' || b.kind === 'vhouse') && !lot && festiveSeason();
  const key = b.id + lv + (PAL.snow ? 's' : '') + (S && S.roof || '') + (lot || '') + (fest ? 'x' : '');
  if (BSPR[key]) return BSPR[key];
  if (lot) return (BSPR[key] = lotSprite(b, lot));
  const pad = 60, top = 190, W2 = b.w * TS + pad * 2, H2 = b.h * TS + top + 20;
  const c = mkCanvas(W2, H2), save = ctx; ctx = c.getContext('2d'); ctx.translate(pad, top);
  const fw = b.w * TS, fh = b.h * TS, col = bColors(b), snow = PAL.snow, win = [];
  ctx.fillStyle = 'rgba(40,40,20,0.28)'; ell(fw / 2, fh - 2, fw / 2 + 26, 22); ctx.fill();
  if (b.kind === 'home' || b.kind === 'vhouse') {
    const big = b.kind === 'home' ? lv : 1.5;
    const ww = fw + 10 + big * 6, wx = (fw - ww) / 2, wallH = 118 + big * 6, wy = fh - wallH;
    ctx.fillStyle = OUT; rr(wx - 4, wy - 4, ww + 8, wallH + 8, 10); ctx.fill();
    ctx.fillStyle = col.wall; rr(wx, wy, ww, wallH, 8); ctx.fill();
    ctx.fillStyle = shade(col.wall, -0.08); ctx.fillRect(wx, wy + wallH - 22, ww, 22);
    if (b.kind === 'home' && lv === 0) { ctx.strokeStyle = shade(col.wall, -0.15); ctx.lineWidth = 2; for (let yy = wy + 16; yy < wy + wallH - 22; yy += 16) { ctx.beginPath(); ctx.moveTo(wx + 4, yy); ctx.lineTo(wx + ww - 4, yy); ctx.stroke(); } }
    drawDoor(fw / 2 - 28, fh - 86, 56, 86, col.trim);
    const wn = [[wx + 22, wy + 26, 46, 40], [wx + ww - 68, wy + 26, 46, 40]];
    if (lv >= 2 || b.kind === 'vhouse') wn.push([fw / 2 - 18, wy - 4 - 0, 0, 0]);
    for (const [x, y, w, h] of wn) if (w) { drawWin(x, y, w, h, col.trim); win.push([x, y, w, h]); if (lv >= 1 || b.kind === 'vhouse') { ctx.fillStyle = OUT; rr(x - 6, y + h + 2, w + 12, 14, 4); ctx.fill(); ctx.fillStyle = '#9a6a3a'; rr(x - 4, y + h + 4, w + 8, 10, 3); ctx.fill(); for (let i = 0; i < 4; i++) { ctx.fillStyle = ['#ff6a8a', '#ffd040', '#ffffff', '#a070ff'][(i + b.x) % 4]; circ(x + 4 + i * (w / 3), y + h + 2, 5); ctx.fill(); } } }
    const rh = 150 + big * 10, ry = wy - rh + 26;
    roofShape(wx - 22, ry, ww + 44, rh, col.roof, snow, true);
    if (lv >= 2 || b.kind === 'vhouse') { ctx.fillStyle = OUT; rr(ww - 30 + wx, ry - 30, 34, 52, 4); ctx.fill(); ctx.fillStyle = '#b06a4a'; rr(ww - 27 + wx, ry - 27, 28, 46, 3); ctx.fill(); if (snow) { ctx.fillStyle = '#fff'; rr(ww - 30 + wx, ry - 34, 34, 10, 5); ctx.fill(); } }
    if (lv >= 3) { drawWin(fw / 2 - 26, ry + 30, 52, 40, col.trim); win.push([fw / 2 - 26, ry + 30, 52, 40]); }
    if (lv >= 4) for (const dx of [wx + 4, wx + ww - 44]) { drawWin(dx, ry + rh - 96, 40, 34, col.trim); win.push([dx, ry + rh - 96, 40, 34]); }
    if (lv >= 5) {
      ctx.fillStyle = OUT; ctx.fillRect(fw / 2 - 4, ry - 58, 8, 64); ctx.fillStyle = '#d0a030'; ctx.fillRect(fw / 2 - 2, ry - 56, 4, 60);
      ctx.fillStyle = OUT; poly(starPts(fw / 2, ry - 66, 22, 10)); ctx.fill(); ctx.fillStyle = '#ffd040'; poly(starPts(fw / 2, ry - 66, 17, 7)); ctx.fill();
      for (const [x, y, w, h] of wn) if (w) { for (let i = 0; i < 4; i++) { ctx.fillStyle = ['#ff6a8a', '#ffd040', '#ff9ac0', '#ffffff'][i]; circ(x + 6 + i * (w - 12) / 3, y + h + 4, 5); ctx.fill(); } }
    }
    if (fest) {
      const dx = fw / 2, dy = fh - 62; ctx.lineWidth = 14; ctx.strokeStyle = OUT; ctx.beginPath(); ctx.arc(dx, dy, 16, 0, 7); ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = '#2a8a4a'; ctx.stroke();
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; ctx.fillStyle = ['#e03a3a', '#f0c030', '#3a7ae0'][i % 3]; circ(dx + Math.cos(a) * 16, dy + Math.sin(a) * 16, 3.5); ctx.fill(); }
      ctx.fillStyle = '#e03a3a'; poly([dx, dy + 14, dx - 10, dy + 8, dx - 10, dy + 20]); ctx.fill(); poly([dx, dy + 14, dx + 10, dy + 8, dx + 10, dy + 20]); ctx.fill();
    }
    if (b.kind === 'vhouse') { const v = VILL.find(v => v.id === b.vid); ctx.fillStyle = OUT; rr(fw / 2 - 52, ry + 34, 104, 34, 10); ctx.fill(); ctx.fillStyle = '#fff8e8'; rr(fw / 2 - 48, ry + 38, 96, 26, 8); ctx.fill(); text(v.name, fw / 2, ry + 52, 20, '#5a3a20', 'center', 800); }
  } else if (b.kind === 'hall') {
    const wy = fh - 150;
    ctx.fillStyle = OUT; rr(-6, wy - 4, fw + 12, 158, 12); ctx.fill();
    ctx.fillStyle = '#f2e6cc'; rr(-2, wy, fw + 4, 150, 10); ctx.fill();
    ctx.fillStyle = '#d8c8a8'; ctx.fillRect(-2, fh - 26, fw + 4, 26);
    for (const x of [16, fw - 72]) { drawWin(x, wy + 34, 56, 56, '#5a7a4a'); win.push([x, wy + 34, 56, 56]); }
    for (const x of [86, fw - 128]) { ctx.fillStyle = OUT; rr(x, wy + 12, 22, 138, 6); ctx.fill(); ctx.fillStyle = '#fffaf0'; rr(x + 3, wy + 12, 16, 136, 5); ctx.fill(); }
    ctx.fillStyle = OUT; rr(fw / 2 - 50, fh - 102, 100, 102, 14); ctx.fill(); ctx.fillStyle = '#6a8a5a'; rr(fw / 2 - 46, fh - 98, 92, 98, 12); ctx.fill();
    ctx.fillStyle = '#8fb07a'; rr(fw / 2 - 40, fh - 92, 38, 86, 8); ctx.fill(); rr(fw / 2 + 2, fh - 92, 38, 86, 8); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,220,0.5)'; rr(fw / 2 - 34, fh - 86, 26, 30, 6); ctx.fill(); rr(fw / 2 + 8, fh - 86, 26, 30, 6); ctx.fill();
    const ry = wy - 150; roofShape(-30, ry, fw + 60, 176, '#4f9a6a', snow, true);
    ctx.fillStyle = OUT; rr(fw / 2 - 110, ry + 54, 220, 54, 14); ctx.fill(); ctx.fillStyle = '#fff4da'; rr(fw / 2 - 105, ry + 59, 210, 44, 11); ctx.fill();
    text('COVE HALL', fw / 2 + 14, ry + 82, 30, '#3f6a4a', 'center', 900);
    drawAcorn(fw / 2 - 82, ry + 82, 18);
    line(fw / 2, ry - 6, fw / 2, ry - 80, '#5a4a3a', 5); ctx.fillStyle = '#ff7a4a'; poly([fw / 2 + 2, ry - 80, fw / 2 + 50, ry - 68, fw / 2 + 2, ry - 54]); ctx.fill();
  } else if (b.kind === 'store') {
    const wy = fh - 150;
    ctx.fillStyle = OUT; rr(-6, wy - 4, fw + 12, 158, 12); ctx.fill();
    ctx.fillStyle = '#e8d4b4'; rr(-2, wy, fw + 4, 150, 10); ctx.fill();
    ctx.strokeStyle = '#d0b890'; ctx.lineWidth = 3; for (let x = 10; x < fw; x += 24) { ctx.beginPath(); ctx.moveTo(x, wy + 4); ctx.lineTo(x, fh - 2); ctx.stroke(); }
    for (const x of [14, fw - 116]) { ctx.fillStyle = OUT; rr(x - 4, wy + 54, 110, 76, 8); ctx.fill(); ctx.fillStyle = '#8fd0ec'; rr(x, wy + 58, 102, 68, 6); ctx.fill(); win.push([x, wy + 58, 102, 68]); ctx.fillStyle = 'rgba(255,255,255,0.45)'; poly([x + 6, wy + 120, x + 50, wy + 62, x + 70, wy + 62, x + 22, wy + 124]); ctx.fill(); }
    ctx.fillStyle = OUT; rr(fw / 2 - 40, fh - 100, 80, 100, 10); ctx.fill(); ctx.fillStyle = '#7a5a3a'; rr(fw / 2 - 36, fh - 96, 72, 96, 8); ctx.fill(); ctx.fillStyle = '#9fd8ee'; rr(fw / 2 - 28, fh - 88, 56, 44, 6); ctx.fill();
    // striped awning
    const ay = wy + 8; for (let i = 0; i < 10; i++) { ctx.fillStyle = i % 2 ? '#ffffff' : '#3f9a6a'; const x = -16 + i * (fw + 32) / 10; ctx.beginPath(); ctx.moveTo(x, ay); ctx.lineTo(x + (fw + 32) / 10, ay); ctx.lineTo(x + (fw + 32) / 10, ay + 34); ctx.arc(x + (fw + 32) / 20, ay + 34, (fw + 32) / 20, 0, Math.PI); ctx.closePath(); ctx.fill(); }
    ctx.strokeStyle = OUT; ctx.lineWidth = 4; ctx.strokeRect(-16, ay, fw + 32, 34);
    const ry = wy - 140; roofShape(-24, ry, fw + 48, 160, '#c8643a', snow, true);
    ctx.fillStyle = OUT; rr(fw / 2 - 130, ry + 50, 260, 56, 14); ctx.fill(); ctx.fillStyle = '#fff4da'; rr(fw / 2 - 125, ry + 55, 250, 46, 11); ctx.fill();
    text('Bramble & Co.', fw / 2, ry + 79, 30, '#8a3a1a', 'center', 900);
  } else if (b.kind === 'museum') {
    const wy = fh - 200;
    ctx.fillStyle = '#c8c0b0'; ctx.fillRect(-14, fh - 30, fw + 28, 30); ctx.fillStyle = '#b0a898'; ctx.fillRect(-14, fh - 10, fw + 28, 10);
    ctx.fillStyle = OUT; rr(-6, wy - 4, fw + 12, 178, 8); ctx.fill();
    ctx.fillStyle = '#ece6da'; rr(-2, wy, fw + 4, 170, 6); ctx.fill();
    for (let i = 0; i < 6; i++) { const x = 22 + i * (fw - 60) / 5; ctx.fillStyle = OUT; rr(x - 2, wy + 20, 30, 152, 6); ctx.fill(); ctx.fillStyle = '#fbf8f0'; rr(x + 2, wy + 22, 22, 148, 5); ctx.fill(); ctx.fillStyle = '#dcd6c8'; ctx.fillRect(x + 16, wy + 24, 5, 144); }
    ctx.fillStyle = OUT; rr(fw / 2 - 44, fh - 130, 88, 108, 40); ctx.fill(); ctx.fillStyle = '#5a4a6a'; rr(fw / 2 - 40, fh - 126, 80, 104, 38); ctx.fill();
    ctx.fillStyle = '#ffd870'; rr(fw / 2 - 30, fh - 116, 60, 30, 14); ctx.fill();
    // pediment
    ctx.fillStyle = OUT; poly([-40, wy + 6, fw / 2, wy - 150, fw + 40, wy + 6]); ctx.fill();
    ctx.fillStyle = '#e0d8c8'; poly([-30, wy, fw / 2, wy - 140, fw + 30, wy]); ctx.fill();
    ctx.fillStyle = '#f4eee2'; poly([-14, wy - 8, fw / 2, wy - 122, fw + 14, wy - 8]); ctx.fill();
    if (snow) { ctx.fillStyle = '#fff'; poly([-34, wy - 2, fw / 2, wy - 146, fw + 34, wy - 2, fw + 10, wy - 2, fw / 2, wy - 120, -10, wy - 2]); ctx.fill(); }
    ctx.fillStyle = '#a8ba6a'; ell(fw / 2, wy - 46, 40, 28); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = '#6a8a3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fw / 2 - 14, wy - 70); ctx.lineTo(fw / 2 - 14, wy - 22); ctx.moveTo(fw / 2 + 14, wy - 70); ctx.lineTo(fw / 2 + 14, wy - 22); ctx.moveTo(fw / 2 - 38, wy - 46); ctx.lineTo(fw / 2 + 38, wy - 46); ctx.stroke();
    ctx.fillStyle = OUT; rr(fw / 2 - 150, wy + 2, 300, 14, 4); ctx.fill();
    text('MUSEUM', fw / 2, wy - 2, 0.1, '#000', 'center');
  }
  ctx = save;
  return (BSPR[key] = { c, ox: pad, oy: top, win });
}
// an empty lot waiting for a newcomer: fenced dirt, a sign, and (once sold) building supplies
function lotSprite(b, lot) {
  const pad = 60, top = 190, fw = b.w * TS, fh = b.h * TS, W2 = fw + pad * 2, H2 = fh + top + 20;
  const c = mkCanvas(W2, H2), save = ctx; ctx = c.getContext('2d'); ctx.translate(pad, top);
  const R = rng(hashStr(b.id)), snow = PAL.snow;
  // dirt patch
  ctx.fillStyle = 'rgba(40,40,20,0.18)'; ell(fw / 2, fh - 8, fw / 2 + 18, 26); ctx.fill();
  ctx.fillStyle = OUT; rr(-4, 30, fw + 8, fh - 34, 30); ctx.fill();
  ctx.fillStyle = snow ? '#e8eef4' : '#c89a64'; rr(0, 34, fw, fh - 42, 26); ctx.fill();
  ctx.fillStyle = snow ? '#d4dee8' : '#b8865a';
  for (let i = 0; i < 26; i++) { ell(20 + R() * (fw - 40), 60 + R() * (fh - 90), 6 + R() * 8, 3 + R() * 3); ctx.fill(); }
  if (!snow) { ctx.fillStyle = '#d8ae78'; for (let i = 0; i < 14; i++) { circ(20 + R() * (fw - 40), 60 + R() * (fh - 90), 3 + R() * 3); ctx.fill(); } }
  // little tufts of grass at the edges
  ctx.fillStyle = snow ? '#f6f9fc' : '#6fb24a';
  for (let i = 0; i < 9; i++) { const x = 10 + R() * (fw - 20), y = R() < 0.5 ? 44 + R() * 10 : fh - 20 - R() * 10; poly([x - 7, y, x - 2, y - 14, x + 1, y, x + 4, y - 12, x + 8, y]); ctx.fill(); }
  // rope fence on stakes
  const posts = [[8, 46], [fw / 2, 40], [fw - 8, 46], [fw - 4, fh / 2 + 10], [fw - 8, fh - 18], [8, fh - 18], [4, fh / 2 + 10]];
  ctx.strokeStyle = '#f2e2b8'; ctx.lineWidth = 4; ctx.beginPath();
  posts.forEach(([x, y], i) => { const yy = y - 26; if (i) ctx.lineTo(x, yy); else ctx.moveTo(x, yy); }); ctx.closePath(); ctx.stroke();
  for (const [x, y] of posts) { ctx.fillStyle = OUT; rr(x - 7, y - 40, 14, 46, 5); ctx.fill(); ctx.fillStyle = '#a8743e'; rr(x - 4, y - 37, 8, 40, 3); ctx.fill(); ctx.fillStyle = '#d0a06a'; rr(x - 4, y - 37, 8, 8, 3); ctx.fill(); }
  if (lot === 'sold') {
    // lumber pile + crates, ready for the house tonight
    ctx.save(); ctx.translate(fw * 0.28, fh * 0.62);
    for (let i = 0; i < 4; i++) { const y = -i * 14; ctx.fillStyle = OUT; rr(-62, y - 4, 124, 18, 6); ctx.fill(); ctx.fillStyle = i % 2 ? '#e8b878' : '#d8a060'; rr(-58, y, 116, 11, 4); ctx.fill(); ctx.fillStyle = '#b07840'; circ(-52, y + 5, 3); ctx.fill(); circ(52, y + 5, 3); ctx.fill(); }
    ctx.restore();
    ctx.save(); ctx.translate(fw * 0.72, fh * 0.6);
    for (const [x, y, sz] of [[-26, 0, 50], [26, 4, 44], [0, -42, 42]]) { ctx.fillStyle = OUT; rr(x - sz / 2 - 4, y - sz / 2 - 4, sz + 8, sz + 8, 6); ctx.fill(); ctx.fillStyle = '#d8a868'; rr(x - sz / 2, y - sz / 2, sz, sz, 4); ctx.fill(); ctx.strokeStyle = '#a87840'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - sz / 2 + 4, y - sz / 2 + 4); ctx.lineTo(x + sz / 2 - 4, y + sz / 2 - 4); ctx.moveTo(x + sz / 2 - 4, y - sz / 2 + 4); ctx.lineTo(x - sz / 2 + 4, y + sz / 2 - 4); ctx.stroke(); }
    ctx.restore();
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 3; i++) { ctx.fillRect(fw * 0.25 + i * 50, fh * 0.55 + (i % 2) * 20, 30, 4); }
  }
  // the sign
  const sx = fw / 2, sy = fh - 64;
  ctx.fillStyle = OUT; rr(sx - 8, sy - 70, 16, 82, 5); ctx.fill(); ctx.fillStyle = '#9a6a3a'; rr(sx - 5, sy - 68, 10, 78, 3); ctx.fill();
  ctx.save(); ctx.translate(sx, sy - 104); ctx.rotate(-0.04);
  ctx.fillStyle = OUT; rr(-96, -38, 192, 80, 14); ctx.fill();
  ctx.fillStyle = lot === 'sold' ? '#ff6a7a' : '#fff6de'; rr(-91, -33, 182, 70, 11); ctx.fill();
  if (lot === 'sold') { text('SOLD!', 0, -4, 44, '#fff', 'center', 900, OUT, 6); text('moving in soon', 0, 26, 20, '#fff', 'center', 800); }
  else { text('Lot for sale', 0, -10, 28, '#7a4a2a', 'center', 900); text('new neighbor wanted', 0, 18, 19, '#9a7a5a', 'center', 700); }
  if (snow) { ctx.fillStyle = '#fff'; rr(-92, -40, 184, 12, 6); ctx.fill(); }
  ctx.restore();
  ctx = save;
  return { c, ox: pad, oy: top, win: [] };
}
function invalidateSprites() { for (const k in BSPR) delete BSPR[k]; for (const k in TREE_SPR) delete TREE_SPR[k]; for (const k in FLOWER_SPR) delete FLOWER_SPR[k]; }
function drawAcorn(x, y, s) {
  if (s < 5) s *= 18; // small values are a scale factor (UI callers), large ones a pixel size
  ctx.fillStyle = OUT; ell(x, y + s * 0.25, s * 0.78, s * 0.85); ctx.fill();
  ctx.fillStyle = '#c8843e'; ell(x, y + s * 0.25, s * 0.66, s * 0.74); ctx.fill();
  ctx.fillStyle = '#e0a460'; ell(x - s * 0.22, y + s * 0.1, s * 0.2, s * 0.3); ctx.fill();
  ctx.fillStyle = OUT; ell(x, y - s * 0.32, s * 0.86, s * 0.42); ctx.fill();
  ctx.fillStyle = '#8a5a30'; ell(x, y - s * 0.34, s * 0.76, s * 0.33); ctx.fill();
  ctx.fillStyle = '#6a4220'; for (let i = -2; i <= 2; i++) { circ(x + i * s * 0.25, y - s * 0.34, s * 0.07); ctx.fill(); }
  line(x, y - s * 0.66, x + s * 0.12, y - s * 0.9, OUT, s * 0.16);
}

// ---- props ----
function drawProp(p, t) {
  const px = p.x * TS, py = p.y * TS;
  if (p.t === 'lamp') {
    ctx.fillStyle = 'rgba(30,30,10,0.25)'; ell(px + 36, py + 62, 20, 8); ctx.fill();
    ctx.fillStyle = OUT; rr(px + 29, py - 50, 14, 114, 5); ctx.fill(); ctx.fillStyle = '#3e5a4a'; rr(px + 32, py - 48, 8, 110, 4); ctx.fill();
    ctx.fillStyle = OUT; rr(px + 14, py - 92, 44, 48, 10); ctx.fill();
    const lit = TM.light < 0.7; ctx.fillStyle = lit ? '#fff2b0' : '#d8e8e8'; rr(px + 19, py - 86, 34, 36, 7); ctx.fill();
    ctx.fillStyle = '#3e5a4a'; poly([px + 10, py - 92, px + 36, py - 110, px + 62, py - 92]); ctx.fill();
    if (lit) addLight(px + 36, py - 68, 300, '#ffd890', 1);
  } else if (p.t === 'board') {
    ctx.fillStyle = 'rgba(30,30,10,0.25)'; ell(px + 36, py + 62, 40, 9); ctx.fill();
    ctx.fillStyle = OUT; rr(px + 4, py + 6, 10, 58, 3); ctx.fill(); rr(px + 58, py + 6, 10, 58, 3); ctx.fill();
    ctx.fillStyle = OUT; rr(px - 10, py - 46, 92, 66, 8); ctx.fill(); ctx.fillStyle = '#b07a46'; rr(px - 6, py - 42, 84, 58, 6); ctx.fill();
    ctx.fillStyle = '#fff8e8'; ctx.save(); ctx.translate(px + 14, py - 22); ctx.rotate(-0.08); ctx.fillRect(-12, -14, 26, 30); ctx.restore();
    ctx.fillStyle = '#ffe0a0'; ctx.fillRect(px + 34, py - 34, 28, 22); ctx.fillStyle = '#c8e8ff'; ctx.fillRect(px + 38, py - 8, 24, 18);
    ctx.fillStyle = '#e04040'; circ(px + 14, py - 34, 3); ctx.fill(); circ(px + 48, py - 33, 3); ctx.fill();
  } else if (p.t === 'mailbox') {
    ctx.fillStyle = 'rgba(30,30,10,0.25)'; ell(px + 36, py + 60, 18, 7); ctx.fill();
    ctx.fillStyle = OUT; rr(px + 30, py + 4, 12, 58, 4); ctx.fill(); ctx.fillStyle = '#8a5a3a'; rr(px + 33, py + 6, 6, 54, 3); ctx.fill();
    ctx.fillStyle = OUT; rr(px + 8, py - 24, 56, 38, 16); ctx.fill(); ctx.fillStyle = '#4a7ad0'; rr(px + 12, py - 20, 48, 30, 13); ctx.fill();
    const unread = S && S.mail.some(m => !m.read);
    if (unread) { line(px + 60, py - 6, px + 60, py - 40, OUT, 5); ctx.fillStyle = '#ff4a4a'; rr(px + 60, py - 42, 18, 12, 3); ctx.fill(); }
    if (unread) { const b = Math.sin(t * 4) * 4; ctx.fillStyle = '#ff4a4a'; circ(px + 36, py - 52 + b, 12); ctx.fill(); text('!', px + 36, py - 52 + b, 18, '#fff', 'center', 900); }
  } else if (p.t === 'bench') {
    ctx.fillStyle = 'rgba(30,30,10,0.25)'; ell(px + 36, py + 60, 40, 9); ctx.fill();
    box3(px - 2, py - 6, 76, 30, 36, '#c8945a', '#9a6a3a');
    line(px + 10, py - 12, px + 36, py + 2, '#7a7a80', 5); ctx.fillStyle = '#8a5a30'; rr(px + 40, py - 12, 22, 8, 3); ctx.fill(); ctx.fillStyle = '#9098a8'; rr(px + 56, py - 18, 12, 18, 3); ctx.fill();
  } else if (p.t === 'sellbox') {
    ctx.fillStyle = 'rgba(30,30,10,0.25)'; ell(px + 36, py + 60, 34, 8); ctx.fill();
    box3(px + 4, py - 4, 64, 40, 26, '#b88a52', '#8f6236');
    ctx.fillStyle = '#3a2a1a'; rr(px + 20, py + 4, 32, 8, 3); ctx.fill(); text('SELL', px + 36, py + 40, 15, '#fff4d8', 'center', 900);
  } else if (p.t === 'sign') {
    ctx.fillStyle = OUT; rr(px + 31, py + 4, 10, 58, 3); ctx.fill();
    ctx.fillStyle = OUT; rr(px - 2, py - 30, 76, 44, 8); ctx.fill(); ctx.fillStyle = '#c8945a'; rr(px + 2, py - 26, 68, 36, 6); ctx.fill();
    text('Beach', px + 36, py - 8, 20, '#4a2a10', 'center', 800);
  } else if (p.t === 'oak') {
    const s = treeSprite('oak', 4);
    ctx.save(); ctx.translate(px + 36, py + 64); ctx.scale(1.55, 1.55); ctx.drawImage(s.c, -s.ox, -s.oy); ctx.restore();
    if (eventNow() === 'lights' || festivalActive()) stringLights(px + 36, py - 110, 120, 80, t, festivalActive() ? ['#ffd070', '#ff9a40', '#ffe8a0'] : null);
  }
}
function box3(x, y, w, h, d, top, front, ol) {
  ctx.fillStyle = ol || OUT; rr(x - 3, y - 3, w + 6, h + d + 6, 8); ctx.fill();
  ctx.fillStyle = front; rr(x, y + d * 0.2, w, h + d * 0.8, 6); ctx.fill();
  ctx.fillStyle = top; rr(x, y, w, d, 6); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; rr(x + 4, y + 3, w - 8, d * 0.35, 4); ctx.fill();
}
function stringLights(cx, cy, rx, ry, t, cols) {
  cols = cols || ['#ff5050', '#50d070', '#5090ff', '#ffd040', '#ff80d0'];
  for (let i = 0; i < 16; i++) {
    const a = Math.PI * (0.1 + i / 15 * 0.8), x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry * 0.6 + 40;
    const on = (Math.sin(t * 2 + i * 1.7) + 1) / 2;
    ctx.fillStyle = cols[i % cols.length]; circ(x, y, 6); ctx.fill();
    if (TM.light < 0.8) { ctx.fillStyle = `rgba(255,255,255,${0.4 * on})`; circ(x, y, 3); ctx.fill(); if (i % 3 === 0) addLight(x, y, 90, cols[i % cols.length], 0.5 + 0.4 * on); }
  }
}

// ---- lighting ----
const LC = mkCanvas(480, 270), lctx = LC.getContext('2d');
let LIGHTS = [];
function addLight(x, y, r, col, a) { LIGHTS.push([x, y, r, col, a]); }
function ambientColor() {
  const L = TM.light, d = Math.max(TM.dusk, TM.dawn * 0.7);
  let r = lerp(52, 255, L), g = lerp(62, 255, L), b = lerp(128, 255, L);
  if (d > 0) { r = lerp(r, 255, d * 0.3); g = lerp(g, 196, d * 0.55); b = lerp(b, 150, d * 0.6); }
  if (isRaining()) { r *= 0.82; g *= 0.85; b *= 0.92; } else if (WX.cur === 'cloud') { r *= 0.95; g *= 0.95; b *= 0.97; }
  return [r, g, b];
}
function drawLighting(camX, camY, indoor) {
  const [r, g, b] = indoor ? [255, 244, 228] : ambientColor();
  const dim = r > 250 && g > 250 && b > 250;
  if (dim && !LIGHTS.length) return;
  if (dim) { LIGHTS = []; return; }
  lctx.globalCompositeOperation = 'source-over'; lctx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`; lctx.fillRect(0, 0, 480, 270);
  lctx.globalCompositeOperation = 'lighter';
  const strength = indoor ? 0.3 : clamp(1 - TM.light, 0, 1);
  for (const [x, y, rad, col, a] of LIGHTS) {
    const sx = (x - camX) / 4, sy = (y - camY) / 4, sr = rad / 4;
    if (sx < -sr || sy < -sr || sx > 480 + sr || sy > 270 + sr) continue;
    const [cr, cg, cb] = rgb(col), k = a * strength;
    const gr = lctx.createRadialGradient(sx, sy, 0, sx, sy, sr);
    gr.addColorStop(0, `rgba(${cr},${cg},${cb},${0.9 * k})`); gr.addColorStop(0.5, `rgba(${cr},${cg},${cb},${0.35 * k})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    lctx.fillStyle = gr; lctx.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
  }
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingEnabled = true; ctx.drawImage(LC, 0, 0, W, H); ctx.restore();
  if (strength > 0.25) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const [x, y, rad, col, a] of LIGHTS) {
      const sx = x - camX, sy = y - camY; if (sx < -100 || sy < -100 || sx > W + 100 || sy > H + 100) continue;
      const rr2 = rad * 0.22, gr = ctx.createRadialGradient(sx, sy, 0, sx, sy, rr2); const [cr, cg, cb] = rgb(col);
      gr.addColorStop(0, `rgba(${cr},${cg},${cb},${0.35 * a * strength})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.fillRect(sx - rr2, sy - rr2, rr2 * 2, rr2 * 2);
    }
    ctx.restore();
  }
  LIGHTS = [];
}

// ---- weather & sky effects (screen space) ----
const RAIN = [], SNOW = [];
for (let i = 0; i < 260; i++) RAIN.push([Math.random() * W, Math.random() * H, 0.7 + Math.random() * 0.6]);
for (let i = 0; i < 180; i++) SNOW.push([Math.random() * W, Math.random() * H, 0.5 + Math.random(), Math.random() * 6]);
let _lastCam = [0, 0];
function drawWeather(dt, camX, camY, t) {
  const dx = camX - _lastCam[0], dy = camY - _lastCam[1]; _lastCam = [camX, camY];
  if (isRaining()) {
    ctx.fillStyle = 'rgba(60,80,110,0.12)'; ctx.fillRect(0, 0, W, H);
    if (WX.snow) {
      for (const f of SNOW) { f[1] += (60 + 40 * f[2]) * dt - dy; f[0] += Math.sin(t + f[3]) * 30 * dt - dx; f[0] = ((f[0] % W) + W) % W; f[1] = ((f[1] % H) + H) % H; ctx.fillStyle = 'rgba(255,255,255,0.9)'; circ(f[0], f[1], 3 + f[2] * 3); ctx.fill(); }
    } else {
      ctx.strokeStyle = 'rgba(210,225,255,0.55)'; ctx.lineWidth = 2.5; ctx.beginPath();
      for (const d of RAIN) { d[1] += 1400 * d[2] * dt - dy; d[0] += -260 * dt - dx; if (d[1] > H) { d[1] -= H + 40; d[0] = Math.random() * W; } d[0] = ((d[0] % W) + W) % W; if (d[1] < -40) d[1] += H; ctx.moveTo(d[0], d[1]); ctx.lineTo(d[0] - 9 * d[2], d[1] + 30 * d[2]); }
      ctx.stroke();
      ctx.strokeStyle = 'rgba(230,240,255,0.5)'; ctx.lineWidth = 2;
      for (let i = 0; i < 22; i++) { const ph = (t * 2 + i * 0.37) % 1, x = hash2(i, Math.floor(t * 2 + i * 0.37), 3) * W, y = hash2(i, Math.floor(t * 2 + i * 0.37), 4) * H; ell(x, y, 4 + ph * 14, (4 + ph * 14) * 0.4); ctx.globalAlpha = 1 - ph; ctx.stroke(); ctx.globalAlpha = 1; }
    }
  }
}
function drawCloudShadows(camX, camY, t) {
  if (WX.cur === 'rain' || TM.light < 0.5) return;
  const n = WX.cur === 'cloud' ? 6 : 2;
  for (let i = 0; i < n; i++) {
    const span = MW * TS + 1600, x = ((t * 24 + i * 1900 + hash2(i, 1, 1) * 4000) % span) - 800, y = (hash2(i, 2, 2) * MH * TS);
    const sx = x - camX, sy = y - camY; if (sx < -700 || sx > W + 700 || sy < -500 || sy > H + 500) continue;
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, 560); g.addColorStop(0, 'rgba(20,40,60,0.16)'); g.addColorStop(1, 'rgba(20,40,60,0)');
    ctx.fillStyle = g; ctx.save(); ctx.translate(sx, sy); ctx.scale(1.6, 0.8); ctx.translate(-sx, -sy); ctx.fillRect(sx - 560, sy - 560, 1120, 1120); ctx.restore();
  }
}
function drawRainbow(t) {
  if (!WX.rainbow) return;
  ctx.save(); ctx.globalAlpha = 0.22; const cols = ['#ff4040', '#ff9a30', '#ffe040', '#50d060', '#40a0ff', '#8060e0'];
  cols.forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = 22; ctx.beginPath(); ctx.arc(W * 0.6, H * 1.1, 900 - i * 22, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); });
  ctx.restore();
}
function drawNightSky(t) {
  // faint stars twinkle at the top of the view at night
  if (TM.light > 0.4 || isRaining()) return;
  const a = (1 - TM.light) * 0.7;
  for (let i = 0; i < 40; i++) { const x = hash2(i, 3, 9) * W, y = hash2(i, 4, 9) * H * 0.35, tw = (Math.sin(t * 2 + i) + 1) / 2; ctx.fillStyle = `rgba(255,255,230,${a * tw * 0.5})`; circ(x, y, 1.5 + tw); ctx.fill(); }
}

// ---- particles ----
function burst(x, y, kind, n, col) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283, s = 80 + Math.random() * 180;
    G.parts.push({ x, y, z: 0, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.6, vz: 200 + Math.random() * 200, life: 0, max: 0.6 + Math.random() * 0.6, kind, col: col || '#fff', sz: 4 + Math.random() * 6, rot: Math.random() * 6 });
  }
}
function floatFx(x, y, kind, col) { G.parts.push({ x, y, z: 0, vx: (Math.random() - 0.5) * 20, vy: 0, vz: 60, life: 0, max: 1.6, kind, col: col || '#ff6a8a', sz: 14, rot: 0, float: true }); }
function updateParts(dt) {
  for (const p of G.parts) {
    p.life += dt;
    if (p.float) { p.z += p.vz * dt; p.x += p.vx * dt; }
    else { p.vz -= 900 * dt; p.z = Math.max(0, p.z + p.vz * dt); p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.96; p.vy *= 0.96; p.rot += dt * 6; }
  }
  G.parts = G.parts.filter(p => p.life < p.max);
}
function drawPart(p) {
  const a = 1 - p.life / p.max, x = p.x, y = p.y - p.z;
  ctx.globalAlpha = clamp(a * 1.5, 0, 1);
  if (p.kind === 'heart') drawHeart(x, y, p.sz, p.col);
  else if (p.kind === 'note') text('♪', x, y, 30, p.col, 'center', 900, OUT, 4);
  else if (p.kind === 'star' || p.kind === 'sparkle') { ctx.fillStyle = p.col; const s = p.sz * (p.kind === 'sparkle' ? a : 1); poly([x, y - s, x + s * 0.3, y - s * 0.3, x + s, y, x + s * 0.3, y + s * 0.3, x, y + s, x - s * 0.3, y + s * 0.3, x - s, y, x - s * 0.3, y - s * 0.3]); ctx.fill(); }
  else if (p.kind === 'leaf') { ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ell(0, 0, p.sz, p.sz * 0.5); ctx.fill(); ctx.restore(); }
  else if (p.kind === 'splash') { ctx.fillStyle = 'rgba(220,245,255,0.9)'; circ(x, y, p.sz * 0.7); ctx.fill(); }
  else if (p.kind === 'confetti') { ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.fillRect(-p.sz / 2, -p.sz / 4, p.sz, p.sz / 2); ctx.restore(); }
  else { ctx.fillStyle = p.col; circ(x, y, p.sz * 0.6); ctx.fill(); }
  ctx.globalAlpha = 1;
}
function drawHeart(x, y, s, col) {
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y + s * 0.6); ctx.bezierCurveTo(x - s * 1.2, y - s * 0.2, x - s * 0.5, y - s * 1.1, x, y - s * 0.35); ctx.bezierCurveTo(x + s * 0.5, y - s * 1.1, x + s * 1.2, y - s * 0.2, x, y + s * 0.6); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 2.5; ctx.stroke();
}
function bubble(x, y, kind, t) {
  const b = Math.sin(t * 5) * 3;
  ctx.fillStyle = OUT; circ(x, y + b, 25); ctx.fill(); ctx.fillStyle = '#fffaf0'; circ(x, y + b, 22); ctx.fill();
  poly([x - 6, y + b + 18, x + 4, y + b + 20, x - 10, y + b + 32]); ctx.fill();
  if (reactIcon(kind, x, y + b, t)) return;
  if (kind === '!') text('!', x, y + b + 1, 32, '#ff5a3a', 'center', 900);
  else if (kind === '?') text('?', x, y + b + 1, 30, '#4a7ad0', 'center', 900);
  else if (kind === 'note') text('♪', x, y + b + 1, 30, '#a060e0', 'center', 900);
  else if (kind === 'heart') drawHeart(x, y + b + 3, 12, '#ff6a9a');
  else if (kind === 'zzz') text('z z', x, y + b, 20, '#6a7ab0', 'center', 900);
  else if (kind === 'idea') { ctx.fillStyle = '#ffd840'; circ(x, y + b - 3, 11); ctx.fill(); ctx.fillStyle = '#b0a080'; ctx.fillRect(x - 5, y + b + 7, 10, 7); }
  else if (kind === 'drop') { ctx.fillStyle = '#6ab0ff'; ell(x, y + b + 2, 8, 11); ctx.fill(); }
  else if (kind === 'angry') text('#', x, y + b + 1, 28, '#e04040', 'center', 900);
  else if (kind === 'gift') { ctx.fillStyle = '#ff6a6a'; ctx.fillRect(x - 11, y + b - 8, 22, 18); ctx.fillStyle = '#ffd040'; ctx.fillRect(x - 2, y + b - 8, 4, 18); }
}
