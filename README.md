# Mr. Cruz · The Lehman YABC

The class site: Math, Computer Science, and Financial Literacy lessons that open in the browser, with checkpoints that grade themselves, saves so students can stop and pick up later (on any computer), and an encrypted result file students turn in on Google Classroom.

Same bones as TechHub (Vite + React, tiny path router, one data file that drives everything) — plus markdown lessons with math, per-lesson materials in tabs, and a shared grading kit.

```
npm install
npm run dev        # http://localhost:5173
npm run build      # → dist/  (deploy that folder; public/_redirects handles deep links on Cloudflare/Netlify)
```

## Where things are

| | |
|---|---|
| `src/site/lessons.js` | **The catalog.** Courses → topics → lessons, plus each lesson's materials. Nav, cards, search, and lesson pages all read from here. |
| `src/site/about.js` | Everything the front page says about you. |
| `public/lesson-files/<course>/<lesson>/` | One folder per lesson: `lesson.md` (or `index.html`) plus its materials. |
| `public/lesson-kit/yabc-lesson.js` | The grading kit (clock, log, saves, result card, encryption). Loaded by the site and by every HTML lesson. **Your public key lives here.** |
| `src/md/saveHub.js` | How a markdown lesson's checkpoints and calculators hand their work to the kit's saves. |
| `public/lesson-kit/lesson.css` | Shared look for HTML lessons/materials. |
| `public/lesson-template/lesson.html` | Starter for an HTML lesson. |
| `src/md/` | The markdown renderer: math, callouts, code, quiz checkpoints, embeds. |
| `/lessons/verify` | Teacher page — open `.yabc` result files with your private key. |

## Posting a lesson

1. Make a folder `public/lesson-files/<course>/<slug>/` and put `lesson.md` in it (or `index.html` for an interactive HTML lesson).
2. Drop any materials in the same folder: more `.md`, interactive `.html`, `.pdf`, or just a link.
3. Add an entry to `src/site/lessons.js` under the right topic:

```js
{
  slug: 'solving-linear-equations',
  title: 'Solving linear equations',
  description: 'One paragraph for the card.',
  md: 'lesson.md',            // or  file: 'index.html'
  kind: 'lesson',             // lesson | practice | lab | game | quiz | reading
  graded: true,               // ends with a result file
  minutes: 40,
  added: '2026-09-22',
  tags: ['algebra', 'two-step'],
  materials: [
    { title: 'Practice set',   file: 'practice.md',  kind: 'md',   note: '12 problems.' },
    { title: 'Balance scale',  file: 'balance.html', kind: 'html', note: 'Interactive.' },
    { title: 'Reference sheet', href: 'https://…',   kind: 'link' },
  ],
}
```

That's it — build and it's live.

## Writing a markdown lesson

Ordinary markdown, plus:

**Math** — `$x^2$` inline, `$$ … $$` on its own lines (KaTeX). Write `\$` for dollar amounts in a math-heavy page.

**Callouts**
```
> [!KEY] The one rule
> Whatever you do to one side…
```
Kinds: `NOTE TIP KEY DEFINITION EXAMPLE TRY WARNING STEPS QUESTION`. Title is optional.

**Code** — fenced blocks with `python`, `js`, `html`, `css`, `bash`, `json`, `sql` are highlighted and get a Copy button.

**Checkpoints** — a `quiz` block becomes a graded checkpoint. Multiple choice, pick-all-that-apply, or typed answers (numbers compare as numbers; `~` sets a tolerance; alternatives with `|`). Two tries: full credit, then half. Everything the student does is logged into the result file.

Typed **expressions** compare as math: with `= $6x - 2$` as the answer, `6x-2`, `-2 + 6x` and `6x − 2` are all right, but `6x - 12 + 10` (not combined) and `2(3x - 1)` (not opened up) are not. Letters, `x^2` / `x²`, and fraction or decimal coefficients all work. Word answers ("no solution") still compare as text.
````
```quiz
title: Checkpoint 1 — two-step equations
points: 1

1. Solve $3x - 5 = 16$.
   = 7
   > Add 5 to both sides, then divide by 3.

2. [2 pts] What is the first move in $5x + 8 = 3$?
   - [ ] Divide by 5
   - [x] Subtract 8 from both sides
   - [ ] Subtract 3

3. Which are prime? (pick all)
   - [x] 2
   - [x] 3
   - [ ] 4
```
````
In a material (`kind: 'md'`) the same block is a **self-check**: unlimited tries, nothing recorded.

**Embed an interactive material in the page**
````
```embed
line-explorer.html
height: 560
```
````

**Link to a material** — `[practice set](practice.md)` or `[balance scale](balance.html)` switches the lesson page to that tab.

**Hidden answers** — plain `<details><summary>Answers</summary> … </details>` works.

