// ===== Move island: copy a save from one Xbox profile to another with a short code =====
// The save is compressed, locked (AES-GCM) with a key made from the code, and left on a public
// relay (ntfy.sh, messages expire after 12 hours). Only someone with the code can find or open it.
const MOVE_URL = 'https://ntfy.sh/', MOVE_ABC = 'BCDFGHJKLMNPQRSTVWXZ', MOVE_LEN = 8, MOVE_CHUNK = 3000;

function moveCodeNew() { const r = new Uint8Array(MOVE_LEN); crypto.getRandomValues(r); let s = ''; for (const b of r) s += MOVE_ABC[b % MOVE_ABC.length]; return s; }
function moveCodeShow(c) { return c.slice(0, 4) + ' ' + c.slice(4); }
function moveCodeClean(s) { return String(s || '').toUpperCase().replace(/[^A-Z]/g, ''); }
async function moveSha(s) { return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))); }
async function moveTopic(code) { const h = await moveSha('acorncove-topic:' + code); return 'acorncove_' + Array.from(h.slice(0, 12), b => b.toString(16).padStart(2, '0')).join(''); }
async function moveKey(code) { return crypto.subtle.importKey('raw', await moveSha('acorncove-key:' + code), 'AES-GCM', false, ['encrypt', 'decrypt']); }
function moveB64(u8) { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function moveUnB64(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
async function moveStream(u8, S2) { return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(S2)).arrayBuffer()); }

async function movePack(raw, code) {
  let body = new TextEncoder().encode(raw), flag = 0;
  if (typeof CompressionStream === 'function') { try { body = await moveStream(body, new CompressionStream('deflate-raw')); flag = 1; } catch (e) { body = new TextEncoder().encode(raw); flag = 0; } }
  const plain = new Uint8Array(body.length + 1); plain[0] = flag; plain.set(body, 1);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const enc = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await moveKey(code), plain));
  const out = new Uint8Array(12 + enc.length); out.set(iv); out.set(enc, 12);
  return moveB64(out);
}
async function moveUnpack(b64, code) {
  const all = moveUnB64(b64), iv = all.slice(0, 12);
  const plain = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await moveKey(code), all.slice(12)));
  let body = plain.slice(1);
  if (plain[0] === 1) body = await moveStream(body, new DecompressionStream('deflate-raw'));
  return new TextDecoder().decode(body);
}
async function moveFetch(url, opt) {
  const ac = typeof AbortController === 'function' ? new AbortController() : null;
  const tm = ac ? setTimeout(() => ac.abort(), 20000) : 0;
  try { const r = await fetch(url, Object.assign({ signal: ac && ac.signal }, opt || {})); if (!r.ok) throw new Error('relay ' + r.status); return await r.text(); }
  finally { if (tm) clearTimeout(tm); }
}

// send: returns the code, or throws
async function moveSend(raw) {
  const code = moveCodeNew(), topic = await moveTopic(code), data = await movePack(raw, code);
  const sid = moveCodeNew().slice(0, 6), parts = [];
  for (let i = 0; i < data.length; i += MOVE_CHUNK) parts.push(data.slice(i, i + MOVE_CHUNK));
  for (let i = 0; i < parts.length; i++) await moveFetch(MOVE_URL + topic, { method: 'POST', body: sid + '|' + i + '|' + parts.length + '|' + parts[i] });
  return code;
}
// bring: returns the save text, or null when nothing is found for that code
async function moveGet(code) {
  // the relay can take a moment to show a just-sent island, so look a few times before giving up
  for (let i = 0; i < 3; i++) { if (i) await new Promise(r => setTimeout(r, 1500)); const raw = await moveGetOnce(code); if (raw) return raw; }
  return null;
}
async function moveGetOnce(code) {
  const topic = await moveTopic(code), txt = await moveFetch(MOVE_URL + topic + '/json?poll=1&since=all');
  const sets = {};
  for (const line of txt.split('\n')) {
    let m; try { m = JSON.parse(line); } catch (e) { continue; }
    if (!m || m.event !== 'message' || typeof m.message !== 'string') continue;
    const p = m.message.split('|'); if (p.length !== 4) continue;
    const s = sets[p[0]] = sets[p[0]] || { n: +p[2], parts: {}, time: 0 };
    s.parts[+p[1]] = p[3]; s.time = Math.max(s.time, m.time || 0);
  }
  const done = Object.values(sets).filter(s => s.n > 0 && Object.keys(s.parts).length === s.n).sort((a, b) => b.time - a.time);
  for (const s of done) {
    try { const raw = await moveUnpack(Array.from({ length: s.n }, (_, i) => s.parts[i]).join(''), code); JSON.parse(raw); return raw; } catch (e) { }
  }
  return null;
}

