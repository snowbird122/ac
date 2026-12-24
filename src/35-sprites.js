// ===== Sprites: characters, critters, item icons, furniture =====
// ---- characters ----
const SKINS = ['#ffe0c8', '#f6cfa8', '#e8b48a', '#c98e62', '#a06a44', '#6e4630'];
const HAIRC = ['#3a2a20', '#6a4228', '#a8662e', '#e8b84a', '#f4e0a0', '#d84a3a', '#ff8ab8', '#6a8af0', '#8ad06a', '#9a6ae0', '#f4f4f4', '#2a2a3a'];
const HAIRS = ['short', 'bob', 'long', 'pigtails', 'bun', 'spiky', 'ponytail', 'curly'];
const EYES = ['round', 'lashes', 'sparkle', 'happy', 'sleepy', 'big'];

function eyePair(x, y, gap, r, style, blink, dir, col) {
  col = col || '#2a2020';
  const pts = dir === 0 ? [x - gap, x + gap] : [x + gap * 0.9];
  for (const ex of pts) {
    if (blink || style === 'happy') { ctx.strokeStyle = col; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(ex, y + (blink ? 0 : 2), r * 0.8, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); continue; }
    if (style === 'sleepy') { ctx.strokeStyle = col; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(ex, y - 2, r * 0.8, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke(); continue; }
    const rx = style === 'big' ? r * 1.15 : r * 0.78, ry = style === 'big' ? r * 1.35 : r;
    ctx.fillStyle = col; ell(ex, y, rx, ry); ctx.fill();
    ctx.fillStyle = '#ffffff'; circ(ex - rx * 0.3, y - ry * 0.35, r * (style === 'sparkle' || style === 'big' ? 0.42 : 0.3)); ctx.fill();
    if (style === 'sparkle' || style === 'big') { circ(ex + rx * 0.35, y + ry * 0.35, r * 0.18); ctx.fill(); }
    if (style === 'lashes') { ctx.strokeStyle = col; ctx.lineWidth = 2.5; const s = ex > x || dir !== 0 ? 1 : -1; ctx.beginPath(); ctx.moveTo(ex + s * rx * 0.7, y - ry * 0.6); ctx.lineTo(ex + s * (rx + 5), y - ry - 3); ctx.stroke(); }
  }
}
function brows(x, y, gap, kind, dir) {
  if (!kind) return; ctx.strokeStyle = '#2a2020'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  const pts = dir === 0 ? [[x - gap, -1], [x + gap, 1]] : [[x + gap * 0.9, 1]];
  for (const [bx, s] of pts) {
    ctx.beginPath();
    if (kind === 'grumpy') { ctx.moveTo(bx - 8 * s, y - 3); ctx.lineTo(bx + 8 * s, y + 3); }
    else if (kind === 'bold') { ctx.moveTo(bx - 8 * s, y + 2); ctx.lineTo(bx + 8 * s, y - 3); }
    else { ctx.moveTo(bx - 8, y); ctx.quadraticCurveTo(bx, y - 4, bx + 8, y); }
    ctx.stroke();
  }
}
const PERS_EYE = { sunny: 'sparkle', grumpy: 'round', sleepy: 'sleepy', sporty: 'round', sweet: 'big', fancy: 'lashes', dreamy: 'big', bold: 'round' };
const PERS_BROW = { grumpy: 'grumpy', bold: 'bold', sporty: 'flat' };

function drawTopShape(top, bw, by0, by1, dir, t) {
  // body silhouette for a top garment; origin at body centre x=0
  const sh = top.sh, c = top.c, c2 = top.c2;
  const hw = bw / 2, flare = sh === 'dress' ? 14 : sh === 'coat' ? 6 : 0, len = sh === 'dress' || sh === 'coat' ? 10 : 0;
  ctx.beginPath(); ctx.moveTo(-hw + 2, by0); ctx.lineTo(hw - 2, by0); ctx.quadraticCurveTo(hw + 2, by0 + 6, hw + flare, by1 + len); ctx.lineTo(-hw - flare, by1 + len); ctx.quadraticCurveTo(-hw - 2, by0 + 6, -hw + 2, by0); ctx.closePath();
  ctx.fillStyle = OUT; ctx.save(); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
  ctx.fillStyle = c; ctx.fill();
  ctx.save(); ctx.clip(); patternFill(top.pat, c, c2, -hw - flare, by0, bw + flare * 2, by1 - by0 + len);
  if (sh === 'overalls') { ctx.fillStyle = c2; ctx.fillRect(-hw - 2, by0 + (by1 - by0) * 0.45, bw + 4, 40); ctx.fillRect(-hw + 6, by0, 6, 20); ctx.fillRect(hw - 12, by0, 6, 20); ctx.fillStyle = '#ffd040'; circ(-hw + 9, by0 + 18, 3); ctx.fill(); circ(hw - 9, by0 + 18, 3); ctx.fill(); }
  if (sh === 'sweater' || sh === 'hoodie') { ctx.fillStyle = shade(c, -0.15); ctx.fillRect(-hw - 4, by1 - 6, bw + 8, 8); }
  if (sh === 'hoodie' && dir === 0) { ctx.strokeStyle = shade(c, -0.25); ctx.lineWidth = 2; line(-5, by0 + 2, -6, by0 + 14, '#fff', 2); line(5, by0 + 2, 6, by0 + 14, '#fff', 2); ctx.fillStyle = shade(c, -0.12); rr(-12, by0 + 18, 24, 10, 4); ctx.fill(); }
  if (sh === 'coat' && dir === 0) { ctx.fillStyle = shade(c, -0.2); ctx.fillRect(-1.5, by0, 3, by1 - by0 + len); ctx.fillStyle = c2; for (let i = 0; i < 3; i++) { circ(-6, by0 + 8 + i * 10, 2.5); ctx.fill(); } }
  if (sh === 'tank') { ctx.fillStyle = 'rgba(0,0,0,0)'; }
  ctx.restore();
  if (dir === 0 && (sh === 'tee' || sh === 'dress' || sh === 'tank')) { ctx.strokeStyle = shade(c, -0.25); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, by0 - 2, 8, 0.3, Math.PI - 0.3); ctx.stroke(); }
}
function patternFill(pat, c, c2, x, y, w, h) {
  if (!pat || pat === 'plain') return;
  ctx.fillStyle = c2; ctx.strokeStyle = c2;
  if (pat === 'stripes') { for (let yy = y + 4; yy < y + h; yy += 10) ctx.fillRect(x, yy, w, 4); }
  else if (pat === 'wet') { ctx.fillRect(x, y, 7, h); ctx.fillRect(x + w - 7, y, 7, h); ctx.fillRect(x + w / 2 - 1.5, y, 3, h * 0.6); }
  else if (pat === 'dots') { for (let yy = y + 5; yy < y + h; yy += 10) for (let xx = x + 4 + ((yy / 10) % 2) * 5; xx < x + w; xx += 10) { circ(xx, yy, 2.5); ctx.fill(); } }
  else if (pat === 'flowers') { for (let yy = y + 6; yy < y + h; yy += 14) for (let xx = x + 6 + ((yy / 14) % 2) * 7; xx < x + w; xx += 14) { for (let i = 0; i < 5; i++) { circ(xx + Math.cos(i * 1.26) * 3, yy + Math.sin(i * 1.26) * 3, 2.2); ctx.fill(); } } }
  else if (pat === 'knit') { ctx.lineWidth = 2; for (let xx = x + 4; xx < x + w; xx += 8) { ctx.beginPath(); for (let yy = y; yy < y + h; yy += 6) { ctx.moveTo(xx - 3, yy); ctx.lineTo(xx, yy + 4); ctx.lineTo(xx + 3, yy); } ctx.stroke(); } }
  else if (pat === 'plaid') { ctx.globalAlpha = 0.5; for (let yy = y + 4; yy < y + h; yy += 12) ctx.fillRect(x, yy, w, 4); for (let xx = x + 4; xx < x + w; xx += 12) ctx.fillRect(xx, y, 4, h); ctx.globalAlpha = 1; }
  else if (pat === 'stars') { for (let yy = y + 7; yy < y + h; yy += 13) for (let xx = x + 6 + ((yy / 13) % 2) * 6; xx < x + w; xx += 13) starPath(xx, yy, 4, 1.8), ctx.fill(); }
}
function starPath(x, y, r, ri) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? ri : r; ctx.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } ctx.closePath(); }

function drawHair(style, col, dir, hy, part) {
  // part: 'back' (behind head) or 'front'
  const d = shade(col, -0.22);
  ctx.fillStyle = col;
  if (part === 'back') {
    if (style === 'long' || dir === 1 && style !== 'short' && style !== 'spiky') { ctx.fillStyle = OUT; rr(-37, hy - 10, 74, style === 'long' ? 66 : 44, 22); ctx.fill(); ctx.fillStyle = col; rr(-33, hy - 6, 66, style === 'long' ? 58 : 38, 20); ctx.fill(); }
    if (style === 'pigtails') for (const s of [-1, 1]) { if (dir >= 2 && s === -1) continue; ctx.fillStyle = OUT; ell(s * 40, hy + 14, 15, 22); ctx.fill(); ctx.fillStyle = col; ell(s * 40, hy + 14, 11, 18); ctx.fill(); }
    if (style === 'ponytail') { const px = dir === 0 ? 30 : dir === 1 ? 0 : -30; ctx.fillStyle = OUT; ell(px, hy + 10, 14, 26, 0.3); ctx.fill(); ctx.fillStyle = col; ell(px, hy + 10, 10, 22, 0.3); ctx.fill(); }
    if (style === 'bun') { ctx.fillStyle = OUT; circ(dir >= 2 ? -18 : 0, hy - 38, 17); ctx.fill(); ctx.fillStyle = col; circ(dir >= 2 ? -18 : 0, hy - 38, 13); ctx.fill(); }
    return;
  }
  // cap of hair over the top of the head
  ctx.save(); circ(0, hy, 35); ctx.clip();
  if (dir === 1) { ctx.fillStyle = col; ctx.fillRect(-40, hy - 40, 80, 80); ctx.fillStyle = d; ctx.fillRect(-2, hy - 36, 4, 30); }
  else {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-40, hy + 4);
    if (dir === 0) { ctx.quadraticCurveTo(-30, hy - 18, -8, hy - 14); ctx.quadraticCurveTo(8, hy - 6, 20, hy - 16); ctx.quadraticCurveTo(32, hy - 4, 40, hy + 4); }
    else { ctx.quadraticCurveTo(-12, hy + 2, 6, hy - 14); ctx.quadraticCurveTo(24, hy - 10, 40, hy - 8); }
    ctx.lineTo(40, hy - 40); ctx.lineTo(-40, hy - 40); ctx.closePath(); ctx.fill();
    if (style === 'curly') { for (let i = 0; i < 7; i++) { circ(-30 + i * 10, hy - 14 + (i % 2) * 4, 8); ctx.fill(); } }
    if (style === 'spiky') { poly([-30, hy - 10, -22, hy - 40, -12, hy - 14, 0, hy - 44, 10, hy - 14, 22, hy - 40, 30, hy - 10]); ctx.fill(); }
    ctx.fillStyle = shade(col, 0.25); ell(-12, hy - 24, 12, 5, -0.3); ctx.fill();
  }
  ctx.restore();
  if (dir >= 2 && (style === 'long' || style === 'bob')) { ctx.fillStyle = col; rr(-36, hy - 8, 22, style === 'long' ? 52 : 34, 10); ctx.fill(); }
  if (dir === 0 && (style === 'long' || style === 'bob' || style === 'pigtails')) { ctx.fillStyle = col; rr(-37, hy - 6, 13, style === 'long' ? 50 : 28, 6); ctx.fill(); rr(24, hy - 6, 13, style === 'long' ? 50 : 28, 6); ctx.fill(); }
}
function drawHat(h, dir, hy) {
  if (!h) return; const c = h.c, c2 = h.c2 || shade(c, -0.25), sh = h.sh;
  ctx.lineWidth = 3; ctx.strokeStyle = OUT;
  if (sh === 'cap') { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, hy - 10, 36, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = c2; if (dir === 0) { ell(0, hy - 8, 30, 8); ctx.fill(); ctx.stroke(); } else if (dir >= 2) { ell(36, hy - 10, 22, 6); ctx.fill(); ctx.stroke(); } ctx.fillStyle = c2; circ(0, hy - 46, 4); ctx.fill(); }
  else if (sh === 'beanie') { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, hy - 6, 37, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = c2; rr(-38, hy - 14, 76, 14, 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; circ(0, hy - 46, 9); ctx.fill(); ctx.stroke(); }
  else if (sh === 'straw') { ctx.fillStyle = c; ell(0, hy - 16, 58, 14); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, hy - 18, 28, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = c2; ctx.fillRect(-28, hy - 26, 56, 7); }
  else if (sh === 'bow') { ctx.fillStyle = c; const bx = dir === 1 ? 0 : 18, byy = hy - 32; poly([bx, byy, bx - 22, byy - 14, bx - 22, byy + 14]); ctx.fill(); ctx.stroke(); poly([bx, byy, bx + 22, byy - 14, bx + 22, byy + 14]); ctx.fill(); ctx.stroke(); ctx.fillStyle = c2; circ(bx, byy, 6); ctx.fill(); ctx.stroke(); }
  else if (sh === 'flowercrown') { const cols = ['#ff6a8a', '#ffd040', '#ffffff', '#a070ff', '#ff9a40']; for (let i = 0; i < 7; i++) { const a = Math.PI * (1.05 + i * 0.15); ctx.fillStyle = cols[i % 5]; circ(Math.cos(a) * 34, hy - 6 + Math.sin(a) * 22, 8); ctx.fill(); ctx.stroke(); } }
  else if (sh === 'tophat') { ctx.fillStyle = c; ell(0, hy - 24, 44, 10); ctx.fill(); ctx.stroke(); rr(-26, hy - 80, 52, 58, 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = c2; ctx.fillRect(-26, hy - 36, 52, 9); }
  else if (sh === 'beret') { ctx.fillStyle = c; ell(-6, hy - 28, 40, 16, -0.15); ctx.fill(); ctx.stroke(); line(-4, hy - 44, 0, hy - 52, OUT, 4); }
  else if (sh === 'santa') { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-34, hy - 14); ctx.quadraticCurveTo(-10, hy - 70, 30, hy - 58); ctx.lineTo(34, hy - 14); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; rr(-38, hy - 20, 76, 14, 7); ctx.fill(); ctx.stroke(); circ(32, hy - 58, 9); ctx.fill(); ctx.stroke(); }
  else if (sh === 'pumpkinhat') { ctx.fillStyle = c; ell(0, hy - 20, 40, 28); ctx.fill(); ctx.stroke(); ctx.strokeStyle = shade(c, -0.25); for (const s of [-16, 0, 16]) { ctx.beginPath(); ctx.moveTo(s, hy - 46); ctx.quadraticCurveTo(s * 1.4, hy - 20, s, hy + 6); ctx.stroke(); } ctx.fillStyle = '#4a8a3a'; rr(-4, hy - 58, 8, 14, 3); ctx.fill(); }
  else if (sh === 'chef') { ctx.fillStyle = '#fff'; rr(-28, hy - 34, 56, 18, 4); ctx.fill(); ctx.stroke(); for (const [x, y, r] of [[-18, hy - 48, 16], [0, hy - 56, 18], [18, hy - 48, 16]]) { circ(x, y, r); ctx.fill(); ctx.stroke(); } ctx.fillStyle = '#fff'; ctx.fillRect(-26, hy - 50, 52, 20); }
  else if (sh === 'witch') { ctx.fillStyle = c; ell(0, hy - 20, 52, 12); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-26, hy - 22); ctx.lineTo(10, hy - 96); ctx.lineTo(26, hy - 22); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = c2; ctx.fillRect(-24, hy - 34, 48, 8); }
  else if (sh === 'earmuffs') { line(-34, hy - 4, 34, hy - 4, OUT, 8); ctx.strokeStyle = c2; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, hy - 2, 36, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); ctx.fillStyle = c; ctx.strokeStyle = OUT; ctx.lineWidth = 3; for (const s of dir >= 2 ? [0] : [-1, 1]) { circ(s * 36, hy + 6, 13); ctx.fill(); ctx.stroke(); } }
}
function drawSpecs(s, dir, ey) {
  if (!s || dir === 1) return; const c = s.c || '#3a2a20';
  ctx.strokeStyle = c; ctx.lineWidth = 3.5;
  const pts = dir === 0 ? [-13, 13] : [12];
  for (const x of pts) {
    if (s.sh === 'heart') { ctx.fillStyle = 'rgba(255,90,140,0.55)'; drawHeart(x, ey, 11, 'rgba(255,90,140,0.7)'); }
    else if (s.sh === 'star') { starPath(x, ey, 13, 6); ctx.fillStyle = 'rgba(255,210,60,0.6)'; ctx.fill(); ctx.stroke(); }
    else { circ(x, ey, 10); if (s.sh === 'sun') { ctx.fillStyle = 'rgba(20,20,30,0.85)'; ctx.fill(); } ctx.stroke(); }
  }
  if (dir === 0) line(-3, ey - 2, 3, ey - 2, c, 3); else line(22, ey - 2, 30, ey - 4, c, 3);
}

