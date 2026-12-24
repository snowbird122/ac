// ===== Talking: neighbors, staff, shops, museum, festival, mail, crafting, storage =====
const INTRO_LINES = {
  sunny: 'Oh my gosh, a new face! Hi hi! I\'m Pippa! We\'re going to be the BEST of friends, {cp}!',
  grumpy: 'Hmph. A newcomer. Name\'s Barnaby. Don\'t step on my fishing spot and we\'ll get along fine, {cp}.',
  sleepy: 'Oh... hello... I\'m Tofu. I was napping, but you seem nice. Welcome, {cp}...',
  sporty: 'Yo! New neighbor! I\'m Juno! You look like you could use a jog. Later. Welcome, {cp}!',
  sweet: 'Oh, hello there! I\'m Clover. Welcome to Acorn Cove. If you ever need anything, just ask, {cp}!',
  fancy: 'Well, well! A new arrival! I\'m Rococo, the most stylish bird on the island. Charmed, {cp}!',
  dreamy: 'Oh! You\'re new! I\'m Mossy. I knew someone wonderful was coming. The clouds told me, {cp}.',
  bold: 'Ayyy! Fresh face! I\'m Ziggy. This island just got cooler. Welcome, {cp}!',
};
const HOBBY_LINES = {
  flowers: ['I\'m growing a rainbow of flowers! Water two of the same color side by side and see what blooms, {cp}!', 'A flower a day keeps the grumpies away, {cp}!'],
  fishing: ['Caught a big one this morning. Well. Medium. Fine, it was small, {cp}.', 'Fish are bigger at the river mouth. Don\'t tell anyone I told you, {cp}.'],
  naps: ['I tried napping in every spot on the island. The beach is best. Waves go shhh, {cp}.', 'A nap after lunch is good. A nap before lunch is also good, {cp}.'],
  fitness: ['I did 50 laps around the plaza! Then 50 more! Then I sat down, {cp}.', 'Stretching is important! Reach for the sky! Higher! {cp}!'],
  music: ['I\'ve been humming a new tune all day. Bramble\'s shop music gets stuck in my head, {cp}!', 'Music sounds best at night, when the island is quiet, {cp}.'],
  fashion: ['I\'m designing an outfit inspired by sea glass. Dreamy, {cp}!', 'Accessories, darling! A hat changes everything, {cp}.'],
  cooking: ['I made soup today! It was mostly water. Next time I\'ll add the vegetables, {cp}!', 'The secret to good food is sharing it with friends, {cp}!'],
  reading: ['I\'m reading a book about the sea. Chapter one is just waves. I love it, {cp}.', 'A rainy day and a good book. What more could anyone want, {cp}?'],
  exploring: ['I found a path behind the waterfall. Kidding. But I looked, {cp}!', 'Every beach has its own shells. I keep a map of them all, {cp}.'],
  stars: ['I counted three shooting stars last night. I wished for more shooting stars, {cp}.', 'Star fragments wash up on the beach the morning after you wish. Magic, {cp}!'],
};
const BDAY_LINES = ['It\'s my BIRTHDAY today, {p}! Thank you for coming to see me, {cp}!', 'Guess what, {p}? Today\'s my birthday! It\'s already the best day, {cp}!'];
const TIPS = [
  'Shake trees for fruit, branches, and surprises. Careful, some have wasp nests! Have your net ready.',
  'Star-shaped cracks in the ground hide fossils. Dig them up and bring them to Pemberton at the museum.',
  'Hit rocks with a shovel or axe for stone, clay, and iron. One rock each day is a money rock!',
  'Fish shadows come in sizes. Big shadows mean big fish! Wait for the bobber to plunge, then reel in fast.',
  'Hold the swing button with a net to sneak up on bugs, then let go to swing.',
  'Water flowers. Two of the same color side by side can make a brand new color!',
  'Balloons with presents float by now and then. Shoot them down with a slingshot.',
  'On clear nights, watch for shooting stars and press A to wish. Star fragments wash up next morning!',
  'Wren the traveling merchant visits the plaza on Wednesdays and Saturdays with rare things.',
  'Your neighbors love gifts! Wrapping a gift makes it even more special.',
  'Pay off your loan and Juniper can make your house bigger. Your pockets grow too!',
  'Check your Cove Pad (LT or RT) for stamps, your critter log, and to change clothes.',
  'Bring in-season fish and bugs to the museum. Some only show up at night or in the rain!',
  'Message bottles wash up on the beach. They often hold crafting recipes!',
];
const DISHES = [
  { name: 'pumpkin pie', need: [['id', 'pumpkin', 2]], txt: '2 pumpkins' },
  { name: 'fruit tart', need: [['cat', 'fruit', 2]], txt: '2 pieces of fruit' },
  { name: 'mushroom soup', need: [['cat', 'mush', 1]], txt: '1 mushroom' },
  { name: 'seaside stew', need: [['cat', 'fish', 1]], txt: '1 fish' },
  { name: 'acorn bread', need: [['id', 'acornnut', 3]], txt: '3 acorns' },
];
const FEST_PRIZES = ['harvesttable', 'harvestchair', 'cornucopia', 'harvestlamp', 'haybale', 'harvestrug'];
const UPGRADE_LOANS = [40000, 98000, 198000, 298000, 498000];
const ROOF_COLS = [['Brick red', '#d0603a'], ['Ocean blue', '#4a7ad0'], ['Leaf green', '#4a9a4a'], ['Sunny yellow', '#e8b830'], ['Rose pink', '#e8709a'], ['Lavender', '#9a7ad0'], ['Chocolate', '#7a4a2a'], ['Slate gray', '#6a7080']];
const LOCN = { R: 'River', U: 'Upper river', M: 'River mouth', P: 'Pond', S: 'Sea', F: 'Flying around', FL: 'On flowers', T: 'On tree trunks', SH: 'Shaken out of trees', W: 'Near water', D: 'Underground (listen!)', G: 'On the ground', B: 'On the beach', RK: 'On rocks' };

function hearts(vid) { return Math.min(5, Math.floor((S.vill[vid].fr || 0) / 10)); }
function isBday(v) { return TM.dmonth === v.bday[0] && TM.ddate === v.bday[1]; }
function playerBday() { return TM.dmonth === S.bday[0] && TM.ddate === S.bday[1]; }
function faceNpc(n) { faceTo(n, G.p.x, G.p.y); const dx = n.x - G.p.x, dy = n.y - G.p.y; G.p.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : (dy < 0 ? 1 : 0); n.talk = true; }
function emote(n, e, sec) { n.emote = e; n.emT = sec || 1.6; }

