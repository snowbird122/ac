// ===== Acorn Cove — core: canvas, helpers, clock, input =====
'use strict';
const W = 1920, H = 1080, TS = 72, CH = 8;
const cv = document.getElementById('game');
cv.width = W; cv.height = H;
const ctx0 = cv.getContext('2d');
let ctx = ctx0;
function fit() { const s = Math.min(innerWidth / W, innerHeight / H) || 1; cv.style.width = (W * s) + 'px'; cv.style.height = (H * s) + 'px'; }
addEventListener('resize', fit); fit();
try { navigator.gamepadInputEmulation = 'gamepad'; } catch (e) {}

const FONT = '"Segoe UI", "Trebuchet MS", Arial, sans-serif';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
function hash2(x, y, s) { let h = (x * 374761393 + y * 668265263 + (s || 0) * 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const pick = (a, r) => a[Math.floor((r || Math.random)() * a.length)];
function shuffle(a, r) { r = r || Math.random; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
const fmt = n => Math.floor(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');

// ---- colour helpers ----
const _rgbC = {};
function rgb(hex) { if (_rgbC[hex]) return _rgbC[hex]; let h = hex.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const v = parseInt(h, 16); return (_rgbC[hex] = [(v >> 16) & 255, (v >> 8) & 255, v & 255]); }
function toHex(r, g, b) { return '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join(''); }
function shade(hex, amt) { const [r, g, b] = rgb(hex); if (amt >= 0) return toHex(r + (255 - r) * amt, g + (255 - g) * amt, b + (255 - b) * amt); return toHex(r * (1 + amt), g * (1 + amt), b * (1 + amt)); }
function mix(a, b, t) { const A = rgb(a), B = rgb(b); return toHex(lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t)); }
function rgba(hex, a) { const [r, g, b] = rgb(hex); return `rgba(${r},${g},${b},${a})`; }

// ---- path helpers ----
function rr(x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function ell(x, y, rx, ry, rot) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, Math.PI * 2); }
function circ(x, y, r) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2); }
function fillStroke(fill, stroke, lw) { if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 3; ctx.lineJoin = 'round'; ctx.stroke(); } }
function poly(pts) { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); }
function line(x1, y1, x2, y2, col, lw) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = col; ctx.lineWidth = lw || 2; ctx.lineCap = 'round'; ctx.stroke(); }
function font(sz, wt) { ctx.font = `${wt || 700} ${sz}px ${FONT}`; }
function text(s, x, y, sz, col, align, wt, outline, olw) {
  font(sz, wt); ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  if (outline) { ctx.lineWidth = olw || Math.max(3, sz / 6); ctx.strokeStyle = outline; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); }
  ctx.fillStyle = col; ctx.fillText(s, x, y);
}
function wrapText(s, maxW, sz, wt) {
  font(sz, wt); const out = [];
  for (const para of String(s).split('\n')) {
    let cur = '';
    for (const w of para.split(' ')) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { out.push(cur); cur = w; } else cur = t; }
    out.push(cur);
  }
  return out;
}

// ---- clock (real device time; settings can shift it) ----
const CLK = { fixed: null, shiftH: 0 };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MON3 = MONTHS.map(m => m.slice(0, 3));
const WDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const TM = {};
function nowMs() { return (CLK.fixed != null ? CLK.fixed : Date.now()) + CLK.shiftH * 3600e3; }
function dayKeyOf(ms) { const s = new Date(ms - 5 * 3600e3); return s.getFullYear() + '-' + String(s.getMonth() + 1).padStart(2, '0') + '-' + String(s.getDate()).padStart(2, '0'); }
function calcTime() {
  const ms = nowMs(), d = new Date(ms), s = new Date(ms - 5 * 3600e3);
  TM.ms = ms; TM.h = d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
  TM.hour = d.getHours(); TM.min = d.getMinutes();
  TM.month = d.getMonth() + 1; TM.date = d.getDate(); TM.wd = d.getDay(); TM.year = d.getFullYear();
  TM.dmonth = s.getMonth() + 1; TM.ddate = s.getDate(); TM.dwd = s.getDay(); TM.dyear = s.getFullYear();
  TM.dayKey = dayKeyOf(ms);
  TM.snowGround = (TM.dmonth === 12 && TM.ddate >= 1) || TM.dmonth === 1 || TM.dmonth === 2;
  const m = TM.dmonth;
  TM.season = (m >= 3 && m <= 5) ? 'spring' : (m >= 6 && m <= 8) ? 'summer' : (m >= 9 && m <= 11) ? 'autumn' : 'winter';
  // foliage phase drives tree/grass colours
  TM.foliage = TM.snowGround ? 'snow' : m === 12 ? 'late' : (m === 10 || m === 11) ? 'fall' : m === 9 ? 'early' : (m === 4 && TM.ddate <= 12) ? 'bloom' : (m === 3 || m === 4) ? 'spring' : 'summer';
  const hm = TM.h;
  // light: 0 = full night, 1 = full day
  TM.light = hm < 4.5 ? 0 : hm < 7 ? (hm - 4.5) / 2.5 : hm < 17 ? 1 : hm < 20 ? 1 - (hm - 17) / 3 : 0;
  TM.dusk = hm >= 16.5 && hm < 20.5 ? Math.sin(Math.PI * (hm - 16.5) / 4) : 0;
  TM.dawn = hm >= 4.5 && hm < 8 ? Math.sin(Math.PI * (hm - 4.5) / 3.5) : 0;
  TM.night = hm >= 19 || hm < 5;
  return TM;
}
function clockStr(h, m) { const ap = h >= 12 ? 'PM' : 'AM'; const hh = h % 12 === 0 ? 12 : h % 12; return hh + ':' + String(m).padStart(2, '0') + ' ' + ap; }
// month/hour availability strings: "all", "11-3", "3-6,9-11"; hours "9-16", "16-9"
function inRange(spec, v, max) {
  if (!spec || spec === 'all') return true;
  for (const part of spec.split(',')) {
    const [a, b] = part.split('-').map(Number);
    if (b === undefined) { if (v === a) return true; continue; }
    if (a <= b ? (v >= a && v <= b) : (v >= a || v <= b)) return true;
  }
  return false;
}
function hourOk(spec, h) {
  if (!spec || spec === 'all') return true;
  for (const part of spec.split(',')) { const [a, b] = part.split('-').map(Number); if (a <= b ? (h >= a && h < b) : (h >= a || h < b)) return true; }
  return false;
}
function monthsText(spec) {
  if (!spec || spec === 'all') return 'All year';
  return spec.split(',').map(p => { const [a, b] = p.split('-').map(Number); return b === undefined ? MON3[a - 1] : MON3[a - 1] + '–' + MON3[b - 1]; }).join(', ');
}
function hoursText(spec) {
  if (!spec || spec === 'all') return 'All day';
  const f = h => { h = h % 24; return (h % 12 === 0 ? 12 : h % 12) + (h < 12 ? ' AM' : ' PM'); };
  return spec.split(',').map(p => { const [a, b] = p.split('-').map(Number); return f(a) + ' – ' + f(b); }).join(', ');
}

