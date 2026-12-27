// Small inline window showing a live page under the firmware box.
// Default link is baked in, so it shows in ANY browser with no setup.
// A link saved on /g2all/ (this device) overrides the default.
(function () {
  var KEY = 'g2all_link';
  var DEFAULT_LINK = 'https://gamerhack.github.io/g2all/index.html';
  var script = document.currentScript;
  var logoUrl = script ? script.src.replace(/g2all\/window\.js.*$/, 'logo.jpg') : 'logo.jpg';
  var box = null, frame = null;

  function load() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function save(v) {
    try {
      if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY);
      return load() === v;
    } catch (e) { return false; }
  }
  // http/https only; a link typed without a scheme gets https
  function clean(v) {
    v = v.replace(/^\s+|\s+$/g, '');
    if (v && !/^[a-z][a-z0-9+.\-]*:\/\//i.test(v)) v = 'https://' + v;
    return /^https?:\/\/[^\s\/?#]+\.[^\s]+$/i.test(v) ? v : '';
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function close() { if (box) { box.parentNode.removeChild(box); box = frame = null; } }

  // Mirror the full page into the small box (scaled to fit, centered),
  // so the whole live page shows — logo in the middle stays in the middle.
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

  function open(link) {
    close();
    box = el('div'); box.id = 'g2win'; box.dir = 'ltr';
    if (/^http:/i.test(link) && location.protocol === 'https:') {
      // Browsers refuse http pages inside an https page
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
      box.appendChild(mark);
    }
    var fw = document.getElementById('fwUnknown');
    fw = fw ? fw.parentNode : null;
    if (fw && fw.parentNode) fw.parentNode.insertBefore(box, fw.nextSibling);
    else document.body.appendChild(box);
    fit();
  }

  var css = '#g2win{position:relative;width:100%;max-width:520px;height:60vh;max-height:460px;min-height:300px;' +
    'margin:24px auto 0;background:#0b0b10;border:1px solid #6a4bb0;border-radius:12px;overflow:hidden}' +
    '#g2win iframe{position:absolute;top:0;left:0;border:0;background:#fff;-webkit-transform-origin:0 0;transform-origin:0 0}' +
    '#g2win .g2logo{position:absolute;top:8px;left:50%;transform:translateX(-50%);height:40px;width:auto;max-width:55%;opacity:.8;pointer-events:none;z-index:2;filter:drop-shadow(0 2px 6px rgba(0,0,0,.6))}' +
    '#g2win.g2msg{height:auto;min-height:0;padding:22px 16px;text-align:center;color:#fff;font-size:17px}' +
    '#g2win.g2msg a{display:inline-block;margin-top:12px;color:#fff;background:#6b3fd1;border-radius:8px;padding:10px 20px;text-decoration:none;font-weight:bold}';

  function start(link) {
    if (!document.getElementById('g2css')) {
      var s = el('style', '', css); s.id = 'g2css';
      document.head.appendChild(s);
    }
    open(link);
  }
  function show() { start(clean(load()) || DEFAULT_LINK); }

  window.G2 = { load: load, save: save, clean: clean, open: start, show: show, close: close, DEFAULT: DEFAULT_LINK };
  show();
})();