// ---------- neighbors ----------
async function talkTo(n) {
  faceNpc(n);
  if (n.staff) return staffTalk(n);
  if (n.visitor) return visitorTalk(n);
  const v = n.v, vs = S.vill[v.id], L = LINES[v.pers];
  const other = pick(RES().filter(x => x.id !== v.id)).name;
  const F = s => fillT(s, { cp: v.cp, v: other });
  if (n.hiding && G.hide) { await hideFound(n); return; }
  if (n.sleeping) { await say('', v.name + ' is fast asleep... Zzz. Better let them rest.'); return; }
  if (!vs.met) {
    vs.met = true; vs.fr += 2; emote(n, '!');
    await say(n, F(v.hello || INTRO_LINES[v.pers]));
    if (RES().every(x => S.vill[x.id].met)) todo('talkall');
  } else {
    let hi;
    if (isBday(v)) { hi = pick(BDAY_LINES); emote(n, 'heart', 2); }
    else if (playerBday()) hi = 'Happy birthday, {p}!! I hope today is full of wonderful surprises, {cp}!';
    else if (TM.hour >= 22 || TM.hour < 5) hi = pick(L.night);
    else if (isRaining()) hi = pick(L.rain);
    else hi = pick(L.hi);
    await say(n, F(hi));
  }
  if (!S.talked[v.id]) { S.talked[v.id] = 1; stat('talk'); vs.fr += 1; }
  if (S.swollen && !S.daily.med) {
    S.daily.med = 1; emote(n, '!');
    await say(n, F('Oh no, {p}! Your face is all puffy! Did a wasp get you? Here, take this medicine, {cp}!'));
    giveItem('medicine', 1); sfx('pickup');
  }
  for (;;) {
    const r = S.req[v.id];
    const opts = [['Let\'s chat!', 'chat'], ['I have a gift for you', 'gift']];
    if (r && !r.done) opts.push([r.asked ? 'About your request...' : 'Need anything?', 'req']);
    if (xmasDeliverOk(v)) opts.unshift(['I have a present for you!', 'xmas']);
    if (hideHostToday(v)) opts.push(['Want to play hide-and-seek?', 'hide']);
    opts.push(['See you later!', 'bye']);
    const k = await choose(n, F(pick(['What\'s up, {p}?', 'Anything on your mind, {p}?', 'Yes, {p}? {cp}!'])), opts.map(o => o[0]), { cancel: opts.length - 1 });
    const act = opts[k][1];
    if (act === 'bye') { await say(n, F(pick(L.bye))); return; }
    if (act === 'chat') await villChat(n, v, vs, F, L);
    if (act === 'gift') await villGift(n, v, vs, F);
    if (act === 'xmas') await xmasDeliver(n, v, vs, F);
    if (act === 'req') await villRequest(n, v, vs, F, r);
    if (act === 'hide') { await hideInvite(n, v, F); if (G.hide) return; }
  }
}

async function villChat(n, v, vs, F, L) {
  if (await reactTeach(n, v, vs, F)) return;
  emote(n, 'note');
  const line = Math.random() < 0.35 && HOBBY_LINES[v.hobby] ? pick(HOBBY_LINES[v.hobby]) : pick(L.chat);
  await say(n, F(line));
  // occasionally teach a recipe to good friends (once a day each)
  S.daily.taught = S.daily.taught || {};
  if (vs.fr >= 6 && !S.daily.taught[v.id] && Math.random() < 0.25) {
    S.daily.taught[v.id] = 1;
    const pool = Object.keys(REC).filter(r => !S.recipes.includes(r) && IT[r] && (!/^g/.test(r) || IT[r].cat !== 'tool' || vs.fr >= 25) && !BOTTLE_RECIPES.includes(r));
    if (pool.length) {
      const r = pick(pool);
      emote(n, 'idea', 2);
      await say(n, F('Oh! I just remembered! I\'ve been making ' + aName(IT[r].name) + ' lately. Want to learn how? Here, I wrote it down for you, {cp}!'));
      S.recipes.push(r); sfx('star');
      await banner(r, 'You learned to make ' + aName(IT[r].name) + '!', 'Craft it at any workbench.', true);
    }
  }
}

function giftLevel(v, id) {
  const it = IT[id]; if (!it) return 'meh';
  if (isBday(v)) return 'love';
  if (it.cat === 'dish') return 'love';
  const cat = it.cat === 'fossilU' ? 'fossil' : it.cat;
  if (v.likes.includes(cat)) return 'love';
  if (id === 'weeds' || id === 'branch' || (sellPrice(id) || it.price || 0) < 100) return 'meh';
  return 'like';
}
async function villGift(n, v, vs, F) {
  if ((S.gifted[v.id] || 0) >= 2) { await say(n, F('You\'ve already been so generous today, {p}! Save some for tomorrow, {cp}.')); return; }
  const i = await pickItem('Give ' + v.name + ' a gift', s => !(IT[s.id].cat === 'tool' && S.eq === S.inv.indexOf(s) && false), { hint: [['A', 'Give'], ['B', 'Back']] });
  if (i < 0) { await say(n, F('Oh, no worries, {cp}!')); return; }
  const s = S.inv[i];
  const wrapped = s.id === 'present' && s.in && IT[s.in.id];
  const gid = wrapped ? s.in.id : s.id;
  if (IT[s.id].cat === 'tool' && S.eq === i) S.eq = -1;
  removeSlot(i, 1);
  const lv = s.id === 'present' && !wrapped ? 'like' : giftLevel(v, gid);
  const before = vs.fr;
  vs.fr = Math.min(100, vs.fr + ({ love: 4, like: 2, meh: 1 })[lv] + (wrapped ? 1 : 0));
  S.gifted[v.id] = (S.gifted[v.id] || 0) + 1;
  stat('gift');
  if (lv === 'love') { n.happy = true; emote(n, 'heart', 2.5); sfx('sparkle'); for (let k = 0; k < 6; k++) floatFx(n.x + (Math.random() - 0.5) * 60, n.y - 140, 'heart', '#ff6a9a'); }
  else if (lv === 'like') { emote(n, 'note', 2); sfx('blip'); }
  else emote(n, 'drop', 2);
  let line = pick(GIFT_LINES[lv]);
  if (wrapped) line = 'A wrapped present! Ooh, I love unwrapping things! ...' + line;
  await say(n, F(line));
  if (lv === 'love') {
    if (Math.random() < 0.35) {
      const back = pick(PRESENT_POOL());
      await say(n, F('This is so nice that I want to give you something too! Here, {cp}!'));
      giveItem(back, 1); await itemCard(back, v.name + ' gave you ' + aName(IT[back].name) + '!', null);
    } else vs.thank = true;
  }
  if (before < 50 && vs.fr >= 50) {
    stat('bff');
    await say(n, F('You know, {p}... you\'re one of my very best friends. I want you to have this. It\'s a picture of me! {cp}!'));
    if (!vs.photo) { vs.photo = true; giveItem('framedphoto', 1); }
    sfx('star'); await banner('framedphoto', v.name + ' is now your best friend!', 'A framed photo of ' + v.name + ' to treasure.', true);
  }
}