// animal head shapes; hy = head centre, all coords facing right for side view
function animalHead(c, dir, hy, blink) {
  const sp = c.sp, f = c.fur, f2 = c.fur2, ol = OUT;
  const front = dir === 0, back = dir === 1, side = dir >= 2;
  const fx = side ? 10 : 0; // face offset
  const headR = sp === 'frog' ? 38 : sp === 'capybara' ? 36 : 35;
  const ears = () => {
    if (sp === 'rabbit') for (const s of side ? [-0.3] : [-1, 1]) { ctx.save(); ctx.translate(s * 14, hy - 36); ctx.rotate(s * 0.15); ctx.fillStyle = ol; ell(0, -18, 13, 30); ctx.fill(); ctx.fillStyle = f; ell(0, -18, 10, 27); ctx.fill(); if (!back) { ctx.fillStyle = f2; ell(0, -16, 5, 19); ctx.fill(); } ctx.restore(); }
    if (sp === 'bear' || sp === 'capybara' || sp === 'badger') { const r = sp === 'bear' ? 14 : 9; for (const s of side ? [-0.4] : [-1, 1]) { ctx.fillStyle = ol; circ(s * 26, hy - 26, r + 3); ctx.fill(); ctx.fillStyle = f; circ(s * 26, hy - 26, r); ctx.fill(); if (!back) { ctx.fillStyle = sp === 'badger' ? '#3a3a40' : shade(f, -0.25); circ(s * 26, hy - 25, r * 0.5); ctx.fill(); } } }
    if (sp === 'cat') for (const s of side ? [-0.2, 0.7] : [-1, 1]) { ctx.fillStyle = ol; poly([s * 30 - 14, hy - 18, s * 26, hy - 54, s * 30 + 14 * (s > 0 ? 1 : -1) * -1 + s * 2, hy - 22]); ctx.fill(); poly([s * 30 - 16, hy - 16, s * 28, hy - 56, s * 14 + 4, hy - 30]); ctx.fill(); ctx.fillStyle = f; poly([s * 30 - 11, hy - 20, s * 27, hy - 50, s * 14 + 6, hy - 30]); ctx.fill(); if (!back) { ctx.fillStyle = f2; poly([s * 27 - 5, hy - 26, s * 26, hy - 42, s * 18 + 4, hy - 30]); ctx.fill(); } }
    if (sp === 'mouse') for (const s of side ? [-0.3] : [-1, 1]) { ctx.fillStyle = ol; circ(s * 28, hy - 28, 22); ctx.fill(); ctx.fillStyle = f; circ(s * 28, hy - 28, 19); ctx.fill(); if (!back) { ctx.fillStyle = f2; circ(s * 28, hy - 27, 12); ctx.fill(); } }
    if (sp === 'goat') { for (const s of side ? [-0.2] : [-1, 1]) { ctx.strokeStyle = ol; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(s * 14, hy - 28); ctx.quadraticCurveTo(s * 22, hy - 62, s * 42 - (side ? 20 : 0), hy - 50); ctx.stroke(); ctx.strokeStyle = shade(f2, 0.25); ctx.lineWidth = 8; ctx.stroke(); } }
    if (sp === 'sheep') { ctx.fillStyle = ol; for (let i = 0; i < 9; i++) { const a = Math.PI * (0.9 + i * 0.15); circ(Math.cos(a) * 32, hy + Math.sin(a) * 30 - 4, 17); ctx.fill(); } ctx.fillStyle = f; for (let i = 0; i < 9; i++) { const a = Math.PI * (0.9 + i * 0.15); circ(Math.cos(a) * 32, hy + Math.sin(a) * 30 - 4, 14); ctx.fill(); } }
    if (sp === 'hedgehog') { ctx.fillStyle = ol; for (let i = 0; i < 9; i++) { const a = Math.PI * (0.85 + i * 0.16) + (side ? -0.6 : 0); poly([Math.cos(a) * 22, hy + Math.sin(a) * 22, Math.cos(a + 0.18) * 52, hy + Math.sin(a + 0.18) * 50, Math.cos(a + 0.36) * 22, hy + Math.sin(a + 0.36) * 22]); ctx.fill(); } ctx.fillStyle = f; for (let i = 0; i < 9; i++) { const a = Math.PI * (0.85 + i * 0.16) + (side ? -0.6 : 0); poly([Math.cos(a) * 22, hy + Math.sin(a) * 22, Math.cos(a + 0.18) * 47, hy + Math.sin(a + 0.18) * 45, Math.cos(a + 0.36) * 22, hy + Math.sin(a + 0.36) * 22]); ctx.fill(); } }
    if (sp === 'bird') { ctx.fillStyle = f2; for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate((side ? -6 : 0) + (i - 1) * 6, hy - 32); ctx.rotate((i - 1) * 0.35 - (side ? 0.3 : 0)); ctx.fillStyle = ol; ell(0, -12, 7, 16); ctx.fill(); ctx.fillStyle = f2; ell(0, -12, 4.5, 13); ctx.fill(); ctx.restore(); } }
    if (sp === 'fox') for (const s of side ? [-0.35, 0.45] : [-1, 1]) { ctx.save(); ctx.translate(s * 22, hy - 28); ctx.rotate(s * 0.28); ctx.fillStyle = ol; poly([-15, 8, 0, -40, 15, 8]); ctx.fill(); ctx.fillStyle = f; poly([-11, 5, 0, -33, 11, 5]); ctx.fill(); ctx.fillStyle = '#5a3020'; poly([-5, -18, 0, -33, 5, -18]); ctx.fill(); if (!back) { ctx.fillStyle = f2; poly([-6, 4, 0, -18, 6, 4]); ctx.fill(); } ctx.restore(); }
    if (sp === 'squirrel') for (const s of side ? [-0.3] : [-1, 1]) { ctx.save(); ctx.translate(s * 22, hy - 30); ctx.rotate(s * 0.2); ctx.fillStyle = ol; ell(0, -8, 11, 18); ctx.fill(); ctx.fillStyle = f; ell(0, -8, 8, 15); ctx.fill(); ctx.fillStyle = shade(f, -0.2); poly([-4, -20, 0, -34, 4, -20]); ctx.fill(); if (!back) { ctx.fillStyle = f2; ell(0, -5, 4, 9); ctx.fill(); } ctx.restore(); }
    if (sp === 'pig') for (const s of side ? [-0.3] : [-1, 1]) { ctx.save(); ctx.translate(s * 24, hy - 28); ctx.rotate(s * 0.5); ctx.fillStyle = ol; poly([-13, 6, 2, -20, 14, 6]); ctx.fill(); ctx.fillStyle = f; poly([-9, 3, 2, -14, 10, 3]); ctx.fill(); ctx.fillStyle = f2; poly([-4, 1, 2, -8, 6, 1]); ctx.fill(); ctx.restore(); }
    if (sp === 'koala') for (const s of side ? [-0.45] : [-1, 1]) { ctx.fillStyle = ol; circ(s * 32, hy - 20, 22); ctx.fill(); ctx.fillStyle = f; circ(s * 32, hy - 20, 19); ctx.fill(); if (!back) { ctx.fillStyle = f2; circ(s * 32, hy - 19, 12); ctx.fill(); } }
    if (sp === 'deer') {
      for (const s of side ? [-0.2] : [-1, 1]) { ctx.strokeStyle = ol; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(s * 12, hy - 28); ctx.lineTo(s * 18, hy - 54); ctx.moveTo(s * 16, hy - 44); ctx.lineTo(s * 28, hy - 52); ctx.stroke(); ctx.strokeStyle = '#f2dcb0'; ctx.lineWidth = 4.5; ctx.stroke(); }
      for (const s of side ? [-0.7] : [-1, 1]) { ctx.save(); ctx.translate(s * 34, hy - 14); ctx.rotate(s * 0.9); ctx.fillStyle = ol; ell(0, -6, 10, 19); ctx.fill(); ctx.fillStyle = f; ell(0, -6, 7, 16); ctx.fill(); if (!back) { ctx.fillStyle = '#ffc8c8'; ell(0, -6, 3.5, 10); ctx.fill(); } ctx.restore(); }
    }
    if (sp === 'dog' && back) for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 30, hy - 18); ctx.rotate(s * -0.35); ctx.fillStyle = ol; ell(0, 18, 14, 27); ctx.fill(); ctx.fillStyle = f2; ell(0, 18, 11, 24); ctx.fill(); ctx.restore(); }
    if (sp === 'duck') { ctx.fillStyle = ol; ell(side ? -4 : 2, hy - 38, 6, 12, 0.4); ctx.fill(); ctx.fillStyle = f; ell(side ? -4 : 2, hy - 38, 3.5, 9, 0.4); ctx.fill(); }
  };
  ears();
  // head base
  ctx.fillStyle = ol;
  if (sp === 'frog') { ell(0, hy + 2, headR + 4, headR - 4); ctx.fill(); for (const s of side ? [0.5] : [-1, 1]) { circ(s * 20, hy - 24, 17); ctx.fill(); } }
  else if (sp === 'capybara') { rr(-36 + (side ? 4 : 0), hy - 34, 72 + (side ? 12 : 0), 70, 30); ctx.fill(); }
  else { circ(0, hy, headR + 4); ctx.fill(); }
  ctx.fillStyle = sp === 'sheep' && !back ? f2 : f;
  if (sp === 'frog') { ell(0, hy + 2, headR, headR - 8); ctx.fill(); for (const s of side ? [0.5] : [-1, 1]) { circ(s * 20, hy - 24, 13); ctx.fill(); } }
  else if (sp === 'capybara') { rr(-32 + (side ? 4 : 0), hy - 30, 64 + (side ? 12 : 0), 62, 27); ctx.fill(); }
  else { circ(0, hy, headR); ctx.fill(); }
  if (sp === 'sheep') { ctx.fillStyle = f; for (let i = 0; i < 5; i++) { circ(-22 + i * 11, hy - 30, 11); ctx.fill(); } if (!back) for (const s of side ? [-0.6] : [-1, 1]) { ctx.fillStyle = ol; ell(s * 38, hy - 2, 14, 8, s * 0.3); ctx.fill(); ctx.fillStyle = f2; ell(s * 38, hy - 2, 11, 5.5, s * 0.3); ctx.fill(); } }
  if (sp === 'dog' && !back) for (const s of side ? [-0.55] : [-1, 1]) { ctx.save(); ctx.translate(s * 30, hy - 18); ctx.rotate(s * -0.35); ctx.fillStyle = ol; ell(0, 18, 14, 27); ctx.fill(); ctx.fillStyle = f2; ell(0, 18, 11, 24); ctx.fill(); ctx.restore(); }
  if (sp === 'penguin' && !back) { ctx.fillStyle = f2; if (side) { ell(fx + 12, hy + 6, 22, 24); ctx.fill(); } else { circ(-12, hy + 2, 19); ctx.fill(); circ(12, hy + 2, 19); ctx.fill(); ell(0, hy + 14, 26, 18); ctx.fill(); } }
  if (sp === 'koala' && !back) { ctx.fillStyle = shade(f, 0.18); ell(fx + (side ? 10 : 0), hy + 10, 18, 13); ctx.fill(); }
  if (sp === 'badger' && !back) { ctx.fillStyle = f2; ell(fx, hy - 10, 9, 28); ctx.fill(); ctx.fillStyle = '#3a3a40'; for (const s of side ? [1] : [-1, 1]) { ell(fx + s * 16, hy + 2, 9, 12, s * 0.3); ctx.fill(); } }
  if (sp === 'tortoise' && !back) { ctx.fillStyle = shade(f, 0.2); ell(fx - 6, hy - 14, 14, 7, -0.3); ctx.fill(); }
  if (back) {
    if (sp === 'badger') { ctx.fillStyle = f2; ell(0, hy - 4, 9, 30); ctx.fill(); }
    if (sp === 'hedgehog') { ctx.fillStyle = f; circ(0, hy, headR - 2); ctx.fill(); }
    return;
  }
  // muzzle / beak / face patch
  if (sp === 'bear' || sp === 'capybara' || sp === 'goat' || sp === 'tortoise' && false) { ctx.fillStyle = f2; ell(fx + (side ? 16 : 0), hy + 12, sp === 'capybara' ? 22 : 16, sp === 'capybara' ? 15 : 11); ctx.fill(); ctx.fillStyle = '#3a2a2a'; ell(fx + (side ? 26 : 0), hy + 6, 7, 5); ctx.fill(); }
  if (sp === 'fox') { ctx.fillStyle = f2; if (side) poly([fx - 4, hy + 2, fx + 36, hy + 4, fx + 30, hy + 18, fx + 4, hy + 24]); else { ell(fx - 13, hy + 13, 15, 12); ctx.fill(); ell(fx + 13, hy + 13, 15, 12); } ctx.fill(); ctx.fillStyle = '#2a1a1a'; ell(fx + (side ? 33 : 0), hy + 6, 6, 4.5); ctx.fill(); }
  if (sp === 'dog' || sp === 'squirrel' || sp === 'deer') { ctx.fillStyle = sp === 'dog' ? shade(f, 0.3) : f2; ell(fx + (side ? 16 : 0), hy + 12, sp === 'dog' ? 18 : 14, sp === 'dog' ? 12 : 10); ctx.fill(); ctx.fillStyle = sp === 'squirrel' ? '#7a4a3a' : '#2a1a1a'; ell(fx + (side ? 28 : 0), hy + 6, sp === 'dog' ? 8 : 6, sp === 'dog' ? 6 : 4.5); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.6)'; circ(fx + (side ? 26 : -2), hy + 4, 2); ctx.fill(); }
  if (sp === 'pig') { const sx = fx + (side ? 26 : 0); ctx.fillStyle = ol; ell(sx, hy + 10, side ? 11 : 16, 12); ctx.fill(); ctx.fillStyle = f2; ell(sx, hy + 10, side ? 8 : 13, 9); ctx.fill(); ctx.fillStyle = shade(f2, -0.35); for (const k of side ? [3] : [-5, 5]) { ell(sx + k, hy + 10, 2.5, 3.5); ctx.fill(); } }
  if (sp === 'koala') { ctx.fillStyle = ol; ell(fx + (side ? 26 : 0), hy + 6, side ? 9 : 10, 13); ctx.fill(); ctx.fillStyle = '#3a3440'; ell(fx + (side ? 26 : 0), hy + 6, side ? 6.5 : 7.5, 10.5); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ell(fx + (side ? 24 : -3), hy + 1, 2, 3); ctx.fill(); }
  if (sp === 'penguin') { ctx.fillStyle = ol; if (side) poly([24, hy + 2, 48, hy + 8, 24, hy + 15]); else poly([-9, hy + 7, 9, hy + 7, 0, hy + 21]); ctx.fill(); ctx.fillStyle = '#ffb040'; if (side) poly([26, hy + 4.5, 42, hy + 8, 26, hy + 12]); else poly([-6, hy + 9, 6, hy + 9, 0, hy + 18]); ctx.fill(); }
  if (sp === 'duck') { ctx.fillStyle = ol; if (side) rr(18, hy + 2, 36, 18, 9); else ell(fx, hy + 13, 22, 11); ctx.fill(); ctx.fillStyle = f2; if (side) rr(21, hy + 5, 30, 12, 6); else ell(fx, hy + 13, 18.5, 7.5); ctx.fill(); ctx.strokeStyle = shade(f2, -0.3); ctx.lineWidth = 2; ctx.beginPath(); if (side) { ctx.moveTo(22, hy + 11); ctx.lineTo(48, hy + 11); } else { ctx.moveTo(fx - 15, hy + 13); ctx.lineTo(fx + 15, hy + 13); } ctx.stroke(); }
  if (sp === 'hedgehog') { ctx.fillStyle = f2; ell(fx + (side ? 8 : 0), hy + 6, 26, 24); ctx.fill(); ctx.fillStyle = '#2a2020'; circ(fx + (side ? 32 : 0), hy + 8, 5); ctx.fill(); }
  if (sp === 'bird') { ctx.fillStyle = ol; if (side) poly([22, hy - 2, 52, hy + 8, 22, hy + 18]); else poly([-11, hy + 6, 11, hy + 6, 0, hy + 22]); ctx.fill(); ctx.fillStyle = f2; if (side) poly([24, hy + 1, 46, hy + 8, 24, hy + 15]); else poly([-8, hy + 8, 8, hy + 8, 0, hy + 19]); ctx.fill(); }
  if (sp === 'mouse' || sp === 'cat' || sp === 'rabbit') { ctx.fillStyle = sp === 'mouse' ? f2 : '#ff8aa8'; ell(fx + (side ? 30 : 0), hy + 8, 5, 4); ctx.fill(); }
  if (sp === 'cat' || sp === 'mouse') { ctx.strokeStyle = 'rgba(60,40,40,0.6)'; ctx.lineWidth = 2; for (const s of side ? [1] : [-1, 1]) for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(fx + s * 14 + (side ? 18 : 0), hy + 10 + k * 3); ctx.lineTo(fx + s * 32 + (side ? 18 : 0), hy + 7 + k * 6); ctx.stroke(); } }
  if (sp === 'goat') { ctx.fillStyle = f2; poly([fx + (side ? 10 : -7), hy + 26, fx + (side ? 20 : 7), hy + 26, fx + (side ? 14 : 0), hy + 44]); ctx.fill(); for (const s of side ? [-0.5] : [-1, 1]) { ctx.fillStyle = ol; ell(s * 40, hy - 6, 15, 7, s * 0.4); ctx.fill(); ctx.fillStyle = f; ell(s * 40, hy - 6, 12, 5, s * 0.4); ctx.fill(); } }
  // eyes
  const ey = sp === 'frog' ? hy - 24 : hy - 4, gap = sp === 'frog' ? 20 : sp === 'capybara' ? 16 : 14;
  const style = c.eyeStyle || PERS_EYE[c.pers] || 'round';
  if (sp === 'frog') eyePair(fx, ey, gap, 7, style, blink, dir); else eyePair(fx, ey, gap, 6.5, sp === 'capybara' ? 'sleepy' : style, blink, dir);
  brows(fx, ey - 14, gap, PERS_BROW[c.pers], dir);
  // mouth
  ctx.strokeStyle = '#3a2020'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  if (sp === 'frog') { ctx.beginPath(); ctx.arc(fx + (side ? 8 : 0), hy + 2, side ? 18 : 22, 0.25, Math.PI - 0.25); ctx.stroke(); }
  else if (sp !== 'bird' && sp !== 'penguin' && sp !== 'duck') { const mx = fx + (side ? 22 : 0), my = hy + (sp === 'bear' || sp === 'capybara' || sp === 'goat' || sp === 'dog' || sp === 'koala' ? 18 : sp === 'pig' ? 24 : sp === 'fox' ? 17 : 14); ctx.beginPath(); ctx.arc(mx - 4, my, 4, 0.2, Math.PI - 0.2); ctx.stroke(); if (!side) { ctx.beginPath(); ctx.arc(mx + 4, my, 4, 0.2, Math.PI - 0.2); ctx.stroke(); } }
  // cheeks
  ctx.fillStyle = 'rgba(255,120,140,0.35)'; for (const s of side ? [0.9] : [-1, 1]) { ell(fx + s * 22, hy + 8, 7, 4.5); ctx.fill(); }
}

