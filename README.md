# கணக்கதிகாரம் — Tamil mathematics app

A Tamil-language learning app built from **கணக்கதிகாரம்** (Kanakkathikaram), the verse treatise on mathematics by
காரி நாயனார் of கொறுக்கையூர், usually dated to the 15th century (the edition used here gives no date). Source edition:
Saraswathi Mahal Library, Thanjavur, publication 388 (1998), `கணக்கதிகாரம்.pdf` in this folder. A second witness, the
1868 printing of the same work (72 pages), settles some misprints and supplies a few more problems — see
[docs/edition-1868.md](docs/edition-1868.md).

## What it does

| Screen | Route | Contents |
|---|---|---|
| எண்கள் | `#/numbers` | Number ↔ Tamil digits (௧௯௯௮), traditional numerals (௲௯௱௯௰௮), Tamil words |
| பின்னங்கள் | `#/fractions` | Any fraction → traditional names (கால் மா, முக்கால் மும்மா …) and symbols; fraction builder |
| வாய்ப்பாடு | `#/tables` | Multiplication tables for fractions (கால், அரைக்கால், மா …) and integers |
| அளவைகள் | `#/measures` | Length, weight, grain-volume, land and time unit chains, with a converter |
| கணக்கு முறைகள் | `#/methods` | Calculators for the book's rules (land area, gold, grain, estimation verses) |
| புதிர்கள் | `#/puzzles` | Verse puzzles with answer checking, hints and step-by-step solutions |
| பயிற்சி | `#/practice` | Multiple-choice quizzes |
| வரலாறு | `#/history` | Evidence for early Tamil mathematics: literature, inscriptions and numeral forms, old practice, the manuscript catalogue, author and printed editions |
| நூல் பற்றி | `#/about` | About the book and the edition |

### Graphics and motion