function reqMatches(r, s) { const it = IT[s.id]; if (!it) return false; return r.id ? s.id === r.id && countItem(r.id) >= r.n : it.cat === r.cat; }
async function villRequest(n, v, vs, F, r) {
  if (!r.asked) {
    r.asked = true; emote(n, 'idea', 2);
    await say(n, F('Actually, yes! I\'ve been wishing for ' + r.text + '. If you bring me one, I\'ll give you something nice, {cp}!'));
    return;
  }
  const has = S.inv.some(s => s && reqMatches(r, s));
  if (!has) { await say(n, F('Still hoping for ' + r.text + '! No rush, {cp}.')); return; }
  const i = await pickItem('Give ' + v.name + ' ' + r.text, s => reqMatches(r, s), { hint: [['A', 'Give'], ['B', 'Back']] });
  if (i < 0) return;
  const s = S.inv[i];
  if (r.id) removeItem(r.id, r.n); else removeSlot(i, 1);
  r.done = true; vs.fr = Math.min(100, vs.fr + 3); stat('request');
  n.happy = true; emote(n, 'heart', 2.2); sfx('sparkle');
  await say(n, F('Oh, ' + (r.id ? 'wonderful' : aName(IT[s.id].name)) + '! This is exactly what I wanted! Thank you, {p}! Here, this is for you, {cp}!'));
  giveItem(r.reward, 1);
  await itemCard(r.reward, v.name + ' gave you ' + aName(IT[r.reward].name) + '!', null);
}

// ---------- newcomers visiting the plaza ----------
const VISIT_LINES = {
  sunny: ['I\'ve been looking for a new home, and this island feels just right!', 'If I had {r} I\'d be SO happy. Happy enough to stay forever, {cp}!'],
  grumpy: ['I\'ve been thinking about settling down somewhere quiet. Somewhere like... here.', 'Bring me {r} and maybe I\'ll stick around. Maybe, {cp}.'],
  sleepy: ['This island is so peaceful... I could live here, I think...', 'If somebody brought me {r}, I\'d feel right at home, {cp}...'],
  sporty: ['I need a new training ground, and these hills are perfect!', 'Help me out with {r}, and I\'ll move here in a heartbeat, {cp}!'],
  sweet: ['I\'ve always dreamed of living somewhere like this.', 'If you could find me {r}, I think I\'d feel brave enough to stay, {cp}.'],
  fancy: ['An island with style! I have been searching for one for ages.', 'Bring me {r}, darling, and I may just make this my home, {cp}.'],
  dreamy: ['The stars here look so close. I think I belong here.', 'Maybe if I had {r}... yes. Then I\'d know it\'s meant to be, {cp}.'],
  bold: ['I\'m done traveling for a while. Need a place to call home.', 'Hook me up with {r} and I\'m moving in. Deal, {cp}?'],
};
async function visitorTalk(n) {
  const v = n.v, vs = S.vill[v.id], vi = S.visitor, r = vi.req;
  const F = s => fillT(s.replace('{r}', r.text), { cp: v.cp });
  const L = VISIT_LINES[v.pers];
  if (vi.agreed) { await say(n, F(pick(['I\'m packing up all my things! See you tomorrow, neighbor, {cp}!', 'Tomorrow I\'ll be your neighbor! I can\'t wait, {cp}!']))); return; }
  if (!vs.met) {
    vs.met = true; vs.fr += 2; emote(n, '!');
    await say(n, F(v.hello));
  } else if (!vi.talked) await say(n, F(pick(['Oh, it\'s you, {p}! I came back to visit, {cp}.', 'Hi again, {p}! I couldn\'t stay away from this island, {cp}.'])));
  if (!S.talked[v.id]) { S.talked[v.id] = 1; stat('talk'); vs.fr += 1; }
  if (!vi.talked) { vi.talked = true; await say(n, F(L[0])); await say(n, F(L[1])); }
  for (;;) {
    const has = S.inv.some(s => s && reqMatches(r, s));
    const opts = [];
    if (has) opts.push(['Here, I brought ' + r.text + '!', 'give']);
    opts.push(['Tell me about yourself', 'chat'], ['I\'ll look for one!', 'bye']);
    const k = await choose(n, F(has ? 'Oh! Is that ' + r.text + '?' : 'Do you think you could find me ' + r.text + ', {p}?'), opts.map(o => o[0]), { cancel: opts.length - 1 });
    const act = opts[k][1];
    if (act === 'bye') { await say(n, F('I\'ll be here in the plaza until this evening, {cp}!')); return; }
    if (act === 'chat') { emote(n, 'note'); await say(n, F(pick([...(HOBBY_LINES[v.hobby] || []), ...LINES[v.pers].chat.filter(l => !l.includes('{v}'))]))); continue; }
    const i = await pickItem('Give ' + v.name + ' ' + r.text, s => reqMatches(r, s), { hint: [['A', 'Give'], ['B', 'Back']] });
    if (i < 0) continue;
    if (r.id) removeItem(r.id, r.n); else removeSlot(i, 1);
    r.done = true; vi.agreed = true; vs.fr = Math.min(100, vs.fr + 5);
    S.moveIn = { id: v.id, day: TM.dayKey }; invalidateSprites();
    n.happy = true; emote(n, 'heart', 3); sfx('sparkle');
    for (let k2 = 0; k2 < 6; k2++) floatFx(n.x + (Math.random() - 0.5) * 60, n.y - 140, 'heart', '#ff6a9a');
    await say(n, F('This is perfect! You know what, {p}? I\'ve made up my mind. I\'m moving to Acorn Cove, {cp}!'));
    sfx('star'); await banner(null, v.name + ' is moving in!', 'Their house goes up on an empty lot tonight. Visit tomorrow!', false, t => { ctx.save(); ctx.translate(0, 110); ctx.scale(0.85, 0.85); drawChar(villChar(v), 0, 0, 0, { t, walk: -1, blink: blinkAt(t, 1), happy: true }); ctx.restore(); });
    return;
  }
}

