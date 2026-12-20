// ===== Pockets: item actions, wearing, eating, opening, home decorating =====
const PRESENT_POOL = () => FURN.filter(f => f.src === 'shop' && f.price <= 4000).map(f => f.id).concat(TOPS.map(t => t.id), HATS.map(h => h.id));
let POCKET_SEL = 0;

async function openPockets() {
  for (;;) {
    const i = await pickItem('Pockets', null, { pockets: true, sel: POCKET_SEL, hint: [['A', 'Options'], ['B', 'Close']] });
    if (i < 0) return;
    POCKET_SEL = i;
    const r = await slotActions(i);
    if (r === 'close') return;
  }
}

function slotOptions(i) {
  const s = S.inv[i], it = IT[s.id], out = [], home = G.room === 'home', outside = G.room === 'out';
  const c = it.cat;
  if (c === 'tool') out.push(S.eq === i ? ['Put away', 'unequip'] : ['Hold it', 'equip']);
  if (s.id === 'pathkit') out.push(['Choose path style', 'pathstyle']);
  if (it.edible) out.push(['Eat', 'eat']);
  if (c === 'fruit' || c === 'seed' || c === 'flower' || c === 'sapling') out.push(['Plant', 'plant']);
  if (c === 'furn') { if (home) out.push(['Place it here', 'place']); else if (outside && it.w === 1 && it.h === 1) out.push(['Place it outside', 'outdoor']); }
  if ((c === 'wall' || c === 'floor') && home) out.push([c === 'wall' ? 'Put up wallpaper' : 'Lay the flooring', 'deco']);
  if (c === 'top' || c === 'hat' || c === 'specs') out.push(['Wear it', 'wear']);
  if (c === 'present') out.push(['Open it', 'open']);
  if (c === 'pouch') out.push(['Open it', 'pouch']);
  if (c === 'bottle') out.push(['Read the message', 'bottle']);
  if (s.id === 'tmap') out.push(['Read the map', 'tmap']);
  if (c === 'recipe') out.push(['Learn the recipe', 'learn']);
  if (s.id === 'wrap') out.push(['Wrap something', 'wrap']);
  if (s.id === 'popper') out.push(['Pop it!', 'popper']);
  if (s.id === 'sparkler') out.push(['Light it', 'sparkler']);
  if (s.id === 'fossilU') out.push(['Look at it', 'lookfossil']);
  if (outside) out.push(['Drop it', 'drop']);
  out.push(['Never mind', 'cancel']);
  return out;
}

async function slotActions(i) {
  const s = S.inv[i]; if (!s) return;
  const it = IT[s.id], opts = slotOptions(i);
  const k = await choose('', cap(it.name) + (s.n > 1 ? ' (×' + s.n + ')' : '') + '. What would you like to do?', opts.map(o => o[0]), { cancel: opts.length - 1 });
  const act = opts[k][1];
  switch (act) {
    case 'equip': S.eq = i; sfx('select'); toast('You\'re holding the ' + it.name + '.', 'tool'); return 'close';
    case 'unequip': S.eq = -1; sfx('back'); return;
    case 'eat': return eatSlot(i);
    case 'pathstyle': await pathStyleMenu(); return;
    case 'plant': return plantSlot(i) ? 'close' : undefined;
    case 'place': return placeFromSlot(i);
    case 'outdoor': return placeOutdoor(i) ? 'close' : undefined;
    case 'deco': return decoSlot(i);
    case 'wear': return wearSlot(i);
    case 'open': return openPresent(i);
    case 'pouch': { const amt = 800 + Math.floor(Math.random() * 13) * 100; removeSlot(i, 1); S.acorns += amt; sfx('coins'); await itemCard('pouch', 'There were ' + fmt(amt) + ' acorns inside!', null); return; }
    case 'bottle': return readBottle(i);
    case 'tmap': await readTreasureMap(); return 'close';
    case 'learn': {
      const rec = s.rec;
      if (!rec || !IT[rec]) { removeSlot(i, 1); return; }
      if (S.recipes.includes(rec)) { sfx('error'); await say('', 'You already know how to make ' + aName(IT[rec].name) + '.'); return; }
      removeSlot(i, 1); S.recipes.push(rec); sfx('star');
      await banner(rec, 'You learned to make ' + aName(IT[rec].name) + '!', 'Craft it at any workbench.', true); return;
    }
    case 'wrap': return wrapWith(i);
    case 'popper': removeSlot(i, 1); sfx('balloonpop'); burst(G.p.x, G.p.y - 120, 'confetti', 30, null); for (let k2 = 0; k2 < 30; k2++) G.parts[G.parts.length - 1 - k2] && (G.parts[G.parts.length - 1 - k2].col = pick(['#ff6a8a', '#ffd040', '#6ad0ff', '#8ae06a', '#c08aff'])); G.p.happyT = 1.2; return 'close';
    case 'sparkler': removeSlot(i, 1); sfx('sparkle'); G.p.sparkT = 6; return 'close';
    case 'lookfossil': await say('', 'A mystery fossil! Pemberton at the museum can tell you what it is.'); return;
    case 'drop': return dropSlot(i) ? 'close' : undefined;
  }
}

