// ---- Starlight Eve (Dec 24) and the festive season (Dec 15 - Jan 6) ----
// Tinsel the polar bear's gift sack burst on the way to the cove: deliver a present to every neighbor,
// guess the toy each one wished for, and earn her stocking and sleigh. Trees drop ornaments all season.

const ORNS = [['ornred', 'red ornament', 200, '#e03a3a'], ['ornblue', 'blue ornament', 200, '#3a7ae0'], ['orngold', 'gold ornament', 400, '#f0c030']];
for (const [id, name, price, c1] of ORNS) defItem({ id, name, cat: 'mat', price, c1, orn: 1 });
const XMAS_FURN = [
  ['ornwreath', 'ornament wreath', 'wreath', 1, 1, 3000, '#2a8a4a', '#e03a3a', 'craft'],
  ['orntree', 'festive tree', 'xmastree', 1, 1, 5000, '#2a7a4a', '#e03a3a', 'craft'],
  ['ornrug', 'festive rug', 'rug', 2, 2, 2800, '#c03030', '#3a8a4a', 'craft'],
  ['stocking', 'festive stocking', 'stocking', 1, 1, 2500, '#d03838', '#ffffff', 'prize'],
  ['sleigh', 'starlight sleigh', 'sleigh', 2, 1, 12000, '#c03030', '#ffd040', 'prize'],
  ['toytrain', 'toy train set', 'toytrain', 1, 1, 4000, '#3a6ad0', '#e03a3a', 'prize'],
  ['tinselphoto', 'photo of Tinsel', 'photo', 1, 1, 3000, '#ffd040', '#e03a3a', 'prize'],
];
for (const [id, name, sh, w, h, price, c, c2, src] of XMAS_FURN) { const f = { id, name, sh, w, h, price, c, c2, src }; FURN.push(f); defItem({ ...f, cat: 'furn' }); }
REC.ornwreath = { ornred: 2, orngold: 1, branch: 3 };
REC.orntree = { ornred: 2, ornblue: 2, orngold: 2, wood: 4 };
REC.ornrug = { ornred: 3, ornblue: 3 };
const XMAS_RECIPES = ['ornwreath', 'orntree', 'ornrug'];
STAFF.tinsel = { name: 'Tinsel', sp: 'bear', fur: '#f4f6fa', fur2: '#ffffff', shirt: '#d03838', shirt2: '#ffffff', pitch: 300 };
STAMPS.push({ id: 'xmas', name: 'Starlight Helper', desc: 'Deliver presents on Starlight Eve', stat: 'xmasgift', tiers: [1, 10, 30] });

const TOYS = [
  { id: 'teddy', name: 'teddy bear', col: '#e05a5a', wish: 'something soft and cuddly I can hug at night' },
  { id: 'train', name: 'toy train', col: '#3a7ae0', wish: 'something that goes choo-choo around a little track' },
  { id: 'rocket', name: 'toy rocket', col: '#9a5ae0', wish: 'something that zooms all the way up to the stars' },
  { id: 'drum', name: 'little drum', col: '#f0a030', wish: 'something I can bang on to make a great big beat' },
  { id: 'kite', name: 'kite', col: '#3ab86a', wish: 'something that dances high up in the wind' },
  { id: 'book', name: 'storybook', col: '#e070b0', wish: 'something full of stories to read by the fire' },
];

function festiveSeason() { const m = TM.dmonth, d = TM.ddate; return (m === 12 && d >= 15) || (m === 1 && d <= 6); }
function starlightEve() { return TM.dmonth === 12 && TM.ddate === 24; }
function xmasYear() { return TM.dmonth === 1 ? TM.dyear - 1 : TM.dyear; }
function xmasState() {
  const y = xmasYear();
  if (!S.xmas || S.xmas.y !== y) S.xmas = { y, sack: 0, done: {}, hits: 0, half: 0, all: 0, stock: 0 };
  return S.xmas;
}
function wishOf(v) { return TOYS[hashStr(v.id + ':' + xmasYear()) % TOYS.length]; }