// ---------- staff ----------
async function staffTalk(n) {
  if (n.staff === 'juniper') return juniperTalk(n);
  if (n.staff === 'bramble') return brambleTalk(n);
  if (n.staff === 'pemberton') return pembertonTalk(n);
  if (n.staff === 'wren') return wrenTalk(n);
  if (n.staff === 'hazel') return hazelTalk(n);
  if (n.staff === 'rocco') return roccoTalk(n);
  if (n.staff === 'tinsel') return tinselTalk(n);
  if (n.staff === 'rowan') return rowanTalk(n);
}

async function juniperTalk(n) {
  const greet = TM.hour < 11 ? 'Good morning, {p}! Lovely day at Acorn Cove.' : TM.hour < 17 ? 'Good afternoon, {p}! How is island life treating you?' : 'Good evening, {p}. Working late too, I see!';
  await say(n, fillT(greet));
  for (;;) {
    const opts = [];
    if (S.loan > 0) opts.push(['Pay my home loan', 'pay']);
    else if (S.houseLv < UPGRADE_LOANS.length) opts.push(['I want a bigger house!', 'grow']);
    if (!S.pet) opts.push(['I\'d like to adopt a pet!', 'pet']);
    if (S.news12 && !hasPathKit()) opts.push(['Could I have a path kit?', 'kit']);
    if (S.news13 && !hasWetsuit()) opts.push(['Could I have a wetsuit?', 'wetsuit']);
    opts.push(['Today\'s Cove Tasks', 'tasks'], ['Paint my roof', 'roof'], ['Any tips?', 'tip'], ['That\'s all!', 'bye']);
    const k = await choose(n, 'What can I do for you?', opts.map(o => o[0]), { cancel: opts.length - 1 });
    const a = opts[k][1];
    if (a === 'bye') { await say(n, fillT('Take care, {p}! The cove is lucky to have you.')); return; }
    if (a === 'pay') await payLoan(n);
    if (a === 'grow') await growHouse(n);
    if (a === 'tasks') await showTasks(n);
    if (a === 'roof') await paintRoof(n);
    if (a === 'tip') await say(n, pick(TIPS));
    if (a === 'pet') await adoptPet(n);
    if (a === 'wetsuit') { await say(n, fillT('Oh dear, lost your wetsuit, {p}? Not to worry, I keep a spare for just this sort of thing!')); giveItem('wetsuitblue', 1); await itemCard('wetsuitblue', 'Juniper gave you a wetsuit!', 'Wear it from your Pockets, then face the sea and press A to swim.'); }
    if (a === 'kit') { giveItem('pathkit', 1); await itemCard('pathkit', 'Juniper gave you a path kit!', 'Hold it, face open grass and press X.'); }
  }
}
async function payLoan(n) {
  const all = Math.min(S.loan, S.acorns);
  if (S.acorns <= 0) { await say(n, 'You don\'t have any acorns on you right now. No rush at all! There\'s no interest, and no deadline.'); return; }
  const opts = [];
  if (all >= S.loan) opts.push('Pay it all off! (' + fmt(S.loan) + ')'); else opts.push('Pay everything I have (' + fmt(all) + ')');
  if (all > 1000) opts.push('Pay 1,000 acorns');
  opts.push('Never mind');
  const k = await choose(n, 'You owe ' + fmt(S.loan) + ' acorns. How much would you like to pay?', opts, { cancel: opts.length - 1 });
  if (k === opts.length - 1) return;
  const amt = k === 0 ? all : 1000;
  S.acorns -= amt; S.loan -= amt; sfx('coins');
  if (S.loan <= 0) {
    S.loan = 0; todo('loan'); sfx('star');
    await say(n, fillT('That\'s it! Your loan is all paid off, {p}! Congratulations!|Whenever you\'re ready, I can make your house bigger. Just ask!'));
  } else await say(n, 'Thank you! You have ' + fmt(S.loan) + ' acorns left to go. You\'re doing great!');
}
async function growHouse(n) {
  const cost = UPGRADE_LOANS[S.houseLv];
  const names = ['a cozy new room', 'a big living space', 'a grand house', 'a roomy manor', 'the grandest house on the island'];
  const k = await choose(n, 'I can expand your house into ' + names[S.houseLv] + '! It\'ll be a ' + fmt(cost) + ' acorn loan, paid back whenever you like. Shall we?', ['Yes, please!', 'Not yet']);
  if (k !== 0) { await say(n, 'Whenever you\'re ready!'); return; }
  S.houseLv++; S.loan = cost; fixInv(); invalidateSprites(); invalidateChunks(); stat('house');
  sfx('star');
  await say(n, fillT('Wonderful! My builders work fast. Your house is already bigger, {p}!' + (S.houseLv === 1 ? '|And with all that space, you can carry more too. Your pockets now have 30 slots!' : '')));
  await banner('woodbox', 'Your house grew bigger!', 'Go take a look! There\'s more room to decorate.', true);
}
async function showTasks(n) {
  const rows = (S.tasks || []).map(t => ({ label: t.text, sub: t.done ? 'Done! +300 acorns' : 'Progress: ' + Math.min(t.n, (S.stats[t.stat] || 0) - t.base) + ' / ' + t.n, check: t.done, right: t.done ? null : '+300', rightCol: '#2a8a3a', detail: [t.done ? 'Nicely done!' : 'Finish this today to earn 300 acorns. New tasks arrive every morning.'] }));
  await openList('Cove Tasks', rows, { view: true, col: '#4cb84c' });
}
async function paintRoof(n) {
  const opts = ROOF_COLS.map(c => c[0]).concat(['Never mind']);
  const k = await choose(n, 'A fresh roof color? It\'s on the house! Ha, house. Which color?', opts, { cancel: opts.length - 1 });
  if (k >= ROOF_COLS.length) return;
  S.roof = ROOF_COLS[k][1]; invalidateSprites(); invalidateChunks(); sfx('sparkle');
  await say(n, ROOF_COLS[k][0] + '! Beautiful choice. It\'s done already!');
}