// tails sit behind the body (in front of it when seen from behind)
const TAILS = { fox: 1, squirrel: 1, dog: 1, pig: 1, deer: 1, duck: 1, penguin: 1 };
function drawTail(c, side, t, backView) {
  const sp = c.sp, f = c.fur, f2 = c.fur2, o = OUT, wag = Math.sin(t * (sp === 'dog' ? 9 : 2.4)) * (sp === 'dog' ? 0.25 : 0.08);
  ctx.save();
  if (backView) ctx.translate(0, -26); else if (side) ctx.translate(-20, -30); else ctx.translate(22, -34);
  ctx.rotate(wag + (side ? -0.25 : backView ? 0 : 0.2));
  if (sp === 'fox') { ctx.fillStyle = o; ell(-14, -16, 18, 34, -0.7); ctx.fill(); ctx.fillStyle = f; ell(-14, -16, 14.5, 30.5, -0.7); ctx.fill(); ctx.fillStyle = f2; ell(-30, -30, 9, 11, -0.7); ctx.fill(); }
  else if (sp === 'squirrel') { ctx.fillStyle = o; ell(-12, -34, 23, 42, -0.25); ctx.fill(); circ(-2, -74, 20); ctx.fill(); ctx.fillStyle = f; ell(-12, -34, 19.5, 38.5, -0.25); ctx.fill(); circ(-2, -74, 16.5); ctx.fill(); ctx.fillStyle = shade(f, 0.18); ell(-16, -36, 7, 26, -0.25); ctx.fill(); }
  else if (sp === 'dog') { ctx.strokeStyle = o; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-18, -8, -14, -30); ctx.stroke(); ctx.strokeStyle = f; ctx.lineWidth = 7; ctx.stroke(); }
  else if (sp === 'pig') { ctx.strokeStyle = o; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(-8, -4, 7, 0, Math.PI * 1.6); ctx.stroke(); ctx.strokeStyle = f2; ctx.lineWidth = 3.5; ctx.stroke(); }
  else if (sp === 'deer') { ctx.fillStyle = o; ell(-6, -6, 10, 12, -0.4); ctx.fill(); ctx.fillStyle = '#ffffff'; ell(-6, -6, 7, 9, -0.4); ctx.fill(); }
  else { ctx.fillStyle = o; poly([2, 4, -22, -4, -6, 12]); ctx.fill(); ctx.fillStyle = sp === 'duck' ? f : shade(f, 0.1); poly([0, 5, -16, -1, -5, 9]); ctx.fill(); }
  ctx.restore();
}
function drawChar(c, x, y, dir, st) {
  st = st || {};
  const t = st.t || 0, walk = st.walk != null ? st.walk : -1, side = dir >= 2;
  ctx.save(); ctx.translate(x, y);
  if (st.scale) ctx.scale(st.scale, st.scale);
  ctx.fillStyle = 'rgba(30,30,20,0.25)'; ell(0, 0, 30, 10); ctx.fill();
  if (dir === 2) ctx.scale(-1, 1);
  const bob = walk >= 0 ? Math.abs(Math.sin(walk * Math.PI * 2)) * 6 : Math.sin(t * 2.2) * 1.2;
  const sit = st.sit ? 14 : 0;
  ctx.translate(0, -bob + sit);
  const human = c.kind === 'human';
  const top = human ? (IT[c.top] || IT.tee) : { sh: c.dress ? 'dress' : 'tee', c: c.shirt, c2: c.shirt2, pat: c.pat || (c.shirt2 ? 'stripes' : 'plain') };
  if (!human && c.sp === 'sheep') top.pat = 'dots';
  const skin = human ? SKINS[c.skin || 0] : c.fur;
  // tortoise shell behind
  if (c.sp === 'tortoise') { ctx.fillStyle = OUT; ell(side ? -20 : 0, -42, 36, 32); ctx.fill(); ctx.fillStyle = c.fur2; ell(side ? -20 : 0, -42, 32, 28); ctx.fill(); ctx.strokeStyle = shade(c.fur2, -0.3); ctx.lineWidth = 3; for (let i = -1; i <= 1; i++) { rr((side ? -20 : 0) + i * 18 - 8, -56, 16, 22, 5); ctx.stroke(); } }
  if (TAILS[c.sp] && dir !== 1) drawTail(c, side, t, false);
  // feet
  const sw = walk >= 0 ? Math.sin(walk * Math.PI * 2) * 7 : 0;
  ctx.fillStyle = OUT;
  const shoe = human ? (c.shoe || '#6a4a3a') : shade(c.fur, -0.15);
  for (const s of side ? [1, -1] : [-1, 1]) {
    const fx = side ? s * sw : s * 11, fy = side ? -6 : -6 - (s * sw > 0 ? s * sw * 0.5 : 0);
    ctx.fillStyle = OUT; ell(fx + (side ? 4 : 0), fy, 12, 8); ctx.fill(); ctx.fillStyle = shoe; ell(fx + (side ? 4 : 0), fy - 1, 9, 5.5); ctx.fill();
  }
  // legs
  ctx.fillStyle = human ? skin : c.fur;
  if (!(top.sh === 'dress' || top.sh === 'coat')) { ctx.fillStyle = human ? '#4a5a8a' : shade(c.fur, -0.08); rr(-15, -24, 30, 16, 6); ctx.fill(); }
  // body + top
  const bw = 40, by0 = -56, by1 = -18;
  // back arm
  const armSw = walk >= 0 ? Math.sin(walk * Math.PI * 2) * 0.5 : 0;
  const tool = st.tool, swing = st.swing || 0;
  if (side) { ctx.save(); ctx.translate(-4, by0 + 6); ctx.rotate(-armSw); ctx.fillStyle = OUT; rr(-6, -2, 12, 30, 6); ctx.fill(); ctx.fillStyle = top.c; rr(-4, 0, 8, 16, 4); ctx.fill(); ctx.fillStyle = skin; circ(0, 25, 6); ctx.fill(); ctx.restore(); }
  drawTopShape(top, bw, by0, by1, dir, t);
  if (TAILS[c.sp] && dir === 1) drawTail(c, false, t, true);
  // front arms
  const drawArm = (ax, rot, hold) => {
    ctx.save(); ctx.translate(ax, by0 + 6); ctx.rotate(rot);
    ctx.fillStyle = OUT; rr(-7, -3, 14, 32, 7); ctx.fill(); ctx.fillStyle = top.sh === 'tank' ? skin : top.c; rr(-4.5, -1, 9, 18, 4); ctx.fill();
    ctx.fillStyle = skin; circ(0, 25, 6.5); ctx.fill();
    if (hold) { ctx.translate(0, 25); drawHeldTool(hold, st); }
    ctx.restore();
  };
  if (side) drawArm(6, armSw - (tool ? 0.9 + swing : 0), tool);
  else if (dir === 0) { drawArm(-24, 0.25 + armSw * 0.6, null); drawArm(24, -0.25 - armSw * 0.6 - (tool ? 0.3 + swing * 0.8 : 0), tool); }
  else { drawArm(-24, 0.25 - armSw * 0.6, null); drawArm(24, -0.25 + armSw * 0.6, tool); }
  // head
  const hy = -96 + (st.nod ? Math.sin(t * 10) * 2 : 0);
  ctx.save(); ctx.translate(0, 0);
  if (human) {
    drawHair(HAIRS[c.hair || 0], HAIRC[c.hairCol || 0], dir, hy, 'back');
    ctx.fillStyle = OUT; circ(0, hy, 38); ctx.fill(); ctx.fillStyle = skin; circ(0, hy, 34); ctx.fill();
    if (dir !== 1) {
      const fx = side ? 12 : 0;
      ctx.fillStyle = skin; if (side) { circ(-14, hy + 4, 7); ctx.fill(); }
      eyePair(fx, hy + 2, 14, 6.5, EYES[c.eyes || 0], st.blink, dir);
      ctx.fillStyle = 'rgba(255,120,130,0.4)'; for (const s of side ? [1] : [-1, 1]) { ell(fx + s * 21, hy + 13, 7, 4.5); ctx.fill(); }
      ctx.strokeStyle = '#7a3a30'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath();
      if (st.happy) { ctx.fillStyle = '#c04a4a'; ctx.arc(fx + (side ? 8 : 0), hy + 16, 6, 0, Math.PI); ctx.fill(); }
      else { ctx.arc(fx + (side ? 8 : 0), hy + 15, 4, 0.3, Math.PI - 0.3); ctx.stroke(); }
      if (st.swollen) { ctx.fillStyle = '#ff9aa0'; ell(fx - 12, hy + 4, 13, 13); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke(); }
    }
    drawHair(HAIRS[c.hair || 0], HAIRC[c.hairCol || 0], dir, hy, 'front');
    drawSpecs(IT[c.specs], dir, hy + 2);
    drawHat(IT[c.hat], dir, hy);
  } else {
    animalHead(c, dir, hy, st.blink);
    if (c.hat) drawHat(c.hat, dir, hy);
    if (c.apron && dir !== 1) { ctx.fillStyle = '#fff'; rr(-16, by0 + 8, 32, 32, 6); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2.5; ctx.stroke(); }
  }
  ctx.restore();
  ctx.restore();
}
function drawHeldTool(tool, st) {
  const g = tool.startsWith('g'), id = g ? tool.slice(1) : tool, metal = g ? '#ffcc3a' : '#b8c0c8', wood = '#a87040';
  ctx.lineCap = 'round';
  if (id === 'pathkit') { line(0, 0, 0, -40, OUT, 8); line(0, 0, 0, -40, wood, 4); ctx.fillStyle = '#c8c0b0'; ctx.strokeStyle = OUT; ctx.lineWidth = 4; rr(-20, -66, 40, 28, 8); ctx.fill(); ctx.stroke(); return; }
  if (id === 'net') { line(0, 0, 0, -70, OUT, 8); line(0, 0, 0, -70, g ? '#ffcc3a' : wood, 4); ctx.strokeStyle = OUT; ctx.lineWidth = 6; circ(0, -88, 20); ctx.stroke(); ctx.strokeStyle = metal; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.45)'; circ(0, -88, 18); ctx.fill(); }
  else if (id === 'rod') { if (!st.fishing) { line(0, 0, 6, -80, OUT, 7); line(0, 0, 6, -80, g ? '#ffcc3a' : wood, 3.5); ctx.fillStyle = '#e04040'; circ(4, -8, 6); ctx.fill(); } else { line(0, 0, 50, -60, OUT, 7); line(0, 0, 50, -60, g ? '#ffcc3a' : wood, 3.5); } }
  else if (id === 'shovel') { line(0, 10, 0, -50, OUT, 8); line(0, 10, 0, -50, wood, 4); ctx.fillStyle = OUT; rr(-13, -78, 26, 32, 10); ctx.fill(); ctx.fillStyle = metal; rr(-10, -75, 20, 26, 8); ctx.fill(); }
  else if (id === 'axe') { line(0, 6, 0, -50, OUT, 8); line(0, 6, 0, -50, wood, 4); ctx.fillStyle = OUT; poly([-2, -56, 26, -66, 26, -34, -2, -42]); ctx.fill(); ctx.fillStyle = metal; poly([1, -53, 22, -61, 22, -38, 1, -45]); ctx.fill(); }
  else if (id === 'can') { ctx.fillStyle = OUT; rr(-16, -26, 32, 28, 8); ctx.fill(); ctx.fillStyle = g ? '#ffcc3a' : '#5ab0e0'; rr(-13, -23, 26, 22, 6); ctx.fill(); line(10, -16, 30, -30, OUT, 7); line(10, -16, 30, -30, g ? '#ffcc3a' : '#5ab0e0', 3.5); }
  else if (id === 'sling') { line(0, 6, 0, -24, OUT, 8); line(0, 6, 0, -24, wood, 4); ctx.strokeStyle = OUT; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-14, -48); ctx.quadraticCurveTo(0, -18, 14, -48); ctx.stroke(); ctx.strokeStyle = g ? '#ffcc3a' : wood; ctx.lineWidth = 3.5; ctx.stroke(); }
}
// an emote bubble over a character
function drawEmote(x, y, kind, t) { bubble(x + 34, y - 168, kind, t); }

