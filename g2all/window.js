// Window under the firmware box, for the link saved on this device (set on /g2all/).
// Does nothing for visitors who have no saved link.
(function () {
  var KEY = 'g2all_link';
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
  function openAlone(link) {
    window.open(link, '_blank', 'noopener,noreferrer,width=480,height=720');
  }

  // Lay the page out at full-screen size, then shrink it to fit the box,
  // so everything sits where it does when the link is opened on its own
  function fit() {
    if (!frame) return;
    var w = box.clientWidth, sw = window.innerWidth, sh = window.innerHeight;
    var h = Math.round(Math.max(300, Math.min(560, w * sh / sw)));
    var scale = Math.min(1, w / Math.min(1280, sw));
    box.style.height = h + 'px';
    frame.style.width = w / scale + 'px';
    frame.style.height = h / scale + 'px';
    frame.style.webkitTransform = frame.style.transform = 'scale(' + scale + ')';
  }
  window.addEventListener('resize', fit, false);

  function open(link) {
    close();
    box = el('div'); box.id = 'g2win'; box.dir = 'ltr';
    if (/^http:/i.test(link) && location.protocol === 'https:') {
      // Browsers refuse http pages inside an https page
      var msg = el('div', 'g2-msg');
      msg.dir = 'rtl';
      msg.appendChild(el('p', '', 'روابط http ما بتنفتح جوا الموقع.'));
      var b = el('button', '', 'فتح لحاله');
      b.type = 'button';
      b.onclick = function () { openAlone(link); };
      msg.appendChild(b);
      box.appendChild(msg);
    } else {
      var f = frame = el('iframe');
      f.title = 'الصفحة المحفوظة';
      f.setAttribute('allow', 'fullscreen; autoplay; clipboard-write; encrypted-media; gamepad; picture-in-picture');
      f.setAttribute('allowfullscreen', '');
      f.src = link;
      box.appendChild(f);
    }
    var fw = document.getElementById('fwUnknown').parentNode;
    fw.parentNode.insertBefore(box, fw.nextSibling);

    fit();
  }

  var css = '#g2win{position:relative;width:100%;margin:24px auto 0;background:#0b0b10;border:1px solid #6a4bb0;border-radius:12px;overflow:hidden}' +
    '#g2win iframe{position:absolute;top:0;left:0;border:0;background:#fff;-webkit-transform-origin:0 0;transform-origin:0 0}' +
    '#g2win .g2-msg{padding:24px 16px;font-size:17px}' +
    '#g2win button{font:bold 17px Tahoma,Arial,sans-serif;color:#fff;background:#6b3fd1;border:0;border-radius:8px;padding:10px 20px;cursor:pointer}';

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