- **Puzzles** — `app/js/puzzle-art.js` draws a picture of the solution for all 83 puzzles: value flows
  (flowers doubling at shrines, gatekeepers' halves), share bars, race and growth charts, coloured grids
  (pearls for queens, buffalo milk), remainder dots and the oil-jar pourings. Each picture is computed by
  working the puzzle forward from the stored answer, and `app/tests/puzzle-art.test.js` fails if a picture
  disagrees with its answer. Pictures sit inside "தீர்வைக் காட்டு", so they never give the answer away early.
- **Methods** — `app/js/method-art.js` draws a live picture for all 46 calculators from the numbers in the
  boxes: the rule as a chain of steps, shares as bars, and the "equal rectangle" the book's rules rely on —
  a field turned into length × width, or gold as fineness × weight (the pure gold, which melting or refining
  never changes). It animates the first time and redraws quietly while you type.
  `app/tests/method-art.test.js` draws every method's worked example and checks the chain ends at the
  calculator's answer.
- **Tables** — the வாய்ப்பாடு screen draws the chosen table as bars: line i is i blocks of the multiplier
  laid end to end on a ruler of whole numbers, and (for fraction tables) the lines that land on a whole
  number turn green — four கால் make 1, twenty மா make 1. It is drawn at the screen's real width so the
  labels stay readable on phones, animates line by line, and redraws quietly while you type.
- **Practice** — after each answer, "ஏன் இந்த விடை?" shows why: an old numeral split into its place
  parts (௮௲ + ௩௱ + ௰ + ௮ = 8,318), number words split the same way, fractions as cells on the 320-cell
  board (two colours for a sum), and unit questions as a step-down chain. The score shows a ring of the
  share answered right and dots for the last 12 answers.
- **Practice motion** — each question pops in with its options arriving one by one; the right answer
  pops with a ✓ and a wrong pick shakes; the score ring sweeps to its new share and changed numbers bump;
  a 🔥 shows from a streak of 3, and every 5 right in a row brings a banner with confetti (shared
  `App.confetti`, also used by the puzzles).
- **Numbers** — under the converter, "பழைய எண் எப்படி உருவாகிறது" builds the old numeral group by group
  (௨௲ + ௨௰ + ௫ = ௨௲௨௰௫) while a counter runs up to the total, then drops the same number into today's
  place-value columns, lighting up any zero (the old system needs none: the sign itself says the place).
  The book's examples, the numeral-sign table and the large-number tables slide in row by row.
  "கோடி — எவ்வளவு பெரியது?" builds a crore from base-ten blocks (cube → rod → flat → block of 1000, then
  the same with the 1000-block as the unit, and one more ×10), with what a crore is in the book's paddy
  measure (≈ 694 நாழி, p. 140) and in counting time (≈ 115 days at one a second).
- **Fractions** — "பின்னங்கள் எப்படிப் பிறக்கின்றன" shows the two ladders of cuts the old fractions come
  from — halving (அரை → கால் → அரைக்கால் → வீசம் → அரை வீசம் → கால் வீசம்) and fifths then halving
  (நான்கு மா → இருமா → மா → அரைமா → காணி → அரைக்காணி → முந்திரி) — each piece shrinking out of the one above,
  all to one scale. The converter builds its answer as chips (கால் + மா = 3/10) before the grid fills;
  the table rows and the 18-fraction gallery animate in.
- **Puzzle pages** — verses unroll line by line; the list shows a ring filling to the share solved and
  slides in; a right answer bursts into confetti, a wrong one shakes the box; the hint slides in; the
  solution's answer pops in as chips and its steps reveal one by one (↻ replays).
- **Method pages** — the land figure draws its outline, then its guide lines and labels (↻ replays it);
  answers rise in and flash when a new number changes them; where the book's rule has a modern exact
  formula, two bars compare them to one scale; the worked steps reveal one by one (↻ replays); the
  methods list slides in.
- **Measures** — "ஒன்றுக்குள் எத்தனை?" lets you tap any link of a chain and watch one bigger unit fill up
  with the smaller ones (360 நெல் = 1 செவிடு; 7½ நாழிகை = 1 சாமம், drawn with a half cell). The converter
  splits the amount into whole units as chips (1000 உரி = 5 கலம் + 2 குறுணி + 4 நாழி). Grains per நாழி,
  the weight of a நாழி of each substance, and the four yugas are drawn as growing bars, with the yugas
  then stacked into one சதுர்யுகம்.
- **History** — the overview tiles pop in with their numbers counting up (any `data-count` inside an
  `.anim` block does this); a column chart shows the dated evidence per century, stacked by kind
  (literature, inscriptions, practice, books and printings), growing one century after another; the
  timeline slides in; evidence cards rise in with their quoted verses unrolling; the manuscripts tab
  has bars per library (maths manuscripts, with the copies of கணக்கதிகாரம் among them) and animated rows.
- **Home** — a palm leaf unfurls at the top, its binding holes pop and the cords draw, then two lines are
  "written" across it (௧ … ௲, and ஒன்று · பத்து · நூறு · ஆயிரம்); the title and lead follow. The
  puzzle-of-the-day card rises in with a bar growing to the share of puzzles solved, and the section
  tiles pop in one by one with their icons spinning in.
- **About** — the book's four parts are palm leaves that fan in one by one (each opens its part of the
  app); the app's contents are tiles whose numbers count up; and a five-step flow shows how a verse
  travels from the 1998 printed edition, through scans, OCR and checking, into the app.
- **Tables motion** — the table rows slide in when a table is chosen (quietly updated while typing),
  rows that land on a whole number are green as in the picture, the chosen preset chip stays lit, and
  "▶ ஓதிப் பார்" recites the table: one line at a time lights up in both the table and the picture,
  the way a திண்ணைப் பள்ளி class chanted it.
- **Numbers motion (more)** — the intro acts out the reading rule: ௨௲௨௱௨௰௫ is written glyph by glyph,
  each digit–sign pair is boxed and read (2 × 1000, 2 × 100, 2 × 10, 5), and the total 2,225 pops in
  (↻ replays); the converter's answers rise in and flash when a new number changes them; the measure
  sign chips pop in.
- **Fractions motion (more)** — under the intro, a zoom picture: one whole drawn as 320 cells, its first
  cell (a முந்திரி) pulses and opens out into another 320 (கீழ் முந்திரி = 1/1,02,400), ↻ replays it;
  the converter's answers rise in and flash when they change; "பின்னம் சேர்த்துப் பார்" has a bar on
  a scale of wholes that grows a coloured piece for each fraction tapped; the lower-fraction steps
  reveal when a system is opened, and the popular-list rows slide in.
