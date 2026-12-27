// Control panel: saves to the repo through the GitHub API with the owner's own key.
// The key stays in this browser only and is sent only to api.github.com.
(function () {
  const API = 'https://api.github.com/repos/bebomc4-rgb/hero', KEY = 'hero_admin_key';
  const GOLD = '#e0ad2b', PURPLE = '#6b3fd1';
  const $ = id => document.getElementById(id);
  let token = '', cfg = {}, hackLink = '', logo = null;

  const FORM = `
  <section><h2>زر فعل الهاك</h2>
    <label><input type="checkbox" id="hackShow">ظاهر بالموقع</label>
    <label>اسم الزر<input id="hackText" maxlength="60"></label>
    <label>الرابط<input id="hackLink" class="ltr" inputmode="url" autocomplete="off" spellcheck="false"></label>
    <label>اللون <input type="color" id="hackColor"></label></section>
  <section><h2>النافذة</h2>
    <label><input type="checkbox" id="winShow">ظاهرة بالموقع</label>
    <label>رابط النافذة<input id="winLink" class="ltr" inputmode="url" autocomplete="off" spellcheck="false"></label>
    <label>شفافية اللوغو فوق النافذة: <b id="clearVal"></b><input type="range" id="logoClear" min="0" max="100"></label>
    <small>0% اللوغو مغطّي كل شي، 100% اللوغو مخفي.</small>
    <div id="demo">محتوى النافذة<img id="demoLogo" alt="" src="../logo.jpg"></div></section>
  <section><h2>زر تم التهكير</h2>
    <label><input type="checkbox" id="doneShow">ظاهر بالموقع</label>
    <label>اسم الزر<input id="doneText" maxlength="60"></label>
    <label>اللون <input type="color" id="doneColor"></label>
    <label>جملة شاشة النجاح<input id="okTitle" maxlength="80"></label></section>
  <section><h2>معلومات المحل</h2>
    <label>العنوان<input id="address" maxlength="120"></label>
    <label>رقم الواتساب<input id="phone" class="ltr" inputmode="tel" maxlength="20"></label>
    <label>تغيير اللوغو<input type="file" id="logoFile" accept="image/*"></label></section>
  <section><h2>الإصدارات المدعومة</h2>
    <label>كل إصدار بسطر<textarea id="versions" class="ltr" rows="8"></textarea></label>
    <small>مثال: 5.05 أو 7.00 - 8.52</small>
    <label>الملاحظة تحتها<textarea id="note" rows="3"></textarea></label></section>
  <a class="btn second" href="../" target="_blank" rel="noopener">فتح الموقع</a>
  <button class="second" type="button" id="out">خروج</button>`;

  const say = (t, c) => { $('msg').textContent = t; $('msg').className = c || ''; };
  const enc = s => { let b = ''; new TextEncoder().encode(s).forEach(x => b += String.fromCharCode(x)); return btoa(b); };
  const dec = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
  const norm = v => { v = v.trim(); if (v && !/^[a-z][a-z0-9+.\-]*:/i.test(v)) v = 'https://' + v; return v; };
  const good = v => /^https?:\/\/[^\s\/?#]+\.[^\s]+$/i.test(v);

  async function api(path, opt) {
    const r = await fetch(API + path, Object.assign({ cache: 'no-store', headers: {
      Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' } }, opt));
    if (!r.ok) { const e = new Error('HTTP ' + r.status); e.status = r.status; throw e; }
    return r.json();
  }
  const read = p => api('/contents/' + p + '?ref=main');
  // Always takes the file's newest version id right before writing
  async function write(path, b64) {
    let sha;
    try { sha = (await read(path)).sha; } catch (e) { if (e.status !== 404) throw e; }
    return api('/contents/' + path, { method: 'PUT', body: JSON.stringify(
      { message: 'Control panel: update ' + path, content: b64, sha, branch: 'main' }) });
  }
  function why(e) {
    if (e.status === 401) return 'GitHub رفض المفتاح: يا إما محذوف أو خلصت مدتو. اعمل واحد جديد.';
    if (e.status === 403 || e.status === 404) return 'المفتاح ما معو صلاحية على الريبو hero (Contents: Read and write).';
    if (e.status === 409) return 'صار تعديل تاني بنفس الوقت، اكبس حفظ مرة تانية.';
    return 'ما زبط الاتصال، جرّب مرة تانية.';
  }

  async function enter(t) {
    token = t;
    const repo = await api('');
    if (!repo.permissions || !repo.permissions.push) { const e = new Error('no push'); e.status = 403; throw e; }
    const [s, h] = await Promise.all([read('settings.json'), read('hack-link.txt')]);
    cfg = JSON.parse(dec(s.content));
    hackLink = dec(h.content).replace(/\ufeff/g, '').trim().split(/\s/)[0];
    $('login').hidden = true; $('panel').innerHTML = FORM; $('panel').hidden = $('bar').hidden = false;
    document.title = 'لوحة التحكم';
    fill();
  }
  function fill() {
    for (const k of ['hackText', 'winLink', 'doneText', 'okTitle', 'address', 'phone', 'note']) $(k).value = cfg[k] || '';
    for (const k of ['hackShow', 'winShow', 'doneShow']) $(k).checked = cfg[k] !== false;
    $('hackLink').value = hackLink;
    $('hackColor').value = cfg.hackColor || GOLD; $('doneColor').value = cfg.doneColor || PURPLE;
    $('logoClear').value = cfg.logoClear; $('versions').value = (cfg.versions || []).join('\n');
    const demo = () => { $('clearVal').textContent = $('logoClear').value + '%'; $('demoLogo').style.opacity = 1 - $('logoClear').value / 100; };
    $('logoClear').oninput = demo; demo();
    $('logoFile').onchange = pickLogo;
    $('out').onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); };
  }
  function pickLogo() {
    const f = $('logoFile').files[0]; logo = null;
    if (!f) return;
    const img = new Image(), url = URL.createObjectURL(f);
    img.onload = () => {
      const k = Math.min(1, 800 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const x = c.getContext('2d'); x.fillStyle = '#0b0b10'; x.fillRect(0, 0, c.width, c.height);
      x.drawImage(img, 0, 0, c.width, c.height);
      logo = c.toDataURL('image/jpeg', .9); $('demoLogo').src = logo; URL.revokeObjectURL(url);
    };
    img.onerror = () => { $('logoFile').value = ''; say('هالصورة ما انفتحت، جرّب صورة تانية.', 'bad'); };
    img.src = url;
  }

  // Returns the new settings, or throws a text to show
  function collect() {
    const n = Object.assign({}, cfg);
    for (const k of ['hackText', 'doneText', 'okTitle', 'address', 'phone', 'note']) {
      n[k] = $(k).value.trim(); if (!n[k]) throw 'في خانة فاضية، عبّيها قبل الحفظ.';
    }
    for (const k of ['hackShow', 'winShow', 'doneShow']) n[k] = $(k).checked;
    n.winLink = norm($('winLink').value);
    if (!good(n.winLink) || !/^https:/i.test(n.winLink)) throw 'رابط النافذة لازم يكون صحيح ويبلش بـ https';
    const c = (id, d) => $(id).value === d ? '' : $(id).value;
    n.hackColor = c('hackColor', GOLD); n.doneColor = c('doneColor', PURPLE);
    n.logoClear = +$('logoClear').value;
    n.versions = $('versions').value.split('\n').map(v => v.trim()).filter(Boolean).map(v => {
      const m = v.match(/^(\d+\.\d+)(?:\s*[-–—]\s*(\d+\.\d+))?$/);
      if (!m || (m[2] && +m[2] < +m[1])) throw 'هالإصدار مو مكتوب صح: ' + v;
      return m[2] ? m[1] + ' – ' + m[2] : m[1];
    });
    if (!n.versions.length) throw 'حط إصدار واحد على الأقل.';
    const link = norm($('hackLink').value);
    if (link && !good(link)) throw 'رابط زر فعل الهاك مو صحيح.';
    return { n, link };
  }
  async function save() {
    let d;
    try { d = collect(); } catch (t) { say(typeof t === 'string' ? t : 'في شي غلط بالخانات.', 'bad'); return; }
    const text = JSON.stringify(d.n, null, 2) + '\n', b = $('save');
    b.disabled = true; say('عم ينحفظ...');
    try {
      let changed = false;
      if (logo) { await write('logo.jpg', logo.split(',')[1]); logo = null; $('logoFile').value = ''; changed = true; }
      if (d.link !== hackLink) { await write('hack-link.txt', enc(d.link ? d.link + '\n' : '')); hackLink = d.link; changed = true; }
      if (JSON.stringify(d.n) !== JSON.stringify(cfg)) { await write('settings.json', enc(text)); cfg = d.n; changed = true; }
      if (!changed) { say('ما في شي تغيّر.'); return; }
      say('انحفظ ✅ عم ينتشر عالموقع، دقيقة تقريباً...', 'good');
      live(text, d.link);
    } catch (e) { say(why(e), 'bad'); } finally { b.disabled = false; }
  }
  let round = 0;
  async function live(text, link) {
    const me = ++round;
    const get = async f => { const r = await fetch('../' + f + '?t=' + Date.now(), { cache: 'no-store' }); return r.ok ? r.text() : null; };
    for (let i = 0; i < 40; i++) {
      await new Promise(r => setTimeout(r, 6000));
      if (me !== round) return;
      try {
        const [s, h] = await Promise.all([get('settings.json'), get('hack-link.txt')]);
        if (me !== round) return;
        if (s !== null && h !== null && JSON.stringify(JSON.parse(s)) === JSON.stringify(JSON.parse(text)) && h.trim() === link) {
          say('التعديل صار عالموقع ✅', 'good'); return;
        }
      } catch (e) {}
    }
    say('انحفظ، بس النشر تأخر. افتح الموقع بعد كم دقيقة.');
  }

  $('save').onclick = save;
  $('login').onsubmit = async e => {
    e.preventDefault();
    // Drop spaces, line breaks and hidden characters that come along when copying
    const raw = $('key').value.replace(/[^\x21-\x7e]/g, '');
    const t = (raw.match(/github_pat_[A-Za-z0-9_]+|gh[pousr]_[A-Za-z0-9]+/) || [''])[0];
    if (!t) { $('loginMsg').textContent = 'هاد مو المفتاح. المفتاح بيبلش بـ github_pat_ وبيطلع بعد ما تكبس Generate token.'; return; }
    if (/^github_pat_/.test(t) && t.length < 80) { $('loginMsg').textContent = 'المفتاح ناقص. انسخو كامل من زر النسخ يلي جنبو.'; return; }
    $('loginMsg').textContent = '...';
    try { await enter(t); try { localStorage.setItem(KEY, t); } catch (x) {} $('key').value = ''; }
    catch (x) { $('loginMsg').textContent = why(x); }
  };
  let old = ''; try { old = localStorage.getItem(KEY) || ''; } catch (e) {}
  if (old) enter(old).catch(e => { $('login').hidden = false; $('loginMsg').textContent = why(e); });
  else $('login').hidden = false;
})();