// ---- critters ----
function fishPath(shape, c1, c2, s) {
  ctx.save(); ctx.scale(s, s); ctx.lineWidth = 3 / s; ctx.strokeStyle = OUT; ctx.lineJoin = 'round';
  const body = (rx, ry) => { ell(0, 0, rx, ry); ctx.fillStyle = c1; ctx.fill(); ctx.stroke(); };
  const tail = (x, h) => { poly([x, 0, x + h * 1.1, -h, x + h * 0.8, 0, x + h * 1.1, h]); ctx.fillStyle = c2; ctx.fill(); ctx.stroke(); };
  const eye = (x, y, r) => { ctx.fillStyle = '#fff'; circ(x, y, r); ctx.fill(); ctx.fillStyle = '#1a1a1a'; circ(x + r * 0.2, y, r * 0.55); ctx.fill(); };
  if (shape === 'fish' || shape === 'goldfish' || shape === 'tall') {
    const ry = shape === 'tall' ? 26 : shape === 'goldfish' ? 20 : 15, rx = shape === 'tall' ? 26 : 34;
    tail(rx - 6, shape === 'goldfish' ? 20 : 15);
    if (shape === 'tall') { poly([-4, -ry, 10, -ry - 22, 16, -ry + 6]); ctx.fillStyle = c2; ctx.fill(); ctx.stroke(); poly([-4, ry, 10, ry + 22, 16, ry - 6]); ctx.fill(); ctx.stroke(); }
    body(rx, ry);
    ctx.fillStyle = c2; ctx.save(); ell(0, 0, rx, ry); ctx.clip(); ctx.globalAlpha = 0.55; ctx.fillRect(-rx, ry * 0.25, rx * 2, ry); if (shape === 'tall') for (let i = -1; i <= 1; i++) ctx.fillRect(i * 12 - 3, -ry, 6, ry * 2); ctx.restore();
    poly([-6, -ry + 2, 8, -ry - 10, 16, -ry + 4]); ctx.fillStyle = c2; ctx.fill(); ctx.stroke();
    eye(-rx * 0.62, -ry * 0.2, 5); ctx.strokeStyle = shade(c1, -0.3); ctx.beginPath(); ctx.arc(-rx * 0.35, 0, ry * 0.7, -1, 1); ctx.stroke();
  } else if (shape === 'long') {
    ctx.beginPath(); ctx.moveTo(-40, -6); ctx.bezierCurveTo(-10, -18, 10, 14, 44, -2); ctx.lineTo(44, 6); ctx.bezierCurveTo(10, 22, -10, -6, -40, 8); ctx.closePath(); ctx.fillStyle = c1; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = c2; ctx.lineWidth = 3 / s; ctx.beginPath(); ctx.moveTo(-30, -6); ctx.bezierCurveTo(-6, -14, 12, 10, 40, -4); ctx.stroke(); eye(-32, -1, 4);
  } else if (shape === 'flat') { ell(0, 0, 36, 26); ctx.fillStyle = c1; ctx.fill(); ctx.stroke(); line(30, 0, 50, 4, OUT, 4 / s); ctx.fillStyle = c2; for (let i = 0; i < 5; i++) { circ(-14 + i * 8, (i % 2) * 8 - 4, 3); ctx.fill(); } eye(-18, -10, 4); eye(-8, -14, 4); }
  else if (shape === 'round') { body(28, 26); ctx.strokeStyle = OUT; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; line(Math.cos(a) * 28, Math.sin(a) * 26, Math.cos(a) * 36, Math.sin(a) * 33, OUT, 2.5 / s); } ctx.fillStyle = c2; ell(0, 10, 18, 10); ctx.fill(); tail(24, 10); eye(-12, -6, 6); }
  else if (shape === 'shark') { ctx.beginPath(); ctx.moveTo(-44, 2); ctx.quadraticCurveTo(-20, -22, 24, -10); ctx.lineTo(44, -24); ctx.lineTo(38, 0); ctx.lineTo(44, 20); ctx.lineTo(24, 8); ctx.quadraticCurveTo(-20, 18, -44, 2); ctx.closePath(); ctx.fillStyle = c1; ctx.fill(); ctx.stroke(); poly([-4, -14, 6, -34, 14, -12]); ctx.fill(); ctx.stroke(); ctx.fillStyle = c2; ell(-14, 6, 22, 6); ctx.fill(); eye(-30, -4, 3.5); }
  else if (shape === 'squid') { for (let i = 0; i < 5; i++) line(10, -8 + i * 4, 44, -14 + i * 7, c2, 4 / s); ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-24, -14); ctx.lineTo(14, -12); ctx.lineTo(14, 12); ctx.lineTo(-24, 14); ctx.closePath(); ctx.fillStyle = c1; ctx.fill(); ctx.stroke(); eye(6, -4, 5); }
  else if (shape === 'horse') { ctx.beginPath(); ctx.moveTo(-6, -34); ctx.quadraticCurveTo(14, -30, 8, -14); ctx.quadraticCurveTo(-8, 4, 6, 22); ctx.quadraticCurveTo(14, 34, 0, 36); ctx.quadraticCurveTo(-10, 30, -2, 24); ctx.quadraticCurveTo(-20, 6, -10, -18); ctx.lineTo(-26, -22); ctx.lineTo(-10, -32); ctx.closePath(); ctx.fillStyle = c1; ctx.fill(); ctx.stroke(); eye(-4, -24, 3.5); }
  else if (shape === 'butterfly') { body(22, 22); ctx.fillStyle = c2; for (let i = -1; i <= 1; i++) ctx.fillRect(i * 10 - 3, -20, 6, 40); ctx.strokeRect(-22, -1, 0, 0); tail(18, 10); eye(-12, -4, 4); }
  else if (shape === 'crab') { for (const sx of [-1, 1]) { for (let i = 0; i < 3; i++) line(sx * 20, 6 + i * 5, sx * 36, 14 + i * 8, OUT, 4 / s); ctx.fillStyle = c2; ell(sx * 30, -16, 11, 8, sx * 0.5); ctx.fill(); ctx.stroke(); } ell(0, 4, 26, 18); ctx.fillStyle = c1; ctx.fill(); ctx.stroke(); eye(-8, -14, 4); eye(8, -14, 4); }
  else if (shape === 'tadpole') { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(24, -10, 42, 4); ctx.quadraticCurveTo(24, 4, 0, 6); ctx.fillStyle = c2; ctx.fill(); ctx.stroke(); body(16, 14); eye(-6, -4, 3); }
  else if (shape === 'frog') { body(28, 20); ctx.fillStyle = c1; for (const sx of [-1, 1]) { circ(sx * 13, -18, 9); ctx.fill(); ctx.stroke(); } eye(-13, -18, 5); eye(13, -18, 5); ctx.fillStyle = c2; ell(0, 8, 16, 8); ctx.fill(); }
  else if (shape === 'turtle') { ctx.fillStyle = c2; for (const [x, y] of [[-20, -16], [20, -16], [-20, 16], [20, 16]]) { ell(x, y, 9, 6); ctx.fill(); ctx.stroke(); } circ(-34, 0, 9); ctx.fill(); ctx.stroke(); body(28, 22); ctx.strokeStyle = shade(c1, -0.3); ctx.lineWidth = 2.5 / s; for (let i = -1; i <= 1; i++) { rr(i * 14 - 6, -8, 12, 16, 4); ctx.stroke(); } eye(-36, -2, 3); }
  ctx.restore();
}
function bugPath(shape, c1, c2, s, t) {
  ctx.save(); ctx.scale(s, s); ctx.lineWidth = 3 / s; ctx.strokeStyle = OUT; ctx.lineJoin = 'round';
  const flap = t != null ? 0.55 + 0.45 * Math.abs(Math.sin(t * 14)) : 1;
  const legs = (n, len) => { for (let i = 0; i < n; i++) for (const sx of [-1, 1]) line(sx * 6, -8 + i * 8, sx * len, -12 + i * 10, OUT, 3 / s); };
  const seg = (y, rx, ry, col) => { ell(0, y, rx, ry); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); };
  const eyes2 = (y, gap) => { ctx.fillStyle = '#1a1a1a'; circ(-gap, y, 3); ctx.fill(); circ(gap, y, 3); ctx.fill(); };
  if (shape === 'butterfly' || shape === 'moth') {
    for (const sx of [-1, 1]) { ctx.save(); ctx.scale(sx * flap, 1); ell(18, -10, 22, 18, -0.4); ctx.fillStyle = c1; ctx.fill(); ctx.stroke(); ell(14, 14, 14, 12, 0.4); ctx.fill(); ctx.stroke(); ctx.fillStyle = c2; circ(22, -12, 6); ctx.fill(); circ(14, 14, 4); ctx.fill(); ctx.restore(); }
    seg(0, 5, 18, '#3a3030'); line(-2, -16, -10, -30, OUT, 2 / s); line(2, -16, 10, -30, OUT, 2 / s);
  } else if (shape === 'bee' || shape === 'mosquito') {
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; for (const sx of [-1, 1]) { ell(sx * 14 * flap, -12, 14 * flap, 8, sx * 0.5); ctx.fill(); ctx.stroke(); }
    if (shape === 'mosquito') { seg(4, 4, 18, c1); legs(3, 22); } else { seg(4, 16, 18, c1); ctx.fillStyle = c2; for (const y of [-2, 10]) ctx.fillRect(-15, y, 30, 5); poly([0, 22, -4, 18, 4, 18]); ctx.fillStyle = OUT; ctx.fill(); }
    seg(-16, 9, 8, '#2a2a2a'); eyes2(-18, 4);
  } else if (shape === 'dragonfly') {
    ctx.fillStyle = 'rgba(220,240,255,0.7)'; for (const sx of [-1, 1]) for (const y of [-10, 2]) { ell(sx * 22, y, 22 * flap, 6, sx * 0.1); ctx.fill(); ctx.stroke(); }
    seg(10, 4, 26, c1); seg(-16, 8, 7, c2); eyes2(-18, 6);
  } else if (shape === 'firefly') { seg(0, 10, 16, c1); ctx.fillStyle = '#e8ff60'; ell(0, 10, 8, 8); ctx.fill(); seg(-14, 7, 6, '#3a2a2a'); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ell(-8, -2, 6, 12, 0.3); ctx.fill(); ell(8, -2, 6, 12, -0.3); ctx.fill(); }
  else if (shape === 'cricket' || shape === 'hopper' || shape === 'mantis') {
    for (const sx of [-1, 1]) { line(sx * 6, 6, sx * 22, -8, OUT, 4 / s); line(sx * 22, -8, sx * 18, 26, OUT, 3 / s); }
    if (shape === 'mantis') { for (const sx of [-1, 1]) { line(sx * 4, -14, sx * 16, -26, c1, 5 / s); line(sx * 16, -26, sx * 10, -34, c1, 4 / s); } seg(12, 7, 22, c1); seg(-16, 5, 8, c1); ctx.fillStyle = c1; poly([-10, -26, 10, -26, 0, -16]); ctx.fill(); ctx.stroke(); }
    else { seg(6, 11, 22, c1); seg(-18, 9, 8, c2); }
    eyes2(-20, 5); line(-3, -24, -14, -40, OUT, 2 / s); line(3, -24, 14, -40, OUT, 2 / s);
  } else if (shape === 'ladybug' || shape === 'beetle' || shape === 'stag' || shape === 'longhorn' || shape === 'roach' || shape === 'pill') {
    legs(3, 22);
    if (shape === 'stag') for (const sx of [-1, 1]) { ctx.strokeStyle = OUT; ctx.lineWidth = 8 / s; ctx.beginPath(); ctx.moveTo(sx * 4, -18); ctx.quadraticCurveTo(sx * 20, -32, sx * 6, -44); ctx.stroke(); ctx.strokeStyle = c2; ctx.lineWidth = 4 / s; ctx.stroke(); }
    if (shape === 'longhorn') for (const sx of [-1, 1]) { ctx.strokeStyle = OUT; ctx.lineWidth = 3 / s; ctx.beginPath(); ctx.moveTo(sx * 3, -18); ctx.quadraticCurveTo(sx * 30, -30, sx * 34, 10); ctx.stroke(); }
    const ry = shape === 'pill' ? 16 : shape === 'roach' ? 22 : 20; seg(4, shape === 'pill' ? 18 : 17, ry, c1);
    if (shape === 'pill') { ctx.strokeStyle = shade(c1, -0.35); for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(-16, 4 + i * 6); ctx.lineTo(16, 4 + i * 6); ctx.stroke(); } }
    else { line(0, -12, 0, 24, OUT, 2.5 / s); if (shape === 'ladybug') { ctx.fillStyle = c2; for (const [x, y] of [[-8, -2], [8, -2], [-9, 12], [9, 12], [0, 20]]) { circ(x, y, 4); ctx.fill(); } } else { ctx.fillStyle = 'rgba(255,255,255,0.4)'; ell(-7, -2, 4, 9, 0.2); ctx.fill(); } }
    seg(-16, 9, 7, shape === 'ladybug' ? '#2a2a2a' : c2); eyes2(-18, 5);
  } else if (shape === 'cicada') { ctx.fillStyle = 'rgba(230,245,255,0.6)'; for (const sx of [-1, 1]) { ell(sx * 10, 10, 10, 24, sx * 0.25); ctx.fill(); ctx.stroke(); } seg(-4, 14, 18, c1); seg(-20, 12, 7, c2); eyes2(-20, 11); }
  else if (shape === 'stick') { line(0, -36, 0, 36, OUT, 9 / s); line(0, -36, 0, 36, c1, 5 / s); for (const sx of [-1, 1]) for (const y of [-14, 6, 24]) line(0, y, sx * 22, y + 12, c1, 3 / s); }
  else if (shape === 'bag') { line(0, -40, 0, -22, '#ddd', 2 / s); ell(0, 0, 12, 24); ctx.fillStyle = c1; ctx.fill(); ctx.stroke(); ctx.strokeStyle = shade(c1, -0.3); for (let i = -2; i <= 2; i++) line(-10, i * 8, 10, i * 8 + 4, shade(c1, -0.3), 2 / s); }
  else if (shape === 'ant') { legs(3, 18); seg(14, 9, 11, c1); seg(0, 6, 6, c1); seg(-12, 8, 7, c1); }
  else if (shape === 'crab') { fishPath('crab', c1, c2, 1); }
  else if (shape === 'snail') { ctx.beginPath(); ctx.moveTo(-30, 14); ctx.lineTo(28, 14); ctx.quadraticCurveTo(34, 4, 24, 2); ctx.lineTo(-22, 6); ctx.closePath(); ctx.fillStyle = c2; ctx.fill(); ctx.stroke(); circ(0, -6, 20); ctx.fillStyle = c1; ctx.fill(); ctx.stroke(); ctx.strokeStyle = shade(c1, -0.35); ctx.beginPath(); for (let a = 0; a < 12; a += 0.3) ctx.lineTo(Math.cos(a) * a * 1.5, -6 + Math.sin(a) * a * 1.5); ctx.stroke(); line(24, 2, 30, -14, OUT, 2.5 / s); }
  else if (shape === 'long') { for (let i = 0; i < 7; i++) { line(-14, -24 + i * 8, 14, -24 + i * 8, OUT, 2.5 / s); seg(-24 + i * 8, 8, 6, i ? c1 : c2); } }
  else if (shape === 'spider' || shape === 'scorpion') {
    for (let i = 0; i < 4; i++) for (const sx of [-1, 1]) { ctx.strokeStyle = OUT; ctx.lineWidth = 4 / s; ctx.beginPath(); ctx.moveTo(sx * 6, -4 + i * 5); ctx.quadraticCurveTo(sx * 26, -18 + i * 10, sx * 30, 8 + i * 8); ctx.stroke(); }
    if (shape === 'scorpion') { ctx.strokeStyle = OUT; ctx.lineWidth = 7 / s; ctx.beginPath(); ctx.moveTo(0, 16); ctx.quadraticCurveTo(0, 44, -16, 36); ctx.stroke(); ctx.strokeStyle = c1; ctx.lineWidth = 4 / s; ctx.stroke(); for (const sx of [-1, 1]) { ell(sx * 20, -26, 7, 5); ctx.fillStyle = c1; ctx.fill(); ctx.stroke(); } }
    seg(10, 14, 15, c1); seg(-10, 10, 9, c2 || c1); eyes2(-14, 4);
    if (shape === 'spider') { ctx.fillStyle = c2; ell(0, 10, 6, 8); ctx.fill(); }
  } else if (shape === 'skater') { for (const sx of [-1, 1]) { line(0, -4, sx * 34, -20, OUT, 2.5 / s); line(0, 4, sx * 34, 22, OUT, 2.5 / s); } seg(0, 5, 16, c1); }
  ctx.restore();
}
function fossilPath(shape, c1, s) {
  ctx.save(); ctx.scale(s, s); ctx.lineWidth = 3 / s; ctx.strokeStyle = OUT; ctx.lineJoin = 'round';
  const dk = shade(c1, -0.3), F = () => { ctx.fillStyle = c1; ctx.fill(); ctx.stroke(); };
  if (shape === 'spiral') { circ(0, 0, 32); F(); ctx.strokeStyle = dk; ctx.beginPath(); for (let a = 0; a < 16; a += 0.2) ctx.lineTo(Math.cos(a) * a * 1.9, Math.sin(a) * a * 1.9); ctx.stroke(); }
  else if (shape === 'trilo') { ell(0, 0, 24, 34); F(); ctx.strokeStyle = dk; for (let i = -3; i <= 3; i++) line(-20, i * 8, 20, i * 8, dk, 2.5 / s); line(0, -32, 0, 32, dk, 4 / s); }
  else if (shape === 'amber') { poly([-20, -26, 18, -30, 30, 4, 10, 32, -26, 20]); ctx.fillStyle = '#ffb030'; ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(80,40,0,0.5)'; ell(0, 2, 9, 5); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ell(-10, -14, 6, 10, 0.5); ctx.fill(); }
  else if (shape === 'leaf') { rr(-30, -30, 60, 60, 12); F(); ctx.strokeStyle = dk; line(-18, 22, 18, -22, dk, 3 / s); for (let i = 0; i < 4; i++) { line(-10 + i * 8, 12 - i * 10, -18 + i * 8, -2 - i * 10, dk, 2 / s); line(-10 + i * 8, 12 - i * 10, 2 + i * 8, 16 - i * 10, dk, 2 / s); } }
  else if (shape === 'tooth') { poly([-18, -24, 18, -24, 0, 32]); F(); }
  else if (shape === 'lump') { ell(0, 4, 26, 20); F(); ell(-6, -14, 16, 12); F(); }
  else if (shape === 'egg') { ell(0, 0, 24, 32); F(); ctx.strokeStyle = dk; ctx.beginPath(); ctx.moveTo(-20, -4); ctx.lineTo(-8, 4); ctx.lineTo(2, -6); ctx.lineTo(14, 4); ctx.lineTo(22, -2); ctx.stroke(); }
  else if (shape === 'wing') { ctx.beginPath(); ctx.moveTo(-34, 20); ctx.lineTo(-10, -30); ctx.lineTo(34, -20); ctx.quadraticCurveTo(10, 0, 30, 24); ctx.closePath(); F(); for (let i = 0; i < 3; i++) line(-10, -30, 34 - i * 10, -14 + i * 14, dk, 2.5 / s); }
  else if (shape === 'skull') { ctx.beginPath(); ctx.moveTo(-34, 6); ctx.quadraticCurveTo(-30, -30, 6, -28); ctx.quadraticCurveTo(36, -24, 36, 4); ctx.lineTo(26, 24); ctx.lineTo(-20, 24); ctx.closePath(); F(); ctx.fillStyle = OUT; circ(-8, -6, 7); ctx.fill(); for (let i = 0; i < 5; i++) { ctx.fillStyle = '#fff8e0'; poly([-16 + i * 9, 24, -12 + i * 9, 34, -8 + i * 9, 24]); ctx.fill(); ctx.stroke(); } }
  else if (shape === 'tusk') { ctx.beginPath(); ctx.moveTo(-34, 24); ctx.quadraticCurveTo(-10, -40, 34, -20); ctx.quadraticCurveTo(-4, -20, -20, 30); ctx.closePath(); F(); }
  else if (shape === 'rib') { line(0, -32, 0, 32, OUT, 10 / s); line(0, -32, 0, 32, c1, 6 / s); for (let i = 0; i < 5; i++) for (const sx of [-1, 1]) { ctx.strokeStyle = OUT; ctx.lineWidth = 8 / s; ctx.beginPath(); ctx.moveTo(0, -24 + i * 11); ctx.quadraticCurveTo(sx * 30, -24 + i * 11, sx * 24, -4 + i * 11); ctx.stroke(); ctx.strokeStyle = c1; ctx.lineWidth = 4 / s; ctx.stroke(); } }
  else if (shape === 'tail') { for (let i = 0; i < 7; i++) { const x = -32 + i * 10, y = Math.sin(i * 0.6) * 12; ell(x, y, 7 - i * 0.5, 9 - i * 0.6); F(); } }
  else if (shape === 'plate') { for (let i = 0; i < 4; i++) { poly([-30 + i * 16, 20, -22 + i * 16, -24 + Math.abs(i - 1.5) * 8, -14 + i * 16, 20]); F(); } }
  else if (shape === 'fishbone') { line(-34, 0, 30, 0, OUT, 8 / s); line(-34, 0, 30, 0, c1, 4 / s); for (let i = 0; i < 6; i++) { line(-20 + i * 9, -16, -24 + i * 9, 16, c1, 3 / s); } poly([30, 0, 42, -12, 42, 12]); F(); circ(-34, 0, 10); F(); }
  else if (shape === 'sail') { ctx.beginPath(); ctx.moveTo(-34, 20); ctx.quadraticCurveTo(0, -60, 34, 20); ctx.closePath(); F(); for (let i = -3; i <= 3; i++) line(i * 8, 20, i * 6, -10 + Math.abs(i) * 7, dk, 2.5 / s); }
  else if (shape === 'jaw') { ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.arc(0, 0, 18, 0, Math.PI * 2, true); ctx.fillStyle = c1; ctx.fill('evenodd'); ctx.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; ctx.fillStyle = '#fff8e0'; poly([Math.cos(a) * 18, Math.sin(a) * 18, Math.cos(a + 0.2) * 10, Math.sin(a + 0.2) * 10, Math.cos(a + 0.45) * 18, Math.sin(a + 0.45) * 18]); ctx.fill(); } }
  else if (shape === 'bone') { line(-24, 20, 24, -20, OUT, 14 / s); line(-24, 20, 24, -20, c1, 9 / s); for (const [x, y] of [[-28, 14], [-20, 26], [28, -14], [20, -26]]) { circ(x, y, 8); F(); } }
  else if (shape === 'crab') { ell(0, -4, 30, 22); F(); poly([0, 14, -4, 36, 4, 36]); F(); }
  else { circ(0, 0, 28); F(); }
  ctx.restore();
}

