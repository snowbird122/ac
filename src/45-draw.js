// ===== Draw: the town, rooms, characters, effects =====
function heldTool() { const s = eqTool(); if (!s) return null; const it = IT[s.id]; return (it.gold ? 'g' : '') + it.tool; }
function blinkAt(t, ph) { return ((t + (ph || 0)) % 4.3) < 0.13; }

function playerSt(t) {
  const p = G.p, a = p.act, st = { t, walk: p.walk, tool: heldTool(), blink: blinkAt(t), swollen: S.swollen, sit: !!p.sit };
  if (a) {
    const k = a.t / a.dur;
    if (a.k === 'dig' || a.k === 'chop' || a.k === 'net' || a.k === 'water' || a.k === 'sling') st.swing = Math.sin(k * Math.PI) * (a.k === 'net' ? 1.6 : 1.2) - (a.k === 'net' ? 0.4 : 0);
    if (a.k === 'shake') { st.swing = Math.sin(k * Math.PI * 6) * 0.25; st.tool = null; }
    if (a.k === 'pick') st.squat = Math.sin(k * Math.PI);
    if (a.k === 'cast' || a.k === 'reel') st.fishing = true;
    if (a.k === 'eat') st.happy = true;
  }
  if (G.netHold) st.swing = -0.7;
  if (G.bobber) st.fishing = true;
  if (p.wishT > 0 || p.happyT > 0) st.happy = true;
  return st;
}
function drawPlayer(t) {
  const p = G.p, st = playerSt(t);
  if (p.swim) { drawSwimmer(t); if (p.emote && !(p.dive)) drawEmote(p.x, p.y + 50, p.emote, t); return; }
  if (p.sit && p.sit.lie) { drawLying(t); return; }
  reactPose(st);
  if (st.squat) { ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1, 1 - st.squat * 0.14); ctx.translate(-p.x, -p.y); }
  drawChar(playerChar(), p.x, p.y - (st.hop || 0), st.danceDir != null ? st.danceDir : p.dir, st);
  if (st.squat) ctx.restore();
  if (p.emote) drawEmote(p.x, p.y, p.emote, t);
  if (p.hold && IT[p.hold]) { const bob = Math.sin(t * 4) * 6; ctx.fillStyle = 'rgba(255,255,255,0.55)'; circ(p.x, p.y - 200 + bob, 52); ctx.fill(); drawIcon(p.hold, p.x, p.y - 200 + bob, 84, t); }
  if (p.sparkT > 0) { const hx = p.x + (p.dir === 2 ? -34 : 34), hy = p.y - 70; line(hx, hy, hx + (p.dir === 2 ? -18 : 18), hy - 46, '#8a8a90', 4); const sx = hx + (p.dir === 2 ? -18 : 18), sy = hy - 46; for (let i = 0; i < 6; i++) { const a = Math.random() * 6.28, r = 8 + Math.random() * 22; line(sx, sy, sx + Math.cos(a) * r, sy + Math.sin(a) * r, pick(['#fff6a0', '#ffd040', '#ffffff']), 3); } addLight(sx, sy, 160, '#ffe080', 0.8); }
  if (p.wishT > 0) { for (let i = 0; i < 3; i++) { const a = t * 3 + i * 2.1; ctx.fillStyle = '#ffe890'; starPath(p.x + Math.cos(a) * 46, p.y - 120 + Math.sin(a) * 20, 9, 4); ctx.fill(); } }
}
function drawNpc(n, t) {
  const st = { t: n.t, walk: n.walk, blink: blinkAt(n.t, n.x), nod: n.talk && n.talking, sit: n.sleeping, happy: n.happy > 0 };
  const hop = n.dance > 0 ? Math.abs(Math.sin(n.dance * 10)) * 12 : 0;
  drawChar(n.c, n.x, n.y - hop, n.dir, st);
  if (n.extra) n.extra(n, t);
  if (n.emote) drawEmote(n.x, n.y, n.emote, t);
}