A lesson with at least one `quiz` block gets the Start card (name + clock) and the Finish button that seals the result file. A lesson with no quiz and `graded: true` still gets Start/Finish ("Completed").

Markdown lessons save on their own — nothing to write. Every checkpoint answer and every calculator move is kept (see [Saves](#saves)).

## HTML lessons (games, labs, sims)

Copy `public/lesson-template/lesson.html`, rename to `index.html`, build the lesson. It loads the kit with one line and uses four calls:

```js
YABC.lesson({ id: 'my-lesson', title: 'My lesson', version: '1.0', course: 'math', possible: 100 });
YABC.start(name);                     // when the student begins — starts the clock
YABC.log('answer', { q: 1, given: 'b', right: true });   // anything worth keeping
YABC.endScreen('#result', { earned, possible, sections, tier });  // renders the card + seals the file
```

…plus saves, so a student can stop and come back. Keep all of the lesson's state in one plain object and tell the kit how to read it and put it back:

```js
YABC.saveable({
  autosave: true,                                   // also keep it in this browser
  get: () => state,                                 // plain JSON — no DOM nodes, Sets, functions
  set: (s) => { state = s; showWork(); },           // draw EVERYTHING from s, answered questions too
  summary: () => ({ earned, possible, label: '3 of 5 done' }),   // what you see for a save on /lessons/verify
});
YABC.resumeUI('#yabc-resume');   // "pick up where you left off" card, on the start screen
YABC.saveUI('#yabc-save');       // "save and continue later" card, on the work screen
YABC.changed();                  // after typing that isn't logged, so the autosave catches it
```

The template does all of this; "Think it, then code it" is a full example.

Link `/lesson-kit/lesson.css` for the site's look (set `<body class="math|cs|finance">` for the course color). "Think it, then code it" in `computer-science/` is a full example.

Handing the template to an AI with "build a lesson on X, scored like Y" works well.

## Saves

A student who runs out of time picks up later, on any computer, with their work, the clock, and the log intact.

- **In this browser, automatically.** A second or two after every answer, move, or bit of typing, the kit keeps a save in the browser — one per student per lesson, so classmates sharing a computer don't overwrite each other. Next time, the start card lists "Started before?" with a **Continue** button for each name. Typing a name that already has a save asks before starting over.
- **On another computer.** While working, **Download save** gives a `YABC-SAVE_<lesson>_<name>_<date>.yabcsave` file; **Copy save code** gives the same thing as one line of text (for Chromebooks that block downloads — paste it into a Google Doc or a private comment in Classroom). On the other computer, the start card's "Open a save file or code" takes either.
- **Didn't finish?** A save opens on `/lessons/verify` too. It shows up as **SAVE — not finished**, with the points so far, how many parts are done, and (for markdown lessons) every answer and every calculator tape — so partial work can count.
- **Honest runs.** Every resume goes into the result file (which save, when it was taken, how far in) and shows as *resumed ×N* on the verify page. Once a lesson is finished the browser save is cleared and the run can't be saved again. A save only opens in the lesson it came from, under the name it was made with, and not at all if it was edited.
- Like the result file, a save is encrypted so it can't be casually read or edited; a determined student with the browser console could still read one. "Save before the hard part, try, resume, try again" is visible in the result (resume count and times), so look there if a score looks off.

Markdown lessons and the step calculator save on their own. An HTML lesson opts in with `YABC.saveable` (above).

## Grading: how the result file works

1. Student finishes → the kit builds a JSON payload (name, times, score, sections, every logged event, answers) → hashes it into an 8-character **badge code** shown on screen → encrypts it with a fresh AES-256-GCM key → wraps that key with **your RSA public key** → downloads `YABC_<lesson>_<name>_<date>.yabc`.
2. Student submits the file in Google Classroom (or pastes the code if downloads are blocked).
3. You open `/lessons/verify`, load `teacher-private-key.jwk` once (it stays in that browser's localStorage), drop the files — results and saves together. You get a table — student, lesson, time, score, tier, badge, per-question answers, and any resumes — and a CSV download. An edited file simply will not open. Result files made before saves existed (kit 1.0) still open.

**Keys.** A fresh pair was generated for this site. The public key is in `public/lesson-kit/yabc-lesson.js`. The private key is `teacher-private-key.jwk` — delivered separately, **never** committed (it's in `.gitignore`). Keep a copy somewhere safe; without it no result file can be opened. To rotate keys, use "Need a new key pair?" on the verify page and paste the new public key into the kit — old files stop opening.

## Look

Off-white paper, black ink, one accent per course (math rust, CS cobalt, finance green), Archivo for display type, Inter for body. The YABC mark is redrawn as an inline SVG (`src/site/YabcMark.jsx`) so it stays crisp anywhere; `public/yabc-mark.svg` and `public/favicon.svg` are the standalone versions, and the original banner crop is `public/yabc-logo-original.png`.