- **Measures, everyday pictures** — each unit system gets a picture of how it is used, computed from the
  chain data: weights on a balance (pick a link; the smaller units drop into one pan until the beam
  levels), grain on a measuring vessel (one நாழி fills past its உரி, உழக்கு and ஆழாக்கு marks), length on
  a ruler (one முழம் = 2 சாண் = 24 விரல்), time on a day dial (60 நாழிகை ticks, 8 சாமம், 2 பொழுது) and
  land as a field (one வேலி = 20 மா plots, one மா opened into 100 குழி).
- **Live land figures** — each side of a land figure shows its current value, and the rectangle, rhombus,
  triangle, trapezium, arrow and bow fields glide to the proportions of the numbers typed (`geom()` in
  methods.js; numbers that cannot form the shape leave it as it was, and very long thin shapes are drawn
  a little fatter so they stay visible). Other figures keep a fixed outline because the book's inputs do
  not fix their shape. A label too long for the drawing becomes ①, ② with a key below. Verses unroll.
- **Puzzle question scenes** (`app/js/puzzle-scene.js`) — under each question, "கணக்கு — படமாக" acts out the
  story and leaves "?" where the answer goes: a traveller passing gates and shrines, shares cut from a
  whole, the dog chasing the boar, sons at market, remainders, jars, a balance and so on. The specs are
  data; `app/tests/puzzle-scene.test.js` runs journeys, shares and remainders against the stored answer,
  checks that every number shown is in the question, and fails if a scene gives an answer away.
- **Practice question pictures** (`app/js/practice-art.js`) — the question is pictured too, without its answer:
  numerals are written glyph by glyph, numbers drop into their places, a fraction is cut out of a whole,
  two fractions slide together, a unit box waits to be filled. Two quiz types use the picture as the
  question: "படம் → பின்னம்" (shaded cells of 320) and "கட்டைகள் → எண்" (base-ten blocks). After a wrong
  pick, two bars compare it with the right answer. `app/tests/practice-art.test.js` counts every block
  and cell drawn and checks that no question picture contains its answer.
- **History evidence pictures** (`app/js/history-art.js`) — 115 of the 144 evidence cards show what the source
  says: the two ways of feeding the elephant, the holed bowl that sinks in one nāḻikai, poles and cord at noon,
  signs read left to right, tables as rectangles cut into parts, years and values on one scale. Cards whose
  content is not a quantity or a thing that can be drawn stay as text. The overview opens with six steps in how
  numbers were written, each linking to its evidence; letter shapes are in today's type and the caption says so.
  `app/tests/history-art.test.js` checks that every number shown is in that item's own text (or is declared as
  following from it), that parts add up and bars are to scale, and that scale labels never collide.
- **Home pictures** (`app/js/home-art.js`) — the nine section icons are small moving pictures of what is
  inside (௧ → ௰ → ௱ → ௲, three quarters of a square, a 3 × 3 table, a balance that settles, a field ruled
  4 × 2, a stone with three strokes, fanned palm leaves …); they play again when the pointer or keyboard comes
  to a tile. A card writes today's date in the old number signs, sign by sign, with how each sign is read and
  one worked example of the rule from the year itself. The puzzle-of-the-day card shows a peek of that
  puzzle's question picture (`PuzzleScene.preview`, the same picture as on the puzzle page, without a button
  so it can sit inside the link). `app/tests/home-art.test.js` checks the signs of every number from 1 to 9999
  against `tamil.js`, every date of nine years, and what each icon draws.
- **About pictures** (`app/js/about-art.js`) — the author's own verse (preface, verse 25) is written on a
  palm leaf, and the words that give his country, town, father and name light up one by one, each with its
  label; the sixty rules the preface counts fill in kind by kind (land 23, gold 20, paddy 6, rice 2, stone 3,
  kāl 1, general 5); a page map shows which pages of the 1998 edition the app's puzzles, methods, measures,
  fractions, history items and manuscript list come from, with a reading line sweeping across the book; and
  the five steps from printed book to app have small moving pictures instead of emoji.
  `app/tests/about-art.test.js` checks the verse and the lit words against the author record, the sixty
  against the data, and every mark on the page map against the page its item cites.