// ---- generic item icons (cached) ----
const ICON = {};
function drawIcon(id, x, y, size, t) {
  let c = ICON[id];
  if (!c) { c = ICON[id] = mkCanvas(128, 128); const save = ctx; ctx = c.getContext('2d'); ctx.translate(64, 64); try { iconArt(IT[id] || { id, cat: '?' }); } catch (e) { if (window.__dev) console.error('icon ' + id, e); } ctx = save; }
  ctx.drawImage(c, x - size / 2, y - size / 2, size, size);
}
function iconArt(it) {
  const cat = it.cat, ol = OUT; ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = ol;
  const F = col => { ctx.fillStyle = col; ctx.fill(); ctx.stroke(); };
  if (cat === 'fish') fishPath(it.shape, it.c1, it.c2, 1.25);
  else if (cat === 'bug') bugPath(it.shape, it.c1, it.c2, 1.2);
  else if (cat === 'sea') seaIcon(it);
  else if (it.id === 'tmap') tmapIcon();
  else if (it.orn) ornIcon(it);
  else if (cat === 'fossil' || cat === 'fossilU') { if (cat === 'fossilU') { ctx.fillStyle = '#c8b08a'; ell(0, 6, 44, 34); F('#c8b08a'); ctx.fillStyle = '#a89070'; for (let i = 0; i < 6; i++) { circ(hash2(i, 1, 1) * 60 - 30, hash2(i, 2, 1) * 40 - 14, 5); ctx.fill(); } text('?', 0, 6, 40, '#fff', 'center', 900, OUT, 5); } else fossilPath(it.shape, it.c1, 1.2); }
  else if (cat === 'fruit') {
    if (it.id === 'coconut') { circ(0, 6, 38); F(it.c1); ctx.fillStyle = '#5a3a1a'; for (const [x, y] of [[-10, -8], [8, -8], [0, 6]]) { circ(x, y, 5); ctx.fill(); } }
    else if (it.id === 'cherry') { for (const s of [-1, 1]) { circ(s * 18, 18, 22); F(it.c1); ctx.fillStyle = 'rgba(255,255,255,0.5)'; circ(s * 18 - 7, 10, 6); ctx.fill(); } ctx.strokeStyle = '#4a7a2a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.quadraticCurveTo(-4, -30, 8, -40); ctx.moveTo(18, 0); ctx.quadraticCurveTo(10, -24, 8, -40); ctx.stroke(); }
    else if (it.id === 'pear') { ctx.beginPath(); ctx.arc(0, 16, 32, 0, Math.PI * 2); ctx.moveTo(18, -16); ctx.arc(0, -16, 18, 0, Math.PI * 2); F(it.c1); ctx.fillStyle = it.c1; circ(0, 6, 28); ctx.fill(); }
    else { circ(0, 6, 40); F(it.c1); if (it.id === 'peach') { line(0, -30, -6, 40, shade(it.c1, -0.2), 3); } if (it.id === 'orange') { ctx.fillStyle = shade(it.c1, -0.15); for (let i = 0; i < 8; i++) { circ(hash2(i, 3, 3) * 50 - 25, hash2(i, 4, 3) * 50 - 18, 2.5); ctx.fill(); } } ctx.fillStyle = 'rgba(255,255,255,0.45)'; ell(-16, -10, 9, 14, 0.5); ctx.fill(); }
    line(0, -34, 4, -48, '#6a4a2a', 6); ctx.fillStyle = '#5ab04a'; ell(16, -42, 14, 7, -0.4); F('#5ab04a');
  }
  else if (cat === 'mat' || cat === 'shell' || cat === 'mush' || cat === 'misc' || cat === 'present' || cat === 'bottle' || cat === 'pouch' || cat === 'recipe') matIcon(it, F);
  else if (cat === 'seed') { rr(-32, -38, 64, 78, 8); F('#e8d0a0'); ctx.fillStyle = '#c8a870'; ctx.fillRect(-32, -38, 64, 12); ctx.save(); ctx.translate(0, 36); ctx.scale(0.7, 0.7); ctx.drawImage(flowerSprite(it.sp, 'red', 3), -40, -88); ctx.restore(); }
  else if (cat === 'flower') { ctx.save(); ctx.scale(1.25, 1.25); ctx.drawImage(flowerSprite(it.sp, it.col, 3), -40, -60); ctx.restore(); }
  else if (cat === 'sapling') { rr(-26, 14, 52, 34, 8); F('#c8784a'); line(0, 14, 0, -20, '#7a5a3a', 6); ctx.fillStyle = it.fruit ? '#5ab04a' : it.id === 'pinesap' ? PINE.lf : '#6ac050'; circ(0, -28, 24); F(ctx.fillStyle); if (it.fruit) { ctx.fillStyle = FRUITS[it.fruit][0]; circ(-8, -24, 6); ctx.fill(); circ(10, -30, 6); ctx.fill(); } }
  else if (cat === 'dish') dishIcon(it, F);
  else if (cat === 'tool' && it.id === 'pathkit') pathKitIcon(F);
  else if (cat === 'tool') { ctx.save(); ctx.translate(-8, 40); ctx.rotate(0.5); drawHeldTool(it.id, {}); ctx.restore(); if (it.gold) { ctx.fillStyle = '#fff'; starPath(30, -36, 10, 4); ctx.fill(); } }
  else if (cat === 'furn') { furnIcon(it); }
  else if (cat === 'top') { ctx.save(); ctx.scale(1.3, 1.3); ctx.translate(0, 26); drawTopShape(it, 44, -50, -4, 0, 0); for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 22, -46); ctx.rotate(s * -0.6); rr(-7, -2, 14, 24, 6); F(it.sh === 'tank' ? 'rgba(0,0,0,0)' : it.c); ctx.restore(); } ctx.restore(); }
  else if (cat === 'hat') { ctx.save(); ctx.scale(1.2, 1.2); ctx.translate(0, 34); drawHat(it, 0, 0); ctx.restore(); }
  else if (cat === 'specs') { ctx.save(); ctx.scale(2.2, 2.2); drawSpecs(it, 0, 0); ctx.restore(); }
  else if (cat === 'wall' || cat === 'floor') { ctx.save(); rr(-44, -44, 88, 88, 10); ctx.clip(); drawSurface(it, -44, -44, 88, 88, cat === 'floor'); ctx.restore(); rr(-44, -44, 88, 88, 10); ctx.stroke(); }
  else { circ(0, 0, 30); F('#ccc'); text('?', 0, 0, 30, '#fff', 'center', 900); }
}
function matIcon(it, F) {
  const id = it.id, c = it.c1 || '#ccc';
  if (id === 'branch') { line(-36, 30, 36, -30, OUT, 13); line(-36, 30, 36, -30, c, 8); line(0, 0, 10, 24, OUT, 9); line(0, 0, 10, 24, c, 5); ctx.fillStyle = '#5ab04a'; ell(14, 28, 9, 5); F('#5ab04a'); }
  else if (id === 'wood') { rr(-40, -18, 80, 40, 14); F(c); ell(-40, 2, 12, 20); F('#e8c08a'); ctx.strokeStyle = '#b08850'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-40, 2, 6, 0, 6.3); ctx.stroke(); ctx.strokeStyle = OUT; }
  else if (id === 'stone') { poly([-34, 20, -26, -16, 4, -30, 32, -10, 34, 22]); F(c); ctx.fillStyle = '#c8c8d0'; ell(-6, -10, 12, 6); ctx.fill(); }
  else if (id === 'clay') { ell(0, 8, 38, 26); F(c); ctx.fillStyle = shade(c, 0.25); ell(-10, -2, 12, 7); ctx.fill(); }
  else if (id === 'iron' || id === 'gold') { poly([-30, 16, -20, -18, 8, -26, 30, -4, 22, 24]); F(c); ctx.fillStyle = '#fff'; starPath(-4, -6, 9, 3); ctx.fill(); }
  else if (id === 'weeds') { for (let i = -2; i <= 2; i++) { ctx.fillStyle = i % 2 ? '#5a9a3a' : '#4a8a2a'; ell(i * 12, 6, 9, 30, i * 0.3); F(ctx.fillStyle); } }
  else if (id === 'pinecone') { ell(0, 4, 24, 36); F(c); ctx.fillStyle = shade(c, 0.2); for (let r = 0; r < 5; r++) for (let k = -1; k <= 1; k++) { ell(k * 12, -22 + r * 12, 6, 4); ctx.fill(); } }
  else if (id === 'mapleleaf') { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 16 : 40; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.9); } ctx.closePath(); F(c); line(0, 10, 0, 44, OUT, 4); }
  else if (id === 'snowflake') { ctx.strokeStyle = OUT; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; line(Math.cos(a) * -38, Math.sin(a) * -38, Math.cos(a) * 38, Math.sin(a) * 38, OUT, 9); } for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; line(Math.cos(a) * -36, Math.sin(a) * -36, Math.cos(a) * 36, Math.sin(a) * 36, c, 5); } circ(0, 0, 10); F('#ffffff'); }
  else if (id === 'petal') { for (let i = 0; i < 5; i++) { const a = i * 1.257; ctx.save(); ctx.rotate(a); ell(0, -20, 14, 22); F(c); ctx.restore(); } circ(0, 0, 9); F('#ffe080'); }
  else if (id === 'starfrag') { starPath(0, 0, 40, 18); F(c); ctx.fillStyle = '#fff8c0'; starPath(-6, -6, 14, 6); ctx.fill(); }
  else if (id === 'acornnut') { ctx.save(); ctx.scale(1.0, 1.0); drawAcorn(0, 4, 44); ctx.restore(); }
  else if (id === 'pumpkin') { for (const [x, r] of [[-18, 24], [18, 24], [0, 28]]) { ell(x, 10, r, 30); F(c); } line(0, -20, 4, -36, '#4a7a2a', 8); }
  else if (id === 'cowrie') { ell(0, 0, 36, 26); F(c); line(-24, 0, 24, 0, shade(c, -0.4), 4); ctx.fillStyle = 'rgba(160,110,70,0.5)'; for (let i = 0; i < 6; i++) { circ(-20 + i * 8, -12, 3); ctx.fill(); } }
  else if (id === 'conch') { ctx.beginPath(); ctx.moveTo(-36, 20); ctx.quadraticCurveTo(-30, -30, 10, -36); ctx.lineTo(36, -10); ctx.quadraticCurveTo(10, 10, 20, 34); ctx.closePath(); F(c); ctx.fillStyle = '#fff0e8'; ell(4, 8, 14, 16, 0.4); ctx.fill(); }
  else if (id === 'sanddollar') { circ(0, 0, 36); F(c); ctx.fillStyle = shade(c, -0.2); for (let i = 0; i < 5; i++) { ctx.save(); ctx.rotate(i * 1.257); ell(0, -14, 4, 10); ctx.fill(); ctx.restore(); } }
  else if (id === 'coral') { ctx.strokeStyle = OUT; ctx.lineWidth = 16; const br = [[0, 36, 0, -6], [0, 4, -24, -24], [0, -6, 20, -34], [-12, -12, -30, -4]]; for (const [a, b, cc, d] of br) line(a, b, cc, d, OUT, 16); for (const [a, b, cc, d] of br) line(a, b, cc, d, c, 10); }
  else if (id === 'scallop') { ctx.beginPath(); ctx.moveTo(0, 30); for (let i = 0; i <= 8; i++) { const a = Math.PI * (1.1 + i * 0.1); ctx.lineTo(Math.cos(a) * 40, -4 + Math.sin(a) * 36); } ctx.closePath(); F(c); for (let i = 1; i < 8; i++) { const a = Math.PI * (1.1 + i * 0.1); line(0, 30, Math.cos(a) * 38, -4 + Math.sin(a) * 34, shade(c, -0.2), 2.5); } }
  else if (id === 'seaglass') { poly([-26, -10, 4, -28, 30, -6, 16, 24, -20, 20]); ctx.fillStyle = rgba(c, 0.8); ctx.fill(); ctx.stroke(); }
  else if (it.cat === 'mush') { const cap = id === 'flatmush' ? [44, 16] : id === 'skinnymush' ? [22, 22] : [38, 26]; rr(-9, -6, 18, 42, 6); F('#f4ead8'); ctx.beginPath(); ctx.ellipse(0, -4, cap[0], cap[1] + 8, 0, Math.PI, 0); ctx.closePath(); F(c); ctx.fillStyle = '#fff'; for (const [x, y] of [[-14, -16], [10, -20], [0, -10]]) { circ(x * cap[0] / 38, y, 5); ctx.fill(); } }
  else if (id === 'medicine') { rr(-20, -24, 40, 54, 10); F('#ffffff'); rr(-14, -40, 28, 18, 4); F('#e04040'); ctx.fillStyle = '#e04040'; ctx.fillRect(-4, -6, 8, 24); ctx.fillRect(-12, 2, 24, 8); }
  else if (id === 'wrap') { rr(-40, -18, 80, 36, 18); F('#ff8ab0'); ctx.fillStyle = '#fff'; for (let i = -3; i <= 3; i++) { circ(i * 11, 0, 4); ctx.fill(); } }
  else if (id === 'popper') { poly([-24, 36, 24, 36, 0, -24]); F('#ffd040'); ctx.fillStyle = '#ff5a5a'; ctx.fillRect(-14, 10, 28, 8); for (let i = 0; i < 6; i++) { ctx.fillStyle = ['#ff5a5a', '#5a9aff', '#5ad06a'][i % 3]; ctx.fillRect(-20 + i * 8, -40 + (i % 2) * 8, 5, 10); } }
  else if (id === 'sparkler') { line(0, 40, 0, -10, '#888', 5); ctx.fillStyle = '#ffe060'; starPath(0, -22, 22, 8); ctx.fill(); }
  else if (it.cat === 'present') { rr(-36, -24, 72, 58, 6); F('#ff6a6a'); ctx.fillStyle = '#ffd040'; ctx.fillRect(-6, -24, 12, 58); ctx.fillRect(-36, 2, 72, 10); for (const s of [-1, 1]) { ell(s * 14, -30, 14, 9, s * 0.4); F('#ffd040'); } }
  else if (it.cat === 'bottle') { ctx.save(); ctx.rotate(-0.6); rr(-18, -20, 36, 58, 12); ctx.fillStyle = 'rgba(160,230,220,0.7)'; ctx.fill(); ctx.stroke(); rr(-8, -40, 16, 22, 4); F('rgba(160,230,220,0.8)'); rr(-9, -48, 18, 10, 3); F('#b07840'); rr(-10, -6, 20, 30, 3); F('#fff4d8'); ctx.restore(); }
  else if (it.cat === 'pouch') { ctx.beginPath(); ctx.moveTo(-14, -26); ctx.quadraticCurveTo(-44, 10, -30, 32); ctx.lineTo(30, 32); ctx.quadraticCurveTo(44, 10, 14, -26); ctx.closePath(); F('#d8b070'); line(-16, -24, 16, -24, '#8a5a30', 6); drawAcorn(0, 10, 20); }
  else if (it.cat === 'recipe') { rr(-34, -40, 68, 80, 8); F('#fff8e8'); ctx.fillStyle = '#e0c890'; for (let i = 0; i < 4; i++) ctx.fillRect(-24, -20 + i * 14, 48, 5); ctx.fillStyle = '#5a9a5a'; starPath(22, -28, 12, 5); ctx.fill(); }
  else { circ(0, 0, 30); F(c); }
}