// ---------- Bramble & Co. ----------
async function brambleTalk(n) {
  await say(n, fillT(pick(['Welcome to Bramble & Co., {p}! Everything is fresh today.', 'Ah, {p}! Come in, come in. Browse as long as you like!', 'Hello again! New stock every morning, you know.'])));
  for (;;) {
    const k = await choose(n, 'What can I do for you?', ['I want to buy', 'I want to sell', 'Just looking!'], { cancel: 2 });
    if (k === 0) await shopBuy();
    else if (k === 1) await sellFlow(false);
    else { await say(n, 'Thank you for stopping by! Come again!'); return; }
  }
}
function shopRows(tab) {
  const rows = [];
  const add = (id, sub, soldKey) => {
    const it = IT[id]; if (!it) return;
    const sold = soldKey && S.stock.sold[id], pr = buyPrice(id);
    rows.push({ id, label: cap(it.name), sub, icon: id, right: sold ? 'SOLD' : fmt(pr), rightCol: sold ? INK2 : S.acorns >= pr ? '#2a8a3a' : BAD, dis: !!sold, price: pr, once: !!soldKey, detail: [itemDesc({ id, n: 1 })] });
  };
  if (tab === 0) {
    for (const id of S.stock.furn) add(id, 'Furniture', true);
    for (const id of S.stock.tops) add(id, 'Clothing', true);
    for (const id of S.stock.hats) add(id, IT[id].cat === 'specs' ? 'Glasses' : 'Hat', true);
    add(S.stock.wall, 'Wallpaper', true); add(S.stock.floor, 'Flooring', true);
    for (const id of S.stock.seeds) add(id, 'Flower seeds', false);
  } else {
    for (const id of ['net', 'rod', 'shovel', 'axe', 'can', 'sling']) add(id, 'Tool', false);
    for (const it of Object.values(IT)) if (it.cat === 'sapling') add(it.id, 'Sapling', false);
    for (const id of ['medicine', 'wrap', 'popper', 'sparkler']) add(id, 'Goods', false);
    for (const id of ['wetsuitblue', 'wetsuitred', 'wetsuitgreen', 'wetsuitblack']) add(id, 'Wetsuit', false);
  }
  return rows;
}
async function shopBuy() {
  let tab = 0, sel = 0;
  for (;;) {
    const rows = shopRows(tab);
    const r = await openList('Bramble & Co.', rows, { tabs: ['Today\'s picks', 'Tools & goods'], tab, sel, aLabel: 'Buy', col: '#2f6f9f', onDis: () => toast('Sold out for today! New stock tomorrow.', 'info') });
    if (r && r.tab) { tab = (tab + r.tab + 2) % 2; sel = 0; continue; }
    if (r < 0) return;
    sel = r;
    const row = rows[r];
    if (S.acorns < row.price) { sfx('error'); toast('You need ' + fmt(row.price - S.acorns) + ' more acorns.', 'info'); continue; }
    if (!canFit(row.id, 1)) { sfx('error'); toast('Your pockets are full!', 'info'); continue; }
    S.acorns -= row.price; addItem(row.id, 1); sfx('coins');
    if (row.once) S.stock.sold[row.id] = 1;
    toast('Bought ' + aName(IT[row.id].name) + '! Thank you!', 'task');
  }
}
async function sellFlow(box) {
  const rate = box ? 0.8 : 1;
  const price = s => Math.floor(sellPrice(s.id) * rate);
  let total = 0;
  if (box) await say('', 'The sell box! Anything you put in is bought by Bramble overnight... well, right away, for a little less than the shop pays.');
  for (;;) {
    const i = await pickItem(box ? 'Sell box (80%)' : 'Sell to Bramble', s => sellPrice(s.id) > 0, { price, hint: [['A', 'Sell'], ['B', 'Done']], col: '#2f6f9f' });
    if (i < 0) break;
    const s = S.inv[i], it = IT[s.id];
    let k = 1;
    if (s.n > 1) {
      const c = await choose('', 'Sell how many ' + it.name + '?', ['Just one (' + fmt(price(s)) + ')', 'All ' + s.n + ' (' + fmt(price(s) * s.n) + ')', 'Never mind'], { cancel: 2 });
      if (c === 2) continue;
      k = c === 1 ? s.n : 1;
    } else if (MUSCAT[it.cat] && !S.mus[it.cat].includes(s.id)) {
      const c = await choose('', 'The museum doesn\'t have this ' + it.name + ' yet. Sell it anyway?', ['Sell it', 'Keep it'], { cancel: 1 });
      if (c === 1) continue;
    }
    const got = price(s) * k;
    removeSlot(i, k); S.acorns += got; total += got;
    stat('earned', got); stat('sold', k); todo('sell'); sfx('coins');
    floatText('+' + fmt(got), '#ffe070');
  }
  if (total > 0 && !box) { const st = G.npcs.find(x => x.staff === 'bramble'); await say(st || 'Bramble', 'That comes to ' + fmt(total) + ' acorns. Pleasure doing business!'); }
  else if (total > 0) toast('Sold for ' + fmt(total) + ' acorns!', 'task');
}