async function eatSlot(i) {
  const s = S.inv[i], it = IT[s.id];
  removeSlot(i, 1); sfx('eat'); G.p.happyT = 1;
  if (s.id === 'medicine') {
    if (S.swollen) { S.swollen = false; await say('', 'Ahh... the swelling went down. Much better!'); }
    else await say('', 'You took some medicine. You feel extra healthy!');
    return 'close';
  }
  stat('eat');
  const lines = { apple: 'Crunchy and sweet!', orange: 'So juicy and bright!', pear: 'Soft and mellow. Yum!', peach: 'Fuzzy, sweet, perfect.', cherry: 'Tiny, tart, and tasty!', coconut: 'You cracked it open. Refreshing!' };
  if (it.cat === 'dish') { G.p.energyT = 240; floatText(DISH_LINES[s.id] || 'Delicious!', '#fff4c0'); burst(G.p.x, G.p.y - 100, 'sparkle', 12, '#fff6a0'); toast('Full of energy! You walk and run faster for a few minutes.', 'info'); return 'close'; }
  floatText(lines[s.id] || 'Mmm, tasty!', '#fff4c0');
  if (it.cat === 'mush' && s.id === 'raremush') { await say('', 'You ate the golden mushroom! You feel like you could lift a whole tree...|...the feeling passes. Still, what a treat!'); }
  return 'close';
}

function placeFromSlot(i) {
  const s = S.inv[i];
  return placeMode(s.id, null).then(ok => {
    if (!ok) return;
    const pl = ok;
    S.home.items.push(pl.r ? { id: s.id, x: pl.x, y: pl.y, r: pl.r } : { id: s.id, x: pl.x, y: pl.y });
    removeSlot(i, 1); stat('decor'); todo('decor');
    afterDecor(); return 'close';
  });
}

// returns {x,y} on confirm, null on cancel. item = existing entry when moving
function placeMode(id, item) {
  const rd = G.rd, f = IT[id];
  let x, y;
  if (item) { x = item.x; y = item.y; }
  else { const [fx, fy] = frontTile(); x = clamp(fx, 0, rd.w - f.w); y = clamp(fy - (f.h - 1), 0, rd.h - f.h); }
  G.place = { id, x, y, item, r: item ? (item.r || 0) : 0 };
  // find a valid start nearby
  if (!placeOk(G.place)) { outer: for (let r = 1; r < 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const [pw, ph] = fwh(id, G.place.r), t = { id, x: clamp(x + dx, 0, rd.w - pw), y: clamp(y + dy, 0, rd.h - ph), item, r: G.place.r }; if (placeOk(t)) { G.place = t; break outer; } } }
  sfx('open');
  return modal({
    kind: 'place',
    update() {
      const [nx, ny] = nav(), pl = G.place;
      if (tap('Y') && furnTurns(f)) { pl.r = ((pl.r || 0) + 1) & 3; sfx('thud'); }
      const [pw, ph] = fwh(id, pl.r || 0);
      pl.x = clamp(pl.x + nx, 0, rd.w - pw); pl.y = clamp(pl.y + ny, 0, rd.h - ph);
      if (nx || ny) sfx('move');
      if (tap('A')) { if (placeOk(pl)) { sfx('thud'); const res = { x: pl.x, y: pl.y, r: pl.r || 0 }; G.place = null; this.done(res); } else sfx('error'); }
      else if (tap('B')) { sfx('back'); G.place = null; this.done(null); }
    },
    draw(t) {
      const ok = G.place && placeOk(G.place);
      panel(W / 2 - 520, 40, 1040, 120, { r: 36 });
      text((item ? 'Moving: ' : 'Placing: ') + cap(f.name), W / 2, 82, 40, INK, 'center', 900);
      text(ok ? 'Looks good here!' : 'It doesn\'t fit there.', W / 2, 128, 30, ok ? '#2a8a3a' : BAD, 'center', 700);
      hints(furnTurns(f) ? [['A', 'Put it here'], ['Y', 'Turn it'], ['B', 'Cancel']] : [['A', 'Put it here'], ['B', 'Cancel']], W / 2, H - 60, 'center');
    },
  });
}
function afterDecor() {
  G.rd = roomDef(G.room); buildRoomSolid();
  // nudge the player off any furniture
  if (!boxFree(G.p.x, G.p.y)) {
    const rd = G.rd, [px, py] = playerTile(); let best = null, bd = 1e9;
    for (let y = 0; y < rd.h; y++) for (let x = 0; x < rd.w; x++) { if (tileSolid(x, y)) continue; const cx = (x + 0.5) * TS, cy = (y + 0.7) * TS; if (!boxFree(cx, cy)) continue; const d = dist(x, y, px, py); if (d < bd) { bd = d; best = [cx, cy]; } }
    if (best) { G.p.x = best[0]; G.p.y = best[1]; }
  }
}