// a little "please wait" card while the internet works
function moveWait(msg, promise) {
  let out = null, err = null, fin = false;
  promise.then(v => { out = v; }, e => { err = e; }).finally(() => { fin = true; });
  return modal({
    kind: 'movewait', full: true,
    update() { if (fin) this.done(err ? { err } : { out }); },
    draw(t) {
      dim(0.6);
      const pw = 900, ph = 300, px = (W - pw) / 2, py = (H - ph) / 2;
      panel(px, py, pw, ph, { r: 50 });
      text(msg, W / 2, py + 120, 44, INK, 'center', 900);
      for (let i = 0; i < 3; i++) { ctx.fillStyle = ACC; ctx.globalAlpha = 0.35 + 0.65 * Math.max(0, Math.sin(t * 5 - i * 0.8)); circ(W / 2 - 50 + i * 50, py + 210, 14); ctx.fill(); }
      ctx.globalAlpha = 1;
    },
  });
}
function moveShowCode(code) {
  sfx('stamp');
  return modal({
    kind: 'movecode', full: true, code,
    update() { if (this.t > 0.5 && (tap('A') || tap('B'))) { sfx('close'); this.done(); } },
    draw(t) {
      dim(0.6);
      const pw = 1300, ph = 700, px = (W - pw) / 2, py = (H - ph) / 2;
      panel(px, py, pw, ph, { r: 50 });
      text('Your island is packed!', W / 2, py + 80, 52, INK, 'center', 900);
      text('Island code', W / 2, py + 170, 34, INK2, 'center', 800);
      ctx.fillStyle = '#fffaf0'; rr(px + 260, py + 210, pw - 520, 140, 34); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = ACC; ctx.stroke();
      text(moveCodeShow(code), W / 2, py + 282, 96, INK, 'center', 900);
      const lines = ['Write this code down, then switch to the other profile.', 'Open Acorn Cove there, choose  Move island  then  Bring an island here,', 'and type the code. It works for the next 12 hours.', 'This island stays here too.'];
      lines.forEach((l, i) => text(l, W / 2, py + 420 + i * 48, 32, i === 3 ? INK2 : INK, 'center', 800));
      hints([['A', 'Done']], W / 2, py + ph - 40, 'center');
    },
  });
}

async function moveIsland() {
  const has = hasSave();
  const opts = has ? ['Send this island to another profile', 'Bring an island here', 'Never mind'] : ['Bring an island here', 'Never mind'];
  const k = await choose('', 'Move your island between Xbox profiles. Send it from the profile that has it, then bring it in on the new one.', opts, { cancel: opts.length - 1 });
  const pick = opts[k];
  if (pick === 'Send this island to another profile') {
    let raw = null; try { raw = localStorage.getItem(SAVE_KEY); } catch (e) { }
    if (!raw) { sfx('error'); await say('', 'There is no saved island on this profile to send.'); return; }
    const r = await moveWait('Packing up your island...', moveSend(raw));
    if (r.err) { console.warn('move send', r.err); sfx('error'); await say('', 'Hmm, the island could not be sent. Check the internet connection and try again.'); return; }
    await moveShowCode(r.out);
  } else if (pick === 'Bring an island here') {
    if (has) {
      const c = await choose('', 'This profile already has an island. Bringing one here replaces it. (The old one is kept as a backup.)', ['Replace it', 'Never mind'], { cancel: 1 });
      if (c !== 0) return;
    }
    const typedCode = await nameKeyboard('', { title: 'Type the island code', max: MOVE_LEN, upper: true });
    if (!typedCode) return;
    const code = moveCodeClean(typedCode);
    if (code.length !== MOVE_LEN) { sfx('error'); await say('', 'The island code has ' + MOVE_LEN + ' letters. Try typing it again.'); return; }
    const r = await moveWait('Looking for your island...', moveGet(code));
    if (r.err) { console.warn('move get', r.err); sfx('error'); await say('', 'Hmm, could not reach the internet. Check the connection and try again.'); return; }
    if (!r.out) { sfx('error'); await say('', 'No island was found for ' + moveCodeShow(code) + '. Check the letters, or send it again from the other profile (codes last 12 hours).'); return; }
    let s = null; try { s = JSON.parse(r.out); } catch (e) { }
    if (!s || !s.name || !s.inv) { sfx('error'); await say('', 'That island could not be opened. Try sending it again.'); return; }
    try {
      const old = localStorage.getItem(SAVE_KEY); if (old) localStorage.setItem(SAVE_KEY + '-backup', old);
      localStorage.setItem(SAVE_KEY, r.out);
    } catch (e) { sfx('error'); await say('', 'Hmm, the island could not be saved on this device.'); return; }
    sfx('festival'); TITLE.sel = 0;
    await say('', s.name + '\'s island has arrived! Choose Continue to play.');
  }
}
