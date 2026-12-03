/* ============================================================================
   YABC LESSON KIT  v1.1  —  Mr. Cruz · The Lehman YABC
   One shared file. Every lesson loads it with

       <script src="/lesson-kit/yabc-lesson.js"></script>

   (the site itself loads it too, so markdown lessons with checkpoints use
   the very same code). It gives a lesson four things:

     1. A clock.   YABC.start(name) when the student begins. The kit records
                   wall-clock time and "active" time (tab visible).
     2. A log.     YABC.log(type, data) for anything worth remembering —
                   answers, hints, retries. Ends up inside the result file.
     3. A result.  YABC.endScreen(el, {...scores}) renders the standard result
                   card: name, score, time taken, badge code, and a button
                   that downloads the encrypted result file the student
                   submits in Google Classroom.
     4. Saves.     (v1.1) YABC.saveable({ get, set }) tells the kit how to
                   snapshot and restore the lesson's own state. The kit then
                   offers save files (.yabcsave) and save codes the student
                   brings back to the lesson — on any device — plus an
                   autosave in this browser, and two ready-made cards:
                   YABC.resumeUI(el) for the start screen and YABC.saveUI(el)
                   for the work screen. The clock and the log continue across
                   sessions, and every resume is recorded in the result file.

   The result file is encrypted with the teacher's PUBLIC key below (RSA-OAEP
   wrapping an AES-256-GCM key). It can only be opened with the matching
   private key, on the site's /lessons/verify page. Students can't read or
   edit it, and any edit makes it fail to open.

   A save file is different: the lesson itself has to open it again, so its
   AES key is wrapped twice — once with a key derived from the student's name
   and the lesson id (the lesson can re-derive it) and once with the teacher's
   public key (so saves open on /lessons/verify too: a student who didn't
   finish can turn in the save and the teacher sees how far they got).
   Encryption keeps a save from being casually read or edited; it can't stop
   a determined student with the console — the same limit the result file has.

   API (all on window.YABC):
     YABC.lesson({ id, title, version, course, possible })   once, at load
     YABC.start(name)                                        when work begins
     YABC.log(type, data)                                    any time
     YABC.elapsed()   -> { seconds, activeSeconds }
     YABC.finish({ earned, possible, sections, tier, extra }) -> Promise<result>
     YABC.endScreen(el, { earned, possible, sections, tier, extra, note })
                      -> Promise<result>   (calls finish, renders the card)
     YABC.download()  / YABC.copyCode()                      after finish
     YABC.reset()                                            forget the session

     YABC.saveable({ get, set, summary, detail, autosave })  once, at load
        get()        -> plain JSON-able object: the lesson's state
        set(state)   -> restore it and show the work screen
        summary()    -> optional { earned, possible, label } shown on verify
        detail()     -> optional { sections, extra } — same shapes as finish(),
                        so the verify page can show a save's work like a result
        autosave     -> true: keep the latest save in this browser too (written
                        1.5 s after each YABC.log or YABC.changed(), and right
                        away when the tab is hidden or closed)
     YABC.changed()       something worth saving changed without a log entry
                          (typing in a text box) — schedules the autosave
     YABC.save()          -> Promise<{ id, filename, text }>   seal a save
     YABC.downloadSave()  / YABC.copySave()                    after save()
     YABC.restore(textOrEnvelope) -> Promise<info>   open a save, call set()
     YABC.localSaves()    -> [{ id, student, savedAt, text }] kept in this browser for
                             this lesson, newest first (one per student, so classmates
                             sharing a computer don't overwrite each other)
     YABC.localSave(name?) -> the newest one (or that student's), or null
     YABC.resumeLocal(name?) -> Promise<info>
     YABC.clearLocalSave(name?)   (default: the current student)
     YABC.resumeUI(el, { onResume })   render the "pick up where you left off" card
     YABC.saveUI(el)                   render the "save and continue later" card
   ========================================================================== */