- **Tables stage** (`app/js/table-art.js`) — one line of the table as a picture, above the table. For a
  fraction table a whole is a square cut into as many cells as the denominator (320 for முந்திரி, as 20 × 16),
  each line adds one more piece, and a square that fills up turns green: 4 × கால் fills one square, 5 × கால்
  starts the next. For a whole-number table the line is that many rows of cells, ten rows to a block.
  The recite button drives it (one new piece per line) and keeps the stage in view under the menu bar while
  the table scrolls; touching any line of the table, the ‹ › buttons, or a "comes to a whole" chip shows that
  line. `app/tests/table-art.test.js` counts the cells, pieces and full squares drawn against the arithmetic
  of the line for every preset table.
- **Big-number ladder comparisons** (`app/js/ladder-art.js`) — the familiar magnitudes on the பேரெண் ஏணி are
  pictures instead of dashed lines. At the top the whole ladder is one strip from 1 to 10²¹⁰ with a line for
  every name and the comparisons pinned at their powers of ten (pins that would touch step up a level; the
  stretch up to the atoms in the universe is tinted): all five fall within the first 15 names, and 19 of the
  30 names are larger than the count of atoms. In the list each comparison sits above the last name it
  exceeds, with a small moving picture (people on a globe, grains on a dune, twinkling stars, a turning
  atom, 10¹⁰⁰), a dot sliding to its place on the seven ×10 steps between its two names, and its size counted
  in dots of the lower name (800 கோடி = 8 squares of a hundred; the stars from 10 to 1,000 சங்கம்); the googol
  also writes out its hundred zeros. `app/tests/ladder-art.test.js` checks the two names, the multiples,
  the dots drawn and every position.
- **Ladder, upper half** — the names from பிரளயம் to அனந்தம் were re-read against the book (pp. 123–124): every
  name and power agrees, and the two names the book prints a second time after உற்பலம் are shown as printed
  with a note. Every row now groups its blocks in fives and tens and ends with their count, and says how it
  comes from the row before ("= பிரளயம் × கோடி"). Four more comparisons sit above the googol, each with its
  source: possible chess games ≈ 10¹²⁰ (Shannon, 1950), 100! ≈ 9.33 × 10¹⁵⁷ (computed exactly in the test),
  legal positions on a Go board ≈ 2.08 × 10¹⁷⁰ (Tromp, 2016) and Planck volumes in the observable universe
  ≈ 10¹⁸⁵ (an order of magnitude from the standard constants). The last four names have no comparison.