// ---- outdoor objects ----
function drawRock(o, px, py, t) {
  let sx = 1, sy = 1;
  if (G.rockHit && G.rockHit.o === o) { const k = G.rockHit.t; if (k < 0.25) { sx = 1 + Math.sin(k * 40) * 0.06; sy = 1 - Math.sin(k * 40) * 0.06; } }
  const cx = px + 36, cy = py + 58;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(sx, sy);
  ctx.fillStyle = 'rgba(30,30,20,0.28)'; ell(0, 0, 38, 12); ctx.fill();
  ctx.fillStyle = OUT; poly([-38, -2, -34, -34, -14, -54, 14, -56, 34, -38, 40, -4, 20, 6, -20, 6]); ctx.fill();
  ctx.fillStyle = '#9aa0a6'; poly([-34, -4, -30, -32, -12, -50, 12, -52, 30, -36, 36, -6, 18, 2, -18, 2]); ctx.fill();
  ctx.fillStyle = '#b8bec4'; poly([-26, -28, -10, -46, 10, -48, 22, -36, 4, -30, -14, -22]); ctx.fill();
  ctx.fillStyle = '#7e848a'; poly([4, -8, 30, -14, 34, -6, 18, 0, -6, 0]); ctx.fill();
  ctx.strokeStyle = '#6e747a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-6, -40); ctx.lineTo(0, -28); ctx.lineTo(10, -24); ctx.stroke();
  if (PAL.snow) { ctx.fillStyle = '#ffffff'; poly([-26, -30, -10, -48, 10, -50, 26, -36, 12, -38, -4, -36, -18, -26]); ctx.fill(); }
  ctx.restore();
}
function drawWeed(o, px, py, t) {
  const cx = px + 36, cy = py + 56, v = o.v || 0, sw = Math.sin(t * 2 + o.x) * 2;
  ctx.fillStyle = 'rgba(30,40,20,0.18)'; ell(cx, cy + 2, 24, 7); ctx.fill();
  const g = PAL.snow ? '#6a8a5a' : shade(PAL.g2 || '#5aa040', -0.15), g2 = PAL.snow ? '#88a878' : shade(PAL.g || '#7ac050', 0.05);
  const blades = [[-16, -26], [-6, -36], [6, -32], [16, -24], [0, -22]];
  for (const [bx, by] of blades) { ctx.strokeStyle = OUT; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx + bx * 0.4, cy); ctx.quadraticCurveTo(cx + bx, cy + by * 0.5, cx + bx + sw, cy + by); ctx.stroke(); }
  for (const [bx, by] of blades) { ctx.strokeStyle = g; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx + bx * 0.4, cy); ctx.quadraticCurveTo(cx + bx, cy + by * 0.5, cx + bx + sw, cy + by); ctx.stroke(); }
  if (v % 3 === 1) { ctx.fillStyle = OUT; for (const a of [0, 2.1, 4.2]) { circ(cx + 10 + Math.cos(a) * 6, cy - 14 + Math.sin(a) * 6, 6); ctx.fill(); } ctx.fillStyle = g2; for (const a of [0, 2.1, 4.2]) { circ(cx + 10 + Math.cos(a) * 6, cy - 14 + Math.sin(a) * 6, 4.5); ctx.fill(); } }
  if (v % 3 === 2) { ctx.fillStyle = '#fff6a0'; circ(cx - 8, cy - 30, 4); ctx.fill(); }
}
function drawCrack(o, px, py, t) {
  if (o.hidden) return;
  const cx = px + 36, cy = py + 40;
  if (o.k === 'mole') { const b = Math.abs(Math.sin(t * 3 + o.x)) * 3; ctx.fillStyle = OUT; ell(cx, cy + 10, 22, 10 + b); ctx.fill(); ctx.fillStyle = '#9a7650'; ell(cx, cy + 9, 19, 8 + b); ctx.fill(); ctx.fillStyle = '#b89068'; ell(cx - 5, cy + 6, 7, 3); ctx.fill(); return; }
  ctx.strokeStyle = 'rgba(60,40,20,0.75)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath();
  const arms = [[-22, -10], [20, -12], [-16, 14], [18, 12], [2, -18]];
  for (const [ax, ay] of arms) { ctx.moveTo(cx, cy); ctx.lineTo(cx + ax * 0.55, cy + ay * 0.5 + 3); ctx.lineTo(cx + ax, cy + ay); }
  ctx.stroke();
  if (o.k === 'money') { const a = 0.4 + 0.4 * Math.sin(t * 4 + o.y); ctx.fillStyle = `rgba(255,230,120,${a})`; starPath(cx, cy - 6, 9, 3.5); ctx.fill(); }
}
function drawHole(o, px, py) {
  const cx = px + 36, cy = py + 40;
  ctx.fillStyle = OUT; ell(cx, cy, 30, 18); ctx.fill();
  ctx.fillStyle = '#3a2614'; ell(cx, cy + 1, 26, 14); ctx.fill();
  ctx.fillStyle = '#5a3c22'; ell(cx, cy - 5, 22, 7); ctx.fill();
  ctx.fillStyle = '#8a6a44'; for (const [dx, dy] of [[-30, 10], [28, 12], [-20, 18], [22, -10]]) { ell(cx + dx, cy + dy, 7, 4); ctx.fill(); }
}
function drawGroundItem(o, px, py, t) {
  const cx = px + 36, cy = py + 46;
  ctx.fillStyle = 'rgba(30,30,20,0.22)'; ell(cx, cy + 12, 22, 7); ctx.fill();
  if (o.id === 'present') { presentShape(cx, cy + 14, 0.8, '#ff6a7a'); return; }
  const bob = o.id === 'bottle' ? Math.sin(t * 2 + o.x) * 3 : 0;
  drawIcon(o.id, cx, cy - 4 + bob, IT[o.id] && IT[o.id].cat === 'shell' ? 48 : 56, t);
  if (o.id === 'bottle' || o.id === 'star' || IT[o.id] && IT[o.id].cat === 'recipe') { const a = (Math.sin(t * 3 + o.x * 3) + 1) / 2; ctx.fillStyle = `rgba(255,255,220,${a})`; starPath(cx + 18, cy - 22, 7, 2.5); ctx.fill(); }
}
function drawTree(o, px, py, t) {
  const s = treeSprite(o.kind, o.st);
  let wob = 0;
  const sh = G.shakeTree; if (sh && sh.o === o) { const k = sh.t / (sh.small ? 0.35 : 0.7); wob = Math.sin(sh.t * 38) * 8 * Math.max(0, 1 - k); }
  const bx = px + 36, by = py + 64;
  // fade if the player is hidden behind the canopy
  let fade = false;
  if (o.st >= 3 && G.p && G.p.y < by - 8 && G.p.y > by - 230 && Math.abs(G.p.x - bx) < 90) fade = true;
  if (fade) ctx.globalAlpha = 0.55;
  ctx.save(); ctx.translate(bx, by);
  if (wob) { ctx.rotate(wob * 0.004); }
  ctx.drawImage(s.c, -s.ox + wob, -s.oy);
  if (o.st >= 4 && o.fruit > 0 && (o.kind === 'fruit' || o.kind === 'palm')) {
    const pos = FRUIT_POS[o.kind === 'palm' ? 'palm' : 'fruit'], id = fruitOf(o);
    for (let i = 0; i < Math.min(3, o.fruit); i++) drawIcon(id, pos[i][0] + wob, pos[i][1], o.kind === 'palm' ? 40 : 44, t);
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}
function drawFlower(o, px, py, t) {
  if (o.w) { ctx.fillStyle = 'rgba(60,40,30,0.22)'; ell(px + 36, py + 58, 26, 9); ctx.fill(); }
  const s = flowerSprite(o.sp, o.col, o.st);
  const sw = Math.sin(t * 1.6 + o.x * 0.7 + o.y) * 0.05;
  ctx.save(); ctx.translate(px + 36, py + 60); ctx.rotate(sw); ctx.drawImage(s, -40, -88); ctx.restore();
  if (o.hyb && o.st >= 3) { const a = (Math.sin(t * 2 + o.x) + 1) / 2; ctx.fillStyle = `rgba(255,255,230,${0.6 * a})`; starPath(px + 54, py + 10, 7, 3); ctx.fill(); }
}
function drawBuilding(b, t) {
  const s = buildingSprite(b), ox = b.x * TS - s.ox, oy = b.y * TS - s.oy;
  ctx.drawImage(s.c, ox, oy);
  const night = TM.light < 0.75;
  if (night) {
    let lit = true;
    if (b.kind === 'vhouse') { const v = VILL.find(v => v.id === b.vid); lit = villWhere(v) === 'home'; }
    if (b.id === 'store') lit = storeOpen();
    if (lit) {
      const a = clamp((0.75 - TM.light) * 2, 0, 0.9);
      for (const [x, y, w, h] of s.win) {
        const wx = b.x * TS + x, wy = b.y * TS + y;
        ctx.fillStyle = `rgba(255,214,120,${a})`; ctx.fillRect(wx + 4, wy + 4, w - 8, h - 8);
        addLight(wx + w / 2, wy + h / 2, 170, '#ffc870', 0.8);
      }
    }
  }
  // the festival decorations on the hall
  if (b.id === 'hall' && (eventNow() === 'lights' || festivalActive() || eventNow() === 'newyear')) stringLights(b.x * TS + b.w * TS / 2, b.y * TS + 70, b.w * TS / 2 + 20, 40, t, eventNow() === 'lights' ? ['#ff5050', '#50d070', '#ffe060', '#60a0ff'] : null);
}
function drawStall(x, y, kind, t) {
  // Hazel's harvest table or Wren's picnic blanket
  if (kind === 'hazel') {
    ctx.fillStyle = 'rgba(30,30,10,0.25)'; ell(x, y + 34, 90, 16); ctx.fill();
    box3(x - 80, y - 20, 160, 30, 34, '#c88a4a', '#9a6030');
    for (let i = 0; i < 4; i++) drawIcon(['pumpkin', 'apple', 'pear', 'pumpkin'][i], x - 56 + i * 38, y - 30, 40, t);
    ctx.fillStyle = OUT; rr(x - 86, y - 96, 8, 80, 3); ctx.fill(); rr(x + 78, y - 96, 8, 80, 3); ctx.fill();
    ctx.fillStyle = OUT; rr(x - 94, y - 112, 188, 28, 8); ctx.fill(); ctx.fillStyle = '#e07a3a'; rr(x - 90, y - 108, 180, 20, 6); ctx.fill();
    for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? '#ffe0a0' : '#e07a3a'; poly([x - 90 + i * 20, y - 88, x - 70 + i * 20, y - 88, x - 80 + i * 20, y - 74]); ctx.fill(); }
  } else {
    ctx.fillStyle = OUT; rr(x - 78, y - 26, 156, 64, 10); ctx.fill(); ctx.fillStyle = '#e8605a'; rr(x - 74, y - 22, 148, 56, 8); ctx.fill();
    ctx.fillStyle = '#fff4e0'; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) ctx.fillRect(x - 74 + i * 37, y - 22 + j * 28, 37, 28);
    for (let i = 0; i < 3; i++) { const id = S.stock && S.stock.wren && S.stock.wren[i]; if (id && IT[id]) drawIcon(id, x - 44 + i * 44, y - 4, 40, t); }
  }
}

