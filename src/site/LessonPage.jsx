import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import SiteNav from './SiteNav.jsx';
import SiteFooter from './SiteFooter.jsx';
import Markdown, { useTextFile } from '../md/Markdown.jsx';
import { frontMatter, renderInline } from '../md/render.js';
import { createSaveHub } from '../md/saveHub.js';
import { KINDS, findLesson, isPosted, lessonBase, lessonHref, lessonSrc, resolveFile } from './lessons.js';
import './site.css';

/* ── small bits ────────────────────────────────────────────────────── */
const ICONS = {
  md:       <svg viewBox="0 0 20 20" className="ico" aria-hidden="true"><path d="M4 3h9l3 3v11H4z" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M7 9h6M7 12h6M7 15h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>,
  html:     <svg viewBox="0 0 20 20" className="ico" aria-hidden="true"><rect x="2.5" y="4" width="15" height="12" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M7 9l-2 1.5L7 12M13 9l2 1.5-2 1.5M11 8l-2 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" /></svg>,
  pdf:      <svg viewBox="0 0 20 20" className="ico" aria-hidden="true"><path d="M4 3h9l3 3v11H4z" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M7 14c1-4 3-4 1-8 3 5 5 6 6 7-3-1-6 0-7 1z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" /></svg>,
  link:     <svg viewBox="0 0 20 20" className="ico" aria-hidden="true"><path d="M8 12l4-4M11 5h4v4M15 11v4H5V5h4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>,
  download: <svg viewBox="0 0 20 20" className="ico" aria-hidden="true"><path d="M10 3v9m0 0l-3-3m3 3l3-3M4 15h12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>,
  lesson:   <svg viewBox="0 0 20 20" className="ico" aria-hidden="true"><path d="M10 3l7 7-7 7-7-7z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /><path d="M10 7.5l2.5 2.5L10 12.5 7.5 10z" fill="currentColor" /></svg>,
};
const fmtClock = (sec) => { const m = Math.floor(sec / 60), s = sec % 60; return `${m}:${String(s).padStart(2, '0')}`; };
const tierFor = (pct) => pct >= 90 ? 'Mastered' : pct >= 75 ? 'Proficient' : pct >= 60 ? 'Developing' : 'Keep going';
const NAME_KEY = 'yabc:student-name';

/* what a run sends to the kit — on Finish, and inside every save */
const sectionsOf = (list) => list.map((q) => ({ id: q.id, title: q.title, earned: q.earned, possible: q.possible }));
const extraOf = (list) => ({
  answers: list.filter((q) => q.kind !== 'calc').map((q) => ({ quiz: q.id, answers: q.answers })),
  ...(list.some((q) => q.kind === 'calc') ? { work: list.filter((q) => q.kind === 'calc').map((q) => ({ calc: q.id, ...q.work })) } : {}),
});
const fmtWhen = (iso) => { try { return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); } catch { return iso; } };