// ---- input: keyboard + any gamepad (single player) ----
const keys = new Set();
const typed = [];
addEventListener('keydown', e => {
  if (window.__locked) return;
  keys.add(e.code);
  if (e.key && e.key.length === 1) typed.push(e.key); else if (e.code === 'Backspace') typed.push('\b');
  if (['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Backspace', 'Enter'].includes(e.code)) e.preventDefault();
  audioUnlock();
});
addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => { keys.clear(); if (typeof onBlur === 'function') onBlur(); });
addEventListener('pointerdown', () => audioUnlock());
const KB = {
  A: ['Space', 'Enter', 'KeyE'], B: ['Escape', 'Backspace', 'ShiftLeft', 'ShiftRight'], X: ['KeyF'], Y: ['Tab', 'KeyI'],
  LB: ['KeyQ', 'KeyZ'], RB: ['KeyR', 'KeyC'], LT: ['KeyM'], RT: ['KeyJ'],
  RS: ['KeyV'],
  UP: ['ArrowUp', 'KeyW'], DOWN: ['ArrowDown', 'KeyS'], LEFT: ['ArrowLeft', 'KeyA'], RIGHT: ['ArrowRight', 'KeyD'],
};
const BTN = Object.keys(KB);
const PADIDX = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, RS: 11, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };
const inp = { held: {}, pr: {}, rel: {}, mx: 0, my: 0, padSeen: false, navKey: null, navT: 0, navOut: [0, 0], lastPad: false };
function pollInput(dt) {
  let pads = [];
  try { pads = (navigator.getGamepads && navigator.getGamepads()) || []; } catch (e) {}
  let mx = 0, my = 0; const h = {};
  for (const b of BTN) h[b] = KB[b].some(k => keys.has(k));
  let anyPad = false;
  for (const p of pads) {
    if (!p || !p.buttons) continue; inp.padSeen = true;
    for (const b of BTN) { const bt = p.buttons[PADIDX[b]]; if (bt && (bt.pressed || bt.value > 0.5)) { h[b] = true; anyPad = true; } }
    { const vw = p.buttons[8]; if (vw && vw.pressed) { h.RS = true; anyPad = true; } }
    let ax = p.axes[0] || 0, ay = p.axes[1] || 0;
    if (Math.hypot(ax, ay) < 0.25) { ax = 0; ay = 0; } else anyPad = true;
    if (Math.hypot(ax, ay) > Math.hypot(mx, my)) { mx = ax; my = ay; }
  }
  if (anyPad) inp.lastPad = true; else if (keys.size) inp.lastPad = false;
  const dx = (h.RIGHT ? 1 : 0) - (h.LEFT ? 1 : 0), dy = (h.DOWN ? 1 : 0) - (h.UP ? 1 : 0);
  if (dx || dy) { mx = dx; my = dy; if (dx && dy) { mx *= 0.7071; my *= 0.7071; } }
  const m = Math.hypot(mx, my); if (m > 1) { mx /= m; my /= m; }
  inp.mx = mx; inp.my = my;
  for (const b of BTN) { inp.pr[b] = h[b] && !inp.held[b]; inp.rel[b] = !h[b] && inp.held[b]; inp.held[b] = h[b]; }
  if (inp.pr.A || inp.pr.B || inp.pr.X || inp.pr.Y) audioUnlock();
  // menu navigation pulses with auto-repeat, single dominant axis
  let nx = 0, ny = 0;
  if (Math.abs(mx) > 0.5 || Math.abs(my) > 0.5) { if (Math.abs(mx) >= Math.abs(my)) nx = Math.sign(mx); else ny = Math.sign(my); }
  const k = nx + ',' + ny;
  if (k === '0,0') { inp.navKey = null; inp.navOut = [0, 0]; }
  else if (inp.navKey !== k) { inp.navKey = k; inp.navT = 0.36; inp.navOut = [nx, ny]; }
  else { inp.navT -= dt; if (inp.navT <= 0) { inp.navT = 0.1; inp.navOut = [nx, ny]; } else inp.navOut = [0, 0]; }
}
function tap(b) { if (inp.pr[b]) { inp.pr[b] = false; return true; } return false; }
function nav() { const o = inp.navOut; inp.navOut = [0, 0]; return o; }
function clearTaps() { for (const b of BTN) inp.pr[b] = false; inp.navOut = [0, 0]; }
function btnName(b) { return b; }