// ---- the town ----
function visTiles(m) { const x0 = Math.floor(G.cam.x / TS) - m, y0 = Math.floor(G.cam.y / TS) - m; return [Math.max(0, x0), Math.max(0, y0), Math.min(MW - 1, x0 + Math.ceil(W / TS) + m * 2), Math.min(MH - 1, y0 + Math.ceil(H / TS) + m * 2 + 3)]; }
function drawOutdoor(t, dt) {
  const cx = Math.round(G.cam.x + (G.shake > 0 ? (Math.random() - 0.5) * 14 * G.shake * 4 : 0)), cy = Math.round(G.cam.y + (G.shake > 0 ? (Math.random() - 0.5) * 14 * G.shake * 4 : 0));
  ctx.fillStyle = SEA3; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(-cx, -cy);
  // ground chunks
  const c0 = Math.floor(cx / (CH * TS)), r0 = Math.floor(cy / (CH * TS)), c1 = Math.floor((cx + W) / (CH * TS)), r1 = Math.floor((cy + H) / (CH * TS));
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) { if (c < 0 || r < 0 || c * CH >= MW || r * CH >= MH) continue; ctx.drawImage(getChunk(c, r), c * CH * TS, r * CH * TS); }
  const [tx0, ty0, tx1, ty1] = visTiles(1);
  drawWaterFX(tx0, ty0, tx1, ty1, t);
  drawFishShadows(t);
  drawSeaShadows(t);
  // flat things first
  const list = [];
  for (const o of OBJ.values()) {
    if (o.x < tx0 - 2 || o.x > tx1 + 2 || o.y < ty0 - 1 || o.y > ty1 + 4) continue;
    const px = o.x * TS, py = o.y * TS;
    if (o.t === 'hole') drawHole(o, px, py);
    else if (o.t === 'crack') drawCrack(o, px, py, t);
    else if (o.t === 'furn' && IT[o.id] && IT[o.id].floor) drawFurn(IT[o.id], px, py, t);
    else list.push([py + 60, 'o', o]);
  }
  for (const b of BUILD) { if ((b.x + b.w + 2) * TS < cx || (b.x - 2) * TS > cx + W || (b.y + b.h) * TS < cy || (b.y - 4) * TS > cy + H) continue; list.push([(b.y + b.h) * TS - 4, 'b', b]); }
  for (const p of PROPS) { if (p.x < tx0 - 3 || p.x > tx1 + 3 || p.y < ty0 - 1 || p.y > ty1 + 4) continue; list.push([(p.y + 1) * TS - 6, 'p', p]); }
  for (const n of G.npcs) { list.push([n.y, 'n', n]); if (n.id === 'hazel') list.push([n.y - 20, 's', n]); if (n.id === 'wren') list.push([n.y - 30, 's', n]); }
  list.push([playerZ(), 'pl', G.p]);
  if (G.pet && S.pet) list.push([G.pet.y, 'pet', G.pet]);
  for (const b of G.bugs) list.push([b.trunk ? b.y + 30 : b.hang ? b.y + 30 : b.y, 'bug', b]);
  list.sort((a, b) => a[0] - b[0]);
  for (const [, k, o] of list) {
    if (k === 'o') {
      const px = o.x * TS, py = o.y * TS;
      if (o.t === 'tree') drawTree(o, px, py, t);
      else if (o.t === 'flower') drawFlower(o, px, py, t);
      else if (o.t === 'rock') drawRock(o, px, py, t);
      else if (o.t === 'weed') drawWeed(o, px, py, t);
      else if (o.t === 'item') drawGroundItem(o, px, py, t);
      else if (o.t === 'furn') { const f = IT[o.id]; if (f) drawFurnR(f, px, py, t, o.r); }
      else if (o.t === 'snowball') drawSnowball(o, px, py, t);
      else if (o.t === 'snowman') drawSnowman(o, px, py, t);
    } else if (k === 'b') drawBuilding(o, t);
    else if (k === 'p') drawProp(o, t);
    else if (k === 'n') { drawNpc(o, t); if (o.hiding) drawHideBush(o, t); }
    else if (k === 's') drawStall(o.x, o.y - 70, o.id, t);
    else if (k === 'pl') drawPlayer(t);
    else if (k === 'pet') drawPet(t);
    else if (k === 'bug') drawBug(o);
  }
  drawBobber(t);
  drawWasps(t);
  for (const p of G.parts) drawPart(p);
  drawFloats();
  drawBalloon(t);
  drawPlaceGhost(t);
  ctx.restore();
  drawCloudShadows(cx, cy, t);
  // fireflies, lamps etc. were queued as lights during the pass
  if (G.p) { if (TM.light < 0.6) addLight(G.p.x, G.p.y - 60, 220, '#fff0d0', 0.35); }
  drawLighting(cx, cy, false);
  drawNightSky(t);
  drawStar(t);
  drawFireworks(t);
  drawRainbow(t);
  drawWeather(dt, cx, cy, t);
}
function drawFloats() {
  for (const f of G.floats || []) { const a = clamp(1.6 - f.t, 0, 1); ctx.globalAlpha = a; text(f.s, f.x, f.y - f.t * 40, 34, f.col, 'center', 800, OUT, 7); ctx.globalAlpha = 1; }
}
function updateFloats(dt) { if (!G.floats) return; for (const f of G.floats) f.t += dt; G.floats = G.floats.filter(f => f.t < 1.8); }

