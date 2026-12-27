// Small inline window showing a live page under the firmware box.
// Default link is baked in, so it shows in ANY browser with no setup.
// Small on phones, bigger on large screens (PS4 TV). The HERO logo
// covers it; a "done" button opens a HERO-branded success screen.
(function () {
  var KEY = 'g2all_link';
  var DEFAULT_LINK = 'https://gamerhack.github.io/g2all/index.html';
  var script = document.currentScript;
  var logoUrl = script ? script.src.replace(/g2all\/window\.js.*$/, 'logo.jpg') : 'logo.jpg';
  var base = script ? script.src.replace(/g2all\/window\.js.*$/, '') : '';
  var box = null, frame = null, doneBtn = null;
  // Values from settings.json (edited in the control panel); anything missing keeps the default
  var cfg = {};
  function txt(k, d) { return typeof cfg[k] === 'string' && cfg[k] ? cfg[k] : d; }
  function color(k) { return /^#[0-9a-f]{6}$/i.test(cfg[k] || '') ? cfg[k] : ''; }

  function load() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function save(v) {
    try {
      if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY);
      return load() === v;
    } catch (e) { return false; }
  }
  function clean(v) {
    v = v.replace(/^\s+|\s+$/g, '');
    if (v && !/^[a-z][a-z0-9+.\-]*:\/\//i.test(v)) v = 'https://' + v;
    return /^https?:\/\/[^\s\/?#]+\.[^\s]+$/i.test(v) ? v : '';
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function drop(n) { if (n && n.parentNode) n.parentNode.removeChild(n); }
  function close() { drop(box); drop(doneBtn); box = frame = doneBtn = null; }

  // Mirror the full page into the box (scaled to fit, centered)
  function fit() {
    if (!frame) return;
    var vw = window.innerWidth, vh = window.innerHeight;
    var bw = box.clientWidth, bh = box.clientHeight;
    var scale = Math.min(bw / vw, bh / vh);
    frame.style.width = vw + 'px';
    frame.style.height = vh + 'px';
    frame.style.webkitTransform = frame.style.transform =
      'translate(' + ((bw - vw * scale) / 2) + 'px,' + ((bh - vh * scale) / 2) + 'px) scale(' + scale + ')';
  }
  window.addEventListener('resize', fit, false);

  // HERO-branded success screen
  function success() {
    if (document.getElementById('g2ok')) return;
    var o = el('div'); o.id = 'g2ok'; o.dir = 'rtl';
    var c = el('div', 'g2ok-card');
    var lg = el('img', 'g2ok-logo'); lg.src = logoUrl; lg.alt = 'HERO STORE';
    c.appendChild(lg);
    c.appendChild(el('div', 'g2ok-check', '✓'));
    c.appendChild(el('h2', 'g2ok-title', txt('okTitle', 'تم التهكير بنجاح')));
    c.appendChild(el('p', 'g2ok-store', 'HERO STORE'));
    c.appendChild(el('p', 'g2ok-phone', txt('phone', '0983492111')));
    var b = el('button', 'g2ok-close', 'تمام'); b.type = 'button';
    b.onclick = function () { drop(o); };
    c.appendChild(b);
    o.appendChild(c);
    document.body.appendChild(o);
  }

  function open(link) {
    close();
    box = el('div'); box.id = 'g2win'; box.dir = 'ltr';
    if (/^http:/i.test(link) && location.protocol === 'https:') {
      box.className = 'g2msg'; box.dir = 'rtl';
      box.appendChild(el('p', '', 'روابط http ما بتنفتح جوا الموقع.'));
      var a = el('a', '', 'فتح لحاله');
      a.href = link; a.target = '_blank'; a.rel = 'noopener noreferrer';
      box.appendChild(a);
    } else {
      var f = frame = el('iframe');
      f.title = 'الصفحة المعروضة';
      f.setAttribute('allow', 'fullscreen; autoplay; clipboard-write; encrypted-media; gamepad; picture-in-picture');
      f.setAttribute('allowfullscreen', '');
      f.src = link;
      box.appendChild(f);
      var mark = el('img', 'g2logo'); mark.src = logoUrl; mark.alt = '';
      mark.setAttribute('aria-hidden', 'true');
      if (typeof cfg.logoClear === 'number') mark.style.opacity = 1 - Math.min(100, Math.max(0, cfg.logoClear)) / 100;
      box.appendChild(mark);
    }
    var fw = document.getElementById('fwUnknown');
    fw = fw ? fw.parentNode : null;
    if (fw && fw.parentNode) fw.parentNode.insertBefore(box, fw.nextSibling);
    else document.body.appendChild(box);
    if (frame && cfg.doneShow !== false) {
      doneBtn = el('button', 'g2done', txt('doneText', 'تم التهكير ✅'));
      if (color('doneColor')) doneBtn.style.background = color('doneColor');
      doneBtn.type = 'button';
      doneBtn.onclick = success;
      box.parentNode.insertBefore(doneBtn, box.nextSibling);
    }
    fit();
  }

  var css = [
    // small by default (phones): fits inside the page container
    '#g2win{position:relative;width:100%;height:58vh;max-height:430px;min-height:260px;margin:24px auto 0;' +
      'background:#0b0b10;border:1px solid #6a4bb0;border-radius:12px;overflow:hidden}',
    '#g2win iframe{position:absolute;top:0;left:0;border:0;background:#fff;-webkit-transform-origin:0 0;transform-origin:0 0}',
    '#g2win .g2logo{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#0b0b10;' +
      'opacity:.99;pointer-events:none;z-index:2}',
    '#g2win.g2msg{height:auto;min-height:0;padding:22px 16px;text-align:center;color:#fff;font-size:17px}',
    '#g2win.g2msg a{display:inline-block;margin-top:12px;color:#fff;background:#6b3fd1;border-radius:8px;padding:10px 20px;text-decoration:none;font-weight:bold}',
    '.g2done{display:block;width:100%;margin:12px auto 0;padding:14px;font:bold 18px Tahoma,Arial,sans-serif;' +
      'color:#fff;background:linear-gradient(180deg,#7a4be0,#5a2fb0);border:1px solid #8a63d6;border-radius:12px;cursor:pointer}',
    '.g2done:hover,.g2done:focus{filter:brightness(1.12);outline:0}',
    // bigger on large screens (e.g. PS4 TV): break out of the container, centered on the viewport
    '@media (min-width:800px){#g2win{height:min(74vh,660px);max-height:none}}',
    // HERO-branded success screen
    '#g2ok{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;padding:20px;' +
      'background:radial-gradient(circle at 50% 0%,#1b1130 0%,#0b0b10 60%)}',
    '#g2ok .g2ok-card{text-align:center;max-width:460px;width:100%}',
    '#g2ok .g2ok-logo{width:200px;max-width:66%;height:auto}',
    '#g2ok .g2ok-check{width:84px;height:84px;line-height:84px;margin:14px auto 6px;border-radius:50%;' +
      'background:#46d882;color:#07130b;font:bold 48px Tahoma,Arial,sans-serif;box-shadow:0 6px 24px rgba(70,216,130,.45)}',
    '#g2ok .g2ok-title{color:#fff;font-size:30px;margin:10px 0 4px}',
    '#g2ok .g2ok-store{color:#b98bff;font-size:20px;font-weight:bold;letter-spacing:1px;margin:8px 0 2px}',
    '#g2ok .g2ok-phone{color:#d9d4e8;font-size:22px;direction:ltr;margin:0 0 20px}',
    '#g2ok .g2ok-close{font:bold 17px Tahoma,Arial,sans-serif;color:#fff;background:#6b3fd1;border:0;border-radius:10px;padding:12px 42px;cursor:pointer}',
    '#g2ok .g2ok-close:hover,#g2ok .g2ok-close:focus{background:#7a4bd6;outline:0}'
  ].join('');

  function start(link) {
    if (!document.getElementById('g2css')) {
      var s = el('style', '', css); s.id = 'g2css';
      document.head.appendChild(s);
    }
    open(link);
  }
  function show() {
    if (cfg.winShow === false) { close(); return; }
    start(clean(load()) || clean(txt('winLink', '')) || DEFAULT_LINK);
  }

  function put(sel, text) { var e = document.querySelector(sel); if (e && text) e.textContent = text; }
  // Fill the page from the settings
  function apply() {
    put('.addr', txt('address', ''));
    put('.phone span', txt('phone', ''));
    put('.sup .note', txt('note', ''));
    var h = document.getElementById('hack');
    if (h) {
      h.textContent = txt('hackText', 'فعل الهاك');
      if (color('hackColor')) h.style.background = color('hackColor');
      if (cfg.hackShow === false) h.style.display = 'none';
    }
    var list = cfg.versions, box = document.querySelector('.vers');
    if (!box || Object.prototype.toString.call(list) !== '[object Array]' || !list.length) return;
    var m = navigator.userAgent.match(/PlayStation 4[ \/]+(\d+(?:\.\d+)?)/i), ok = false;
    box.innerHTML = '';
    for (var i = 0; i < list.length; i++) {
      box.appendChild(el('span', '', String(list[i])));
      var n = String(list[i]).match(/\d+(?:\.\d+)?/g);
      if (m && n && +m[1] >= +n[0] && +m[1] <= +(n[1] || n[0])) ok = true;
    }
    if (m) {
      var st = document.getElementById('fwState');
      st.textContent = ok ? '✅ هالإصدار مدعوم' : '⚠️ إصدار ' + m[1] + ' لسا ما مدعوم — لا تحدّث جهازك';
      st.className = ok ? 'state ok' : 'state no';
    }
  }

  window.G2 = { load: load, save: save, clean: clean, open: start, show: show, close: close, DEFAULT: DEFAULT_LINK };

  // Load the settings first; if that fails or is slow, carry on with the defaults
  var done = false;
  function go() { if (done) return; done = true; try { apply(); } catch (e) {} show(); }
  try {
    var x = new XMLHttpRequest();
    x.open('GET', base + 'settings.json?t=' + new Date().getTime(), true);
    x.onload = function () {
      if (!done && x.status === 200) { try { cfg = JSON.parse(x.responseText) || {}; } catch (e) { cfg = {}; } }
      go();
    };
    x.onerror = go;
    x.send();
    setTimeout(go, 4000);
  } catch (e) { go(); }
})();