// ---- walls & floors ----
function drawSurface(s, x, y, w, h, isFloor) {
  const c = s.c, c2 = s.c2, pat = s.pat;
  ctx.fillStyle = c; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = c2; ctx.strokeStyle = c2;
  const step = isFloor ? 36 : 30;
  if (pat === 'dots') { for (let yy = y + 10; yy < y + h; yy += 22) for (let xx = x + 10 + ((yy - y) / 22 % 2) * 11; xx < x + w; xx += 22) { circ(xx, yy, 4); ctx.fill(); } }
  else if (pat === 'stripes') { for (let xx = x; xx < x + w; xx += 28) ctx.fillRect(xx, y, 12, h); }
  else if (pat === 'logs') { for (let yy = y; yy < y + h; yy += 26) { ctx.fillStyle = (yy - y) / 26 % 2 ? c : shade(c, -0.06); rr(x - 4, yy + 1, w + 8, 24, 12); ctx.fill(); ctx.strokeStyle = c2; ctx.lineWidth = 2; ctx.stroke(); } }
  else if (pat === 'brick') { ctx.lineWidth = 3; for (let yy = y, r = 0; yy < y + h; yy += 20, r++) { line(x, yy, x + w, yy, c2, 3); for (let xx = x + (r % 2) * 20; xx < x + w; xx += 40) line(xx, yy, xx, yy + 20, c2, 3); } }
  else if (pat === 'stars') { for (let yy = y + 14; yy < y + h; yy += 34) for (let xx = x + 14 + ((yy - y) / 34 % 2) * 17; xx < x + w; xx += 34) { starPath(xx, yy, 7, 3); ctx.fill(); } }
  else if (pat === 'clouds') { ctx.fillStyle = c2; for (let i = 0; i < w * h / 4000; i++) { const cx = x + hash2(i, 1, 5) * w, cy = y + hash2(i, 2, 5) * h; circ(cx, cy, 12); ctx.fill(); circ(cx + 14, cy + 2, 10); ctx.fill(); circ(cx - 12, cy + 3, 8); ctx.fill(); } }
  else if (pat === 'flowers') { for (let yy = y + 16; yy < y + h; yy += 36) for (let xx = x + 16 + ((yy - y) / 36 % 2) * 18; xx < x + w; xx += 36) { for (let i = 0; i < 5; i++) { circ(xx + Math.cos(i * 1.257) * 6, yy + Math.sin(i * 1.257) * 6, 4.5); ctx.fill(); } ctx.fillStyle = '#ffe080'; circ(xx, yy, 3); ctx.fill(); ctx.fillStyle = c2; } }
  else if (pat === 'waves') { ctx.lineWidth = 4; for (let yy = y + 12; yy < y + h; yy += 24) { ctx.beginPath(); for (let xx = x; xx <= x + w; xx += 6) ctx.lineTo(xx, yy + Math.sin(xx * 0.15) * 5); ctx.stroke(); } }
  else if (pat === 'plaid') { ctx.globalAlpha = 0.4; for (let yy = y; yy < y + h; yy += 30) ctx.fillRect(x, yy, w, 10); for (let xx = x; xx < x + w; xx += 30) ctx.fillRect(xx, y, 10, h); ctx.globalAlpha = 1; }
  else if (pat === 'trees') { for (let yy = y + 30; yy < y + h; yy += 50) for (let xx = x + 20 + ((yy - y) / 50 % 2) * 25; xx < x + w; xx += 50) { poly([xx, yy - 22, xx + 13, yy + 6, xx - 13, yy + 6]); ctx.fill(); } }
  else if (pat === 'leaves') { for (let i = 0; i < w * h / 1400; i++) { ctx.fillStyle = [c2, '#e8842a', '#d0502a'][i % 3]; ell(x + hash2(i, 7, 1) * w, y + hash2(i, 8, 1) * h, 7, 4, hash2(i, 9, 1) * 6); ctx.fill(); } }
  else if (pat === 'snow') { for (let i = 0; i < w * h / 900; i++) { circ(x + hash2(i, 3, 2) * w, y + hash2(i, 4, 2) * h, 2 + hash2(i, 5, 2) * 3); ctx.fill(); } }
  else if (pat === 'shells') { for (let yy = y + 18; yy < y + h; yy += 40) for (let xx = x + 18 + ((yy - y) / 40 % 2) * 20; xx < x + w; xx += 40) { ctx.beginPath(); ctx.arc(xx, yy + 6, 11, Math.PI, 0); ctx.lineTo(xx, yy + 12); ctx.closePath(); ctx.fill(); } }
  else if (pat === 'boards') { for (let yy = y, r = 0; yy < y + h; yy += step / 2, r++) { line(x, yy, x + w, yy, c2, 2.5); for (let xx = x + (r % 3) * 40; xx < x + w; xx += 120) line(xx, yy, xx, yy + step / 2, c2, 2.5); } }
  else if (pat === 'checker') { for (let yy = y, r = 0; yy < y + h; yy += step, r++) for (let xx = x + (r % 2) * step; xx < x + w; xx += step * 2) ctx.fillRect(xx, yy, step, step); }
  else if (pat === 'tiles') { for (let yy = y; yy < y + h; yy += step) line(x, yy, x + w, yy, c2, 3); for (let xx = x; xx < x + w; xx += step) line(xx, y, xx, y + h, c2, 3); }
  else if (pat === 'carpet') { for (let i = 0; i < w * h / 300; i++) { ctx.fillStyle = rgba(c2, 0.35); ctx.fillRect(x + hash2(i, 1, 9) * w, y + hash2(i, 2, 9) * h, 3, 3); } }
  else if (pat === 'stones') { for (let yy = y, r = 0; yy < y + h; yy += 34, r++) for (let xx = x + (r % 2) * 20 - 20; xx < x + w; xx += 42) { ctx.fillStyle = shade(c, (hash2(xx, yy, 1) - 0.5) * 0.15); rr(xx + 2, yy + 2, 38, 30, 9); ctx.fill(); ctx.strokeStyle = c2; ctx.lineWidth = 2; ctx.stroke(); } }
  else if (pat === 'grass') { ctx.lineWidth = 2; for (let i = 0; i < w * h / 500; i++) { const gx = x + hash2(i, 1, 4) * w, gy = y + hash2(i, 2, 4) * h; line(gx, gy, gx - 3, gy - 8, c2, 2.5); line(gx, gy, gx + 3, gy - 8, c2, 2.5); } }
  else if (pat === 'sand') { for (let i = 0; i < w * h / 200; i++) { ctx.fillStyle = rgba(c2, 0.5); circ(x + hash2(i, 1, 6) * w, y + hash2(i, 2, 6) * h, 1.8); ctx.fill(); } }
  else if (pat === 'parquet') { for (let yy = y, r = 0; yy < y + h; yy += 36, r++) for (let xx = x, k = 0; xx < x + w; xx += 36, k++) { ctx.lineWidth = 2; if ((r + k) % 2) for (let i = 0; i < 3; i++) line(xx, yy + i * 12, xx + 36, yy + i * 12, c2, 2); else for (let i = 0; i < 3; i++) line(xx + i * 12, yy, xx + i * 12, yy + 36, c2, 2); } }
}

