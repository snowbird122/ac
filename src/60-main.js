// ===== Main loop =====
let LAST = 0, FRAMES = 0;

function musicFor() {
  if (G.mode === 'title') return 'title';
  { const sm = seasideMusic(); if (sm) return sm; }
  if (G.room !== 'out' && G.rd) return G.rd.song || 'home';
  if (festivalActive() && Math.abs(G.p.x / TS - PLAZA.x) < 12 && Math.abs(G.p.y / TS - PLAZA.y) < 10) return 'festival';
  const h = TM.hour;
  if (h >= 5 && h < 10) return 'morning';
  if (h >= 10 && h < 14) return 'noon';
  if (h >= 14 && h < 18) return 'afternoon';
  if (h >= 18 && h < 21) return 'evening';
  if (h >= 21 || h < 1) return 'night';
  return 'late';
}

function ambienceEnv() {
  const e = { sea: 0, river: 0, rain: 0, wind: 0, birds: 0, crickets: 0, fire: 0 };
  if (G.mode === 'title') { e.sea = 0.6; e.birds = TM.night ? 0 : 0.4; e.crickets = TM.night ? 0.5 : 0; return e; }
  const rain = isRaining();
  if (G.room !== 'out') {
    e.rain = rain ? 0.25 : 0;
    if (G.rd && G.rd.items && G.rd.items.some(i => i.id === 'fireplace')) e.fire = 0.5;
    return e;
  }
  const px = G.p.x / TS, py = G.p.y / TS;
  const edge = Math.min(px, MW - px, py);
  const dSea = Math.min(Math.max(0, shoreY(Math.floor(clamp(px, 0, MW - 1))) - py), edge);
  e.sea = clamp(1 - dSea / 18, 0.08, 1);
  const ry = Math.floor(clamp(py, 0, MH - 1));
  e.river = clamp(1 - Math.abs(px - riverCX(ry)) / 12, 0, 1);
  e.rain = rain ? 1 : 0;
  e.wind = WX.snow ? 0.45 : rain ? 0.35 : 0.12;
  const day = TM.light > 0.55;
  e.birds = day && !rain ? 0.7 : 0;
  e.crickets = !day && !WX.snow ? 0.75 : 0;
  return e;
}

function gameplayInput() {
  const p = G.p;
  if (G.trans) return;
  if (tap('RS')) { run(reactWheel); return; }
  if (p.sit) { const [sx, sy] = nav(); if (tap('B') || tap('A') || sx || sy) standUp(); return; }
  if (tap('A')) { pressA(); return; }
  if (tap('X')) pressX();
  if (inp.rel.X) releaseX();
  if (tap('LB')) cycleTool(-1);
  if (tap('RB')) cycleTool(1);
  if (tap('Y')) { run(openPockets); return; }
  if (tap('LT') || tap('RT')) { run(async () => { const r = await padLoop(); if (r === 'title') { saveGame(true); G.fadeTo = 1; await wait(0.5); enterTitle(); G.fadeTo = 0; } }); return; }
}

function step(now) {
  requestAnimationFrame(step);
  let dt = Math.min(0.05, (now - LAST) / 1000 || 0); LAST = now;
  if (G.err) { drawCrash(); return; }
  try { frame(dt); } catch (e) { console.error((e && e.stack) || e); G.err = e; drawCrash(); }
}

function frame(dt) {
  FRAMES++;
  G.t += dt;
  const t = G.t;
  pollInput(dt);
  calcTime(); weatherNow();
  if (FOL !== TM.foliage) { FOL = TM.foliage; PAL = PALS[FOL] || PALS.summer; invalidateChunks(); invalidateSprites(); }
  // fade
  if (G.fade !== G.fadeTo) { const d = Math.sign(G.fadeTo - G.fade) * dt * 2.4; G.fade = Math.abs(G.fadeTo - G.fade) < Math.abs(d) ? G.fadeTo : G.fade + d; }

  if (G.mode === 'title') {
    if (G.ui.length) updateUI(dt); else updateTitle(dt);
    setMusic('title');
    updateMusic(dt, false); updateAmbience(dt, ambienceEnv());
    updateToasts(dt); updateParts(dt);
    ctx.save();
    const top = G.ui.length ? G.ui[G.ui.length - 1] : null;
    if (!top || top.kind !== 'creator') drawTitle(t);
    drawUI(t); drawToasts();
    ctx.restore();
    drawFade();
    clearTaps();
    return;
  }

  // ---- play ----
  if (newDayIfNeeded()) {
    refreshNpcs(true);
    if (!G.busy) run(async () => { S.morningCard = false; await morningCard(); });
  }
  setMusic(musicFor());
  updateMusic(dt, isRaining() && G.room === 'out');
  updateAmbience(dt, ambienceEnv());

  const blocking = G.ui.length > 0 || G.busy;
  if (G.ui.length) updateUI(dt);
  if (!blocking) gameplayInput();

  if (!blocking || G.ui.every(e => e.kind === 'wait')) {
    if (!G.busy || G.p.act) updateAct(dt);
    if (!blocking) movePlayer(dt);
  }
  if (!G.busy) { updateNpcs(dt); updateBugs(dt); updateFish(dt); updateWasps(dt); updateBalloon(dt); updateStar(dt); updatePet(dt); updateHide(dt); updateSeaside(dt); }
  if (G.pathsFor !== S) applyPaths();
  if (!S.news12 && !G.busy && !G.ui.length) extrasNews();
  else if (!S.news13 && !G.busy && !G.ui.length) seasideNews();
  else if (S.newsXmas !== xmasYear() && festiveSeason() && !G.busy && !G.ui.length) xmasNews();
  if (G.p.energyT > 0) { G.p.energyT -= dt; if (Math.random() < dt * 3) burst(G.p.x, G.p.y - 30, 'sparkle', 1, '#fff6a0'); }
  else if (G.wasps) updateWasps(dt);
  if (G.p.sparkT > 0) { G.p.sparkT -= dt; if (Math.random() < dt * 14) burst(G.p.x + (G.p.dir === 2 ? -52 : 52), G.p.y - 116, 'sparkle', 2, pick(['#fff6a0', '#ffd040', '#ffffff'])); }
  if (G.p.happyT > 0) G.p.happyT -= dt;
  if (G.p.wishT > 0) G.p.wishT -= dt;
  updateParts(dt); updateFloats(dt); updateFireworks(dt);
  updateCam(dt); updateToasts(dt); updateTrans(dt);
  if (G.locT > 0) G.locT -= dt;
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 2);
  // autosave
  G.saveT -= dt; if (G.saveT <= 0) { G.saveT = 30; if (!G.busy && !G.ui.length) saveGame(true); }

  // ---- draw ----
  ctx.save();
  const full = uiFull();
  if (!full || G.ui.some(e => e.full && e.kind === 'place')) {
    if (G.room === 'out') drawOutdoor(t, dt); else drawIndoor(t, dt);
  } else {
    // keep the world as a dim backdrop behind full-screen menus
    if (G.room === 'out') drawOutdoor(t, 0); else drawIndoor(t, 0);
  }
  if (!full && !G.trans) { drawHUD(t); drawHideHud(); drawSeasideHud(); }
  drawUI(t);
  drawToasts();
  ctx.restore();
  const ta = transAlpha();
  if (ta > 0) { ctx.fillStyle = `rgba(20,14,8,${clamp(ta, 0, 1)})`; ctx.fillRect(0, 0, W, H); }
  drawFade();
  clearTaps();
}