/* ── the markdown stage: article + rail ────────────────────────────── */
function MdStage({ course, lesson, file, graded, onMaterial }) {
  const url = resolveFile(course, lesson, file);
  const { text, error, loading } = useTextFile(url);
  const doc = useMemo(() => (text != null ? frontMatter(text) : null), [text]);
  const [outline, setOutline] = useState([]);
  const [current, setCurrent] = useState('');
  const [quizzes, setQuizzes] = useState({});
  const [name, setName] = useState(() => { try { return sessionStorage.getItem(NAME_KEY) || ''; } catch { return ''; } });
  const [started, setStarted] = useState(null);
  const [tick, setTick] = useState(0);
  const [finished, setFinished] = useState(false);
  const [err, setErr] = useState('');
  const [locals, setLocals] = useState([]);           // saves kept in this browser for this lesson
  const [resumed, setResumed] = useState(null);       // { savedAt, resumes } after a resume
  const [resumeMsg, setResumeMsg] = useState(null);   // { kind, text }
  const [saveMsg, setSaveMsg] = useState(null);       // { kind, text }
  const [code, setCode] = useState('');
  const resultRef = useRef(null);
  const codeFile = useRef(null);
  const kit = typeof window !== 'undefined' ? window.YABC : null;
  const hub = useMemo(() => createSaveHub(), []);

  const onQuiz = useCallback((r) => setQuizzes((q) => ({ ...q, [r.id]: r })), []);
  // checkpoints and calculator blocks, in the order they appear in the lesson
  const list = useMemo(() => Object.values(quizzes).sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.id.localeCompare(b.id, undefined, { numeric: true })), [quizzes]);
  const listRef = useRef(list);
  listRef.current = list;
  const possible = list.reduce((n, q) => n + q.possible, 0);
  const earned = list.reduce((n, q) => n + q.earned, 0);
  const hasChecks = list.length > 0;
  const gradable = graded && (hasChecks || lesson.graded);
  const version = doc?.meta?.version || '1.0';
  const canSave = Boolean(kit && kit.saveable);

  useEffect(() => { if (!started) return; const t = setInterval(() => setTick((x) => x + 1), 1000); return () => clearInterval(t); }, [started]);

  // tell the kit which lesson this is as soon as the file is here (saves need it before Start)
  useEffect(() => {
    if (!kit || !gradable || !doc) return;
    kit.lesson({ id: lesson.slug, title: lesson.title, version, course: course.slug, possible });
  }, [kit, gradable, doc, lesson.slug, lesson.title, version, course.slug, possible]);

  // saves: the kit snapshots every checkpoint and calculator through the hub
  useEffect(() => {
    if (!canSave || !gradable || !doc) return;
    kit.saveable({
      autosave: true,
      get: () => ({ v: 1, islands: hub.getAll() }),
      set: (s) => hub.setAll(s && s.islands),
      summary: () => {
        const l = listRef.current;
        const done = l.filter((q) => q.done).length;
        return { earned: l.reduce((n, q) => n + q.earned, 0), possible: l.reduce((n, q) => n + q.possible, 0), label: `${done} of ${l.length} part${l.length === 1 ? '' : 's'} done` };
      },
      detail: () => ({ sections: sectionsOf(listRef.current), extra: extraOf(listRef.current) }),
    });
    hub.onTouch = () => kit.changed?.();
    setLocals(kit.localSaves ? kit.localSaves() : []);
  }, [kit, canSave, gradable, doc, hub]);

  const resumeFrom = async (saveText) => {
    if (!kit) return;
    setResumeMsg({ kind: '', text: 'Opening your save…' });
    try {
      const info = await kit.restore(saveText);   // the kit puts the work back through the hub
      setName(info.name);
      try { sessionStorage.setItem(NAME_KEY, info.name); } catch { /* private mode */ }
      setStarted(Date.now()); setErr(''); setCode('');
      setResumed({ savedAt: info.savedAt, resumes: info.resumes });
      setResumeMsg(null);
    } catch (e) { setResumeMsg({ kind: 'bad', text: e.message || String(e) }); }
  };
  const onSaveFile = async (files) => { const f = files && files[0]; if (f) await resumeFrom(await f.text()); if (codeFile.current) codeFile.current.value = ''; };
  const forgetLocal = (l) => {
    if (!window.confirm(`Forget ${l.student}'s save in this browser? A downloaded save file or a copied save code still works.`)) return;
    kit.clearLocalSave(l.student);
    setLocals(kit.localSaves());
  };

  const saveNow = async (how) => {
    if (!kit) return;
    try {
      const s = await kit.save();
      if (how === 'file') {
        kit.downloadSave();
        setSaveMsg({ kind: 'ok', text: `Saved ${s.filename}. Keep that file — open it here next time.` });
      } else {
        const ok = await kit.copySave();
        setSaveMsg(ok ? { kind: 'ok', text: `Save code copied (${s.id}). Paste it somewhere safe: a Google Doc, or a private comment in Classroom.` } : { kind: 'bad', text: 'Copy was blocked. Use Download save instead.' });
      }
    } catch (e) { setSaveMsg({ kind: 'bad', text: e.message || String(e) }); }
  };

  // highlight the section in view
  useEffect(() => {
    if (!outline.length) return;
    const els = outline.map((o) => document.getElementById(o.id)).filter(Boolean);
    const io = new IntersectionObserver((entries) => {
      const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (vis[0]) setCurrent(vis[0].target.id);
    }, { rootMargin: '-80px 0px -70% 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [outline]);

  const start = () => {
    const n = name.trim();
    if (n.length < 2) { setErr('Type your full name first.'); return; }
    if (!kit) { setErr('The grading kit did not load. Reload the page.'); return; }
    // already have a save under this name in this browser? offer it before starting over
    const mine = kit.localSave ? kit.localSave(n) : null;
    if (mine && window.confirm(`${mine.student}, you have a save from ${fmtWhen(mine.savedAt)} in this browser.\n\nOK — continue where you left off\nCancel — start over (the save gets replaced)`)) { resumeFrom(mine.text); return; }
    try {
      kit.lesson({ id: lesson.slug, title: lesson.title, version, course: course.slug, possible });
      kit.start(n);
      try { sessionStorage.setItem(NAME_KEY, n); } catch { /* private mode */ }
      setStarted(Date.now()); setErr(''); setResumeMsg(null);
    } catch (e) { setErr(e.message); }
  };

  const log = useCallback((type, data) => { try { kit?.log(type, data); } catch { /* not started */ } }, [kit]);

  const finish = async () => {
    if (!kit || !started) return;
    const pct = possible ? Math.round(100 * earned / possible) : 100;
    const open = list.filter((q) => !q.done).length;
    if (open && !window.confirm(`${open} section${open === 1 ? '' : 's'} still ha${open === 1 ? 's' : 've'} unfinished work. Finish anyway? Anything unfinished scores 0.\n\n(Out of time? Cancel, then use "Save for later" in the side panel instead.)`)) return;
    setFinished(true);
    try {
      await kit.endScreen(resultRef.current, {
        earned, possible,
        sections: sectionsOf(list),
        tier: possible ? tierFor(pct) : 'Completed',
        extra: extraOf(list),
      });
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (e) { setErr(e.message); }
  };

  // the kit's clock: it keeps counting across saves and resumes
  const elapsed = started && kit ? kit.elapsed().seconds + tick * 0 : 0;

  if (loading) return <div className="paper"><p className="stage-loading">Loading…</p></div>;
  if (error || !doc) return <div className="paper"><p className="empty">Could not load <code>{file}</code> ({error}). Is the file in <code>{lessonBase(course, lesson)}</code>?</p></div>;

  const enabled = !gradable || Boolean(started);

  return (
    <div className={`paper${gradable ? '' : ' paper-plain'}`}>
      <article className="paper-main">
        <Markdown source={doc.body} base={lessonBase(course, lesson)} mode={gradable ? 'graded' : 'practice'} enabled={enabled} locked={finished}
          onQuiz={onQuiz} onOutline={setOutline} onMaterial={onMaterial} log={log} hub={gradable && canSave ? hub : null} />
        {gradable && (
          <div className="finish-zone" id="finish">
            <h2>Finish</h2>
            <p>
              {hasChecks ? <>Done with every checkpoint and assigned problem? Finish to seal your result — <b>{earned} / {possible}</b> so far — and download the file you submit in Google Classroom.</>
                : <>When you are done, finish to get the result file you submit in Google Classroom.</>}
            </p>
            {!finished && <button type="button" className="btn btn-ink btn-pop" disabled={!started} onClick={finish}>{started ? 'Finish and get my result file' : 'Start the lesson first (top of the side panel)'}</button>}
            {err && <p className="session-err">{err}</p>}
            <div ref={resultRef} />
          </div>
        )}
      </article>
      <aside className="rail">
        {gradable && (
          <div className="session">
            {!started ? (
              <>
                <h3>Start here</h3>
                <p>Your name goes on the result file. The clock starts when you press Start.</p>
                <input type="text" value={name} placeholder="First and last name" autoComplete="name" onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') start(); }} aria-label="Your name" />
                <button type="button" className="btn btn-ink" onClick={start}>Start</button>
                {err && <p className="session-err">{err}</p>}

                {canSave && (
                  <div className="session-resume">
                    <h4>Started before?</h4>
                    {locals.length > 0 && (
                      <ul className="resume-list">
                        {locals.slice(0, 5).map((l) => (
                          <li key={l.id}>
                            <span><b>{l.student}</b><small>saved {fmtWhen(l.savedAt)}</small></span>
                            <button type="button" className="btn btn-ink btn-sm" onClick={() => resumeFrom(l.text)}>Continue</button>
                            <button type="button" className="resume-forget" onClick={() => forgetLocal(l)} aria-label={`Forget ${l.student}'s save`} title="Not you? Forget this save">×</button>
                          </li>
                        ))}
                      </ul>
                    )}
                    <details className="resume-more">
                      <summary>{locals.length ? 'Different computer? Open a save file or code' : 'Open your save file or save code'}</summary>
                      <label className="resume-file">
                        <input ref={codeFile} type="file" accept=".yabcsave,.json,.txt" onChange={(e) => onSaveFile(e.target.files)} />
                        <span>Choose a .yabcsave file</span>
                      </label>
                      <textarea value={code} onChange={(e) => setCode(e.target.value)} placeholder="…or paste your save code" rows={2} spellCheck={false} aria-label="Save code" />
                      <button type="button" className="btn btn-ghost btn-sm" disabled={!code.trim()} onClick={() => resumeFrom(code)}>Open code</button>
                    </details>
                    {resumeMsg && <p className={`session-msg ${resumeMsg.kind}`}>{resumeMsg.text}</p>}
                  </div>
                )}
              </>
            ) : (
              <div className="session-live">
                <div className="session-who">{kit?.session?.name || name}</div>
                {resumed && <div className="session-resumed">Picked up from your save ({fmtWhen(resumed.savedAt)})</div>}
                <div className="session-row"><span>Time</span><b>{fmtClock(elapsed)}</b></div>
                {hasChecks && (<>
                  <div className="session-row"><span>Points</span><b>{earned} / {possible}</b></div>
                  <div className="meter" aria-hidden="true"><i style={{ width: `${possible ? (100 * earned) / possible : 0}%` }} /></div>
                  <ul className="session-checks">
                    {list.map((q) => <li key={q.id} className={q.done ? 'done' : ''}><span>{q.title}</span><b>{q.earned}/{q.possible}</b></li>)}
                  </ul>
                </>)}
                {finished ? <span className="session-done">Sealed. Download your file below.</span>
                  : <a className="btn btn-ghost btn-sm" href="#finish">Jump to finish</a>}
                {!finished && canSave && (
                  <div className="session-save">
                    <h4>Save for later</h4>
                    <p>Your work saves in this browser by itself. On another computer next time? Take it with you:</p>
                    <div className="session-save-btns">
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => saveNow('file')}>Download save</button>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => saveNow('code')}>Copy save code</button>
                    </div>
                    {saveMsg && <p className={`session-msg ${saveMsg.kind}`}>{saveMsg.text}</p>}
                    <p className="session-fine">Out of time? Turn in the save file in Classroom — Mr. Cruz can see how far you got.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        {outline.length > 0 && (
          <div className="rail-outline">
            <h4>On this page</h4>
            <ul className="outline">
              {outline.map((o) => <li key={o.id} className={`l${o.level}${current === o.id ? ' is-on' : ''}`}><a href={`#${o.id}`}>{o.text}</a></li>)}
            </ul>
          </div>
        )}
      </aside>
    </div>
  );
}

/* ── a markdown material (practice set, notes): no grading ─────────── */
function MdMaterial({ course, lesson, file, onMaterial }) {
  const url = resolveFile(course, lesson, file);
  const { text, error, loading } = useTextFile(url);
  const doc = useMemo(() => (text != null ? frontMatter(text) : null), [text]);
  if (loading) return <div className="mat-stage"><p className="stage-loading">Loading…</p></div>;
  if (error || !doc) return <div className="mat-stage"><p className="empty">Could not load <code>{file}</code> ({error}).</p></div>;
  return <div className="mat-stage"><Markdown source={doc.body} base={lessonBase(course, lesson)} mode="practice" onMaterial={onMaterial} /></div>;
}

/* ── the page ──────────────────────────────────────────────────────── */
export default function LessonPage({ course: courseSlug, lesson: lessonSlug }) {
  const hit = findLesson(courseSlug, lessonSlug);
  const frame = useRef(null);      // the lesson's own frame (HTML lessons)
  const matFrame = useRef(null);   // a material's frame

  const tabs = useMemo(() => {
    if (!hit) return [];
    const { course, lesson } = hit;
    const main = { id: 'lesson', title: 'Lesson', kind: lesson.md ? 'md' : 'html', file: lesson.md || lesson.file, src: lesson.md ? resolveFile(course, lesson, lesson.md) : lessonSrc(course, lesson), isLesson: true };
    const mats = (lesson.materials || []).map((m) => ({
      id: m.file || m.href, title: m.title, kind: m.kind || (m.href ? 'link' : /\.md$/i.test(m.file) ? 'md' : /\.pdf$/i.test(m.file) ? 'pdf' : 'html'),
      file: m.file, src: m.href || resolveFile(course, lesson, m.file), note: m.note,
    }));
    return [main, ...mats];
  }, [hit]);

  const [tabId, setTabId] = useState(() => new URLSearchParams(window.location.search).get('tab') || 'lesson');
  const tab = tabs.find((t) => t.id === tabId && t.kind !== 'link' && t.kind !== 'download') || tabs[0];

  useEffect(() => {
    document.title = hit ? `${hit.lesson.title} · ${hit.course.title} · Mr. Cruz` : 'Not found · Mr. Cruz';
  }, [hit]);
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (tab?.id === 'lesson') p.delete('tab'); else if (tab) p.set('tab', tab.id);
    const qs = p.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`);
  }, [tab]);

  const openMaterial = useCallback((file) => {
    const t = tabs.find((x) => x.file === file || x.id === file || x.src?.endsWith('/' + file));
    if (!t) return;
    if (t.kind === 'link' || t.kind === 'download') { window.open(t.src, '_blank', 'noreferrer'); return; }
    setTabId(t.id);
    document.getElementById('stage')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [tabs]);

  if (!hit || !isPosted(hit.lesson)) {
    return (
      <div className="site"><SiteNav />
        <main className="page">
          <h1>{hit ? 'This lesson is not posted yet.' : 'No lesson at that address.'}</h1>
          <p><a href={hit ? `/lessons/${hit.course.slug}` : '/lessons'}>{hit ? `Back to ${hit.course.title}` : 'Back to lessons'}</a></p>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const { course, topic, lesson, prev, next } = hit;
  const kind = KINDS[lesson.kind] || KINDS.lesson;
  const others = topic.lessons.filter((l) => l.slug !== lesson.slug && isPosted(l));
  const isFrame = tab.kind === 'html' || tab.kind === 'pdf';
  const mainTab = tabs[0];
  const onLesson = tab.id === mainTab.id;
  const fullscreen = () => { const el = onLesson ? frame.current : matFrame.current; if (!el) return; if (document.fullscreenElement) document.exitFullscreen(); else el.requestFullscreen?.(); };

  return (
    <div className={`site lesson-view tone-${course.tone}`} id="top">
      <SiteNav />
      <main>
        <div className="lesson-bar">
          <div className="lesson-bar-text">
            <p className="t-crumb">
              <a href="/lessons">Lessons</a> / <a href={`/lessons/${course.slug}`}>{course.title}</a> / <a href={`/lessons/${course.slug}#${topic.id}`}>{topic.title}</a>
            </p>
            <h1 dangerouslySetInnerHTML={{ __html: renderInline(lesson.title) }} />
          </div>
          <div className="lesson-tools">
            {prev && isPosted(prev) && <a className="btn btn-ghost" href={lessonHref(course, prev)}>← Previous</a>}
            {next && isPosted(next) && <a className="btn btn-ghost" href={lessonHref(course, next)}>Next →</a>}
            {isFrame && <button type="button" className="btn btn-ghost" onClick={fullscreen}>Fullscreen</button>}
            {isFrame && <a className="btn btn-ink" href={tab.src} target="_blank" rel="noreferrer">Open in a new tab ↗</a>}
          </div>
        </div>

        {tabs.length > 1 && (
          <div className="mat-tabs" role="tablist" aria-label="Lesson and materials" id="stage">
            {tabs.map((t) => t.kind === 'link' || t.kind === 'download' ? (
              <a key={t.id} className="mat-tab" href={t.src} target="_blank" rel="noreferrer" {...(t.kind === 'download' ? { download: '' } : {})}>{ICONS[t.kind]}{t.title}<small>↗</small></a>
            ) : (
              <button key={t.id} type="button" role="tab" aria-selected={tab.id === t.id} className={`mat-tab${tab.id === t.id ? ' is-on' : ''}`} onClick={() => setTabId(t.id)}>
                {ICONS[t.isLesson ? 'lesson' : t.kind]}{t.title}
              </button>
            ))}
          </div>
        )}

        <div className="lesson-stage">
          {/* The lesson itself stays mounted while a material tab is open, so work in progress
              (checkpoints, the calculator, an HTML lesson's frame) is still there when the student comes back. */}
          <div hidden={!onLesson}>
            {mainTab.kind === 'md'
              ? <MdStage course={course} lesson={lesson} file={mainTab.file} graded onMaterial={openMaterial} />
              : (<>
                <iframe ref={frame} className="lesson-frame" src={mainTab.src} title={lesson.title} allow="fullscreen; clipboard-write" allowFullScreen />
                <p className="stage-note"><span>The lesson runs in this frame. Cramped? Use Fullscreen or open it in its own tab.</span>{lesson.graded && <span>Finishing gives you a result file to submit. Out of time? Save it and pick up later.</span>}</p>
              </>)}
          </div>
          {!onLesson && tab.kind === 'md' && <MdMaterial key={tab.id} course={course} lesson={lesson} file={tab.file} onMaterial={openMaterial} />}
          {!onLesson && isFrame && (<>
            <iframe key={tab.id} ref={matFrame} className="lesson-frame" src={tab.src} title={tab.title} allow="fullscreen; clipboard-write" allowFullScreen />
            <p className="stage-note"><span>{tab.title} runs in this frame. Cramped? Use Fullscreen or open it in its own tab.</span><span>Your lesson work is still there — switch back to the Lesson tab any time.</span></p>
          </>)}
        </div>

        <section className="sec" id="about">
          <div className="sec-head">
            <h2>About</h2>
            <p className="sec-lead">Part of {topic.title} in {course.title}.</p>
          </div>
          <div>
            <div className="lesson-meta">
              <span className="pill">{kind.label}</span>
              {lesson.minutes && <span className="pill">About {lesson.minutes} min</span>}
              {lesson.graded && <span className="pill graded">Graded — ends with a result file</span>}
            </div>
            <p className="lesson-about" dangerouslySetInnerHTML={{ __html: renderInline(lesson.description) }} />

            {tabs.length > 1 && (<>
              <h3 className="lesson-more">Materials</h3>
              <ul className="mat-list">
                {tabs.slice(1).map((t) => (
                  <li key={t.id}>
                    {t.kind === 'link' || t.kind === 'download'
                      ? <a href={t.src} target="_blank" rel="noreferrer"><span className="ico">{ICONS[t.kind]}</span><span><strong>{t.title} ↗</strong>{t.note && <span>{t.note}</span>}</span></a>
                      : <button type="button" onClick={() => openMaterial(t.id)}><span className="ico">{ICONS[t.kind]}</span><span><strong>{t.title}</strong>{t.note && <span>{t.note}</span>}</span></button>}
                  </li>
                ))}
              </ul>
            </>)}

            {others.length > 0 && (<>
              <h3 className="lesson-more">More in {topic.title}</h3>
              <ul className="t-others">
                {others.map((l) => <li key={l.slug}><a href={lessonHref(course, l)}><strong>{l.title}</strong><span>{(KINDS[l.kind] || KINDS.lesson).label}{l.minutes ? ` · ${l.minutes} min` : ''}</span></a></li>)}
              </ul>
            </>)}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
