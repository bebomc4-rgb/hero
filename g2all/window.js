// Floating window for the link saved on this device (set on /g2all/).
// Does nothing for visitors who have no saved link.
(function () {
  var KEY = 'g2all_link';
  var script = document.currentScript;
  var setupUrl = script ? script.src.replace(/window\.js.*$/, 'index.html') : 'index.html';
  var box = null;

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
  function button(text, label, fn) {
    var b = el('button', '', text);
    b.type = 'button'; b.title = label; b.setAttribute('aria-label', label);
    b.onclick = fn;
    return b;
  }
  function close() { if (box) { box.parentNode.removeChild(box); box = null; } }
  function openAlone(link) {
    window.open(link, '_blank', 'noopener,noreferrer,width=480,height=720');
  }

  // Follow the mouse or finger until release
  function track(handle, start) {
    function begin(e) {
      if (e.target.tagName === 'BUTTON' || (e.type === 'mousedown' && e.button)) return;
      var p = e.touches ? e.touches[0] : e, x = p.clientX, y = p.clientY;
      var move = start(), t = !!e.touches;
      e.preventDefault();
      box.classList.add('g2-moving');
      function on(ev) {
        var q = ev.touches ? ev.touches[0] : ev;
        ev.preventDefault();
        move(q.clientX - x, q.clientY - y);
      }
      function off() {
        document.removeEventListener(t ? 'touchmove' : 'mousemove', on, false);
        document.removeEventListener(t ? 'touchend' : 'mouseup', off, false);
        document.removeEventListener('touchcancel', off, false);
        if (box) box.classList.remove('g2-moving');
      }
      document.addEventListener(t ? 'touchmove' : 'mousemove', on, t ? { passive: false } : false);
      document.addEventListener(t ? 'touchend' : 'mouseup', off, false);
      document.addEventListener('touchcancel', off, false);
    }
    handle.addEventListener('mousedown', begin, false);
    handle.addEventListener('touchstart', begin, { passive: false });
  }
  function place(left, top) {
    var maxL = Math.max(0, window.innerWidth - box.offsetWidth);
    var maxT = Math.max(0, window.innerHeight - box.offsetHeight);
    box.style.left = Math.min(maxL, Math.max(0, left)) + 'px';
    box.style.top = Math.min(maxT, Math.max(0, top)) + 'px';
  }

  function open(link) {
    close();
    box = el('div'); box.id = 'g2win'; box.dir = 'ltr';
    var bar = el('div', 'g2-bar');
    bar.appendChild(el('span', '', 'HERO STORE'));
    bar.appendChild(button('✎', 'تغيير الرابط', function () { location.href = setupUrl; }));
    bar.appendChild(button('↗', 'فتح لحاله', function () { openAlone(link); }));
    bar.appendChild(button('–', 'تصغير', function () {
      box.classList.remove('g2-max'); box.classList.toggle('g2-min');
      place(box.offsetLeft, box.offsetTop);
    }));
    bar.appendChild(button('□', 'تكبير', function () {
      box.classList.remove('g2-min'); box.classList.toggle('g2-max');
    }));
    bar.appendChild(button('✕', 'إغلاق', close));
    box.appendChild(bar);

    if (/^http:/i.test(link) && location.protocol === 'https:') {
      // Browsers refuse http pages inside an https page
      var msg = el('div', 'g2-body g2-msg');
      msg.dir = 'rtl';
      msg.appendChild(el('p', '', 'روابط http ما بتنفتح جوا الموقع.'));
      msg.appendChild(button('فتح لحاله', 'فتح لحاله', function () { openAlone(link); }));
      box.appendChild(msg);
    } else {
      var f = el('iframe', 'g2-body');
      f.title = 'الصفحة المحفوظة';
      f.setAttribute('allow', 'fullscreen; autoplay; clipboard-write; encrypted-media; gamepad; picture-in-picture');
      f.setAttribute('allowfullscreen', '');
      f.src = link;
      box.appendChild(f);
    }
    var grip = el('div', 'g2-grip');
    box.appendChild(grip);
    document.body.appendChild(box);
    place(12, window.innerHeight - box.offsetHeight - 12);

    track(bar, function () {
      var l = box.offsetLeft, t = box.offsetTop;
      return function (dx, dy) { if (!box.classList.contains('g2-max')) place(l + dx, t + dy); };
    });
    track(grip, function () {
      var w = box.offsetWidth, h = box.offsetHeight;
      return function (dx, dy) {
        box.style.width = Math.max(260, Math.min(window.innerWidth - box.offsetLeft, w + dx)) + 'px';
        box.style.height = Math.max(200, Math.min(window.innerHeight - box.offsetTop, h + dy)) + 'px';
      };
    });
  }
  window.addEventListener('resize', function () { if (box) place(box.offsetLeft, box.offsetTop); }, false);

  var css = '#g2win{position:fixed;z-index:9999;width:380px;height:520px;height:min(520px,60vh);max-width:calc(100% - 24px);max-height:calc(100% - 24px);' +
    'background:#120e22;border:1px solid #6a4bb0;border-radius:12px;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,.6)}' +
    '#g2win .g2-bar{position:absolute;top:0;left:0;right:0;height:44px;display:flex;align-items:center;padding:0 4px 0 12px;cursor:move;user-select:none;-webkit-user-select:none}' +
    '#g2win .g2-bar span{flex:1;text-align:left;font-size:14px;font-weight:bold;color:#c9a8ff;white-space:nowrap;overflow:hidden}' +
    '#g2win button{font:bold 17px Tahoma,Arial,sans-serif;color:#fff;background:transparent;border:0;border-radius:8px;width:40px;height:40px;padding:0;margin:0;cursor:pointer}' +
    '#g2win button:hover,#g2win button:focus{background:#3a2a63;outline:0}' +
    '#g2win .g2-body{position:absolute;top:44px;left:0;width:100%;height:calc(100% - 44px);border:0;background:#fff}' +
    '#g2win .g2-msg{background:#0b0b10;color:#fff;padding:24px 16px;font-size:17px}' +
    '#g2win .g2-msg button{width:auto;padding:0 20px;background:#6b3fd1}' +
    '#g2win .g2-grip{position:absolute;right:0;bottom:0;width:26px;height:26px;cursor:nwse-resize;touch-action:none;' +
    'background:linear-gradient(135deg,transparent 50%,#6b3fd1 50%)}' +
    '#g2win.g2-min{height:46px!important;width:290px!important}#g2win.g2-min .g2-body,#g2win.g2-min .g2-grip,#g2win.g2-max .g2-grip{display:none}' +
    '#g2win.g2-max{top:0!important;left:0!important;width:100%!important;height:100%!important;max-width:none;max-height:none;border-radius:0}' +
    '#g2win.g2-moving .g2-body{pointer-events:none}';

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
