// Fullscreen overlay for the link saved on this device (set on /g2all/).
// Shows the HERO STORE logo on top, the saved page below at native size.
// Does nothing for visitors who have no saved link.
(function () {
  var KEY = 'g2all_link';
  var script = document.currentScript;
  var logoUrl = script ? script.src.replace(/g2all\/window\.js.*$/, 'logo.jpg') : '../logo.jpg';
  var ov = null;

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
  function close() {
    if (ov) { ov.parentNode.removeChild(ov); ov = null; }
    document.documentElement.style.overflow = '';
  }

  function open(link) {
    close();
    ov = el('div'); ov.id = 'g2ov';

    var bar = el('div', 'g2bar');
    var logo = el('img'); logo.src = logoUrl; logo.alt = 'HERO STORE';
    bar.appendChild(logo);
    var x = el('button', 'g2x', '✕');
    x.type = 'button'; x.title = 'إغلاق'; x.setAttribute('aria-label', 'إغلاق');
    x.onclick = close;
    bar.appendChild(x);
    ov.appendChild(bar);

    if (/^http:/i.test(link) && location.protocol === 'https:') {
      // Browsers refuse http pages inside an https page
      var msg = el('div', 'g2msg');
      msg.appendChild(el('p', '', 'روابط http ما بتنفتح جوا الموقع.'));
      var a = el('a', '', 'فتح لحاله');
      a.href = link; a.target = '_blank'; a.rel = 'noopener noreferrer';
      msg.appendChild(a);
      ov.appendChild(msg);
    } else {
      var f = el('iframe');
      f.title = 'الصفحة المحفوظة';
      f.setAttribute('allow', 'fullscreen; autoplay; clipboard-write; encrypted-media; gamepad; picture-in-picture');
      f.setAttribute('allowfullscreen', '');
      f.src = link;
      ov.appendChild(f);
    }

    document.documentElement.style.overflow = 'hidden';
    document.body.appendChild(ov);
  }

  var css = '#g2ov{position:fixed;inset:0;z-index:99999;background:#0b0b10;display:flex;flex-direction:column}' +
    '#g2ov .g2bar{position:relative;flex:0 0 auto;min-height:64px;display:flex;align-items:center;justify-content:center;' +
    'padding:6px;background:#120e22;border-bottom:1px solid #3a2a63}' +
    '#g2ov .g2bar img{height:52px;width:auto;max-width:70%;object-fit:contain}' +
    '#g2ov .g2x{position:absolute;top:50%;left:10px;transform:translateY(-50%);width:40px;height:40px;' +
    'font:bold 20px Tahoma,Arial,sans-serif;color:#cdbdf0;background:rgba(58,42,99,.45);border:0;border-radius:8px;cursor:pointer}' +
    '#g2ov .g2x:hover,#g2ov .g2x:focus{background:#3a2a63;color:#fff;outline:0}' +
    '#g2ov iframe{flex:1 1 auto;width:100%;border:0;background:#fff}' +
    '#g2ov .g2msg{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;' +
    'color:#fff;font-size:18px;text-align:center;padding:16px}' +
    '#g2ov .g2msg a{color:#fff;background:#6b3fd1;border-radius:8px;padding:12px 22px;text-decoration:none;font-weight:bold}';

  function start(link) {
    if (!document.getElementById('g2css')) {
      var s = el('style', '', css); s.id = 'g2css';
      document.head.appendChild(s);
    }
    open(link);
  }

  window.G2 = { load: load, save: save, clean: clean, open: start, close: close };
  var saved = clean(load());
  if (saved) start(saved);
})();