- **Numbers page in three steps** — `#/numbers/write` (the rule, the converter, the book's examples; the default),
  `#/numbers/signs` (the signs and measure signs) and `#/numbers/big` (the crore, the ladder, the name lists),
  switched by chips under the title. On the ladder the strip and the nine comparison cards show first; the
  thirty rows open with "எல்லா 30 பெயர்களையும் வரிசையாகக் காட்டு".
- **Signs as quantities** (`app/js/sign-art.js`) — on the குறிகள் step each of the twelve signs is drawn as what it
  is worth: ௧–௯ as dots in a frame of nine, ௰ a rod of ten cells, ௱ a square of ten rods, ௲ ten squares stacked,
  with the chain ௰ = 10 × ௧, ௱ = 10 × ௰, ௲ = 10 × ௱. The test counts the cells drawn against each sign's value.
- **Old and modern writing side by side** (`app/js/write-art.js`) — on the எழுதும் முறை step one number (six examples,
  or any from 1 to 9,999) is written in the old signs above and in modern digits below, with a line from each
  old group to its place-value column. A column with no line is a zero, drawn in red: 2,005 is ௨௲௫ in three
  signs but needs four digits, two of them zeros. The test checks every number to 9,999 against tamil.js.
- **Home as a showcase** — a one-line introduction, then the nine sections as a compact 3 × 3 grid of moving icons
  (on phones too, so every section is on the first screen), then "செயலியிலிருந்து": one large live picture taken
  from inside the app — this year in old and modern writing, the signs for ten, a hundred and a thousand as
  quantities, or a ladder comparison. A different one opens on each visit (a visit count kept on the device)
  and three dots switch between them; today's date and the puzzle of the day follow.
- **One picture style** (`app/js/icons.js`) — the pictures no longer use emoji, which every phone draws differently.
  About a hundred drawn icons replace them: a 24 × 24 box, flat colour, one dark outline of one weight. The
  eleven four-legged animals share one body and the people one figure, varied by a few features, so they
  match in size and weight. Puzzle scenes, puzzle pictures and history pictures swap the emoji for the
  drawing as they render (`Icons.swap`), so the picture specs still name things by emoji.
  `app/tests/icons.test.js` checks that every emoji named has a drawing and that none is left in any output.
- **Quantity colours** (`app/js/palette.js`) — one colour for each place value, the same on every page: ones blue,
  tens orange, hundreds green, thousands purple, then ten-thousand, lakh, ten-lakh and crore. It is used by
  the sign tiles, the old-and-modern writing picture, the numeral builder and its columns, the eight cubes up
  to a crore, the ladder blocks (crore), the practice blocks and the signs of today's date. An empty place is
  red wherever a zero is shown. Materials have their own colours (gold, paddy, rice, land, water, stone,
  length, weight, time), shown as a dot before each rule's section and each unit system; no colour stands
  for two kinds of quantity (`app/tests/palette.test.js`).
- **Typography** — verses are set like a page of the book: a warm paper tint with a rule down the left edge,
  larger and slightly heavier type, wider line spacing. They are set in Noto Serif Tamil, bundled as one variable
  file (`app/fonts/NotoSerifTamil.woff2`, Tamil subset, 53 KB, SIL Open Font License — `OFL-NotoSerifTamil.txt`)
  and cached for offline use. The old numeral signs are drawn from the bundled face
  first (it has all of U+0BE6–0BFA), bolder and larger, so they look the same on every device; the fraction
  signs of the Tamil Supplement block still fall back to a system face.
- **Motion** — any element with class `anim` animates the first time it scrolls into view (app.js adds
  `play`; the CSS staggers each piece by its `--d` delay). This covers the puzzle pictures (↻ replays one),
  the large-number ladder, the 320-cell fraction grids and the measure chains/bars. With the system's
  "reduce motion" setting on, everything shows at once with no animation.

### History data and its sourcing rule

| File | Contents | Rule |
|---|---|---|
| `app/data/history_evidence.json` | What the 1998 edition says (79 items) | Every item carries the book page; nothing from outside the book |
| `app/data/history_manuscripts.json` | Manuscript types, collections, the manuscript list (69), lost works, editions, author | From the book's chapters and appendices; its own conflicting totals are recorded in `notes` |
| `app/data/history_external.json` | Facts not in the book (65 items) and a `rejected` list of claims that could not be supported | Shown only if `verification` is `verified`/`partly` **and** a source link is given; the build and tests reject anything else. The app labels these "நூலுக்கு வெளியே". Old practice read from the 1868 printing of the work itself carries `edition: "1868"` and is labelled "1868 அச்சுப் பதிப்பு" |

Where the book itself slips (e.g. a line of நன்னூல் credited to Tolkappiyar, or 1862 given as the earliest
printing when printings of 1855–57 survive), the app shows the correct information with a note saying what
the book prints.

### Puzzle and calculator data

Puzzles (`app/data/puzzles_*.json`) quote the manuscript in two parts so that the app never shows an answer
before the learner has tried:

| Field | Meaning |
|---|---|
| `verse` | The part of the manuscript passage that poses the puzzle — shown above the answer boxes. Empty when the book poses the puzzle in prose and the quoted verse is only the solution rule |
| `verseAnswer` | The rest of the same passage: the manuscript's own working and answer — shown only inside "தீர்வைக் காட்டு". `verse` + `verseAnswer` is the passage exactly as printed |
| `verseHasAnswer` | `true` when a passage cannot be cut without breaking it and names its own answer; the app keeps it folded behind a warning |
| `verseNoteTa` | A short Tamil note wherever the print has a misprint that affects a number or the sense. Passages keep the printed reading; the note says what the arithmetic requires |
| `source` | `{ printedPage, pdfPage }` for the 1998 edition, or `{ edition: "1868", page }` for something taken from the 1868 printing (shown as "1868 பதிப்பு பக். N") |
| `edition1868` | `{ page, verse?, noteTa, noteEn }` — how the 1868 printing reads a passage the app has from 1998. Shown inside "தீர்வைக் காட்டு" for puzzles and under the verse for calculators; the 1998 text is not altered |
| `answerFields` | What the learner types. Every value was reproduced by a second checker solving from `problemTa` alone, and tested for uniqueness |

Calculator formulas (`methods.json`, `land.json`) are JavaScript expressions over the input keys. They may
return a BigInt for exact whole numbers of any size (the chessboard rule does), and an output may carry its
own `formula`. `tools/apply-content-review.js`, `tools/apply-label-fixes.js` and `tools/apply-verse-splits.js`
are the scripts that applied the second check; answers, formulas and problem statements were changed only on
an arbiter's decision.

**Double-checking.** Every puzzle, calculator and history item was checked a second time by an independent
reader (puzzles: solved blind and compared with the page image; calculators: formulas re-run on the book's
examples). Details for the history items: book items
against the page image, outside items by re-opening each source. An item that passed carries
`review: {by, severity|verdict}` (shown in the app as "இருமுறை சரிபார்த்தது ✓") and the checker's remarks in
`reviewNotes` (kept in the data file, not shipped to the app). The scripts that applied those passes are
`tools/apply-history-review.js` and `tools/apply-external-review.js`; `tools/add-early-editions.js` records
the pre-1862 printings; `tools/add-ifp-manuscript.js` records a palm-leaf manuscript that can be viewed online
(Adyar Library no. 74385, in the French Institute of Pondicherry's Archive of Mathematical Practices): an outside item
with `tab: "manuscripts"`, shown under the book's catalogue on the ஓலைச்சுவடிகள் tab. Its images are linked, not copied. What is taken from the 1868 printing was read a second time from its page images by an
independent reader, and corrected where the two readings differed ([docs/edition-1868.md](docs/edition-1868.md), §7). Inscription passages published in Roman transliteration also carry the Tamil-script
text (`quote.tamilText`, with `tamilBasis` = `printed-source` or `converted`).

Plain HTML/CSS/JavaScript, no build step and no dependencies. It works offline once loaded (PWA) and can be
installed on a phone from the browser menu ("Add to home screen").

## Look and feel

The theme is Apple-inspired in layout, colour and type:
- **Colour:** Apple's system palette (systemBlue, systemGreen, systemRed, systemOrange, grouped backgrounds, label
  greys), light mode only — the app stays light even when the device is set to dark (the user's choice). With "Increase Contrast" turned on, Apple's
  accessible variants are used. Small text uses the readable versions of these hues (Apple's web link blue #0066cc, button blue #0071e3, grey #6e6e73) so all text meets WCAG AA contrast.
- **Type:** SF Pro wherever the device has it (all Apple devices). Apple's licence does not allow bundling SF Pro, so
  other devices use their own system face for Latin text. Tamil uses **Anek Tamil** (SIL Open Font Licence, bundled
  in `app/fonts` with `OFL.txt`; subset to the Tamil block, about 19 KB per weight).
- Every colour, radius and font is a variable at the top of `app/css/style.css`.

## Run it

```powershell
python tools/serve.py
```

then open http://localhost:8765. `tools/serve.py` is a small dev server that makes the browser revalidate every
file; the plain `python -m http.server` lets browsers reuse stale copies after an edit. Opening
`app/index.html` directly also works (offline caching needs a server).

**After changing any file under `app/`, run `node tools/build-data.js`.** Besides bundling the data it stamps
every css/js URL in `index.html` and `sw.js` with a version hash, so a browser (or an installed copy of the
app) never mixes old and new files. Always run it before publishing.

## Project layout

```
app/
  index.html, css/style.css, manifest.webmanifest, sw.js, icons/
  js/tamil.js        core library: numerals, number words, exact fractions, traditional fraction names
  js/app.js          hash router and shared helpers
  js/views/*.js      one file per screen
  js/data.js         GENERATED from app/data/*.json — do not edit
  data/              book-derived content (units, methods, land, puzzles_*.json) — edit these
  data/units_ta.json Tamil wording for notes that units.json records in English
  tests/             node:test suites
tools/build-data.js  bundles app/data/*.json into app/js/data.js, validates formulas, stamps asset versions
tools/serve.py       dev server with no-cache headers (app on 8765; `python tools/serve.py 8766 review`)
tools/make-icons.py  regenerates the PNG install icons in app/icons
tools/make-review.py builds review/ — every verse next to its scanned page, for proofreading
tools/add-1868-edition.js  records the 1868 printing: its readings beside the 1998 text, and what is taken from it
docs/edition-1868.md analysis of the 1868 printing: identification, page index, what was taken and what was not
review/              GENERATED, local only: contains scans of the copyrighted edition — never publish
```

## Install on a phone

Host the `app/` folder on any HTTPS site (GitHub Pages, Netlify, your own server). Opening it in Chrome on
Android shows a "நிறுவு" (Install) button in the app header; on iPhone use Share → Add to Home Screen. Once
installed it works offline.

## Proofread the verses

```powershell
python tools/make-review.py
```

```powershell
python tools/serve.py 8766 review
```

Open http://localhost:8766. Uncertain verses come first. Correct the text in the box, press
"திருத்தத்தை நகலெடு", and paste it as the item's `"verse"` value in the data file shown; then rebuild.

## Editing content

1. Edit or add entries in `app/data/*.json` (each item records its book page in `source.printedPage`).
2. `node tools/build-data.js`
3. `node --test app/tests`

Verses were cleaned from OCR of the scanned edition and are marked with `verseConfidence`; items marked
`medium`/`low` should be checked against the page image before publishing.

## Notes on the source

- **Page numbers:** PDF page = printed page + 17. Data files store both (`printedPage`, `pdfPage`).
- **Numerals follow the book (p. 24):** a lakh is written ௱௲ and each sign multiplies the group before it,
  so 11,22,225 = ௰௧௱௲௨௰௨௲௨௱௨௰௫. Crores have no sign and are written as a word.
- **Fractions follow the book's example (p. 41):** 24/25 = முக்கால் நான்கு மா அரைக்காணி முந்திரி கீழ் நான்கு மா.
- **Second witness (1868):** the Prabhava-year printing from the Vidyavilasa press, read from the Tamil Digital
  Library scan `TVA_BOK_0048257` (whose file name says 1928; the Roja Muthiah Research Library dates the same
  printing 1868). PDF page = printed page. It supplies the full last line of the ten-forts verse, the correct
  first word of the paddy-to-rice verse, a complete verse for the drum-shaped field, the number signs behind a
  garbled word in a flowers puzzle, five puzzles, one rule and three pieces of old practice. Identification,
  page index and the list of what was taken: [docs/edition-1868.md](docs/edition-1868.md). The scan is not in the repo.
- **Book errors:** where the 1998 printing has an arithmetic slip or misprint (e.g. the pearl-necklace share
  printed 1052 for 1152, p. 594), the app uses the corrected value and the item's `notes` field records it.
- **Conflicting systems:** the book has three incompatible lower-fraction (கீழ்வாய்) systems and three small-time
  systems; the app shows them side by side rather than choosing one. `units.json → consistencyChecks` lists
  the 10 places where the book's own figures disagree.

## Publishing

- Source: https://github.com/cictdl/kanakkathikaram (the 1998 PDF and the `review/` page scans are not in the repo — they are copyrighted).
- Live app (GitHub Pages, served from the `gh-pages` branch, which holds the `app/` folder): https://cictdl.github.io/kanakkathikaram/
- To update the live app after changes: `node tools/build-data.js`, commit to `main`, then
  `git subtree split --prefix app -b gh-pages` and `git push -f origin gh-pages`.
- `docs/digital-archives-card.html` is the link card for Digital Archives → CICT Lexical Tools.