// ---- ornaments from trees ----
function xmasShake(o) {
  if (!festiveSeason() || !S.daily) return false;
  if (o.ornDay === TM.dayKey || (S.daily.orn || 0) >= 15 || Math.random() > 0.45) return false;
  o.ornDay = TM.dayKey; S.daily.orn = (S.daily.orn || 0) + 1;
  const r = Math.random(), id = r < 0.42 ? 'ornred' : r < 0.84 ? 'ornblue' : 'orngold';
  popItem(o.x, o.y, id); sfx('sparkle');
  return true;
}

// ---- news ----
function xmasNews() {
  if (!S || S.newsXmas === xmasYear() || !festiveSeason()) return;
  S.newsXmas = xmasYear();
  for (const r of XMAS_RECIPES) if (!S.recipes.includes(r)) S.recipes.push(r);
  addMail('Juniper', fillT('Dear {p}, the festive season is here! Until January 6, shaking trees sometimes drops shiny ornaments: red, blue and gold. Your workbench now knows how to make an ornament wreath, a festive tree and a festive rug with them.|And on December 24, Starlight Eve, a very special visitor is coming to the plaza. I hear she could use a helping hand!'), { id: 'santa', n: 1 });
}

// ---- Tinsel ----
function xmasNpcs(out, keep, force, R) {
  if (!starlightEve()) return;
  const [x, y] = nearWalk(PLAZA.x - 3, PLAZA.y + 1, R);
  out.push(keep.tinsel && !force ? keep.tinsel : mkNpc({ id: 'tinsel', staff: 'tinsel', name: 'Tinsel', c: Object.assign(staffChar('tinsel'), { hat: IT.santa }), x: (x + 0.5) * TS, y: (y + 0.7) * TS, still: true, pitch: STAFF.tinsel.pitch, extra: drawTinselExtra }));
}
function xmasLeft() { const X = xmasState(); return RES().filter(v => !X.done[v.id]); }
async function tinselTalk(n) {
  const X = xmasState(), res = RES();
  if (!X.sack) {
    await say(n, fillT('Ho, hello there! I\'m Tinsel. Every Starlight Eve I fly my sleigh around the islands with a sack full of presents...|But tonight my sack burst right over your cove! I gathered them all up, but my paws are frozen and there are so many to deliver.'));
    const k = await choose(n, 'Could you be a dear and deliver a present to every neighbor on the island?', ['Of course!', 'Maybe later'], { cancel: 1 });
    if (k !== 0) { await say(n, 'Oh dear. Well, come back if you change your mind. The night is long!'); return; }
    X.sack = 1;
    await say(n, fillT('Thank you, {p}! Here\'s the sack. Each neighbor made a wish this year. Ask them about it, then pick the present you think they wished for!|Here, a hat and sweater too, so everyone knows you\'re helping me tonight.'));
    giveItem('santa', 1); giveItem('sweaterred', 1);
    await itemCard('giftpile', 'Tinsel gave you her gift sack!', 'Talk to each neighbor and choose "I have a present for you!". There are ' + res.length + ' to deliver.');
    return;
  }
  const done = res.filter(v => X.done[v.id]).length, total = res.length;
  if (!X.half && done >= Math.ceil(total / 2)) {
    X.half = 1;
    await say(n, fillT('You\'ve delivered ' + done + ' presents already? You\'re a natural, {p}!|Here, take one of my festive stockings. Hang it up at home tonight, and maybe something will be in it tomorrow morning...'));
    giveItem('stocking', 1);
    await itemCard('stocking', 'Tinsel gave you a festive stocking!', 'Place it in your house, then come home on December 25.');
  }
  if (!X.all && done >= total) {
    X.all = 1; stat('xmasall');
    await say(n, fillT('Every single present delivered! And ' + X.hits + ' of them were exactly what they wished for!|You\'ve saved Starlight Eve, {p}. Please take my spare sleigh and a toy train. Merry everything!'));
    giveItem('sleigh', 1); giveItem('toytrain', 1); S.acorns += 3000; sfx('coins');
    await banner('sleigh', 'You saved Starlight Eve!', 'Tinsel gave you the starlight sleigh, a toy train set and 3,000 acorns.', true);
    return;
  }
  if (X.all) { await say(n, fillT(pick(['Thanks again, {p}! Now I can finally warm my paws.', 'Merry Starlight Eve, {p}! Look how the whole cove is glowing.', 'Next year I\'ll sew my sack with double stitches. Or maybe I\'ll just ask you again!']))); return; }
  const left = xmasLeft();
  await say(n, done + ' delivered, ' + (total - done) + ' to go! Still to visit: ' + left.slice(0, 4).map(v => v.name).join(', ') + (left.length > 4 ? ' and more.' : '.') + '|Remember, ask each neighbor what they wished for!');
}
function xmasDeliverOk(v) { return starlightEve() && S.xmas && S.xmas.y === xmasYear() && S.xmas.sack && !S.xmas.done[v.id]; }
function presentIcon(col) {
  return (x, y, sz) => {
    const w = sz * 0.62; ctx.fillStyle = OUT; rr(x - w / 2 - 3, y - w / 2 - 3 + 4, w + 6, w + 6, 5); ctx.fill();
    ctx.fillStyle = col; rr(x - w / 2, y - w / 2 + 4, w, w, 4); ctx.fill();
    ctx.fillStyle = '#ffe060'; ctx.fillRect(x - 3, y - w / 2 + 4, 6, w); ctx.fillRect(x - w / 2, y + 1, w, 6);
    ctx.fillStyle = '#ffe060'; ell(x - 8, y - w / 2 + 2, 8, 6); ctx.fill(); ell(x + 8, y - w / 2 + 2, 8, 6); ctx.fill();
  };
}
async function xmasDeliver(n, v, vs, F) {
  const X = xmasState(), want = wishOf(v);
  emote(n, '!');
  await say(n, F(pick(['A present? For me? From Tinsel?! Oh, {p}, I\'ve been hoping all year!', 'Is that... the Starlight Eve sack?! {cp}! I can hardly wait!', 'You\'re helping Tinsel? That\'s so kind, {p}!'])));
  await say(n, F('This year I wished for ' + want.wish + '. Do you think there\'s one in there for me?'));
  const rows = TOYS.map(t => ({ label: 'Present: ' + t.name, sub: 'Wrapped in ' + ['red', 'blue', 'purple', 'orange', 'green', 'pink'][TOYS.indexOf(t)] + ' paper', iconFn: presentIcon(t.col) }));
  const k = await openList('Which present for ' + v.name + '?', rows, { col: '#d03838' });
  if (k < 0) { await say(n, F('Oh! Take your time, {p}. I\'ll be right here, {cp}!')); return; }
  const toy = TOYS[k];
  X.done[v.id] = 1; stat('xmasgift'); sfx('wish');
  if (toy.id === want.id) {
    X.hits++; vs.fr += 3; emote(n, 'heart', 2); burst(n.x, n.y - 120, 'confetti', 20, null);
    await say(n, F('A ' + toy.name + '!! It\'s EXACTLY what I wished for! {p}, you\'re the best! {cp}!|Here, I made this for you. Merry Starlight Eve!'));
    const back = pick(['orngold', 'orngold', 'ornred', 'ornblue']);
    giveItem(back, 3); toast('You got 3 ' + IT[back].name + 's!', 'task');
  } else {
    vs.fr += 1; emote(n, 'note', 1.5);
    await say(n, F('A ' + toy.name + '! Ooh, I didn\'t expect that! I\'ll treasure it anyway, {p}. Thank you!|Take this, for being so sweet.'));
    const back = pick(['ornred', 'ornblue']); giveItem(back, 1); toast('You got ' + aName(IT[back].name) + '!', 'task');
  }
  const left = xmasLeft().length;
  if (!left) toast('That\'s every neighbor! Go tell Tinsel!', 'task');
  else toast(left + ' more to deliver', 'info');
}