// ---- fireworks (August Sunday nights) ----
function updateFireworks(dt) {
  G.fw = G.fw || [];
  for (const f of G.fw) { f.t += dt; if (f.t < 0) continue; if (!f.boom) { f.boom = true; sfx('firework'); } for (const s of f.s) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 60 * dt; s.vx *= 0.985; s.vy *= 0.985; } }
  G.fw = G.fw.filter(f => f.t < 2.2);
  if (G.room !== 'out' || eventNow() !== 'fireworks' || TM.hour < 19 || isRaining()) return;
  G.fwT = (G.fwT || 0) - dt;
  if (G.fwT <= 0) {
    G.fwT = 0.7 + Math.random() * 1.6;
    const x = 200 + Math.random() * (W - 400), y = 120 + Math.random() * 300, col = pick(['#ff5a6a', '#ffd040', '#5ab0ff', '#a070ff', '#5ae08a', '#ffffff', '#ff9a40']);
    const s = [], n = 46, heart = Math.random() < 0.15;
    for (let i = 0; i < n; i++) { const a = i / n * 6.283; let r = 220 + Math.random() * 30; let vx = Math.cos(a) * r, vy = Math.sin(a) * r; if (heart) { const tt = a; vx = 16 * Math.pow(Math.sin(tt), 3) * 14; vy = -(13 * Math.cos(tt) - 5 * Math.cos(2 * tt) - 2 * Math.cos(3 * tt) - Math.cos(4 * tt)) * 14; } s.push({ x, y, vx, vy }); }
    G.fw.push({ t: -0.55, s, col, x, y });
  }
}
function drawFireworks(t) {
  if (!G.fw || !G.fw.length) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  for (const f of G.fw) {
    if (f.t < 0) { // rocket rising with a sparkly tail
      const ry = f.y + (-f.t) * 620;
      ctx.strokeStyle = rgba('#fff2c0', 0.55); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(f.x, ry + 70); ctx.lineTo(f.x, ry); ctx.stroke();
      ctx.fillStyle = '#fff8e0'; circ(f.x, ry, 6); ctx.fill();
      continue;
    }
    const a = clamp(1 - f.t / 2.2, 0, 1);
    if (f.t < 0.18) { const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 160); g.addColorStop(0, rgba('#ffffff', 0.7 * (1 - f.t / 0.18))); g.addColorStop(1, rgba(f.col, 0)); ctx.fillStyle = g; circ(f.x, f.y, 160); ctx.fill(); }
    ctx.strokeStyle = rgba(f.col, a * 0.55); ctx.lineWidth = 3 + 5 * a;
    for (const s of f.s) { ctx.beginPath(); ctx.moveTo(s.x - s.vx * 0.09, s.y - s.vy * 0.09); ctx.lineTo(s.x, s.y); ctx.stroke(); }
    ctx.fillStyle = rgba(f.col, a * 0.25); for (const s of f.s) { circ(s.x, s.y, 14 * a + 3); ctx.fill(); }
    ctx.fillStyle = rgba('#ffffff', a); for (const s of f.s) { circ(s.x, s.y, 3.5 * a + 1.5); ctx.fill(); }
    if (f.t > 1 && Math.random() < 0.5) { const s = pick(f.s); ctx.fillStyle = rgba('#fff6c0', a); circ(s.x + (Math.random() - 0.5) * 20, s.y + 10 + Math.random() * 20, 2.5); ctx.fill(); }
  }
  ctx.restore();
}