// ---------- Museum ----------
async function pembertonTalk(n) {
  const tot = S.mus.fish.length + S.mus.bug.length + S.mus.fossil.length;
  await say(n, fillT(tot === 0 ? 'Mmm... ah, {p}. Welcome to the museum. It is... rather empty. Every fish, bug, and fossil you bring will fill these halls.' : pick(['Mmm... {p}. Welcome back. The exhibits grow lovelier every day.', 'Ah... hello, hello. Slowly, slowly, the museum fills. Thanks to you.'])));
  for (;;) {
    const opts = [['I\'d like to donate', 'don']];
    if (countItem('fossilU') > 0) opts.push(['Can you look at my fossils?', 'assess']);
    opts.push(['How is the museum?', 'how'], ['Goodbye!', 'bye']);
    const k = await choose(n, 'What brings you here?', opts.map(o => o[0]), { cancel: opts.length - 1 });
    const a = opts[k][1];
    if (a === 'bye') { await say(n, 'Mmm... take your time out there. Slow and steady...'); return; }
    if (a === 'how') { const f = S.mus.fish.length, b = S.mus.bug.length, o = S.mus.fossil.length, se = S.mus.sea.length; await say(n, 'Let me see... ' + f + ' of ' + FISH.length + ' fish, ' + b + ' of ' + BUGS.length + ' bugs, ' + se + ' of ' + SEA.length + ' sea creatures, and ' + o + ' of ' + FOSSILS.length + ' fossils.|' + (f + b + o + se === FISH.length + BUGS.length + FOSSILS.length + SEA.length ? 'Every single one! You are a true naturalist!' : 'Remember, different creatures appear in different months and hours. Some only in the rain!')); }
    if (a === 'assess') await assessFossils(n);
    if (a === 'don') await donate(n);
  }
}
function canDonate(s) { const it = IT[s.id]; return it && MUSCAT[it.cat] && !S.mus[it.cat].includes(s.id); }
async function donate(n) {
  if (!S.inv.some(s => s && canDonate(s))) { await say(n, 'Hmm... nothing new for the collection right now. Fish, bugs, and assessed fossils, please. Ones we don\'t have yet!'); return; }
  for (;;) {
    const i = await pickItem('Donate', canDonate, { hint: [['A', 'Donate'], ['B', 'Done']], col: '#7a3a5a' });
    if (i < 0) return;
    const s = S.inv[i], it = IT[s.id];
    S.mus[it.cat].push(s.id); removeSlot(i, 1); stat('donate'); todo('donate'); sfx('sparkle');
    const where = { fish: 'the aquarium', bug: 'the bug house', fossil: 'the fossil hall', sea: 'the aquarium\'s new sea tank' }[it.cat];
    await say(n, 'Ohh... ' + aName(it.name) + '! Splendid! I will put it in ' + where + ' right away.|' + (it.q || ''));
    if (!S.inv.some(sl => sl && canDonate(sl))) return;
  }
}
async function assessFossils(n) {
  const k = countItem('fossilU'); removeItem('fossilU', k);
  const got = [];
  for (let j = 0; j < k; j++) {
    const pool = FOSSILS.filter(f => !S.mus.fossil.includes(f.id) && !got.includes(f.id) && !countItem(f.id));
    got.push((pool.length ? pick(pool) : pick(FOSSILS)).id);
  }
  await say(n, 'Mmm... let me look... slowly... carefully...');
  sfx('sparkle');
  for (const id of got) giveItem(id, 1);
  const names = got.map(id => IT[id].name);
  await say(n, (got.length === 1 ? 'This is ' + aName(names[0]) + '!' : 'These are: ' + names.join(', ') + '.') + ' Would you like to donate ' + (got.length === 1 ? 'it' : 'them') + '?');
}
async function exhibitInfo(cat) {
  const list = cat === 'fish' ? FISH.concat(SEA) : cat === 'bug' ? BUGS : FOSSILS, have = cat === 'fish' ? S.mus.fish.concat(S.mus.sea) : S.mus[cat];
  const rows = list.map(it => {
    const d = have.includes(it.id);
    if (!d) return { label: '???', sub: 'Not donated yet', iconFn: (x, y, sz) => { ctx.fillStyle = 'rgba(120,90,70,0.25)'; circ(x, y, sz * 0.32); ctx.fill(); text('?', x, y, sz * 0.4, 'rgba(120,90,70,0.6)', 'center', 900); }, detail: ['Still missing from the collection.'] };
    const det = [it.q || ''];
    if (cat !== 'fossil') det.push(LOCN[it.loc] || '', monthsText(it.mon) + '  ·  ' + hoursText(it.hrs));
    return { label: cap(it.name), sub: cat === 'fossil' ? 'On display' : (LOCN[it.loc] || ''), icon: it.id, check: true, detail: det };
  });
  const title = { fish: 'Aquarium', bug: 'Bug House', fossil: 'Fossil Hall' }[cat] + '  ' + have.length + '/' + list.length;
  await openList(title, rows, { view: true, col: '#7a3a5a', empty: 'Nothing on display yet.' });
}

// ---------- Wren, traveling merchant ----------
async function wrenTalk(n) {
  await say(n, fillT(pick(['Tweet-tweet! {p}! I flew in from very far away with treasures you won\'t find anywhere else!', 'Ah, my favorite customer! I only stay one day, so look carefully, tweet!'])));
  let sel = 0;
  for (;;) {
    const rows = S.stock.wren.map(id => { const it = IT[id], sold = S.daily.wren[id], pr = buyPrice(id); return { id, label: cap(it.name), sub: 'Rare find', icon: id, right: sold ? 'SOLD' : fmt(pr), rightCol: sold ? INK2 : S.acorns >= pr ? '#2a8a3a' : BAD, dis: !!sold, price: pr, detail: [itemDesc({ id, n: 1 }), 'Only one of each, today only!'] }; });
    const r = await openList('Wren\'s Wagon', rows, { aLabel: 'Buy', sel, col: '#e05a5a', onDis: () => toast('Already sold! Wren will bring new things next time.', 'info') });
    if (r < 0) { await say(n, 'Fly safe! Tweet-tweet! I\'ll be back on the next Wednesday or Saturday!'); return; }
    sel = r; const row = rows[r];
    if (S.acorns < row.price) { sfx('error'); toast('You need ' + fmt(row.price - S.acorns) + ' more acorns.', 'info'); continue; }
    if (!canFit(row.id, 1)) { sfx('error'); toast('Your pockets are full!', 'info'); continue; }
    S.acorns -= row.price; addItem(row.id, 1); S.daily.wren[row.id] = 1; sfx('coins');
    await say(n, 'Ooh, excellent taste! Treat it kindly, tweet!');
  }
}

// ---------- Hazel, Harvest Festival chef ----------
function dishOk(d) { return d.need.every(([k, v, c]) => k === 'id' ? countItem(v) >= c : S.inv.reduce((a, s) => a + (s && IT[s.id].cat === v ? s.n : 0), 0) >= c); }
function dishUse(d) { for (const [k, v, c] of d.need) { if (k === 'id') removeItem(v, c); else { let left = c; for (let i = invSize() - 1; i >= 0 && left > 0; i--) { const s = S.inv[i]; if (s && IT[s.id].cat === v) { const t = Math.min(left, s.n); removeSlot(i, t); left -= t; } } } } }
async function hazelTalk(n) {
  if (!S.festDone || S.festDone.day !== TM.dayKey) S.festDone = { day: TM.dayKey, n: 0 };
  await say(n, fillT('Happy Harvest Festival, {p}! I\'m Hazel, and I\'m cooking a feast for the whole island! Will you help me with the ingredients?'));
  for (;;) {
    if (S.festDone.n >= 3) { await say(n, 'You\'ve helped me so much today! The feast smells amazing. Come back tomorrow and we\'ll cook more!'); return; }
    const opts = DISHES.map(d => (dishOk(d) ? '' : '(need ') + cap(d.name) + (dishOk(d) ? ' — ' + d.txt : ': ' + d.txt + ')'));
    opts.push('What do you need?', 'Maybe later!');
    const k = await choose(n, 'What shall we cook?', opts, { cancel: opts.length - 1 });
    if (k === opts.length - 1) { await say(n, 'I\'ll be right here by the pot! Bring me ingredients!'); return; }
    if (k === opts.length - 2) { await say(n, 'Pumpkins are popping up all over the island! I also love fruit, mushrooms, fish, and acorns from the oak trees.'); continue; }
    const d = DISHES[k];
    if (!dishOk(d)) { sfx('error'); await say(n, 'For ' + d.name + ' I\'ll need ' + d.txt + '. Bring some back for me!'); continue; }
    dishUse(d); sfx('craft'); emote(n, 'heart', 2);
    for (let j = 0; j < 12; j++) floatFx(n.x + (Math.random() - 0.5) * 100, n.y - 100, 'sparkle', pick(['#ffd040', '#ff9040', '#fff']));
    await wait(0.6);
    S.festDone.n++; stat('festival');
    const own = id => countItem(id) > 0 || S.home.items.some(x => x.id === id) || S.storage.some(x => x.id === id);
    const pool = FEST_PRIZES.filter(id => IT[id] && !own(id));
    const prize = pick(pool.length ? pool : FEST_PRIZES.filter(id => IT[id]));
    await say(n, 'Mmm! Our ' + d.name + ' turned out PERFECT! Thank you! Please take this as a thank-you!');
    giveItem(prize, 1);
    await itemCard(prize, 'Hazel gave you ' + aName(IT[prize].name) + '!', null);
  }
}

