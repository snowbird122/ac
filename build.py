# Builds index.html from src/*.js (single self-contained page).
import glob, os
ROOT = os.path.dirname(os.path.abspath(__file__))

def fnv(s):
    h = 0x811c9dc5
    for ch in s.encode('utf-8'):
        h ^= ch; h = (h * 0x01000193) & 0xffffffff
    return h

PASS_HASH = fnv('acfun')
parts = []
for f in sorted(glob.glob(os.path.join(ROOT, 'src', '*.js'))):
    parts.append('// ---- ' + os.path.basename(f) + ' ----\n' + open(f, encoding='utf-8').read())
js = '\n'.join(parts)
assert '</script>' not in js

LOCK = r"""
(function () {
  var HASH = %d, KEY = 'acorncove-pass';
  function fnv(s) { var h = 0x811c9dc5; var b = unescape(encodeURIComponent(s)); for (var i = 0; i < b.length; i++) { h ^= b.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  var ok = false; try { ok = localStorage.getItem(KEY) === String(HASH); } catch (e) {}
  if (ok) return;
  window.__locked = true;
  var box = document.getElementById('lock'); box.style.display = 'flex';
  var inp = document.getElementById('lockin'), msg = document.getElementById('lockmsg');
  setTimeout(function () { inp.focus(); }, 50);
  function tryIt() {
    if (fnv(inp.value.trim().toLowerCase()) === HASH) {
      try { localStorage.setItem(KEY, String(HASH)); } catch (e) {}
      box.style.display = 'none'; window.__locked = false; if (window.__onUnlock) window.__onUnlock();
    } else { msg.textContent = 'Not quite! Try again.'; inp.value = ''; inp.focus(); }
  }
  document.getElementById('lockgo').onclick = tryIt;
  inp.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Enter') tryIt(); });
})();
""" % PASS_HASH

HTML = """<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Acorn Cove</title>
<style>
html,body{margin:0;height:100%%;background:#1b140c;overflow:hidden}
body{display:flex;align-items:center;justify-content:center}
canvas{display:block;image-rendering:auto}
#lock{position:fixed;inset:0;display:none;align-items:center;justify-content:center;flex-direction:column;background:radial-gradient(#ffe6a8,#e89a4a);font-family:'Trebuchet MS',Verdana,sans-serif;color:#4a3018;z-index:5}
#lock h1{font-size:96px;margin:0 0 10px;color:#fff;text-shadow:0 6px 0 #8a5a30,0 0 30px rgba(0,0,0,.2)}
#lock p{font-size:34px;margin:8px}
#lock input{font-size:48px;padding:14px 28px;border-radius:40px;border:6px solid #8a5a30;text-align:center;width:420px;outline:none}
#lock button{font-size:44px;padding:12px 48px;margin-top:24px;border-radius:40px;border:6px solid #2a6a2a;background:#5ac05a;color:#fff;font-weight:bold}
#lockmsg{min-height:44px;color:#a03020}
</style></head>
<body>
<canvas id="game" width="1920" height="1080"></canvas>
<div id="lock"><h1>Acorn Cove</h1><p>Type the password to visit the island</p><input id="lockin" type="password" autocomplete="off"><button id="lockgo">Go!</button><p id="lockmsg"></p></div>
<script>%s</script>
<script>%s</script>
</body></html>
"""
out = HTML % (LOCK, js)
open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8', newline='\n').write(out)
open(os.path.join(ROOT, '.nojekyll'), 'w').close()
print('built index.html', len(out), 'bytes,', js.count('\n'), 'lines of game code')