// ---- Christmas morning stocking ----
function xmasUpdate(dt) {
  if (!S || G.busy || G.ui.length) return;
  if (G.room === 'home' && TM.dmonth === 12 && TM.ddate === 25 && S.home.items.some(i => i.id === 'stocking')) {
    const X = xmasState(); if (X.stock) return;
    X.stock = 1;
    run(async () => {
      sfx('star'); burst(G.p.x, G.p.y - 120, 'sparkle', 20, '#ffe070');
      giveItem('tinselphoto', 1); giveItem('orngold', 3);
      await banner('tinselphoto', 'Something\'s in your stocking!', 'A photo of Tinsel and 3 gold ornaments. "Thank you for helping on Starlight Eve! Love, Tinsel"', true);
    });
  }
}

// ---- art ----
function ornIcon(it) {
  ctx.fillStyle = '#b0b0b8'; rr(-9, -40, 18, 14, 3); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -44, 7, Math.PI, 0); ctx.stroke(); ctx.lineWidth = 4;
  circ(0, 4, 34); ctx.fillStyle = it.c1; ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(-32, -4, 64, 8);
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; ell(-12, -10, 9, 6, -0.6); ctx.fill();
}
function sleighArt(cx, yb, w, c, c2, sack) {
  const L = cx - w / 2, R = cx + w / 2;
  ctx.lineWidth = 5; ctx.strokeStyle = OUT;
  ctx.beginPath(); ctx.moveTo(L + 4, yb - 6); ctx.lineTo(R - 22, yb - 6); ctx.quadraticCurveTo(R + 4, yb - 6, R - 4, yb - 34); ctx.stroke();
  ctx.strokeStyle = c2; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = OUT; rr(L + 14, yb - 16, 6, 12, 2); ctx.fill(); rr(R - 40, yb - 16, 6, 12, 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(L + 6, yb - 92); ctx.quadraticCurveTo(L + 2, yb - 22, L + 30, yb - 16); ctx.lineTo(R - 26, yb - 16); ctx.quadraticCurveTo(R - 4, yb - 18, R - 10, yb - 60); ctx.lineTo(L + 40, yb - 60); ctx.quadraticCurveTo(L + 30, yb - 80, L + 20, yb - 96); ctx.closePath();
  ctx.fillStyle = OUT; ctx.lineWidth = 8; ctx.strokeStyle = OUT; ctx.stroke(); ctx.fillStyle = c; ctx.fill();
  ctx.fillStyle = shade(c, 0.2); rr(L + 40, yb - 62, R - L - 54, 10, 4); ctx.fill();
  ctx.strokeStyle = c2; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(L + 14, yb - 84); ctx.quadraticCurveTo(L + 12, yb - 30, L + 34, yb - 26); ctx.lineTo(R - 30, yb - 26); ctx.stroke();
  if (sack) {
    ctx.fillStyle = OUT; ell(R - 44, yb - 80, 30, 30); ctx.fill(); ctx.fillStyle = '#a0703a'; ell(R - 44, yb - 80, 26, 26); ctx.fill();
    ctx.fillStyle = shade('#a0703a', -0.2); rr(R - 52, yb - 112, 16, 10, 4); ctx.fill();
    for (const [dx, dy, col] of [[-20, -104, '#e05a5a'], [4, -110, '#3a7ae0']]) { ctx.fillStyle = OUT; rr(R - 44 + dx - 2, yb + dy - 2, 22, 22, 4); ctx.fill(); ctx.fillStyle = col; rr(R - 44 + dx, yb + dy, 18, 18, 3); ctx.fill(); ctx.fillStyle = '#ffe060'; ctx.fillRect(R - 44 + dx + 7, yb + dy, 4, 18); }
  }
}
function xmasFurn(f, x, y, cx, yb, fw, fh, t) {
  const c = f.c, c2 = f.c2;
  switch (f.sh) {
    case 'wreath': {
      ctx.fillStyle = '#7a5030'; ctx.fillRect(cx - 4, yb - 40, 8, 38); ctx.fillStyle = OUT; ell(cx, yb - 4, 18, 6); ctx.fill();
      ctx.lineWidth = 26; ctx.strokeStyle = OUT; ctx.beginPath(); ctx.arc(cx, yb - 80, 30, 0, 7); ctx.stroke();
      ctx.lineWidth = 19; ctx.strokeStyle = c; ctx.stroke();
      ctx.lineWidth = 4; ctx.strokeStyle = shade(c, 0.25); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; line(cx + Math.cos(a) * 24, yb - 80 + Math.sin(a) * 24, cx + Math.cos(a + 0.3) * 36, yb - 80 + Math.sin(a + 0.3) * 36, shade(c, 0.25), 4); }
      for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28 + 0.2; ctx.fillStyle = OUT; circ(cx + Math.cos(a) * 30, yb - 80 + Math.sin(a) * 30, 7); ctx.fill(); ctx.fillStyle = ['#e03a3a', '#3a7ae0', '#f0c030'][i % 3]; circ(cx + Math.cos(a) * 30, yb - 80 + Math.sin(a) * 30, 5); ctx.fill(); }
      ctx.fillStyle = OUT; poly([cx, yb - 52, cx - 22, yb - 64, cx - 22, yb - 40]); ctx.fill(); poly([cx, yb - 52, cx + 22, yb - 64, cx + 22, yb - 40]); ctx.fill();
      ctx.fillStyle = c2; poly([cx, yb - 52, cx - 18, yb - 61, cx - 18, yb - 44]); ctx.fill(); poly([cx, yb - 52, cx + 18, yb - 61, cx + 18, yb - 44]); ctx.fill(); circ(cx, yb - 52, 6); ctx.fill();
      return true;
    }
    case 'stocking': {
      ctx.fillStyle = '#7a5030'; ctx.fillRect(cx - 26, yb - 112, 52, 8); ctx.fillRect(cx - 4, yb - 112, 8, 108); ctx.fillStyle = OUT; ell(cx, yb - 4, 22, 7); ctx.fill();
      ctx.fillStyle = OUT; poly([cx - 18, yb - 100, cx + 10, yb - 100, cx + 10, yb - 46, cx + 30, yb - 40, cx + 30, yb - 22, cx - 6, yb - 22, cx - 18, yb - 36]); ctx.fill();
      ctx.fillStyle = c; poly([cx - 14, yb - 96, cx + 6, yb - 96, cx + 6, yb - 43, cx + 26, yb - 37, cx + 26, yb - 26, cx - 4, yb - 26, cx - 14, yb - 38]); ctx.fill();
      ctx.fillStyle = OUT; rr(cx - 22, yb - 112, 36, 20, 8); ctx.fill(); ctx.fillStyle = c2; rr(cx - 19, yb - 109, 30, 14, 6); ctx.fill();
      ctx.fillStyle = '#f0c030'; for (const [dx, dy] of [[-4, -78], [-6, -58]]) { circ(cx + dx, yb + dy, 4); ctx.fill(); }
      return true;
    }
    case 'sleigh': sleighArt(cx, yb, fw - 12, c, c2, true); return true;
    case 'toytrain': {
      ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.fillStyle = '#8a6a4a'; ell(cx, yb - 12, fw / 2 - 4, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c8a070'; ell(cx, yb - 12, fw / 2 - 14, 6); ctx.fill();
      const bx = cx - 26, by = yb - 22;
      ctx.fillStyle = c; rr(bx, by - 30, 36, 30, 4); ctx.fill(); ctx.stroke(); rr(bx + 4, by - 50, 22, 22, 3); ctx.fillStyle = shade(c, -0.2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#bfe4f8'; rr(bx + 9, by - 45, 12, 10, 2); ctx.fill();
      ctx.fillStyle = '#3a3a40'; rr(bx + 26, by - 44, 9, 16, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = c2; rr(bx + 40, by - 24, 26, 24, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f0c030'; rr(bx + 44, by - 34, 18, 12, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#3a3a40'; for (const wx of [bx + 8, bx + 28, bx + 46, bx + 60]) { circ(wx, by + 2, 6); ctx.fill(); }
      const ph = (t || 0) % 2; ctx.globalAlpha = 0.6; ctx.fillStyle = '#ffffff'; circ(bx + 30, by - 56 - ph * 16, 6 + ph * 4); ctx.fill(); ctx.globalAlpha = 1;
      return true;
    }
  }
  return false;
}
function drawTinselExtra(n, t) {
  // her sleigh parked beside her, gift sack aboard
  sleighArt(n.x + 120, n.y + 10, 150, '#c03030', '#ffd040', true);
  if (Math.sin(t * 1.3) > 0.6) { ctx.globalAlpha = 0.8; text('✦', n.x + 150 + Math.sin(t * 3) * 30, n.y - 150, 30, '#ffe070', 'center', 900, OUT, 5); ctx.globalAlpha = 1; }
}
function starPts(cx, cy, R, r) { const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r : R; pts.push(cx + Math.cos(a) * k, cy + Math.sin(a) * k); } return pts; }