// ---------- mailbox ----------
async function openMail() {
  if (!S.mail.length) { sfx('back'); await say('', 'Your mailbox is empty. Check back tomorrow!'); return; }
  let sel = 0;
  for (;;) {
    const rows = S.mail.map(m => ({
      label: m.from, sub: m.text.slice(0, 46) + (m.text.length > 46 ? '...' : ''), tag: m.read ? null : 'NEW', tagCol: '#ff6a8a',
      iconFn: (x, y, sz) => { const w = sz * 0.8, h = sz * 0.55; rr(x - w / 2, y - h / 2, w, h, 6); ctx.fillStyle = m.read ? '#f0e8d8' : '#fff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#c0a070'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - w / 2, y - h / 2); ctx.lineTo(x, y + 4); ctx.lineTo(x + w / 2, y - h / 2); ctx.stroke(); if (m.att) { ctx.fillStyle = '#ff6a7a'; circ(x + w / 2 - 6, y + h / 2 - 6, 9); ctx.fill(); } },
      right: m.att ? '🎁' : null, detail: [m.text], title: 'From ' + m.from,
    }));
    const r = await openList('Mailbox', rows, { sel, aLabel: 'Read', col: '#ff6a8a' });
    if (r < 0) return;
    sel = r;
    const m = S.mail[r];
    if (!m.read) { m.read = true; stat('letter'); }
    await letterView(m);
    if (m.att && IT[m.att.id]) {
      if (canFit(m.att.id, m.att.n || 1)) { addItem(m.att.id, m.att.n || 1); sfx('pickup'); toast('You got ' + aName(IT[m.att.id].name) + ' from the letter!', 'mail'); m.att = null; }
      else { sfx('error'); toast('Your pockets are full! The gift will wait in the letter.', 'info'); }
    }
  }
}

// ---------- notice board ----------
async function readBoard() {
  sfx('open');
  const rows = [];
  rows.push({ label: WDAYS[TM.dwd] + ', ' + MONTHS[TM.dmonth - 1] + ' ' + TM.ddate, sub: 'Weather: ' + ({ sun: 'sunny', cloud: 'cloudy', rain: 'rainy', storm: 'stormy', snow: 'snowy' }[WX.cur] || WX.cur), detail: ['Welcome to Acorn Cove! Every day brings new fish, bugs, shells, fossils, and stock at Bramble & Co.'] });
  const ev = eventNow();
  const evInfo = { harvest: ['Harvest Festival', 'Hazel is cooking in the plaza from 9 AM to 9 PM. Bring her pumpkins, fruit, mushrooms, fish, and acorns for special prizes!'], lights: ['Winter Lights', 'The whole island twinkles at night all December long. Look out for presents on the 24th and 25th!'], newyear: ['New Year', 'Happy New Year! Fireworks light up the sky at night.'], bloom: ['Bloom Week', 'Cherry blossoms are in full bloom! Catch drifting petals with your net for blossom crafts.'], fireworks: ['Summer Fireworks', 'Every Sunday in August, fireworks fill the night sky over the plaza from 7 PM.'] };
  if (ev && evInfo[ev]) rows.push({ label: evInfo[ev][0], sub: 'Happening now!', tag: 'EVENT', tagCol: '#e8884a', detail: [evInfo[ev][1]] });
  { const left = NEWCOMERS().filter(v => !S.moved[v.id]).length, vis = visitorHere();
    rows.push({ label: 'New neighbors', sub: vis ? 'A visitor is in the plaza today!' : left ? left + ' empty lot' + (left > 1 ? 's' : '') + ' on the island' : 'Every house is full!', tag: vis ? 'TODAY' : null, tagCol: '#e05a9a', detail: ['Visitors sometimes come to the plaza looking for a new home. Talk to them and help them out, and they might move into one of the empty lots!', 'Neighbors on the island: ' + RES().length + '.'] }); }
  rows.push({ label: 'Wren\'s Wagon', sub: wrenHere() ? 'In the plaza today!' : 'Visits Wednesdays and Saturdays', tag: wrenHere() ? 'TODAY' : null, tagCol: '#e05a5a', detail: ['Wren the traveling merchant brings rare furniture from faraway islands. Each piece is one of a kind!'] });
  rows.push({ label: 'Bramble & Co.', sub: storeOpen() ? 'Open now until 10 PM' : 'Closed. Opens at 8 AM', detail: ['Buy tools, furniture, clothes, seeds, and saplings. Sell anything you find! The sell box by the shop works any time.'] });
  for (const t of S.tasks || []) rows.push({ label: t.text, sub: 'Cove Task  ·  +300 acorns', check: t.done, detail: [t.done ? 'Done! Nice work.' : 'Progress: ' + Math.min(t.n, (S.stats[t.stat] || 0) - t.base) + ' / ' + t.n] });
  const bdays = RES().filter(v => v.bday[0] === TM.dmonth).map(v => v.name + ' (' + MON3[v.bday[0] - 1] + ' ' + v.bday[1] + ')');
  if (bdays.length) rows.push({ label: 'Birthdays this month', sub: bdays.join(', '), detail: ['Neighbors love any gift on their birthday!'] });
  const tips = shuffle(TIPS.slice(), rng(hashStr('tips' + TM.dayKey))).slice(0, 3);
  for (const tp of tips) rows.push({ label: 'Island tip', sub: tp.slice(0, 44) + '...', detail: [tp] });
  await openList('Notice Board', rows, { view: true, col: '#8a6440' });
}