// ---- furniture (3/4 view, footprint w x h tiles at TS; origin = footprint top-left) ----
function furnIcon(it) {
  const fw = it.w * TS, fh = it.h * TS, top = 110, tot = Math.max(fw, fh + top);
  const s = Math.min(100 / fw, 100 / (fh + 70));
  ctx.save(); ctx.scale(s, s); ctx.translate(-fw / 2, -fh / 2 + 30); drawFurn(it, 0, 0, 0, true); ctx.restore();
}
function blk(x, yb, w, V, d, top, front) { box3(x, yb - V, w, V - d, d, top, front); }
function legsAt(x1, x2, yb, h, col) { for (const x of [x1, x2]) { ctx.fillStyle = OUT; rr(x - 5, yb - h, 10, h, 3); ctx.fill(); ctx.fillStyle = col; rr(x - 3, yb - h, 6, h - 2, 2); ctx.fill(); } }
function glowAt(x, y, r, col, t, icon) { if (icon) return; const lit = G.room !== 'out' || TM.light < 0.75; if (lit) addLight(G.wx + x, G.wy + y, r, col, 0.9 + 0.1 * Math.sin((t || 0) * 3)); }
function drawFurn(f, x, y, t, icon) {
  const sh = f.sh, c = f.c, c2 = f.c2, fw = f.w * TS, fh = f.h * TS, cx = x + fw / 2, yb = y + fh - 6;
  ctx.lineJoin = 'round';
  if (!icon && !IT[f.id]?.floor) { ctx.fillStyle = 'rgba(40,30,20,0.2)'; ell(cx, yb - 2, fw * 0.42, Math.min(18, fh * 0.25)); ctx.fill(); }
  const S3 = (xx, w, V, d, tp, fr) => blk(xx, yb, w, V, d, tp, fr);
  switch (sh) {
    case 'bed': { S3(x + 8, fw - 16, fh + 10, fh - 40, c2, c); ctx.fillStyle = OUT; rr(x + 2, y - 46, fw - 4, 64, 12); ctx.fill(); ctx.fillStyle = c; rr(x + 6, y - 42, fw - 12, 56, 10); ctx.fill(); ctx.fillStyle = shade(c, 0.2); rr(x + 12, y - 36, fw - 24, 12, 6); ctx.fill();
      ctx.fillStyle = OUT; rr(x + 20, y + 6, fw - 40, 34, 14); ctx.fill(); ctx.fillStyle = '#ffffff'; rr(x + 23, y + 9, fw - 46, 28, 12); ctx.fill();
      ctx.fillStyle = shade(c2, -0.12); rr(x + 10, y + 50, fw - 20, fh - 60, 10); ctx.fill(); ctx.fillStyle = shade(c2, 0.15); rr(x + 10, y + 50, fw - 20, 14, 7); ctx.fill(); break; }
    case 'tableSq': case 'desk': { legsAt(x + 14, x + fw - 14, yb, 46, shade(c, -0.2)); S3(x + 4, fw - 8, 70, 40, c, shade(c, -0.25)); if (sh === 'desk') { ctx.fillStyle = c2; rr(x + 18, yb - 90, 40, 26, 4); ctx.fill(); ctx.fillStyle = '#ffd860'; rr(x + fw - 46, yb - 96, 10, 30, 3); ctx.fill(); } else { ctx.fillStyle = c2; rr(x + fw / 2 - 30, yb - 72, 60, 30, 8); ctx.fill(); } break; }
    case 'tableRd': { ctx.fillStyle = OUT; rr(cx - 8, yb - 50, 16, 48, 4); ctx.fill(); ctx.fillStyle = shade(c, -0.25); rr(cx - 5, yb - 50, 10, 46, 3); ctx.fill(); ctx.fillStyle = OUT; ell(cx, yb - 4, 26, 8); ctx.fill(); ell(cx, yb - 56, fw / 2 - 2, 22); ctx.fill(); ctx.fillStyle = shade(c, -0.2); ell(cx, yb - 54, fw / 2 - 6, 18); ctx.fill(); ctx.fillStyle = c; ell(cx, yb - 58, fw / 2 - 6, 16); ctx.fill(); if (c2) { ctx.fillStyle = c2; circ(cx, yb - 60, 8); ctx.fill(); } break; }
    case 'chair': { legsAt(x + 16, x + fw - 16, yb, 28, shade(c, -0.25)); ctx.fillStyle = OUT; rr(x + 12, yb - 98, fw - 24, 60, 10); ctx.fill(); ctx.fillStyle = c; rr(x + 16, yb - 94, fw - 32, 52, 8); ctx.fill(); S3(x + 10, fw - 20, 40, 22, c2 || c, shade(c, -0.25)); break; }
    case 'armchair': case 'sofa': { ctx.fillStyle = OUT; rr(x + 2, yb - 92, fw - 4, 90, 18); ctx.fill(); ctx.fillStyle = shade(c, -0.15); rr(x + 6, yb - 88, fw - 12, 82, 16); ctx.fill(); ctx.fillStyle = c; rr(x + 12, yb - 82, fw - 24, 38, 12); ctx.fill(); ctx.fillStyle = c2 || shade(c, 0.2); rr(x + 18, yb - 44, fw - 36, 24, 10); ctx.fill(); for (const ax of [x + 6, x + fw - 22]) { ctx.fillStyle = OUT; rr(ax - 2, yb - 62, 20, 58, 9); ctx.fill(); ctx.fillStyle = c; rr(ax, yb - 60, 16, 54, 8); ctx.fill(); } if (sh === 'sofa') line(cx, yb - 44, cx, yb - 22, shade(c2 || c, -0.2), 3); break; }
    case 'stump': { ctx.fillStyle = OUT; rr(x + 10, yb - 48, fw - 20, 48, 12); ctx.fill(); ctx.fillStyle = c; rr(x + 14, yb - 44, fw - 28, 40, 10); ctx.fill(); ctx.fillStyle = OUT; ell(cx, yb - 46, fw / 2 - 8, 14); ctx.fill(); ctx.fillStyle = '#e8c890'; ell(cx, yb - 46, fw / 2 - 12, 11); ctx.fill(); ctx.strokeStyle = '#b8945a'; ctx.lineWidth = 2; ell(cx, yb - 46, 12, 5); ctx.stroke(); ell(cx, yb - 46, 20, 8); ctx.stroke(); break; }
    case 'shelf': case 'bookshelf': { const V = sh === 'bookshelf' ? 150 : 100; S3(x + 4, fw - 8, V, 16, shade(c, 0.1), c); const rows = sh === 'bookshelf' ? 3 : 2; for (let r = 0; r < rows; r++) { const ry = yb - V + 30 + r * ((V - 36) / rows); ctx.fillStyle = shade(c, -0.35); ctx.fillRect(x + 12, ry, fw - 24, (V - 50) / rows); for (let i = 0; i < (fw - 30) / 12; i++) { ctx.fillStyle = ['#e05a5a', '#5a8ae0', '#e0c05a', '#5ab06a', '#a070e0', '#f0f0f0'][(i + r * 2) % 6]; const bh = (V - 56) / rows - (i % 3) * 3; ctx.fillRect(x + 15 + i * 12, ry + (V - 50) / rows - bh, 10, bh); } } break; }
    case 'bench': { legsAt(x + 14, x + fw - 14, yb, 26, shade(c, -0.25)); ctx.fillStyle = OUT; rr(x + 6, yb - 84, fw - 12, 34, 8); ctx.fill(); ctx.fillStyle = c; rr(x + 10, yb - 80, fw - 20, 26, 6); ctx.fill(); S3(x + 4, fw - 8, 40, 20, c2 || shade(c, 0.1), shade(c, -0.2)); break; }
    case 'crate': { S3(x + 8, fw - 16, 62, 22, shade(c, 0.1), c); ctx.strokeStyle = shade(c, -0.35); ctx.lineWidth = 3; for (let i = 1; i < 3; i++) line(x + 10, yb - 40 + i * 12, x + fw - 10, yb - 40 + i * 12, shade(c, -0.35), 3); if (c2 && f.id === 'toybox') { ctx.fillStyle = c2; circ(cx, yb - 26, 8); ctx.fill(); } break; }
    case 'barrel': { ctx.fillStyle = OUT; rr(x + 10, yb - 76, fw - 20, 74, 18); ctx.fill(); ctx.fillStyle = c; rr(x + 14, yb - 72, fw - 28, 66, 16); ctx.fill(); ctx.fillStyle = '#6a6a72'; ctx.fillRect(x + 12, yb - 60, fw - 24, 6); ctx.fillRect(x + 12, yb - 24, fw - 24, 6); ctx.fillStyle = OUT; ell(cx, yb - 74, fw / 2 - 12, 9); ctx.fill(); ctx.fillStyle = shade(c, 0.25); ell(cx, yb - 74, fw / 2 - 16, 6); ctx.fill(); break; }
    case 'lamp': case 'lantern': case 'mushlamp': {
      if (sh === 'lantern') { ctx.fillStyle = OUT; rr(cx - 20, yb - 64, 40, 60, 8); ctx.fill(); ctx.fillStyle = c; rr(cx - 16, yb - 60, 32, 52, 6); ctx.fill(); ctx.fillStyle = '#fff2b0'; rr(cx - 10, yb - 52, 20, 36, 4); ctx.fill(); line(cx - 12, yb - 70, cx + 12, yb - 70, OUT, 5); glowAt(cx, yb - 34, 280, '#ffd890', t, icon); break; }
      if (sh === 'mushlamp') { ctx.fillStyle = OUT; rr(cx - 10, yb - 50, 20, 48, 6); ctx.fill(); ctx.fillStyle = '#f4ead8'; rr(cx - 7, yb - 48, 14, 44, 5); ctx.fill(); ctx.fillStyle = OUT; ctx.beginPath(); ctx.ellipse(cx, yb - 48, 34, 34, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(cx, yb - 50, 30, 30, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; for (const [dx, dy] of [[-14, -62], [10, -70], [16, -56]]) { circ(cx + dx, yb + dy, 5); ctx.fill(); } if (f.id === 'mushlamp') glowAt(cx, yb - 56, 260, '#ffb8a0', t, icon); break; }
      ctx.fillStyle = OUT; rr(cx - 6, yb - 70, 12, 66, 4); ctx.fill(); ctx.fillStyle = shade(c, -0.3); rr(cx - 3, yb - 70, 6, 64, 3); ctx.fill(); ctx.fillStyle = OUT; ell(cx, yb - 6, 20, 7); ctx.fill();
      ctx.fillStyle = OUT; poly([cx - 30, yb - 66, cx + 30, yb - 66, cx + 20, yb - 112, cx - 20, yb - 112]); ctx.fill(); ctx.fillStyle = c2 || '#fff4d0'; poly([cx - 26, yb - 69, cx + 26, yb - 69, cx + 17, yb - 108, cx - 17, yb - 108]); ctx.fill();
      ctx.fillStyle = c; ctx.fillRect(cx - 24, yb - 80, 48, 6); glowAt(cx, yb - 88, 300, '#ffe0a0', t, icon); break; }
    case 'plant': case 'bonsai': case 'cactus': case 'sunflower': {
      ctx.fillStyle = OUT; poly([cx - 24, yb - 44, cx + 24, yb - 44, cx + 18, yb - 2, cx - 18, yb - 2]); ctx.fill(); ctx.fillStyle = c2 || '#c8784a'; poly([cx - 20, yb - 41, cx + 20, yb - 41, cx + 15, yb - 5, cx - 15, yb - 5]); ctx.fill(); ctx.fillStyle = shade(c2 || '#c8784a', 0.2); ctx.fillRect(cx - 22, yb - 46, 44, 8);
      if (sh === 'plant') { for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.42; ctx.fillStyle = OUT; ell(cx + Math.cos(a) * 26, yb - 52 + Math.sin(a) * 34, 12, 22, a + Math.PI / 2); ctx.fill(); ctx.fillStyle = i % 2 ? c : shade(c, 0.15); ell(cx + Math.cos(a) * 26, yb - 52 + Math.sin(a) * 34, 9, 19, a + Math.PI / 2); ctx.fill(); } }
      else if (sh === 'bonsai') { line(cx, yb - 44, cx - 6, yb - 70, OUT, 11); line(cx, yb - 44, cx - 6, yb - 70, '#7a5a3a', 7); for (const [dx, dy, r] of [[-20, -80, 18], [14, -86, 20], [-2, -100, 16]]) { ctx.fillStyle = OUT; circ(cx + dx, yb + dy, r + 3); ctx.fill(); } for (const [dx, dy, r] of [[-20, -80, 18], [14, -86, 20], [-2, -100, 16]]) { ctx.fillStyle = c; circ(cx + dx, yb + dy, r); ctx.fill(); } }
      else if (sh === 'cactus') { ctx.fillStyle = OUT; rr(cx - 14, yb - 110, 28, 70, 14); ctx.fill(); rr(cx - 32, yb - 88, 18, 34, 9); ctx.fill(); ctx.fillStyle = c; rr(cx - 10, yb - 106, 20, 64, 10); ctx.fill(); rr(cx - 29, yb - 85, 12, 28, 6); ctx.fill(); ctx.fillStyle = '#ff7ab0'; circ(cx, yb - 108, 6); ctx.fill(); }
      else { line(cx, yb - 44, cx, yb - 110, '#4a8a3a', 6); ctx.fillStyle = '#5ab048'; ell(cx - 12, yb - 70, 12, 6, 0.4); ctx.fill(); ctx.fillStyle = OUT; circ(cx, yb - 118, 24); ctx.fill(); ctx.fillStyle = c; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; ell(cx + Math.cos(a) * 14, yb - 118 + Math.sin(a) * 14, 8, 4, a); ctx.fill(); } ctx.fillStyle = '#7a4a20'; circ(cx, yb - 118, 10); ctx.fill(); }
      break; }
    case 'campfire': { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; ctx.fillStyle = OUT; ell(cx + Math.cos(a) * 26, yb - 14 + Math.sin(a) * 10, 11, 8); ctx.fill(); ctx.fillStyle = '#9a9aa0'; ell(cx + Math.cos(a) * 26, yb - 15 + Math.sin(a) * 10, 8, 6); ctx.fill(); } line(cx - 18, yb - 10, cx + 16, yb - 22, '#6a4a2a', 8); line(cx + 18, yb - 10, cx - 16, yb - 22, '#7a5a3a', 8); flame(cx, yb - 18, 1, t); glowAt(cx, yb - 30, 380, '#ffa040', t, icon); break; }
    case 'starlamp': { ctx.fillStyle = OUT; rr(cx - 5, yb - 50, 10, 48, 3); ctx.fill(); starPath(cx, yb - 70, 30, 14); ctx.fillStyle = OUT; ctx.fill(); starPath(cx, yb - 70, 25, 11); ctx.fillStyle = c; ctx.fill(); ctx.fillStyle = '#fff'; starPath(cx - 4, yb - 74, 8, 4); ctx.fill(); glowAt(cx, yb - 70, 300, '#fff0a0', t, icon); break; }
    case 'clock': case 'grandclock': { const V = sh === 'grandclock' ? 150 : 76; S3(x + 12, fw - 24, V, 14, shade(c, 0.1), c); const fy = yb - V + 40; ctx.fillStyle = OUT; circ(cx, fy, 20); ctx.fill(); ctx.fillStyle = '#fffaf0'; circ(cx, fy, 16); ctx.fill(); const a = (TM.h || 0) / 12 * 6.28, b = (TM.min || 0) / 60 * 6.28; line(cx, fy, cx + Math.sin(a) * 9, fy - Math.cos(a) * 9, OUT, 3); line(cx, fy, cx + Math.sin(b) * 13, fy - Math.cos(b) * 13, OUT, 2); if (sh === 'grandclock') { ctx.fillStyle = shade(c, -0.35); rr(cx - 14, fy + 30, 28, 60, 6); ctx.fill(); const sw = Math.sin((t || 0) * 3) * 8; line(cx, fy + 30, cx + sw, fy + 78, '#ffcc3a', 3); ctx.fillStyle = '#ffcc3a'; circ(cx + sw, fy + 80, 7); ctx.fill(); } if (c2) { ctx.fillStyle = c2; starPath(cx, yb - V + 10, 9, 4); ctx.fill(); } break; }
    case 'wand': { ctx.fillStyle = OUT; ell(cx, yb - 8, 22, 8); ctx.fill(); line(cx, yb - 10, cx + 10, yb - 80, OUT, 9); line(cx, yb - 10, cx + 10, yb - 80, c2 || '#ffffff', 5); starPath(cx + 10, yb - 92, 20, 9); ctx.fillStyle = OUT; ctx.fill(); starPath(cx + 10, yb - 92, 16, 7); ctx.fillStyle = c; ctx.fill(); glowAt(cx + 10, yb - 92, 200, '#fff0a0', t, icon); break; }
    case 'fountain': { ctx.fillStyle = OUT; ell(cx, yb - 22, fw / 2 - 2, 24); ctx.fill(); ctx.fillStyle = c; ell(cx, yb - 22, fw / 2 - 6, 20); ctx.fill(); ctx.fillStyle = '#6ac8e8'; ell(cx, yb - 26, fw / 2 - 14, 13); ctx.fill(); ctx.fillStyle = OUT; rr(cx - 7, yb - 70, 14, 46, 4); ctx.fill(); ctx.fillStyle = c; rr(cx - 4, yb - 70, 8, 44, 3); ctx.fill(); ctx.fillStyle = c2 || '#ffc0a8'; ell(cx, yb - 72, 14, 8); ctx.fill(); const ph = (t || 0) * 4; ctx.strokeStyle = 'rgba(200,240,255,0.85)'; ctx.lineWidth = 3; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx, yb - 74); ctx.quadraticCurveTo(cx + s * 16, yb - 96 - Math.sin(ph) * 3, cx + s * 22, yb - 30); ctx.stroke(); } break; }
    case 'statue': { S3(x + 12, fw - 24, 38, 14, '#e8e4dc', '#c8c0b4'); ctx.fillStyle = OUT; ell(cx, yb - 70, 22, 34); ctx.fill(); ctx.fillStyle = c; ell(cx, yb - 70, 18, 30); ctx.fill(); if (f.id === 'coralstatue') { ctx.fillStyle = c2; for (const [dx, dy] of [[-18, -90], [16, -96], [0, -108]]) { circ(cx + dx, yb + dy, 10); ctx.fill(); } } else { ctx.fillStyle = shade(c, 0.25); circ(cx, yb - 92, 14); ctx.fill(); } break; }
    case 'rug': case 'rugRd': { ctx.fillStyle = shade(c, -0.25); if (sh === 'rug') rr(x + 4, y + 6, fw - 8, fh - 10, 12); else ell(cx, y + fh / 2, fw / 2 - 4, fh / 2 - 8); ctx.fill(); ctx.fillStyle = c; if (sh === 'rug') rr(x + 8, y + 8, fw - 16, fh - 18, 10); else ell(cx, y + fh / 2 - 2, fw / 2 - 8, fh / 2 - 12); ctx.fill(); ctx.strokeStyle = c2; ctx.lineWidth = 5; if (sh === 'rug') rr(x + 18, y + 18, fw - 36, fh - 38, 6); else ell(cx, y + fh / 2 - 2, fw / 2 - 22, fh / 2 - 26); ctx.stroke(); ctx.fillStyle = c2; if (f.id === 'leafrug' || f.id === 'harvestrug') for (let i = 0; i < 6; i++) { ell(x + 30 + hash2(i, 1, 2) * (fw - 60), y + 30 + hash2(i, 2, 2) * (fh - 60), 9, 5, i); ctx.fill(); } else if (f.id === 'snowflakerug') { starPath(cx, y + fh / 2, 22, 9); ctx.fill(); } else { circ(cx, y + fh / 2 - 2, 10); ctx.fill(); } break; }
    case 'leafpile': { for (let i = 0; i < 18; i++) { const a = hash2(i, 1, 3) * 3.14, r = hash2(i, 2, 3); ctx.fillStyle = [c, c2, '#f8b040'][i % 3]; ell(cx + Math.cos(a) * r * 30 - 0, yb - 10 - Math.sin(a) * r * 30, 13, 7, i); ctx.fill(); } break; }
    case 'pumpkin': { for (const [dx, r] of [[-16, 20], [16, 20], [0, 24]]) { ctx.fillStyle = OUT; ell(cx + dx, yb - 28, r + 3, 29); ctx.fill(); } for (const [dx, r] of [[-16, 20], [16, 20], [0, 24]]) { ctx.fillStyle = c; ell(cx + dx, yb - 28, r, 26); ctx.fill(); } line(cx, yb - 54, cx + 4, yb - 66, '#4a7a2a', 7); const lit = icon || G.room !== 'out' || TM.light < 0.75; ctx.fillStyle = lit ? '#ffe060' : '#5a3010'; poly([cx - 16, yb - 36, cx - 8, yb - 44, cx - 2, yb - 36]); ctx.fill(); poly([cx + 2, yb - 36, cx + 8, yb - 44, cx + 16, yb - 36]); ctx.fill(); poly([cx - 14, yb - 22, cx + 14, yb - 22, cx + 8, yb - 14, cx, yb - 18, cx - 8, yb - 14]); ctx.fill(); glowAt(cx, yb - 30, 220, '#ffa040', t, icon); break; }
    case 'cornucopia': { ctx.fillStyle = OUT; ctx.beginPath(); ctx.moveTo(x + 4, yb - 60); ctx.quadraticCurveTo(cx, yb - 4, x + fw - 6, yb - 30); ctx.quadraticCurveTo(x + fw + 8, yb - 50, x + fw - 4, yb - 40); ctx.quadraticCurveTo(cx, yb - 30, x + 10, yb - 78); ctx.closePath(); ctx.fill(); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = shade(c, -0.3); ctx.lineWidth = 3; ctx.stroke(); for (const [dx, dy, col] of [[-22, -62, '#e8402c'], [-8, -70, '#ff9a1a'], [-26, -44, '#9a5ae0'], [-6, -50, '#ffd040']]) { ctx.fillStyle = OUT; circ(x + 30 + dx + 10, yb + dy, 12); ctx.fill(); ctx.fillStyle = col; circ(x + 30 + dx + 10, yb + dy, 9); ctx.fill(); } break; }
    case 'hay': { S3(x + 6, fw - 12, 58, 24, shade(c, 0.15), c); ctx.strokeStyle = shade(c, -0.25); ctx.lineWidth = 2; for (let i = 0; i < 9; i++) line(x + 10 + i * 6, yb - 30, x + 12 + i * 6, yb - 6, shade(c, -0.2), 2); line(x + 6, yb - 20, x + fw - 6, yb - 20, '#a03020', 4); break; }
    case 'snowman': { ctx.fillStyle = OUT; circ(cx, yb - 28, 28); ctx.fill(); circ(cx, yb - 74, 22); ctx.fill(); ctx.fillStyle = '#ffffff'; circ(cx, yb - 28, 24); ctx.fill(); circ(cx, yb - 74, 18); ctx.fill(); ctx.fillStyle = OUT; circ(cx - 7, yb - 78, 3); ctx.fill(); circ(cx + 7, yb - 78, 3); ctx.fill(); ctx.fillStyle = '#ff8a20'; poly([cx, yb - 72, cx + 16, yb - 70, cx, yb - 67]); ctx.fill(); ctx.fillStyle = c2 || '#e04040'; rr(cx - 20, yb - 58, 40, 8, 4); ctx.fill(); ctx.fillStyle = OUT; for (const dy of [-36, -24]) { circ(cx, yb + dy, 3); ctx.fill(); } break; }
    case 'xmastree': { ctx.fillStyle = '#8a5a30'; ctx.fillRect(cx - 7, yb - 24, 14, 22); for (const [w, yy] of [[32, -24], [26, -56], [18, -84]]) { ctx.fillStyle = OUT; poly([cx - w - 4, yb + yy + 2, cx + w + 4, yb + yy + 2, cx, yb + yy - 44]); ctx.fill(); ctx.fillStyle = '#3f8a4a'; poly([cx - w, yb + yy, cx + w, yb + yy, cx, yb + yy - 40]); ctx.fill(); } for (let i = 0; i < 9; i++) { const on = (Math.sin((t || 0) * 3 + i * 2) + 1) / 2; ctx.fillStyle = ['#ff5050', '#ffd040', '#5090ff'][i % 3]; circ(cx + (hash2(i, 1, 1) - 0.5) * 40 * (1 - i / 12), yb - 30 - i * 9, 4 + on); ctx.fill(); } starPath(cx, yb - 128, 12, 5); ctx.fillStyle = '#ffd840'; ctx.fill(); glowAt(cx, yb - 70, 240, '#ffe0a0', t, icon); break; }
    case 'gifts': { for (const [dx, dy, w, col] of [[-20, 0, 34, '#ff5a5a'], [14, 0, 30, '#5a9aff'], [-4, -30, 28, '#5ad06a']]) { const bx = cx + dx - w / 2, by = yb + dy - w; ctx.fillStyle = OUT; rr(bx - 3, by - 3, w + 6, w + 6, 4); ctx.fill(); ctx.fillStyle = col; rr(bx, by, w, w, 3); ctx.fill(); ctx.fillStyle = '#ffe060'; ctx.fillRect(bx + w / 2 - 3, by, 6, w); ctx.fillRect(bx, by + w / 2 - 3, w, 6); } break; }
    case 'dresser': case 'wardrobe': case 'fridge': case 'kitchen': {
      const V = sh === 'wardrobe' || sh === 'fridge' ? 150 : sh === 'kitchen' ? 76 : 86; S3(x + 4, fw - 8, V, 16, shade(c, 0.12), c);
      if (sh === 'dresser') for (let i = 0; i < 3; i++) { ctx.strokeStyle = shade(c, -0.3); ctx.lineWidth = 3; ctx.strokeRect(x + 12, yb - V + 24 + i * 22, fw - 24, 18); ctx.fillStyle = c2 || '#d0a040'; circ(cx, yb - V + 33 + i * 22, 4); ctx.fill(); }
      if (sh === 'wardrobe') { line(cx, yb - V + 20, cx, yb - 8, shade(c, -0.3), 3); ctx.fillStyle = c2 || '#d0a040'; circ(cx - 7, yb - V / 2, 4); ctx.fill(); circ(cx + 7, yb - V / 2, 4); ctx.fill(); }
      if (sh === 'fridge') { line(x + 6, yb - V + 64, x + fw - 6, yb - V + 64, shade(c, -0.3), 3); line(x + fw - 18, yb - V + 30, x + fw - 18, yb - V + 54, '#9098a8', 5); line(x + fw - 18, yb - V + 76, x + fw - 18, yb - 30, '#9098a8', 5); }
      if (sh === 'kitchen') { ctx.fillStyle = '#3a3a40'; for (const dx of [24, 56]) { ell(x + dx, yb - 68, 12, 5); ctx.fill(); } ctx.fillStyle = '#c8d8e8'; rr(x + fw - 64, yb - 72, 48, 10, 4); ctx.fill(); ctx.strokeStyle = shade(c, -0.3); ctx.lineWidth = 3; ctx.strokeRect(x + 12, yb - 50, fw / 2 - 18, 36); ctx.strokeRect(cx + 6, yb - 50, fw / 2 - 18, 36); }
      break; }
    case 'fireplace': { S3(x + 4, fw - 8, 110, 16, '#a85a3a', '#c86a4a'); ctx.strokeStyle = '#8a4a30'; ctx.lineWidth = 2; for (let r = 0; r < 4; r++) line(x + 6, yb - 90 + r * 22, x + fw - 6, yb - 90 + r * 22, '#8a4a30', 2); ctx.fillStyle = OUT; rr(cx - 34, yb - 64, 68, 60, 20); ctx.fill(); ctx.fillStyle = '#2a1a14'; rr(cx - 30, yb - 60, 60, 56, 18); ctx.fill(); flame(cx, yb - 12, 0.9, t); ctx.fillStyle = shade(c, 0.2); rr(x, yb - 116, fw, 14, 4); ctx.fill(); glowAt(cx, yb - 30, 360, '#ffa040', t, icon); break; }
    case 'tv': { S3(x + 8, fw - 16, 46, 16, shade(c, 0.1), c); ctx.fillStyle = OUT; rr(x + 14, yb - 122, fw - 28, 80, 8); ctx.fill(); const on = !icon; ctx.fillStyle = on ? mix('#5ab0e0', '#9ae0a0', (Math.sin((t || 0) * 0.7) + 1) / 2) : '#2a3a4a'; rr(x + 20, yb - 116, fw - 40, 68, 5); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.3)'; poly([x + 24, yb - 54, x + 60, yb - 112, x + 76, yb - 112, x + 36, yb - 52]); ctx.fill(); if (on) glowAt(cx, yb - 84, 200, '#a0d8ff', t, icon); break; }
    case 'stereo': { S3(x + 8, fw - 16, 80, 14, shade(c, 0.15), c); ctx.fillStyle = '#2a2a2a'; circ(cx, yb - 50, 14); ctx.fill(); circ(cx, yb - 22, 9); ctx.fill(); ctx.fillStyle = c2 || '#5ad0ff'; ctx.fillRect(cx - 14, yb - 74, 28, 6); break; }
    case 'record': { S3(x + 8, fw - 16, 50, 22, shade(c, 0.15), c); ctx.fillStyle = '#1a1a1a'; ell(cx, yb - 40, 22, 8); ctx.fill(); ctx.fillStyle = c2 || '#e04040'; ell(cx, yb - 40, 6, 2.5); ctx.fill(); line(cx + 24, yb - 46, cx + 8, yb - 38, '#c0c0c8', 3); break; }
    case 'piano': { S3(x + 4, fw - 8, 120, 20, shade(c, 0.12), c); ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 10, yb - 62, fw - 20, 16); ctx.fillStyle = '#1a1a1a'; for (let i = 0; i < (fw - 24) / 10; i++) if (i % 7 !== 2 && i % 7 !== 6) ctx.fillRect(x + 16 + i * 10, yb - 62, 5, 9); ctx.fillStyle = shade(c, -0.3); ctx.fillRect(x + 6, yb - 46, fw - 12, 6); break; }
    case 'tank': { S3(x + 6, fw - 12, 36, 14, shade(c, 0.1), c); ctx.fillStyle = OUT; rr(x + 4, yb - 100, fw - 8, 68, 6); ctx.fill(); ctx.fillStyle = '#7ad0f0'; rr(x + 8, yb - 96, fw - 16, 60, 4); ctx.fill(); ctx.fillStyle = '#e8d090'; ctx.fillRect(x + 8, yb - 46, fw - 16, 10); const fx2 = cx + Math.sin((t || 0) * 1.3) * 14; ctx.fillStyle = '#ff8a3a'; ell(fx2, yb - 70, 9, 6); ctx.fill(); poly([fx2 + 8, yb - 70, fx2 + 16, yb - 76, fx2 + 16, yb - 64]); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.7)'; circ(cx - 14, yb - 80 - ((t || 0) * 20 % 20), 3); ctx.fill(); line(x + 18, yb - 46, x + 16, yb - 74, '#3a9a4a', 4); break; }
    case 'bathtub': { ctx.fillStyle = OUT; rr(x + 2, yb - 62, fw - 4, 60, 26); ctx.fill(); ctx.fillStyle = c; rr(x + 6, yb - 58, fw - 12, 52, 22); ctx.fill(); ctx.fillStyle = '#a8e0f8'; ell(cx, yb - 52, fw / 2 - 18, 10); ctx.fill(); ctx.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { circ(x + 30 + i * 18, yb - 56 - (i % 2) * 4, 8); ctx.fill(); } line(x + fw - 22, yb - 62, x + fw - 22, yb - 84, '#b8c0c8', 5); break; }
    case 'globe': { ctx.fillStyle = OUT; ell(cx, yb - 6, 18, 6); ctx.fill(); line(cx, yb - 8, cx, yb - 30, OUT, 6); ctx.strokeStyle = '#c8a040'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, yb - 58, 30, Math.PI * 0.3, Math.PI * 1.3); ctx.stroke(); ctx.fillStyle = OUT; circ(cx, yb - 58, 26); ctx.fill(); ctx.fillStyle = '#5aa8e0'; circ(cx, yb - 58, 22); ctx.fill(); ctx.fillStyle = '#6ac050'; ell(cx - 6, yb - 64, 9, 7); ctx.fill(); ell(cx + 10, yb - 50, 7, 5); ctx.fill(); break; }
    case 'telescope': { for (const dx of [-16, 0, 16]) line(cx, yb - 50, cx + dx, yb - 4, OUT, 4); ctx.save(); ctx.translate(cx, yb - 56); ctx.rotate(-0.55); ctx.fillStyle = OUT; rr(-34, -11, 70, 22, 8); ctx.fill(); ctx.fillStyle = c; rr(-31, -8, 64, 16, 6); ctx.fill(); ctx.fillStyle = c2 || '#ffd040'; ctx.fillRect(0, -8, 6, 16); ctx.restore(); break; }
    case 'easel': { line(cx - 18, yb - 4, cx - 4, yb - 100, OUT, 6); line(cx + 18, yb - 4, cx + 4, yb - 100, OUT, 6); ctx.fillStyle = OUT; rr(cx - 28, yb - 100, 56, 50, 4); ctx.fill(); ctx.fillStyle = '#fffaf0'; rr(cx - 24, yb - 96, 48, 42, 3); ctx.fill(); ctx.fillStyle = '#7ad0f0'; ctx.fillRect(cx - 24, yb - 96, 48, 20); ctx.fillStyle = '#6ac050'; ctx.fillRect(cx - 24, yb - 76, 48, 22); ctx.fillStyle = '#ffd040'; circ(cx + 10, yb - 86, 6); ctx.fill(); break; }
    case 'guitar': { line(cx + 2, yb - 40, cx + 14, yb - 112, OUT, 9); line(cx + 2, yb - 40, cx + 14, yb - 112, '#6a4a2a', 5); ctx.fillStyle = OUT; ell(cx - 2, yb - 36, 24, 30, -0.15); ctx.fill(); ctx.fillStyle = c; ell(cx - 2, yb - 36, 20, 26, -0.15); ctx.fill(); ctx.fillStyle = '#2a1a10'; circ(cx, yb - 42, 7); ctx.fill(); break; }
    case 'drums': { for (const [dx, r] of [[-38, 22], [38, 22]]) { ctx.fillStyle = OUT; rr(cx + dx - r, yb - 64, r * 2, 40, 6); ctx.fill(); ctx.fillStyle = c; rr(cx + dx - r + 3, yb - 61, r * 2 - 6, 34, 5); ctx.fill(); ctx.fillStyle = '#f8f8f0'; ell(cx + dx, yb - 64, r - 2, 7); ctx.fill(); } ctx.fillStyle = OUT; circ(cx, yb - 36, 32); ctx.fill(); ctx.fillStyle = '#f8f8f0'; circ(cx, yb - 36, 28); ctx.fill(); ctx.fillStyle = c; circ(cx, yb - 36, 12); ctx.fill(); line(cx + 54, yb - 4, cx + 54, yb - 90, '#9098a8', 3); ctx.fillStyle = '#ffcc3a'; ell(cx + 54, yb - 92, 22, 5); ctx.fill(); break; }
    case 'arcade': { S3(x + 8, fw - 16, 150, 20, shade(c, 0.12), c); ctx.fillStyle = OUT; rr(x + 14, yb - 126, fw - 28, 50, 4); ctx.fill(); const hue = ((t || 0) * 0.5) % 1; ctx.fillStyle = icon ? '#3a5a8a' : mix('#ff5a9a', '#5a9aff', (Math.sin((t || 0) * 2) + 1) / 2); rr(x + 18, yb - 122, fw - 36, 42, 3); ctx.fill(); ctx.fillStyle = '#ffe060'; circ(cx - 10, yb - 100, 5); ctx.fill(); ctx.fillStyle = '#1a1a1a'; ctx.fillRect(x + 14, yb - 70, fw - 28, 14); ctx.fillStyle = '#ff4040'; circ(cx + 10, yb - 63, 5); ctx.fill(); ctx.fillStyle = c2 || '#ffd040'; ctx.fillRect(x + 12, yb - 150, fw - 24, 14); if (!icon) glowAt(cx, yb - 100, 180, '#ff9ae0', t, icon); break; }
    case 'trophy': { S3(cx - 22, 44, 30, 10, '#6a4a3a', '#5a3a2a'); ctx.fillStyle = OUT; ctx.beginPath(); ctx.moveTo(cx - 28, yb - 92); ctx.lineTo(cx + 28, yb - 92); ctx.quadraticCurveTo(cx + 26, yb - 52, cx, yb - 48); ctx.quadraticCurveTo(cx - 26, yb - 52, cx - 28, yb - 92); ctx.fill(); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx - 24, yb - 89); ctx.lineTo(cx + 24, yb - 89); ctx.quadraticCurveTo(cx + 22, yb - 55, cx, yb - 52); ctx.quadraticCurveTo(cx - 22, yb - 55, cx - 24, yb - 89); ctx.fill(); rr(cx - 5, yb - 52, 10, 20, 3); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 5; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + s * 26, yb - 78, 10, s > 0 ? -1.5 : 1.6, s > 0 ? 1.5 : 4.7); ctx.stroke(); } if (f.id === 'bugtrophy') { ctx.fillStyle = '#5ab06a'; ell(cx, yb - 74, 8, 10); ctx.fill(); } else { ctx.fillStyle = '#fff'; starPath(cx, yb - 74, 9, 4); ctx.fill(); } break; }
    case 'cushion': case 'beanbag': { ctx.fillStyle = OUT; ell(cx, yb - 18, fw / 2 - 6, sh === 'beanbag' ? 30 : 18); ctx.fill(); ctx.fillStyle = c; ell(cx, yb - 20, fw / 2 - 10, sh === 'beanbag' ? 26 : 14); ctx.fill(); ctx.fillStyle = shade(c, 0.25); ell(cx - 8, yb - (sh === 'beanbag' ? 34 : 24), 14, 6); ctx.fill(); if (c2) { ctx.fillStyle = c2; circ(cx, yb - 20, 5); ctx.fill(); } break; }
    case 'teddy': { ctx.fillStyle = OUT; circ(cx, yb - 30, 24); ctx.fill(); circ(cx, yb - 70, 22); ctx.fill(); circ(cx - 18, yb - 86, 10); ctx.fill(); circ(cx + 18, yb - 86, 10); ctx.fill(); ctx.fillStyle = c; circ(cx, yb - 30, 20); ctx.fill(); circ(cx, yb - 70, 18); ctx.fill(); circ(cx - 18, yb - 86, 7); ctx.fill(); circ(cx + 18, yb - 86, 7); ctx.fill(); ctx.fillStyle = c2 || shade(c, 0.3); ell(cx, yb - 64, 9, 6); ctx.fill(); ctx.fillStyle = OUT; circ(cx - 7, yb - 74, 3); ctx.fill(); circ(cx + 7, yb - 74, 3); ctx.fill(); circ(cx, yb - 66, 3); ctx.fill(); ctx.fillStyle = '#e04060'; poly([cx, yb - 50, cx - 12, yb - 56, cx - 12, yb - 44]); ctx.fill(); poly([cx, yb - 50, cx + 12, yb - 56, cx + 12, yb - 44]); ctx.fill(); break; }
    case 'books': { for (let i = 0; i < 5; i++) { const w = 46 - (i % 2) * 6, bx = cx - w / 2 + (i % 2) * 4; ctx.fillStyle = OUT; rr(bx - 2, yb - 14 - i * 12, w + 4, 14, 3); ctx.fill(); ctx.fillStyle = ['#e05a5a', '#5a8ae0', '#e0c05a', '#5ab06a', '#a070e0'][i]; rr(bx, yb - 12 - i * 12, w, 10, 2); ctx.fill(); ctx.fillStyle = '#fff8e0'; ctx.fillRect(bx + w - 8, yb - 11 - i * 12, 6, 8); } break; }
    case 'fan': { ctx.fillStyle = OUT; ell(cx, yb - 6, 20, 7); ctx.fill(); line(cx, yb - 8, cx, yb - 60, OUT, 6); ctx.fillStyle = OUT; circ(cx, yb - 80, 28); ctx.fill(); ctx.fillStyle = '#e8f4f8'; circ(cx, yb - 80, 24); ctx.fill(); ctx.save(); ctx.translate(cx, yb - 80); ctx.rotate((t || 0) * 14); ctx.fillStyle = c; for (let i = 0; i < 3; i++) { ctx.rotate(2.094); ell(0, -12, 7, 12); ctx.fill(); } ctx.restore(); ctx.fillStyle = c2 || '#ccc'; circ(cx, yb - 80, 5); ctx.fill(); break; }
    case 'vase': { ctx.fillStyle = OUT; ctx.beginPath(); ctx.moveTo(cx - 12, yb - 54); ctx.quadraticCurveTo(cx - 30, yb - 30, cx - 14, yb - 4); ctx.lineTo(cx + 14, yb - 4); ctx.quadraticCurveTo(cx + 30, yb - 30, cx + 12, yb - 54); ctx.closePath(); ctx.fill(); ctx.fillStyle = c; ctx.save(); ctx.translate(cx, yb - 29); ctx.scale(0.82, 0.88); ctx.translate(-cx, -(yb - 29)); ctx.fill(); ctx.restore(); for (const [dx, dy, col] of [[-12, -72, '#ff6a8a'], [10, -76, '#ffd040'], [0, -86, '#ffffff'], [-4, -64, '#a070ff']]) { line(cx, yb - 50, cx + dx, yb + dy, '#4a9a3a', 3); ctx.fillStyle = OUT; circ(cx + dx, yb + dy, 9); ctx.fill(); ctx.fillStyle = col; circ(cx + dx, yb + dy, 6.5); ctx.fill(); } break; }
    case 'birdcage': { line(cx, yb - 4, cx, yb - 30, OUT, 5); ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx - 26, yb - 34); ctx.lineTo(cx - 26, yb - 80); ctx.quadraticCurveTo(cx, yb - 120, cx + 26, yb - 80); ctx.lineTo(cx + 26, yb - 34); ctx.closePath(); ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = 2.5; ctx.stroke(); for (let i = -2; i <= 2; i++) line(cx + i * 10, yb - 34, cx + i * 8, yb - 90 + Math.abs(i) * 6, c, 2); ctx.fillStyle = '#ffd040'; ell(cx, yb - 56, 9, 8); ctx.fill(); ctx.fillStyle = '#ff8a20'; poly([cx + 8, yb - 58, cx + 14, yb - 56, cx + 8, yb - 54]); ctx.fill(); break; }
    case 'lighthouse': { S3(cx - 22, 44, 20, 8, '#a0a0a8', '#8a8a92'); ctx.fillStyle = OUT; poly([cx - 18, yb - 18, cx + 18, yb - 18, cx + 11, yb - 104, cx - 11, yb - 104]); ctx.fill(); ctx.fillStyle = '#ffffff'; poly([cx - 15, yb - 20, cx + 15, yb - 20, cx + 9, yb - 102, cx - 9, yb - 102]); ctx.fill(); ctx.fillStyle = c; for (const yy of [-38, -70]) ctx.fillRect(cx - 14, yb + yy, 28, 12); ctx.fillStyle = '#ffe880'; rr(cx - 10, yb - 120, 20, 16, 4); ctx.fill(); ctx.fillStyle = c; poly([cx - 14, yb - 120, cx + 14, yb - 120, cx, yb - 136]); ctx.fill(); glowAt(cx, yb - 112, 240, '#fff0a0', t, icon); break; }
    case 'shipbottle': { ctx.fillStyle = OUT; rr(x + 4, yb - 30, fw - 8, 26, 6); ctx.fill(); ctx.fillStyle = '#8a5a30'; rr(x + 8, yb - 26, fw - 16, 18, 4); ctx.fill(); ctx.fillStyle = 'rgba(180,230,240,0.55)'; ell(cx, yb - 52, fw / 2 - 6, 24); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = '#7a4a2a'; poly([cx - 20, yb - 44, cx + 20, yb - 44, cx + 14, yb - 36, cx - 14, yb - 36]); ctx.fill(); ctx.fillStyle = '#fff'; poly([cx - 2, yb - 46, cx - 2, yb - 70, cx - 16, yb - 48]); ctx.fill(); poly([cx + 2, yb - 46, cx + 2, yb - 66, cx + 14, yb - 48]); ctx.fill(); break; }
    case 'crystal': { S3(cx - 22, 44, 22, 10, '#6a4a6a', '#5a3a5a'); for (const [dx, h, w] of [[-12, 56, 12], [10, 64, 13], [0, 80, 15]]) { ctx.fillStyle = OUT; poly([cx + dx - w - 3, yb - 22, cx + dx, yb - 22 - h - 6, cx + dx + w + 3, yb - 22]); ctx.fill(); ctx.fillStyle = c; poly([cx + dx - w, yb - 24, cx + dx, yb - 22 - h, cx + dx + w, yb - 24]); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.45)'; poly([cx + dx - w * 0.5, yb - 26, cx + dx, yb - 22 - h + 8, cx + dx - 2, yb - 26]); ctx.fill(); } glowAt(cx, yb - 60, 200, c, t, icon); break; }
    case 'photo': { ctx.fillStyle = OUT; rr(cx - 30, yb - 92, 60, 72, 6); ctx.fill(); ctx.fillStyle = c; rr(cx - 26, yb - 88, 52, 64, 4); ctx.fill(); ctx.fillStyle = '#bfe4f8'; rr(cx - 20, yb - 82, 40, 52, 3); ctx.fill(); ctx.fillStyle = '#ffd0a0'; circ(cx, yb - 60, 12); ctx.fill(); drawHeart(cx + 10, yb - 74, 7, '#ff6a9a'); line(cx - 16, yb - 20, cx - 22, yb - 4, OUT, 4); line(cx + 16, yb - 20, cx + 22, yb - 4, OUT, 4); break; }
    default: { if (xmasFurn(f, x, y, cx, yb, fw, fh, t)) break; S3(x + 8, fw - 16, 60, 20, shade(c || '#ccc', 0.15), c || '#ccc'); }
  }
}
function flame(x, y, s, t) {
  t = t || 0;
  for (const [col, k] of [['#ff6a20', 1], ['#ffb030', 0.7], ['#fff0a0', 0.4]]) {
    ctx.fillStyle = col; ctx.beginPath();
    const h = (38 + Math.sin(t * 9) * 5) * k * s, w = 20 * k * s;
    ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x - w, y - h * 0.6, x + Math.sin(t * 7) * 4, y - h); ctx.quadraticCurveTo(x + w, y - h * 0.6, x + w, y); ctx.closePath(); ctx.fill();
  }
}