(function () {
  'use strict';
  var KIT = '1.1';
  var SITE = 'Mr. Cruz · The Lehman YABC';
  var SAVE_SALT = 'yabc-lehman-save-v1';   // part of the student-side key derivation

  /* Mr. Cruz's public key. If the pair is ever regenerated on
     /lessons/verify, replace this whole object — and keep the private key
     out of the repo (it is in .gitignore). */
  var PUBLIC_KEY = {"kty":"RSA","n":"s4JjHoL0FrSnZlbgvoqNsSw04pa7EuSYNVRxPRU8hhAQ-UuLB5zJSkkbom4bKwno5Py9XaMaSKU-NUY2KXLT9NI7IMfXmV6vUvBKqyCQ_yg_fnaV1JGRCf7FKwElKC6tZQgQeCzFzpJgZLoesy_eWz4ZrDTkJUBOe-338U9uBqLY4qwHIXp5WUIPDIpxeyYHmnrH1-nHUj6HrPEiEJDYBsp-gpBuvuhgkt31tEoB1CvmdpvYL-OZXl3h6uVe0gR1XBp7YlNqidYrL0DvDM7aLbjBwiZjiPpRRqWtcmXs_dVEDYli6EmOQi9awKKjgNgCOkrWF-QFpz78_6VIuCCo7Q","e":"AQAB","alg":"RSA-OAEP-256","ext":true};

  var cfg = null;      // lesson config
  var ses = null;      // current session
  var ticker = null;   // active-time interval
  var result = null;   // { badge, filename, text, envelope, payload }
  var saver = null;    // { get, set, summary, detail, autosave } from YABC.saveable
  var lastSave = null; // { id, filename, text, envelope }
  var autoTimer = null;

  /* ---------- small helpers ---------- */
  var enc = new TextEncoder();
  var dec = new TextDecoder();
  function b64(buf) {
    var bytes = new Uint8Array(buf), s = '';
    for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s);
  }
  function b64d(s) { var bin = atob(String(s).replace(/-/g, '+').replace(/_/g, '/')), out = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmtDuration(sec) {
    sec = Math.max(0, Math.round(sec || 0));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    if (h) return h + ' h ' + pad(m) + ' min';
    if (m) return m + ' min ' + pad(s) + ' s';
    return s + ' s';
  }
  function fmtDate(iso) {
    try { return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }); }
    catch (e) { return iso; }
  }
  function slug(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'student'; }
  function stamp(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + '_' + pad(d.getHours()) + pad(d.getMinutes()); }
  function normName(name) { return String(name || '').trim().replace(/\s+/g, ' '); }
  function startTicker() {
    clearInterval(ticker);
    ticker = setInterval(function () { if (ses && document.visibilityState === 'visible') ses.active += 1; }, 1000);
  }

  /* Badge code: 8 characters from a SHA-256 of the result, shown on screen
     so a screenshot can be matched to its file. A save's id is made the same way. */
  var ALPHABET = 'ABCDEFGHJKMNPQRSTVWXYZ23456789';
  function badgeFrom(hashBuf) {
    var bytes = new Uint8Array(hashBuf), out = '';
    for (var i = 0; i < 8; i++) out += ALPHABET[bytes[i] % ALPHABET.length];
    return out.slice(0, 4) + '-' + out.slice(4);
  }

  function needSubtle() {
    if (!(window.crypto && crypto.subtle)) {
      throw new Error('Result and save files need a secure page (https). Open this lesson from the class site and try again.');
    }
  }

  /* ---------- public API ---------- */
  function lesson(c) {
    if (!c || !c.id || !c.title) throw new Error('YABC.lesson needs { id, title }');
    cfg = { version: '1.0', course: '', possible: 100 };
    for (var k in c) cfg[k] = c[k];
    return YABC;
  }

  function start(name) {
    if (!cfg) throw new Error('Call YABC.lesson({...}) before YABC.start(name)');
    name = normName(name);
    if (name.length < 2) throw new Error('YABC.start needs the student\'s name');
    ses = { name: name, started: new Date().toISOString(), t0: Date.now(), active: 0, events: [], resumes: [], saves: 0 };
    result = null; lastSave = null;
    startTicker();
    log('start');
    return YABC;
  }

  function reset() { clearInterval(ticker); clearTimeout(autoTimer); ses = null; result = null; lastSave = null; return YABC; }

  function log(type, data) {
    if (!ses) return YABC;
    var e = { t: Math.round((Date.now() - ses.t0) / 100) / 10, type: String(type) };
    if (data && typeof data === 'object') for (var k in data) if (k !== 't' && k !== 'type') e[k] = data[k];
    if (ses.events.length < 800) ses.events.push(e);
    scheduleAutosave();
    return YABC;
  }

  function elapsed() {
    if (!ses) return { seconds: 0, activeSeconds: 0 };
    return { seconds: Math.round((Date.now() - ses.t0) / 1000), activeSeconds: ses.active };
  }

  /* Build, seal, and keep the result. Resolves to { badge, filename, text, payload }. */
  async function finish(opts) {
    if (!cfg || !ses) throw new Error('YABC.start(name) was never called');
    needSubtle();
    opts = opts || {};
    clearInterval(ticker);
    clearTimeout(autoTimer);
    var finished = new Date();
    var el = elapsed();
    var earned = Number(opts.earned || 0), possible = Number(opts.possible || cfg.possible || 0);
    var payload = {
      kit: KIT,
      lesson: { id: cfg.id, title: cfg.title, version: cfg.version, course: cfg.course },
      student: { name: ses.name },
      started: ses.started,
      finished: finished.toISOString(),
      seconds: el.seconds,
      activeSeconds: el.activeSeconds,
      score: { earned: earned, possible: possible, percent: possible ? Math.round(1000 * earned / possible) / 10 : null },
      tier: opts.tier || null,
      sections: (opts.sections || []).map(function (s) { return { id: s.id, title: s.title, earned: s.earned, possible: s.possible, status: s.status }; }),
      extra: opts.extra || null,
      events: ses.events,
      resumes: ses.resumes,
      env: { tz: Intl.DateTimeFormat().resolvedOptions().timeZone, ua: navigator.userAgent, url: location.href.split('?')[0] },
    };
    var hash = await crypto.subtle.digest('SHA-256', enc.encode(JSON.stringify(payload)));
    var badge = badgeFrom(hash);
    payload.badge = badge;

    /* header travels in the clear but is authenticated (AES-GCM additional data) */
    var header = { yabc: 1, kit: KIT, lesson: cfg.id, title: cfg.title, student: ses.name, finished: payload.finished, badge: badge };
    var pub = await crypto.subtle.importKey('jwk', PUBLIC_KEY, { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['wrapKey']);
    var aes = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']);
    var iv = crypto.getRandomValues(new Uint8Array(12));
    var data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv, additionalData: enc.encode(JSON.stringify(header)) }, aes, enc.encode(JSON.stringify(payload)));
    var wrapped = await crypto.subtle.wrapKey('raw', aes, pub, { name: 'RSA-OAEP' });
    var envelope = {};
    for (var k in header) envelope[k] = header[k];
    envelope.key = b64(wrapped); envelope.iv = b64(iv); envelope.data = b64(data);

    result = {
      badge: badge,
      filename: 'YABC_' + cfg.id + '_' + slug(ses.name) + '_' + stamp(finished) + '.yabc',
      text: JSON.stringify(envelope),
      payload: payload,
    };
    clearLocalSave();   // the run is over; no resuming into a finished run
    return result;
  }

  function downloadBlob(text, filename) {
    var blob = new Blob([text], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    return filename;
  }
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch (e) {
      var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e2) {}
      ta.remove(); return ok;
    }
  }
  function download() {
    if (!result) throw new Error('Nothing to download yet — call YABC.finish first');
    return downloadBlob(result.text, result.filename);
  }
  async function copyCode() {
    if (!result) throw new Error('Nothing to copy yet — call YABC.finish first');
    return copyText(result.text);
  }

  /* ---------- saves (v1.1) ---------- */
  function saveable(o) {
    if (!o || typeof o.get !== 'function' || typeof o.set !== 'function') throw new Error('YABC.saveable needs { get, set }');
    saver = {
      get: o.get, set: o.set, autosave: !!o.autosave,
      summary: typeof o.summary === 'function' ? o.summary : null,
      detail: typeof o.detail === 'function' ? o.detail : null,
    };
    return YABC;
  }
  /* Browser autosaves are kept per lesson AND per student, so two students
     sharing a computer don't overwrite each other's work. */
  function localPrefix() { return 'yabc:save:' + (cfg ? cfg.id : '') + ':'; }
  function localKey(name) { return localPrefix() + slug(normName(name)).toLowerCase(); }
  function clearLocalSave(name) {
    var who = name || (ses && ses.name);
    if (!who) return;
    try { localStorage.removeItem(localKey(who)); } catch (e) {}
  }
  function storeLocal(text) { try { localStorage.setItem(localKey(ses.name), text); } catch (e) {} }
  function autosaveNow() {
    autoTimer = null;
    buildSave().then(function (s) { if (!result) storeLocal(s.text); }).catch(function () {});
  }
  function scheduleAutosave() {
    if (!saver || !saver.autosave || !ses || result) return;
    clearTimeout(autoTimer);
    autoTimer = setTimeout(autosaveNow, 1500);
  }
  /* The tab is being hidden or closed: don't wait out the 1.5 s. */
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden' && autoTimer) { clearTimeout(autoTimer); autosaveNow(); }
  });
  /* Something worth keeping changed that wasn't logged (typing, say). */
  function changed() { scheduleAutosave(); return YABC; }
  /* The student-side wrapping key: derived from name + lesson id, so the lesson can re-derive it. */
  async function studentKey(name) {
    var base = await crypto.subtle.importKey('raw', enc.encode(normName(name).toLowerCase() + '|' + cfg.id + '|' + SAVE_SALT), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: enc.encode(SAVE_SALT + '|' + cfg.id), iterations: 50000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['wrapKey', 'unwrapKey']);
  }
  async function buildSave() {
    if (!cfg || !ses) throw new Error('Start the lesson first — there is nothing to save yet.');
    if (!saver) throw new Error('YABC.saveable({ get, set }) was never called');
    if (result) throw new Error('This run is finished — nothing left to save');
    needSubtle();
    var el = elapsed(), saved = new Date();
    var detail = saver.detail ? (saver.detail() || {}) : {};
    var payload = {
      kit: KIT, kind: 'save',
      lesson: { id: cfg.id, title: cfg.title, version: cfg.version, course: cfg.course },
      student: { name: ses.name },
      started: ses.started, saved: saved.toISOString(),
      seconds: el.seconds, activeSeconds: el.activeSeconds,
      n: ses.saves + 1,
      summary: saver.summary ? (saver.summary() || null) : null,
      sections: (detail.sections || []).map(function (s) { return { id: s.id, title: s.title, earned: s.earned, possible: s.possible, status: s.status }; }),
      extra: detail.extra || null,
      state: JSON.parse(JSON.stringify(saver.get())),
      events: ses.events,
      resumes: ses.resumes,
    };
    var hash = await crypto.subtle.digest('SHA-256', enc.encode(JSON.stringify(payload)));
    var id = badgeFrom(hash);
    payload.id = id;
    var header = { yabc: 1, kind: 'save', kit: KIT, lesson: cfg.id, title: cfg.title, student: ses.name, saved: payload.saved, id: id };
    var aes = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']);
    var iv = crypto.getRandomValues(new Uint8Array(12));
    var data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv, additionalData: enc.encode(JSON.stringify(header)) }, aes, enc.encode(JSON.stringify(payload)));
    var sk = await studentKey(ses.name);
    var kiv = crypto.getRandomValues(new Uint8Array(12));
    var skey = await crypto.subtle.wrapKey('raw', aes, sk, { name: 'AES-GCM', iv: kiv });
    var pub = await crypto.subtle.importKey('jwk', PUBLIC_KEY, { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['wrapKey']);
    var tkey = await crypto.subtle.wrapKey('raw', aes, pub, { name: 'RSA-OAEP' });
    var envelope = {};
    for (var k in header) envelope[k] = header[k];
    envelope.key = b64(skey); envelope.kiv = b64(kiv); envelope.tkey = b64(tkey); envelope.iv = b64(iv); envelope.data = b64(data);
    return { id: id, filename: 'YABC-SAVE_' + cfg.id + '_' + slug(ses.name) + '_' + stamp(saved) + '.yabcsave', text: JSON.stringify(envelope), envelope: envelope, payload: payload };
  }
  async function save() {
    var s = await buildSave();
    ses.saves = s.payload.n;
    lastSave = s;
    log('save', { id: s.id, n: s.payload.n });
    clearTimeout(autoTimer);   // this save is newer than any pending autosave
    if (saver.autosave) storeLocal(s.text);
    return { id: s.id, filename: s.filename, text: s.text };
  }
  function downloadSave() { if (!lastSave) throw new Error('Nothing saved yet — call YABC.save first'); return downloadBlob(lastSave.text, lastSave.filename); }
  async function copySave() { if (!lastSave) throw new Error('Nothing saved yet — call YABC.save first'); return copyText(lastSave.text); }

  var CRYPTO_FIELDS = { key: 1, kiv: 1, tkey: 1, iv: 1, data: 1 };
  function headerOf(env) { var h = {}; for (var k in env) if (!CRYPTO_FIELDS[k]) h[k] = env[k]; return h; }
  function parseEnvelope(input) {
    if (input && typeof input === 'object') return input;
    var t = String(input || '').trim();
    var i = t.indexOf('{"yabc"'); if (i > 0) t = t.slice(i);
    var j = t.lastIndexOf('}'); if (j >= 0 && j < t.length - 1) t = t.slice(0, j + 1);
    try { return JSON.parse(t); } catch (e) { throw new Error('That is not a save file or save code. Copy the whole code — it starts with {"yabc".'); }
  }
  /* Open a save made by this lesson and hand its state to the lesson. */
  async function restore(input) {
    if (!cfg) throw new Error('Call YABC.lesson({...}) first');
    if (!saver) throw new Error('YABC.saveable({ get, set }) was never called');
    needSubtle();
    var env = parseEnvelope(input);
    if (!env || env.yabc !== 1 || !env.data) throw new Error('That is not a save file or save code.');
    if (env.kind !== 'save') throw new Error('That is a finished result file, not a save. Results can\'t be resumed — turn it in.');
    if (env.lesson !== cfg.id) throw new Error('That save is from a different lesson (' + (env.title || env.lesson) + ').');
    var header = headerOf(env);
    var payload;
    try {
      var sk = await studentKey(env.student);
      var aes = await crypto.subtle.unwrapKey('raw', b64d(env.key), sk, { name: 'AES-GCM', iv: b64d(env.kiv) }, { name: 'AES-GCM' }, false, ['decrypt']);
      var plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64d(env.iv), additionalData: enc.encode(JSON.stringify(header)) }, aes, b64d(env.data));
      payload = JSON.parse(dec.decode(plain));
    } catch (e) {
      throw new Error('Could not open that save. It was changed after it was made, or part of the code is missing.');
    }
    if (payload.id !== env.id) throw new Error('Could not open that save: its id does not match its contents.');
    /* rebuild the session so the clock keeps counting from where it stopped */
    var now = Date.now();
    ses = {
      name: payload.student.name, started: payload.started,
      t0: now - Number(payload.seconds || 0) * 1000, active: Number(payload.activeSeconds || 0),
      events: Array.isArray(payload.events) ? payload.events : [],
      resumes: (Array.isArray(payload.resumes) ? payload.resumes : []).concat([{ id: payload.id, n: payload.n, savedAt: payload.saved, savedSeconds: payload.seconds, savedEvents: (payload.events || []).length, version: payload.lesson && payload.lesson.version, resumedAt: new Date(now).toISOString() }]),
      saves: Number(payload.n || 0),
    };
    result = null; lastSave = null;
    startTicker();
    log('resume', { id: payload.id, savedAt: payload.saved });
    saver.set(payload.state);
    return { id: payload.id, name: ses.name, savedAt: payload.saved, seconds: payload.seconds, summary: payload.summary || null, resumes: ses.resumes.length };
  }
  /* Every autosave this browser holds for this lesson, newest first. */
  function localSaves() {
    if (!cfg) return [];
    var out = [], pre = localPrefix();
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k || k.indexOf(pre) !== 0) continue;
        try {
          var t = localStorage.getItem(k), env = JSON.parse(t);
          if (env && env.kind === 'save' && env.lesson === cfg.id) out.push({ id: env.id, student: env.student, savedAt: env.saved, text: t });
        } catch (e) { /* skip a broken entry */ }
      }
    } catch (e) { return []; }
    return out.sort(function (a, b) { return String(b.savedAt).localeCompare(String(a.savedAt)); });
  }
  /* The newest one (or the one for `name`), or null. */
  function localSave(name) {
    var all = localSaves();
    if (name) { var k = slug(normName(name)).toLowerCase(); all = all.filter(function (s) { return slug(normName(s.student)).toLowerCase() === k; }); }
    return all[0] || null;
  }
  function resumeLocal(name) { var l = localSave(name); if (!l) return Promise.reject(new Error('No save in this browser.')); return restore(l.text); }

  /* ---------- the standard cards ---------- */
  var CSS = '.yabc-card{--yabc-ink:#121212;--yabc-mute:#5f5c55;--yabc-line:#d9d6cd;--yabc-paper:#f4f3ef;--yabc-accent:var(--yabc-color,#121212);--yabc-ok:#1f6f45;--yabc-bad:#a83a2a;'
    + 'font-family:Inter,"Segoe UI",system-ui,sans-serif;color:var(--yabc-ink);background:#fff;border:1.5px solid var(--yabc-ink);border-radius:14px;padding:22px 24px;margin:20px 0;line-height:1.45;box-shadow:6px 6px 0 var(--yabc-ink)}'
    + '.yabc-card *{box-sizing:border-box}.yabc-head{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:12.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--yabc-mute)}.yabc-head b{color:var(--yabc-ink)}'
    + '.yabc-name{font-family:Archivo,Inter,sans-serif;font-size:24px;font-weight:800;margin:8px 0 2px;letter-spacing:-.01em}.yabc-score{font-size:15px;margin:0 0 12px}.yabc-score b{font-family:Archivo,Inter,sans-serif;font-size:32px;font-weight:800}.yabc-score .yabc-tier{display:inline-block;margin-left:8px;padding:3px 10px;border-radius:999px;background:var(--yabc-accent);color:#fff;font-size:13px;font-weight:600;vertical-align:middle}'
    + '.yabc-facts{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;margin:0 0 14px;font-size:14px}.yabc-facts dt{color:var(--yabc-mute)}.yabc-facts dd{margin:0}.yabc-facts code{font-family:"JetBrains Mono",ui-monospace,Menlo,Consolas,monospace;font-size:15px;letter-spacing:.08em;font-weight:600;background:var(--yabc-paper);padding:1px 6px;border-radius:4px}'
    + '.yabc-secs{width:100%;border-collapse:collapse;font-size:14px;margin:0 0 14px}.yabc-secs td{padding:6px 0;border-top:1px solid var(--yabc-line)}.yabc-secs td:last-child{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap;font-weight:600}'
    + '.yabc-actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.yabc-btn{font:600 15px Inter,"Segoe UI",system-ui,sans-serif;padding:11px 18px;border-radius:8px;border:1.5px solid var(--yabc-ink);background:var(--yabc-ink);color:#fff;cursor:pointer}.yabc-btn:hover{background:#333}.yabc-btn.yabc-alt{background:transparent;color:var(--yabc-ink)}.yabc-btn.yabc-alt:hover{background:var(--yabc-paper)}.yabc-btn:focus-visible{outline:3px solid #b9b5a8;outline-offset:2px}.yabc-btn:disabled{opacity:.55;cursor:wait}'
    + '.yabc-note{margin:12px 0 0;font-size:13.5px;color:var(--yabc-mute)}.yabc-status{margin:8px 0 0;font-size:14px;min-height:1.4em}.yabc-status.ok{color:var(--yabc-ok)}.yabc-status.bad{color:var(--yabc-bad)}'
    /* save / resume cards (v1.1) */
    + '.yabc-card.yabc-save{box-shadow:none;background:var(--yabc-paper);padding:18px 20px}.yabc-card.yabc-save h3{font-family:Archivo,Inter,sans-serif;margin:0 0 4px;font-size:18px;font-weight:800}.yabc-card .yabc-sub{margin:0 0 10px;font-size:14px;color:var(--yabc-mute)}'
    + '.yabc-local{display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;padding:10px 12px;border:1.5px solid var(--yabc-ink);border-radius:10px;background:#fff;margin:0 0 10px;font-size:14px}.yabc-local code{font-family:"JetBrains Mono",ui-monospace,Menlo,Consolas,monospace;font-size:13px}'
    + '.yabc-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px}.yabc-row input[type=file]{font-size:13px;max-width:100%}.yabc-row textarea{flex:1;min-width:200px;min-height:42px;font:13px "JetBrains Mono",ui-monospace,Menlo,Consolas,monospace;padding:7px 9px;border:1.5px solid var(--yabc-ink);border-radius:8px;resize:vertical;background:#fff}'
    + '.yabc-btn.yabc-sm{font-size:13.5px;padding:7px 12px}'
    + '@media print{.yabc-actions,.yabc-note,.yabc-status,.yabc-save{display:none}}';

  function injectCss() {
    if (document.getElementById('yabc-kit-css')) return;
    var s = document.createElement('style'); s.id = 'yabc-kit-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  function elOf(el, what) { if (typeof el === 'string') el = document.querySelector(el); if (!el) throw new Error(what + ' needs an element'); return el; }

  /* Renders the card into `el` and seals the result. Resolves with the result. */
  async function endScreen(el, opts) {
    el = elOf(el, 'YABC.endScreen');
    injectCss();
    opts = opts || {};
    var elp = elapsed();
    var possible = Number(opts.possible || cfg.possible || 0), earned = Number(opts.earned || 0);
    var pct = possible ? Math.round(100 * earned / possible) : null;
    var secs = (opts.sections || []).map(function (s) {
      var right = s.status != null ? esc(s.status) : (s.possible != null ? esc(s.earned) + ' / ' + esc(s.possible) : esc(s.earned));
      return '<tr><td>' + esc(s.title) + '</td><td>' + right + '</td></tr>';
    }).join('');
    var resumed = ses && ses.resumes.length ? '<dt>Resumed</dt><dd>' + ses.resumes.length + ' time' + (ses.resumes.length === 1 ? '' : 's') + ' from a save</dd>' : '';
    el.innerHTML = '<div class="yabc-card">'
      + '<div class="yabc-head"><span><b>' + esc(SITE) + '</b> · result</span><span>' + esc(cfg.title) + '</span></div>'
      + '<div class="yabc-name">' + esc(ses ? ses.name : '') + '</div>'
      + '<div class="yabc-score"><b>' + esc(earned) + '</b> / ' + esc(possible) + (pct != null ? ' <span>(' + pct + '%)</span>' : '') + (opts.tier ? '<span class="yabc-tier">' + esc(opts.tier) + '</span>' : '') + '</div>'
      + '<dl class="yabc-facts"><dt>Finished</dt><dd>' + esc(fmtDate(new Date().toISOString())) + '</dd>'
      + '<dt>Time taken</dt><dd>' + esc(fmtDuration(elp.seconds)) + (elp.activeSeconds < elp.seconds - 60 ? ' <span style="color:var(--yabc-mute)">(' + esc(fmtDuration(elp.activeSeconds)) + ' with the tab open)</span>' : '') + '</dd>'
      + resumed
      + '<dt>Code</dt><dd><code class="yabc-badge">........</code></dd></dl>'
      + (secs ? '<table class="yabc-secs"><tbody>' + secs + '</tbody></table>' : '')
      + '<div class="yabc-actions"><button type="button" class="yabc-btn yabc-dl" disabled>Download your result file</button><button type="button" class="yabc-btn yabc-alt yabc-copy" disabled>Copy result code</button></div>'
      + '<p class="yabc-note">' + esc(opts.note || 'Submit the file in Google Classroom. If downloads are blocked, copy the code and paste it instead. The file is encrypted: only Mr. Cruz can open it.') + '</p>'
      + '<p class="yabc-status" aria-live="polite">Preparing your result file…</p>'
      + '</div>';
    var status = el.querySelector('.yabc-status'), dl = el.querySelector('.yabc-dl'), cp = el.querySelector('.yabc-copy');
    try {
      var r = await finish(opts);
      el.querySelector('.yabc-badge').textContent = r.badge;
      status.textContent = 'Ready: ' + r.filename;
      dl.disabled = false; cp.disabled = false;
      dl.onclick = function () { try { download(); status.className = 'yabc-status ok'; status.textContent = 'Downloaded ' + r.filename + ' — now submit it.'; } catch (e) { status.className = 'yabc-status bad'; status.textContent = e.message; } };
      cp.onclick = async function () { var ok = await copyCode(); status.className = 'yabc-status ' + (ok ? 'ok' : 'bad'); status.textContent = ok ? 'Code copied — paste it into your submission.' : 'Copy failed. Use the download instead.'; };
      return r;
    } catch (e) {
      status.className = 'yabc-status bad';
      status.textContent = e.message || String(e);
      throw e;
    }
  }

  /* The "pick up where you left off" card, for the start screen.
     opts.onResume(info) runs after a successful restore (the lesson's set() has already run). */
  function resumeUI(el, opts) {
    el = elOf(el, 'YABC.resumeUI');
    injectCss();
    opts = opts || {};
    var locals = localSaves().slice(0, 6);
    el.innerHTML = '<div class="yabc-card yabc-save">'
      + '<h3>Pick up where you left off</h3>'
      + '<p class="yabc-sub">Saved earlier? Open your save file or paste your save code' + (locals.length ? ', or continue a save kept in this browser' : '') + '. Your work and the clock continue from where they stopped.</p>'
      + locals.map(function (l, i) {
        return '<div class="yabc-local"><span><b>' + esc(l.student) + '</b> · saved ' + esc(fmtDate(l.savedAt)) + ' · <code>' + esc(l.id) + '</code></span><span><button type="button" class="yabc-btn yabc-sm yabc-res-local" data-i="' + i + '">Continue</button> <button type="button" class="yabc-btn yabc-alt yabc-sm yabc-res-forget" data-i="' + i + '">Forget</button></span></div>';
      }).join('')
      + '<div class="yabc-row"><input type="file" class="yabc-res-file" accept=".yabcsave,.json,.txt" aria-label="Save file"></div>'
      + '<div class="yabc-row"><textarea class="yabc-res-code" placeholder="…or paste a save code here" aria-label="Save code"></textarea><button type="button" class="yabc-btn yabc-alt yabc-sm yabc-res-paste">Open code</button></div>'
      + '<p class="yabc-status" aria-live="polite"></p>'
      + '</div>';
    var status = el.querySelector('.yabc-status');
    function go(text) {
      status.className = 'yabc-status'; status.textContent = 'Opening…';
      return restore(text).then(function (info) {
        status.className = 'yabc-status ok'; status.textContent = 'Welcome back, ' + info.name + '. Continuing from ' + fmtDate(info.savedAt) + '.';
        if (opts.onResume) opts.onResume(info);
      }).catch(function (e) { status.className = 'yabc-status bad'; status.textContent = e.message || String(e); });
    }
    var f = el.querySelector('.yabc-res-file');
    f.onchange = function () { var file = f.files && f.files[0]; if (!file) return; file.text().then(go); f.value = ''; };
    el.querySelector('.yabc-res-paste').onclick = function () { var t = el.querySelector('.yabc-res-code').value.trim(); if (t) go(t); };
    Array.prototype.forEach.call(el.querySelectorAll('.yabc-res-local'), function (b) { b.onclick = function () { go(locals[Number(b.getAttribute('data-i'))].text); }; });
    Array.prototype.forEach.call(el.querySelectorAll('.yabc-res-forget'), function (b) {
      b.onclick = function () {
        var l = locals[Number(b.getAttribute('data-i'))];
        if (!confirm('Forget ' + l.student + '\'s save in this browser? A downloaded save file or a copied code still works.')) return;
        clearLocalSave(l.student); resumeUI(el, opts);
      };
    });
    return YABC;
  }

  /* The "save and continue later" card, for the work screen. */
  function saveUI(el) {
    el = elOf(el, 'YABC.saveUI');
    injectCss();
    var auto = saver && saver.autosave;
    el.innerHTML = '<div class="yabc-card yabc-save">'
      + '<h3>Save and continue later</h3>'
      + '<p class="yabc-sub">' + (auto ? 'Your work is also kept in this browser automatically. To continue on another computer, ' : 'To continue later, ') + 'download a save file or copy a save code, then open it from this lesson\'s start screen. Didn\'t finish by the deadline? Turn in the save file — Mr. Cruz can see how far you got.</p>'
      + '<div class="yabc-actions"><button type="button" class="yabc-btn yabc-sm yabc-sv-dl">Download save file</button><button type="button" class="yabc-btn yabc-alt yabc-sm yabc-sv-copy">Copy save code</button></div>'
      + '<p class="yabc-status" aria-live="polite">' + (ses && ses.saves ? 'Last save: #' + ses.saves : '') + '</p>'
      + '</div>';
    var status = el.querySelector('.yabc-status');
    el.querySelector('.yabc-sv-dl').onclick = function () {
      save().then(function (s) { downloadSave(); status.className = 'yabc-status ok'; status.textContent = 'Saved: ' + s.filename + ' (' + s.id + '). Keep that file.'; })
        .catch(function (e) { status.className = 'yabc-status bad'; status.textContent = e.message || String(e); });
    };
    el.querySelector('.yabc-sv-copy').onclick = function () {
      save().then(function (s) { return copySave().then(function (ok) { status.className = 'yabc-status ' + (ok ? 'ok' : 'bad'); status.textContent = ok ? 'Save code copied (' + s.id + '). Paste it somewhere you can find it — a Google Doc, or a private comment in Classroom.' : 'Copy failed. Use the download instead.'; }); })
        .catch(function (e) { status.className = 'yabc-status bad'; status.textContent = e.message || String(e); });
    };
    return YABC;
  }

  var YABC = {
    kit: KIT, site: SITE,
    get verifyUrl() { return location.origin + '/lessons/verify'; },
    lesson: lesson, start: start, reset: reset, log: log, elapsed: elapsed,
    finish: finish, download: download, copyCode: copyCode, endScreen: endScreen,
    saveable: saveable, changed: changed, save: save, downloadSave: downloadSave, copySave: copySave, restore: restore,
    localSave: localSave, localSaves: localSaves, resumeLocal: resumeLocal, clearLocalSave: clearLocalSave, resumeUI: resumeUI, saveUI: saveUI,
    get result() { return result; },
    get session() { return ses ? { name: ses.name, started: ses.started, resumes: ses.resumes.length, saves: ses.saves } : null; },
    get config() { return cfg; },
    fmtDuration: fmtDuration, fmtDate: fmtDate,
  };
  window.YABC = YABC;
})();