async function decoSlot(i) {
  const s = S.inv[i], it = IT[s.id], key = it.cat === 'wall' ? 'wall' : 'floor';
  const old = S.home[key];
  S.home[key] = s.id; removeSlot(i, 1);
  if (old && IT[old]) giveItem(old, 1);
  sfx('sparkle'); stat('decor'); todo('decor');
  afterDecor();
  for (let k = 0; k < 16; k++) burst(G.p.x + (Math.random() - 0.5) * 600, G.p.y - 200 + Math.random() * 200, 'sparkle', 1, '#fff8c0');
  toast((key === 'wall' ? 'New wallpaper: ' : 'New flooring: ') + cap(it.name) + '!', 'task');
  return 'close';
}

async function wearSlot(i) {
  const s = S.inv[i], it = IT[s.id], c = it.cat;
  removeSlot(i, 1);
  if (!S.wardrobe.includes(s.id)) S.wardrobe.push(s.id);
  S[c] = s.id; sfx('sparkle'); G.p.happyT = 1;
  burst(G.p.x, G.p.y - 100, 'sparkle', 10, '#fff8c0');
  toast('You put on the ' + it.name + '. It\'s in your closet now too!', 'info');
  return 'close';
}

async function openPresent(i) {
  const s = S.inv[i];
  let got;
  if (s.in && IT[s.in.id]) got = { id: s.in.id, n: s.in.n || 1, uses: s.in.uses };
  else {
    const r = Math.random();
    got = r < 0.2 ? { id: 'pouch', n: 1 } : { id: pick(PRESENT_POOL()), n: 1 };
  }
  removeSlot(i, 1); sfx('balloonpop'); burst(G.p.x, G.p.y - 120, 'confetti', 20, '#ffd040');
  giveItem(got.id, got.n, got.uses);
  await itemCard(got.id, 'Inside was ' + (got.n > 1 ? got.n + ' × ' + IT[got.id].name : aName(IT[got.id].name)) + '!', null);
  return;
}

async function wrapWith(i) {
  const j = await pickItem('Wrap which item?', (sl, k) => k !== i && sl.id !== 'present' && sl.id !== 'wrap', { hint: [['A', 'Wrap it'], ['B', 'Back']] });
  if (j < 0) return;
  const t = S.inv[j];
  S.inv[j] = { id: 'present', n: 1, in: { id: t.id, n: t.n, uses: t.uses } };
  if (S.eq === j) S.eq = -1;
  removeSlot(i, 1); sfx('sparkle');
  toast('You wrapped the ' + IT[t.id].name + '. Neighbors love wrapped gifts!', 'info');
}

const BOTTLE_FROM = ['A sailor far away', 'Someone on a distant island', 'A friendly lighthouse keeper', 'A traveler', 'A kid on holiday'];
async function readBottle(i) {
  removeSlot(i, 1);
  if (Math.random() < 0.25) {
    giveItem('tmap', 1); stat('letter');
    await letterView({ from: pick(BOTTLE_FROM), text: 'Ahoy! Long ago I buried a treasure on an island just like yours, and I never went back for it. Maybe this map will lead you to something special. Dig where the X is!', att: { id: 'tmap', n: 1 } });
    sfx('star');
    await itemCard('tmap', 'You found a treasure map!', 'Read it from your pockets, then dig at the X with a shovel.');
    return;
  }
  const unknown = BOTTLE_RECIPES.filter(r => !S.recipes.includes(r) && IT[r]);
  if (unknown.length && Math.random() < 0.85) {
    const r = pick(unknown);
    await letterView({ from: pick(BOTTLE_FROM), text: 'Hello, whoever finds this! I wrote down how to make my favorite thing, ' + aName(IT[r].name) + '. I hope it brings you as much joy as it brought me. Happy crafting!', att: { id: r, n: 1 } });
    S.recipes.push(r); sfx('star');
    await banner(r, 'You learned to make ' + aName(IT[r].name) + '!', 'Craft it at any workbench.', true);
  } else {
    const amt = 500 + Math.floor(Math.random() * 6) * 100;
    await letterView({ from: pick(BOTTLE_FROM), text: 'If you are reading this, the sea brought us together! I tucked a few acorns in the bottle. Spend them on something that makes you smile.', att: { id: 'pouch', n: 1 } });
    S.acorns += amt; sfx('coins'); toast('You found ' + fmt(amt) + ' acorns in the bottle!', 'task');
  }
  stat('letter');
}