// ---- interiors ----
function drawRoomFix(f, t) {
  const x = f.x * TS, y = f.y * TS, w = f.w * TS, h = f.h * TS;
  if (f.k === 'zone') return;
  if (f.k === 'counter') {
    ctx.fillStyle = 'rgba(40,30,20,0.2)'; ell(x + w / 2, y + h, w / 2 + 10, 14); ctx.fill();
    box3(x - 4, y + 6, w + 8, 36, 28, '#d8a868', '#a8743e');
    ctx.fillStyle = '#c08a50'; ctx.fillRect(x + 4, y + 50, w - 8, 6);
    if (G.room === 'hall') { drawIcon('leaf', x + 30, y + 20, 34, t); ctx.fillStyle = '#ffffff'; rr(x + w - 70, y + 10, 40, 26, 4); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke(); }
    if (G.room === 'store') { ctx.fillStyle = OUT; rr(x + w - 80, y - 8, 56, 40, 6); ctx.fill(); ctx.fillStyle = '#7a8a9a'; rr(x + w - 76, y - 4, 48, 32, 5); ctx.fill(); ctx.fillStyle = '#c8f0c8'; ctx.fillRect(x + w - 70, y + 2, 36, 10); }
    if (G.room === 'museum') { ctx.fillStyle = OUT; rr(x + 20, y + 6, 40, 20, 4); ctx.fill(); ctx.fillStyle = '#fff8e8'; rr(x + 22, y + 8, 36, 16, 3); ctx.fill(); }
    return;
  }
  if (f.k === 'bench') {
    ctx.fillStyle = 'rgba(40,30,20,0.2)'; ell(x + w / 2, y + h - 4, w / 2, 12); ctx.fill();
    legsAt(x + 14, x + w - 14, y + h - 4, 40, '#7a5030');
    box3(x + 2, y + 6, w - 4, 34, 22, '#c89058', '#8f5f34');
    // tools on the workbench
    ctx.save(); ctx.translate(x + 34, y + 6); ctx.rotate(-0.4); line(0, 0, 0, -30, OUT, 7); line(0, 0, 0, -30, '#a87040', 3.5); ctx.fillStyle = OUT; rr(-12, -40, 24, 12, 3); ctx.fill(); ctx.fillStyle = '#9098a8'; rr(-10, -38, 20, 8, 2); ctx.fill(); ctx.restore();
    ctx.fillStyle = OUT; poly([x + w - 70, y + 14, x + w - 24, y + 2, x + w - 20, y + 12, x + w - 66, y + 22]); ctx.fill(); ctx.fillStyle = '#c8d0d8'; poly([x + w - 66, y + 14, x + w - 26, y + 5, x + w - 24, y + 10, x + w - 64, y + 19]); ctx.fill();
    ctx.fillStyle = '#e8c080'; rr(x + w / 2 - 18, y - 2, 36, 14, 3); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
    return;
  }
  if (f.k === 'chest') {
    ctx.fillStyle = 'rgba(40,30,20,0.2)'; ell(x + w / 2, y + h - 6, w / 2 - 4, 10); ctx.fill();
    box3(x + 8, y + 10, w - 16, 34, 18, '#b8743e', '#8a5228');
    ctx.fillStyle = '#ffd060'; rr(x + w / 2 - 7, y + 30, 14, 14, 3); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#6a3a1a'; ctx.fillRect(x + 8, y + 26, w - 16, 4);
    return;
  }
  if (f.k === 'plant') {
    ctx.fillStyle = 'rgba(40,30,20,0.2)'; ell(x + w / 2, y + h - 6, 22, 8); ctx.fill();
    ctx.fillStyle = OUT; rr(x + 18, y + 20, 36, 42, 8); ctx.fill(); ctx.fillStyle = '#d07a4a'; rr(x + 21, y + 23, 30, 36, 6); ctx.fill();
    for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.45 + Math.sin(t + i) * 0.04; ctx.fillStyle = OUT; ell(x + 36 + Math.cos(a) * 26, y + 4 + Math.sin(a) * 26, 14, 8, a); ctx.fill(); ctx.fillStyle = i % 2 ? '#4a9a4a' : '#5ab05a'; ell(x + 36 + Math.cos(a) * 26, y + 4 + Math.sin(a) * 26, 11, 6, a); ctx.fill(); }
    return;
  }
  if (f.k === 'board') {
    ctx.fillStyle = OUT; rr(x + 6, y - 50, 60, 104, 6); ctx.fill(); ctx.fillStyle = '#b07a46'; rr(x + 10, y - 46, 52, 96, 4); ctx.fill();
    ctx.fillStyle = '#fff8e8'; ctx.fillRect(x + 16, y - 38, 20, 26); ctx.fillStyle = '#ffe0a0'; ctx.fillRect(x + 38, y - 30, 18, 22); ctx.fillStyle = '#c8e8ff'; ctx.fillRect(x + 20, y - 4, 30, 24);
    return;
  }
  if (f.k === 'sofa') { drawFurn({ sh: 'sofa', c: '#6a9a6a', c2: '#8aba8a', w: 1, h: 1, id: '_sofa' }, x, y, t); return; }
  if (f.k === 'display') {
    legsAt(x + 16, x + w - 16, y + h - 6, 40, '#7a5030');
    box3(x + 4, y + h - 90, w - 8, 44, 22, '#e8c890', '#b8945a');
    const st = S.stock && S.stock.furn || [];
    for (let i = 0; i < Math.min(4, st.length); i++) drawIcon(st[i], x + 32 + (i % 2) * 70, y + h - 100 + Math.floor(i / 2) * 30 - 20, 50, t);
    return;
  }
  if (f.k === 'rack') {
    line(x + 14, y + h - 6, x + 14, y + 2, OUT, 8); line(x + w - 14, y + h - 6, x + w - 14, y + 2, OUT, 8); line(x + 10, y + 4, x + w - 10, y + 4, OUT, 8);
    line(x + 14, y + h - 6, x + 14, y + 2, '#b8c0c8', 4); line(x + w - 14, y + h - 6, x + w - 14, y + 2, '#b8c0c8', 4); line(x + 10, y + 4, x + w - 10, y + 4, '#b8c0c8', 4);
    const tops = S.stock && S.stock.tops || [];
    for (let i = 0; i < 3; i++) { const id = tops[i]; const it = id && IT[id]; ctx.fillStyle = OUT; rr(x + 22 + i * 36, y + 8, 34, 56, 6); ctx.fill(); ctx.fillStyle = it ? it.c : '#e0e0e0'; rr(x + 25 + i * 36, y + 11, 28, 50, 5); ctx.fill(); if (it && it.c2) { ctx.fillStyle = it.c2; ctx.fillRect(x + 25 + i * 36, y + 30, 28, 6); } }
    return;
  }
  if (f.k === 'aquarium' || f.k === 'terrarium') {
    const aq = f.k === 'aquarium';
    ctx.fillStyle = OUT; rr(x + 6, y - 40, w - 12, h + 30, 12); ctx.fill();
    const g = ctx.createLinearGradient(0, y - 30, 0, y + h);
    if (aq) { g.addColorStop(0, '#9ae0f0'); g.addColorStop(1, '#2a7ab0'); } else { g.addColorStop(0, '#d8f0c0'); g.addColorStop(1, '#6a9a4a'); }
    ctx.fillStyle = g; rr(x + 12, y - 34, w - 24, h + 18, 8); ctx.fill();
    // floor of the tank
    ctx.fillStyle = aq ? '#e8d8a0' : '#8a6a44'; rr(x + 12, y + h - 40, w - 24, 24, 6); ctx.fill();
    for (let i = 0; i < 5; i++) { const px = x + 30 + i * (w - 60) / 4; if (aq) { ctx.strokeStyle = '#3a9a5a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(px, y + h - 30); ctx.quadraticCurveTo(px + Math.sin(t + i) * 12, y + h - 80, px + Math.sin(t * 1.3 + i) * 8, y + h - 130); ctx.stroke(); } else { ctx.fillStyle = '#4a8a3a'; ell(px, y + h - 46, 22, 30); ctx.fill(); } }
    const list = S.mus[aq ? 'fish' : 'bug'];
    const n = Math.min(list.length, 14);
    for (let i = 0; i < n; i++) {
      const it = IT[list[list.length - 1 - i]]; if (!it) continue;
      const ph = i * 1.7, sx = x + w / 2 + Math.sin(t * 0.3 + ph) * (w / 2 - 70), sy = y + 10 + (i % 5) * ((h - 70) / 5) + Math.sin(t * 0.7 + ph) * 10;
      ctx.save(); ctx.translate(sx, sy);
      if (aq) { if (Math.cos(t * 0.3 + ph) < 0) ctx.scale(-1, 1); try { fishPath(it.shape, it.c1, it.c2, 0.34 + it.sz * 0.04); } catch (e) { } }
      else { try { bugPath(it.shape, it.c1, it.c2, 0.4, t + ph); } catch (e) { } }
      ctx.restore();
    }
    if (aq) for (let i = 0; i < 6; i++) { const bx = x + 30 + hash2(i, 1, 3) * (w - 60), by = y + h - 30 - ((t * 40 + i * 70) % (h + 20)); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; circ(bx, by, 5); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; poly([x + 20, y - 30, x + 60, y - 30, x + 30, y + h - 20, x + 16, y + h - 20]); ctx.fill();
    text((aq ? 'Fish ' : 'Bugs ') + list.length + '/' + (aq ? FISH.length : BUGS.length), x + w / 2, y + h + 4, 26, '#fff8e8', 'center', 800, OUT, 6);
    return;
  }
  if (f.k === 'fossils') {
    ctx.fillStyle = OUT; rr(x - 4, y + 10, w + 8, h - 10, 14); ctx.fill(); ctx.fillStyle = '#d8ccb4'; rr(x, y + 14, w, h - 18, 12); ctx.fill();
    ctx.fillStyle = '#c4b89e'; rr(x, y + h - 30, w, 26, 10); ctx.fill();
    const list = S.mus.fossil;
    for (let i = 0; i < Math.min(list.length, 10); i++) {
      const it = IT[list[i]]; if (!it) continue;
      const px = x + 40 + (i % 5) * ((w - 80) / 4), py = y + 60 + Math.floor(i / 5) * 90;
      ctx.fillStyle = OUT; rr(px - 22, py + 10, 44, 18, 4); ctx.fill(); ctx.fillStyle = '#a89a80'; rr(px - 19, py + 13, 38, 12, 3); ctx.fill();
      ctx.save(); ctx.translate(px, py - 6); try { fossilPath(it.shape, it.c1 || '#e8dcc0', 0.42); } catch (e) { } ctx.restore();
    }
    text('Fossils ' + list.length + '/' + FOSSILS.length, x + w / 2, y + 22, 26, '#fff8e8', 'center', 800, OUT, 6);
    return;
  }
}
function drawRoomWall(rd, t) {
  const rw = rd.w * TS, wall = IT[rd.wall] || IT.wplain, floor = IT[rd.floor] || IT.fwood;
  // outer shell
  ctx.fillStyle = OUT; rr(-22, -WALLH - 22, rw + 44, rd.h * TS + WALLH + 44, 18); ctx.fill();
  drawSurface(wall, 0, -WALLH, rw, WALLH, false);
  // window(s) on the back wall
  const nW = Math.max(1, Math.floor(rd.w / 4));
  for (let i = 0; i < nW; i++) {
    const wx = rw * (i + 1) / (nW + 1) - 50, wy = -WALLH + 34;
    if (rd.staff && i === Math.floor(nW / 2) && nW % 2) continue;
    const L = TM.light, sky = isRaining() ? mix('#2a3548', '#9aa8b8', L) : mix('#1a2448', TM.dusk > 0.2 ? '#ffb880' : '#9ad8ff', L);
    ctx.fillStyle = OUT; rr(wx - 6, wy - 6, 112, 92, 10); ctx.fill(); ctx.fillStyle = sky; rr(wx, wy, 100, 80, 6); ctx.fill();
    if (L < 0.4) { ctx.fillStyle = '#fff8d0'; circ(wx + 72, wy + 22, 8); ctx.fill(); }
    else { ctx.fillStyle = 'rgba(255,255,255,0.8)'; ell(wx + 30 + (t * 4 % 60), wy + 28, 18, 8); ctx.fill(); }
    if (isRaining()) { ctx.strokeStyle = 'rgba(220,230,255,0.6)'; ctx.lineWidth = 2; for (let k = 0; k < 6; k++) { const rx = wx + 10 + k * 16, ry = wy + ((t * 220 + k * 30) % 70); line(rx, ry, rx - 3, ry + 10, 'rgba(220,230,255,0.6)', 2); } }
    ctx.fillStyle = '#fff4e0'; ctx.fillRect(wx + 48, wy, 4, 80); ctx.fillRect(wx, wy + 38, 100, 4);
    ctx.fillStyle = '#e8706a'; rr(wx - 12, wy - 10, 22, 98, 6); ctx.fill(); rr(wx + 90, wy - 10, 22, 98, 6); ctx.fill();
    if (TM.light > 0.4) { ctx.fillStyle = 'rgba(255,250,220,0.12)'; poly([wx, wy + 80, wx + 100, wy + 80, wx + 160, WALLH * 0 + 220, wx + 20, 220]); ctx.fill(); }
  }
  // museum banner, hall clock, store sign
  if (G.room === 'hall') { const cx = rw / 2, cy = -WALLH + 60; ctx.fillStyle = OUT; circ(cx, cy, 36); ctx.fill(); ctx.fillStyle = '#fff8e8'; circ(cx, cy, 31); ctx.fill(); const ha = (TM.h % 12) / 12 * 6.283 - 1.5708, ma = TM.min / 60 * 6.283 - 1.5708; line(cx, cy, cx + Math.cos(ha) * 16, cy + Math.sin(ha) * 16, OUT, 5); line(cx, cy, cx + Math.cos(ma) * 24, cy + Math.sin(ma) * 24, OUT, 3); drawAcorn(cx, cy - 66 + 20, 0); }
  if (G.room === 'store') { ctx.fillStyle = OUT; rr(rw / 2 - 160, -WALLH + 22, 320, 64, 12); ctx.fill(); ctx.fillStyle = '#2f6f9f'; rr(rw / 2 - 154, -WALLH + 28, 308, 52, 9); ctx.fill(); text('Bramble & Co.', rw / 2, -WALLH + 55, 36, '#ffffff', 'center', 900); }
  if (G.room === 'museum') { for (const bx of [rw * 0.2, rw * 0.8]) { ctx.fillStyle = OUT; rr(bx - 46, -WALLH + 16, 92, 120, 6); ctx.fill(); ctx.fillStyle = '#7a3a5a'; rr(bx - 42, -WALLH + 20, 84, 112, 4); ctx.fill(); ctx.fillStyle = '#ffd040'; ctx.save(); ctx.translate(bx, -WALLH + 70); drawAcorn(0, 0, 22); ctx.restore(); } text('ACORN COVE MUSEUM', rw / 2, -WALLH + 40, 40, '#fff4d8', 'center', 900, OUT, 8); }
  // baseboard + floor
  ctx.fillStyle = shade(wall.c2 || '#c0a080', -0.35); ctx.fillRect(0, -14, rw, 14);
  drawSurface(floor, 0, 0, rw, rd.h * TS, true);
  const g = ctx.createLinearGradient(0, 0, 0, 70); g.addColorStop(0, 'rgba(40,20,10,0.3)'); g.addColorStop(1, 'rgba(40,20,10,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, rw, 70);
  // door gap + mat
  const dX = (rd.w >> 1) * TS;
  ctx.fillStyle = OUT; ctx.fillRect(dX, rd.h * TS, TS, 24);
  ctx.fillStyle = '#c84a3a'; rr(dX + 6, rd.h * TS - 30, TS - 12, 34, 6); ctx.fill(); ctx.fillStyle = '#e8705a'; rr(dX + 12, rd.h * TS - 24, TS - 24, 22, 4); ctx.fill();
}
// small rooms are zoomed so they fill the TV; rooms bigger than the screen scroll at 1:1
function roomZoom(rd) {
  const rw = rd.w * TS, rh = rd.h * TS + WALLH;
  if (rw > W - 80 || rh > H - 120) return 1;
  return clamp(Math.min((W - 200) / rw, (H - 250) / rh), 1, 1.8);
}
function drawIndoor(t, dt) {
  const rd = G.rd, cx = Math.round(G.cam.x), cy = Math.round(G.cam.y);
  ctx.fillStyle = '#20180f'; ctx.fillRect(0, 0, W, H);
  ctx.save();
  const Z = roomZoom(rd); if (Z > 1) { ctx.translate(W / 2, H / 2); ctx.scale(Z, Z); ctx.translate(-W / 2, -H / 2); }
  ctx.translate(-cx, -cy);
  drawRoomWall(rd, t);
  for (const it of rd.items || []) { const f = IT[it.id]; if (f && f.floor) drawFurn(f, it.x * TS, it.y * TS, t); }
  const list = [];
  for (const f of rd.fix) list.push([(f.y + f.h) * TS - 2, 'f', f]);
  for (const it of rd.items || []) { const f = IT[it.id]; if (f && !f.floor) list.push([(it.y + itemWH(it)[1]) * TS - 4, 'i', it]); }
  for (const n of G.npcs) list.push([n.y, 'n', n]);
  list.push([playerZ(), 'pl', G.p]);
  if (G.pet && S.pet) list.push([G.pet.y, 'pet', G.pet]);
  list.sort((a, b) => a[0] - b[0]);
  for (const [, k, o] of list) {
    if (k === 'f') drawRoomFix(o, t);
    else if (k === 'i') { if (G.place && G.place.item === o) continue; drawFurnR(IT[o.id], o.x * TS, o.y * TS, t, o.r); }
    else if (k === 'n') { drawNpc(o, t); if (o.hiding) drawHideBush(o, t); }
    else if (k === 'pl') { if (!G.place) drawPlayer(t); }
    else if (k === 'pet') drawPet(t);
  }
  for (const p of G.parts) drawPart(p);
  drawFloats();
  drawPlaceGhost(t);
  ctx.restore();
  drawLighting(cx, cy, true);
}

// ---- furniture placing ghost (home decorating) ----
function drawPlaceGhost(t) {
  const pl = G.place; if (!pl) return;
  const f = IT[pl.id]; if (!f) return;
  const ok = placeOk(pl);
  ctx.globalAlpha = 0.75 + Math.sin(t * 6) * 0.15;
  drawFurnR(f, pl.x * TS, pl.y * TS, t, pl.r);
  const [gw, gh] = fwh(pl.id, pl.r || 0);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = ok ? '#7aff9a' : '#ff6a6a'; ctx.lineWidth = 5; ctx.setLineDash([14, 10]);
  rr(pl.x * TS + 3, pl.y * TS + 3, gw * TS - 6, gh * TS - 6, 10); ctx.stroke(); ctx.setLineDash([]);
}
function placeOk(pl) {
  const f = IT[pl.id], rd = G.rd; if (!rd || !f) return false;
  const [pw, ph] = fwh(pl.id, pl.r || 0);
  if (pl.x < 0 || pl.y < 0 || pl.x + pw > rd.w || pl.y + ph > rd.h) return false;
  const dX = rd.w >> 1;
  for (let y = pl.y; y < pl.y + ph; y++) for (let x = pl.x; x < pl.x + pw; x++) {
    if (!f.floor && x === dX && y === rd.h - 1) return false;
    if (fixAt(x, y)) return false;
    for (const it of rd.items) { if (it === pl.item) continue; const g = IT[it.id]; if (!g) continue; if (!!g.floor !== !!f.floor) continue; const [gw, gh] = itemWH(it); if (x >= it.x && y >= it.y && x < it.x + gw && y < it.y + gh) return false; }
  }
  return true;
}