// ---------- furniture ----------
async function outdoorFurn(o) {
  const it = IT[o.id], use = furnUse(it);
  let sel = 0;
  for (;;) {
    const acts = [], labels = [];
    if (use) { acts.push('use'); labels.push('Sit down'); }
    if (furnTurns(it)) { acts.push('turn'); labels.push('Turn it'); }
    acts.push('pick', 'leave'); labels.push('Pick it up', 'Leave it');
    const k = await choose('', 'Your ' + it.name + '. Looks nice out here!', labels, { cancel: labels.length - 1, sel });
    const a = acts[k];
    if (a === 'use') { sitOn(o, o.x, o.y, true); return; }
    if (a === 'turn') { turnOutdoor(o); sel = k; continue; }
    if (a === 'pick') {
      if (!canFit(o.id, 1)) { sfx('error'); toast('Your pockets are full!', 'info'); return; }
      setObj(o.x, o.y, null); addItem(o.id, 1); sfx('pickup');
    }
    return;
  }
}
async function roomFurn(it) {
  const f = IT[it.id];
  if (G.room !== 'home') {
    const rd = G.rd; const who = rd && rd.vid ? VILL.find(v => v.id === rd.vid) : null;
    await say('', who ? 'It\'s ' + aName(f.name) + '. ' + who.name + ' must really love it.' : 'It\'s ' + aName(f.name) + '.');
    return;
  }
  const use = furnUse(f), [tx, ty] = frontTile();
  let sel = 0;
  for (;;) {
    const acts = [], labels = [];
    if (use) { acts.push('use'); labels.push(use === 'lie' ? 'Lie down' : 'Sit down'); }
    if (f.sh === 'record') { acts.push('record'); labels.push('Play a record'); }
    if (furnTurns(f)) { acts.push('turn'); labels.push('Turn it'); }
    acts.push('move', 'pocket', 'leave'); labels.push('Move it', 'Put it in my pockets', 'Leave it');
    const k = await choose('', 'Your ' + f.name + '.', labels, { cancel: labels.length - 1, sel });
    const a = acts[k];
    if (a === 'use') { sitOn(it, tx, ty, false); return; }
    if (a === 'record') { await recordMenu(); return; }
    if (a === 'turn') { turnItem(it); sel = k; continue; }
    if (a === 'move') { const r = await placeMode(it.id, it); if (r) { it.x = r.x; it.y = r.y; it.r = r.r; afterDecor(); } return; }
    if (a === 'pocket') {
      if (!canFit(it.id, 1)) { sfx('error'); toast('Your pockets are full!', 'info'); return; }
      const j = S.home.items.indexOf(it); if (j >= 0) S.home.items.splice(j, 1);
      addItem(it.id, 1); sfx('pickup'); afterDecor();
    }
    return;
  }
}

// ---------- workbench ----------
function matsText(r) { return Object.entries(REC[r]).map(([id, n]) => itemName(id) + ' ' + Math.min(countItem(id), n) + '/' + n).join('  ·  '); }
function canCraft(r) { return Object.entries(REC[r]).every(([id, n]) => countItem(id) >= n); }
async function craftMenu() {
  let sel = 0;
  for (;;) {
    const rs = S.recipes.filter(r => REC[r] && IT[r]);
    rs.sort((a, b) => (canCraft(b) - canCraft(a)));
    const rows = rs.map(r => ({ id: r, label: cap(IT[r].name), sub: matsText(r), icon: r, dis: !canCraft(r), detail: ['Needs: ' + Object.entries(REC[r]).map(([id, n]) => n + ' ' + itemName(id)).join(', '), 'You have: ' + Object.keys(REC[r]).map(id => countItem(id) + ' ' + itemName(id)).join(', ')] }));
    const r = await openList('Workbench  ·  ' + rows.length + ' recipes', rows, { aLabel: 'Craft', sel, col: '#b07840', onDis: () => toast('You need more materials for that.', 'info') });
    if (r < 0) return;
    sel = r;
    const id = rows[r].id;
    for (const [m, n] of Object.entries(REC[id])) removeItem(m, n);
    sfx('craft'); await wait(0.35); sfx('craft'); await wait(0.35); sfx('sparkle');
    giveItem(id, 1); stat('craft'); todo('craft');
    await itemCard(id, 'You crafted ' + aName(IT[id].name) + '!', null);
  }
}

// ---------- storage ----------
async function storageMenu() {
  for (;;) {
    const k = await choose('', 'Your storage chest. (' + S.storage.length + ' / 300)', ['Put things away', 'Take things out', 'Close'], { cancel: 2 });
    if (k === 2) return;
    if (k === 0) {
      for (;;) {
        const i = await pickItem('Put away', null, { hint: [['A', 'Store'], ['B', 'Done']], col: '#8a6440' });
        if (i < 0) break;
        if (S.storage.length >= 300) { sfx('error'); toast('Storage is full!', 'info'); break; }
        const s = S.inv[i]; const mx = maxStack(s.id);
        const ex = mx > 1 ? S.storage.find(x => x.id === s.id && x.n < 999) : null;
        if (ex) ex.n += s.n; else S.storage.push({ id: s.id, n: s.n, uses: s.uses, in: s.in, rec: s.rec });
        clearSlot(i); sfx('thud');
      }
    } else {
      let sel = 0;
      for (;;) {
        const rows = S.storage.map(s => ({ label: cap(itemName(s.id)), sub: s.n > 1 ? '×' + s.n : null, icon: s.id, detail: [itemDesc(s)] }));
        const r = await openList('Storage', rows, { aLabel: 'Take out', sel, empty: 'Your storage is empty.', col: '#8a6440' });
        if (r < 0) break;
        sel = Math.min(r, S.storage.length - 2);
        const s = S.storage[r];
        if (s.in || s.rec) { if (freeSlots() < 1) { sfx('error'); toast('Your pockets are full!', 'info'); continue; } const j = S.inv.findIndex((x, q) => !x && q < invSize()); S.inv[j] = { id: s.id, n: 1, uses: s.uses, in: s.in, rec: s.rec }; S.storage.splice(r, 1); sfx('pickup'); continue; }
        const left = addItem(s.id, s.n, s.uses);
        if (left === s.n) { sfx('error'); toast('Your pockets are full!', 'info'); continue; }
        sfx('pickup');
        if (left > 0) s.n = left; else S.storage.splice(r, 1);
      }
    }
  }
}