function drawFade() { if (G.fade > 0.001) { ctx.fillStyle = `rgba(20,14,8,${clamp(G.fade, 0, 1)})`; ctx.fillRect(0, 0, W, H); } }

function drawCrash() {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff6e2'; ctx.fillRect(0, 0, W, H);
  text('Oops! Something went wrong.', W / 2, 380, 70, INK, 'center', 900);
  text('Your island is saved. Press A to reload the game.', W / 2, 480, 44, INK2, 'center', 700);
  text(String((G.err && G.err.message) || G.err).slice(0, 120), W / 2, 600, 26, '#a08060', 'center', 600);
  pollInput(0);
  if (tap('A')) location.reload();
  clearTaps();
}

// ---- boot ----
function boot() {
  fit();
  genTerrain();
  loadOpts();
  calcTime(); weatherNow();
  FOL = TM.foliage; PAL = PALS[FOL] || PALS.summer;
  enterTitle();
  LAST = performance.now();
  requestAnimationFrame(step);
}

window.__game = {
  G, TS, MW, MH, get S() { return S; }, set S(v) { S = v; }, TM, WX, CLK, OPTS, IT, OBJ: () => OBJ, VILL, STAMPS, inp, keys, frames: () => FRAMES,
  frame, step, calcTime, weatherNow, newDayIfNeeded, startNewGame, continueGame, enterTitle, setRoom, saveGame, loadGame, newState, genObjects,
  addItem, removeItem, countItem, giveItem, openPad, padLoop, openPockets, talkTo, sellPrice, buyPrice, drawIcon, IT_IDS: () => Object.keys(IT),
  tick(dt) { if (G.err) throw G.err; frame(dt == null ? 1 / 60 : dt); if (G.err) throw G.err; }, KB, PALS, BUILD, BLD, TER, ter, OBJmap: () => OBJ, setObj, objAt, hasSave,
  morningCard, padSettings, creator, nameKeyboard, moveIsland, moveShowCode, ANY, COOK_DISHES, adoptPet, petPet, petInFront, updatePet, hideInvite, hideStart, hideFound, pushSnow, snowDaily, snowGrade, snowmanTalk, layPath, pathLabel, applyPaths, PATH_STYLES, extrasNews, hasPathKit, giftLevel, eatSlot, frontTile, uiRun: run, hideApply, walkable, villWhere, invSize, moveSend, moveGet, moveCodeClean, titleItems, TITLE, eventNow, wrenHere, festivalActive, stat, REC, FISH, BUGS, FOSSILS, TODO, roomDef,
  sitOn, standUp, turnItem, turnOutdoor, drawFurnR, fwh, itemWH, furnUse, furnTurns, roomFurn, outdoorFurn, placeMode, placeOk, furnAt, aTarget, afterDecor, playerZ, FURN,
  RES, NEWCOMERS, lotState, clearLots, visitorHere, startVisitor, newcomerDay, refreshNpcs, buildingSprite,
  invalidateSprites, festiveSeason, starlightEve, xmasState, xmasNews, xmasShake, xmasDeliver, xmasDeliverOk, tinselTalk, wishOf, TOYS, XMAS_RECIPES, xmasUpdate, xmasFurn, growHouse, HOME_SIZES, UPGRADE_LOANS, shakeTree, buildingSprite, drawFurn,
  shopRows, hasWetsuit, SEA, MUSCAT, swimIn, swimOut, startDive, seaTile, wearingWetsuit, shoreY, updateSea, readTreasureMap, ensureTreasure, treasureDig, digFront, gotCritter, readBottle, CONTEST, contestEnd, roccoHere, rowanHere, RECORDS, REC_IDS, seasideMusic, musicFor, recordMenu, doReact, knownReacts, REACTS, REACT_TEACH, reactWheel, padLog, exhibitInfo, donate, seasideNews, playerTile, PLAZA, mapCanvas, iconArt, reactIcon, seaIcon,
};

if (!window.__noBoot) {
  if (window.__locked) window.__onUnlock = boot; else boot();
}
