// Records what the app takes from a second printed witness of கணக்கதிகாரம்: the Prabhava-year (1868) printing
// from the Vidyavilasa press (72 pp.), read from the Tamil Digital Library scan TVA_BOK_0048257 (whose file name
// says 1928) and identified with the Roja Muthiah Research Library copy dated 1868, which has the same title page.
//
//   - history_external.json : the printing itself (with an entry for the editions list) and three pieces of old
//                             practice taken from it (animal lifespans, army units, the pit test for land)
//   - methods.json          : the rule for estimating a field's yield from five ears of paddy
//   - edition1868 blocks    : this printing's reading beside verses the app already has from the 1998 edition,
//                             where it completes a line, corrects a misprint or differs
//   - history_manuscripts   : the author's verse as this printing reads it
// New puzzles from this printing are in app/data/puzzles_E.json. Old text is given as printed (words run together
// in the print); every explanation is written for this app. Safe to re-run: items are replaced by id.
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'app', 'data');
const load = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
const save = (f, d) => fs.writeFileSync(path.join(dir, f), JSON.stringify(d, null, 1) + '\n');
const upsert = (list, item) => { const i = list.findIndex((x) => x.id === item.id); if (i < 0) list.push(item); else list[i] = { ...list[i], ...item }; };

const RMRL = 'https://archive.org/details/rmrl_14044_1868';
const src = (pages) => [{ title: `Karinayanar, Kanakkatikaram, Vidyavilasa Muttiraksharasalai, [Chennai], 1868 — ${pages} (Roja Muthiah Research Library copy, Internet Archive)`, url: RMRL }];

// ---- history: the printing and three pieces of practice --------------------------------------------------
const ext = load('history_external.json');
upsert(ext.items, {
  id: 'kanakkatikaram-1868-vidyavilasa-printing',
  kind: 'text',
  titleTa: 'கணக்கதிகாரம்: 1868 (பிரபவ ஆண்டு) அச்சுப் பதிப்பு — இச்செயலியின் இரண்டாம் சான்று',
  titleEn: 'Kanakkatikaram: the 1868 (Prabhava year) printing, used here as a second witness',
  periodTa: '1868 (பிரபவ ஆண்டு, பங்குனி)',
  centuryCE: 19,
  summaryTa: 'இப்பதிப்பின் தலைப்புப் பக்கம் சொல்வது: ‘கணக்கதிகாரம். இந்நூல் கொறுக்கையூர் காரிநாயனார் அருளிச்செய்தது’; களத்தூர்த் தமிழ்ப்புலவர் வேதகிரி முதலியாரின் குமாரர் ஆறுமுக முதலியாரால் பரிசோதிக்கப்பட்டு, ம-சுந்தர முதலியாராலும் சுப்பிரமணி ஐயராலும், பின்னவரின் வித்தியாவிலாச முத்திராக்ஷரசாலையில் பதிப்பிக்கப்பட்டது; நாள்: பிரபவ ஆண்டு, பங்குனி மாதம். சுந்தர முதலியாரின் பங்கு என்ன என்று தனியாகச் சொல்லப்படவில்லை; சுப்பிரமணி ஐயரின் பெயருக்கு முன் ஓர் ஊர்ப்பெயர் உள்ளது, அதன் வாசிப்பு உறுதியில்லை. ஆங்கில ஆண்டு தலைப்புப் பக்கத்தில் இல்லை. ரோஜா முத்தையா ஆராய்ச்சி நூலகப் பட்டியல் இதே அச்சகத்தின் 72 பக்கப் படியை [சென்னை], 1868 என்று குறிக்கிறது; அப்படியின் தலைப்புப் பக்கமும் இதுவே. தமிழ் இணையக் கல்விக்கழக மின்னூலகத்தில் உள்ள இதே பதிப்பின் வருடற்படியின் கோப்புப் பெயரில் 1928 என்று உள்ளது; பிரபவ ஆண்டு அறுபது ஆண்டுக்கு ஒருமுறை (1867–68, 1927–28) வருவதால் வந்த வேறுபாடு இது. இச்செயலி ரோஜா முத்தையா நூலகப் பட்டியலின்படி 1868 என்று கொள்கிறது. நூலின் வரிசை: பாயிரம்; எண், நுட்பம், நிறை, முகத்தல், கால அளவுகள்; நிலவழி; பொன்மாற்று; நெல், அரிசி; கால்வழி, கல்வழி, நீர்வழி; பொதுக் கணக்குகள்; முத்துப் பங்கீட்டுச் சக்கரங்கள்; ஆணிக்கோவை; மாற்றுக் கணக்கு; பேரெண் பெயர்கள். 1998 பதிப்பில் உள்ள சில அச்சுப்பிழைகளையும் விடுபாடுகளையும் தெளிவுபடுத்த இச்செயலி இப்பதிப்பைப் பயன்படுத்துகிறது; அந்த இடங்களில் ‘1868 அச்சுப் பதிப்பில்’ என்ற குறிப்பு உள்ளது. இதிலிருந்து சேர்த்த கணக்குகளும் அப்படியே குறிக்கப்பட்டுள்ளன.',
  summaryEn: 'The title page reads: Kanakkatikaram, composed by Karinayanar of Korukkaiyur; examined by Arumuga Mudaliar, son of the Tamil scholar Vedagiri Mudaliar of Kalathur, and published by M. Sundara Mudaliar and Subramani Iyer at the latter\'s Vidyavilasa press; dated Prabhava year, Panguni month. The page does not say what part Sundara Mudaliar had, and a place name printed before Subramani Iyer\'s name could not be read with certainty. It gives no Common Era year. The Roja Muthiah Research Library catalogues a 72-page copy from this press as [Chennai], 1868, and that copy has this same title page. The scan of the same printing in the Tamil Digital Library carries 1928 in its file name; the Prabhava year comes round every sixty years (1867–68, 1927–28), which explains the difference. This app follows the Roja Muthiah catalogue and treats it as 1868. Order of contents: preface; numbers, minute fractions, weights, capacity and time; land; gold fineness; paddy and rice; remeasuring, stone and water; general puzzles; number squares for sharing pearls; assay needles; alloying; names of very large numbers. The app uses this printing to clear up some misprints and gaps in the 1998 edition, marking those places "in the 1868 printing", and marks the puzzles and rules added from it in the same way.',
  quote: null,
  mathTopicTa: 'தமிழ்க் கணக்கு நூல்கள்',
  sources: [
    { title: 'Roja Muthiah Research Library copy (catalog ID 14044): Karinayanar, Kanakkatikaram, Vidyavilasa Muttiraksharasalai, [Chennai], 1868, 72 pp. — Internet Archive record', url: 'https://archive.org/metadata/rmrl_14044_1868' },
    { title: 'Title page of that copy (Prabhava year, Panguni month), Roja Muthiah Research Library scan', url: 'https://archive.org/download/rmrl_14044_1868/page/n0.jpg' },
    { title: 'Tamil Digital Library scan of the same printing (file TVA_BOK_0048257, named 1928) — Internet Archive record', url: 'https://archive.org/details/tdl.48257-nuul-knnkktikaarm' },
  ],
  verification: 'verified',
  notes: 'Read page by page from the TVA scan (72 image-only pages). The RMRL record gives publisher, place, year and extent; its first page image shows the identical title page, border and wording. Title page wording: “…ஆறுமுகமுதலியாரால் பரிசோதித்து, ம - சுந்தரமுதலியாரால் [a one-word place line, read doubtfully as நேலடூர்] சுப்பிரமணிஐயரவர்களால் தமது வித்தியாவிலாசமுத்திராக்ஷரசாலையில் பதிப்பிக்கப்பட்டது. பிரபவ௵ - பங்குனி௴.” The Internet Archive lists RMRL copies of other printings of this work dated 1855, 1856, 1857, 1859, 1860, 1862, 1865, 1867, 1869, 1872, 1874, 1880, 1881, 1883, 1884, 1888, 1893, 1894, 1896, 1899, 1900, 1902, 1905, 1913, 1918 and 1924; only the 1868 one is entered here.',
  editions: [
    { year: 1868, titleTa: 'கணக்கதிகாரம்', editorTa: 'ஆறுமுக முதலியார் (பரிசோதித்தவர்)', publisherTa: 'வித்தியாவிலாச முத்திராக்ஷரசாலை', placeTa: '[சென்னை]', usedTa: 'இச்செயலியின் இரண்டாம் சான்று',
      noteTa: 'பிரபவ ஆண்டு, பங்குனி; 72 பக்கங்கள். ரோஜா முத்தையா ஆராய்ச்சி நூலகத்தில் உள்ள படி; தமிழ் இணையக் கல்விக்கழக மின்னூலகப் படியின் கோப்புப் பெயரில் 1928 என்று உள்ளது. இச்செயலி இரண்டாம் சான்றாகப் பயன்படுத்தும் பதிப்பு.' },
  ],
  addedBy: 'edition-1868',
});
upsert(ext.items, {
  id: 'animal-lifespans-in-one-verse',
  kind: 'practice',
  titleTa: 'உயிர்களின் வயது: ஒரு வெண்பாவில் ஏழு எண்கள்',
  titleEn: 'Lifespans of animals, packed into one verse',
  periodTa: 'கணக்கதிகாரம் — 1868 அச்சுப் பதிப்பின்படி',
  centuryCE: null,
  edition: '1868',
  summaryTa: 'கால அளவுகளைச் சொன்ன பிறகு கணக்கதிகாரம் உயிர்களின் வயதையும் ஒரு வெண்பாவில் தருகிறது. உரையின்படி: யானைக்கும் மனிதருக்கும் 100; பசுவுக்கும் எருதுக்கும் 20; எருமைக்கடாவுக்கு 30; குதிரைக்கு 32; ஆட்டுக்கு 12; நாய்க்கு 15; ஒட்டகத்துக்கு 73. பாடல் இந்த எண்களைப் பெருக்கலாகவே சொல்கிறது: ‘நாலஞ்சு’ (4 × 5 = 20), ‘ஆறஞ்சு’ (6 × 5 = 30), ‘நாலெட்டு’ (4 × 8 = 32), ‘நான்மூன்று’ (4 × 3 = 12), ‘மூவஞ்சு’ (3 × 5 = 15), ‘எழுவதே மூன்று’ (73). வாய்ப்பாட்டை மனப்பாடம் செய்தவர்களுக்கு நினைவில் நிற்கும் வடிவம் இது. இவை அக்காலத்தில் வழங்கிய மதிப்பீடுகள்; இன்றைய அளவீடுகள் அல்ல.',
  summaryEn: 'After the units of time the Kanakkatikaram gives the lifespans of living things in a single verse. By the gloss: elephant and man 100; cow and bull 20; buffalo bull 30; horse 32; goat 12; dog 15; camel 73. The verse states the numbers as products — "four fives" (20), "six fives" (30), "four eights" (32), "four threes" (12), "three fives" (15), "seventy and three" (73) — a form that sticks for anyone who has the tables by heart. These are the estimates current at the time, not modern measurements.',
  quote: { text: 'ஆனைமநுவாண்டுநூ றாமெருதுமாமாவா\nமேனையொட்டகத்துக்காண் டெண்ணிடிலே-மானனையா\nநாலஞ்சுமாறஞ்சு நாலெட்டுநான்மூன்று\nமூவஞ்செழுவதே மூன்று.', workTa: 'கணக்கதிகாரம்', ref: '1868 அச்சுப் பதிப்பு, பக். 13–14' },
  mathTopicTa: 'காலக் கணக்கு',
  sources: src('pp. 13–14'),
  verification: 'verified',
  review: { by: 'second reader, 1868 page images re-read', verdict: 'fix' },
  reviewNotes: 'Verse and the seven gloss numbers confirmed. One word quoted in the summary corrected to the verse\'s own form (எழுவதே).',
  notes: 'Verse runs from the foot of p. 13 to the top of p. 14; gloss on p. 14 gives 100, 20, 30, 32, 12, 15, 73. Given as printed (words run together). The first letter of line 2 is faint in the scan; read as மே by the sandhi with line 1 (…மாவாம் + ஏனை).',
  addedBy: 'edition-1868',
});
upsert(ext.items, {
  id: 'army-units-pathathi-thandu-akkuroni',
  kind: 'practice',
  titleTa: 'அணிவகுப்பு: பதாதி, தண்டு, அக்குரோணி',
  titleEn: 'Reckoning an army: pathathi, thandu, akkuroni',
  periodTa: 'கணக்கதிகாரம் — 1868 அச்சுப் பதிப்பின்படி',
  centuryCE: null,
  edition: '1868',
  summaryTa: 'படையை எண்ணும் அலகுகளைக் கணக்கதிகாரம் ஒரு வெண்பாவில் தருகிறது. யானை 10, தேர் 3, குதிரை 100, காலாள் 1000 சேர்ந்தது ஒரு பதாதி. 82 பதாதி ஒரு தண்டு; 100 தண்டு ஓர் அக்குரோணி. ஆகவே ஒரு தண்டில் தேர் 246, யானை 820, குதிரை 8,200, காலாள் 82,000 என்றும், ஓர் அக்குரோணியில் தேர் 24,600, யானை 82,000, காலாள் 82,00,000 என்றும் உரை கணக்கிடுகிறது. விதிப்படி அக்குரோணியில் குதிரை 8,20,000 வர வேண்டும்; 1868 அச்சில் அந்த இடத்தில் யானைக்குரிய எண்ணே (82,000) அச்சாகியுள்ளது. அடுத்த பாடல் இதே போன்ற வேறு எண்ணிக்கைகளைத் தருகிறது: யானை 25 ஓர் அணி (உரையில் இந்த இடத்தில் ‘அக்குரோணி’ என்று அச்சாகியுள்ளது); குதிரை 85 ஒரு மொத்தம்; ஆடு, பசு, எருமை ஒவ்வொன்றும் 80 கூடியது ஒரு திறம்.',
  summaryEn: 'The Kanakkatikaram gives the units for counting an army in one verse. Ten elephants, 3 chariots, 100 horses and 1000 foot make a pathathi; 82 pathathi make a thandu; 100 thandu make an akkuroni. The gloss works this out: a thandu has 246 chariots, 820 elephants, 8,200 horses and 82,000 foot; an akkuroni has 24,600 chariots, 82,000 elephants and 82,00,000 foot. By the rule an akkuroni should have 8,20,000 horses; the 1868 print repeats the elephants\' figure (82,000) there. The next verse gives further counts of the same kind: 25 elephants an ani (the gloss prints "akkuroni" at this point); 85 horses a mottham; 80 each of goats, cows and buffaloes together a thiram.',
  quote: { text: 'கரிபத்துத்தேர்மூன்றுகாலாளோராயிரமாம்\nபரிநூறதாகும்பதாதி—வருதொகைதான்\nஎண்பதிருமடங்குதண்டாமவைநூறு\nகொண்டதொருவக்குரோணிகூறு,', workTa: 'கணக்கதிகாரம்', ref: '1868 அச்சுப் பதிப்பு, பக். 18–19 (அணிவகுப்பு)' },
  mathTopicTa: 'எண்ணுதல்',
  sources: src('pp. 18–19'),
  verification: 'verified',
  review: { by: 'second reader, 1868 page images re-read', verdict: 'fix' },
  reviewNotes: 'Verse and every gloss figure confirmed, including the 82,000 printed for horses in an akkuroni. Summary corrected to say that the gloss prints அக்குரோணி for the 25 elephants the verse calls an அணி.',
  notes: 'Verse at the foot of p. 18, gloss across pp. 18–19. Gloss figures for a thandu: chariots 246, elephants 820, horses 8,200, foot 82,000; for an akkuroni: chariots 24,600, horses printed 82,000 (should be 8,20,000 by 100 x 82 x 100), elephants 82,000, foot 82 lakh. The second verse (p. 19): elephants 25 (verse: ஓரணி; gloss: ஒரு அக்குரோணி), horses 85, goats/cows/buffaloes 80.',
  addedBy: 'edition-1868',
});
upsert(ext.items, {
  id: 'land-test-by-refilling-a-pit',
  kind: 'practice',
  titleTa: 'நிலந்தூர்த்தல்: குழி தோண்டி நிரப்பி நிலத்தின் தரம் அறிதல்',
  titleEn: 'Testing land by digging a pit and filling it back',
  periodTa: 'கணக்கதிகாரம் — 1868 அச்சுப் பதிப்பின்படி',
  centuryCE: null,
  edition: '1868',
  summaryTa: 'நிலத்தின் தரத்தை ஓர் எளிய சோதனையால் அறியும் வழியைக் கணக்கதிகாரம் சொல்கிறது. நிலத்தின் நடுவே ஒரு குழி தோண்டி, தோண்டிய மண்ணையே மீண்டும் அதில் இட்டு நிரப்ப வேண்டும். தலை (நல்ல) நிலத்தில் மண் மிஞ்சும்; இடை நிலத்தில் சரியாக நிரம்பும்; கடை நிலத்தில் மண் போதாது. எண் எதுவும் இல்லாத விதி இது; நிலத்தை அளப்பதோடு அதன் தரத்தையும் மதிப்பிட்டார்கள் என்பதைக் காட்டுகிறது. வளரும் செடிகளைக் கொண்டு நிலத்தை மூன்று தரமாகப் பிரிக்கும் பாடலோடு இதைச் சேர்த்துப் படிக்கலாம்.',
  summaryEn: 'The Kanakkatikaram gives a simple test for the quality of land. Dig a pit in the middle of the field and put the same earth back. On the best land earth is left over; on middling land it fills exactly; on poor land there is not enough. A rule with no numbers in it, it shows that land was graded as well as measured, and it goes with the verse that sorts land into three grades by the plants growing on it.',
  quote: { text: 'தலைநிலம் குழிகொண்டு தூர்த்தால் மண்மிகும் இடைநிலத்துக்குச் சரியொக்கும் கடைநிலத்துக்குப் போதாது', workTa: 'கணக்கதிகாரம்', ref: '1868 அச்சுப் பதிப்பு, ப. 33 (‘நிலந்தூர்த்தல்’ பாடலின் உரை)' },
  mathTopicTa: 'நிலவளம்',
  sources: src('p. 33'),
  verification: 'verified',
  review: { by: 'second reader, 1868 page images re-read', verdict: 'confirmed' },
  reviewNotes: 'The quoted gloss agrees with p. 33 letter for letter.',
  notes: 'Heading நிலந்தூர்த்தல், a venba and its one-line gloss, p. 33. The gloss is quoted rather than the verse, one letter of whose third line is unclear in the scan.',
  addedBy: 'edition-1868',
});
save('history_external.json', ext);

// ---- a rule not yet in the app: yield from five ears ---------------------------------------------------------
const methods = load('methods.json');
upsert(methods, {
  id: 'five-ears-yield',
  titleTa: 'ஐந்து கதிரால் விளைச்சல் மதிப்பீடு',
  titleEn: 'Estimating a field\'s yield from five ears of paddy',
  section: 'நெல்',
  source: { edition: '1868', page: 25 },
  verse: 'ஐவகைக்கதிரினெல்லையைந்தினுக்கீந்துபின்னை\nசெவ்வையாய்மாவினாலேசேர்ந்ததோர்பொருளைத்தேர்ந்து\nகைதவமூன்றில்மாறிக்கழித்ததுகலத்திற்கண்டு\nசெய்நிலம்நெல்லதாகச்செப்பிடுந்திருந்தவென்றார்,',
  verseConfidence: 'medium',
  meaningTa: 'விளைந்து நிற்கும் வயலில் எவ்வளவு நெல் கிடைக்கும் என்பதை அறுவடைக்கு முன்பே மதிப்பிடும் வழி. வயலின் நான்கு மூலைகளிலிருந்து நான்கு கதிர்களையும் நடுவிலிருந்து ஒரு கதிரையும் கிள்ளி வந்து, ஐந்திலும் உள்ள நெல்மணிகளை எண்ண வேண்டும். அந்த எண்ணை ஐந்தால் வகுத்து (ஒரு கதிருக்குச் சராசரி), ஒரு மாவால் (1/20) பெருக்கி, பின் மூன்றால் பெருக்கினால், ஒரு மா நிலத்தில் (12 அடிக்கோலால் 100 குழி) விளையும் நெல் கலக் கணக்கில் கிடைக்கும். 1868 அச்சில் பாடலின் சொற்கள் பிரிக்கப்படாமல் உள்ளன; அப்படியே தரப்பட்டுள்ளது.',
  meaningEn: 'A way to estimate a standing crop before the harvest. Pluck one ear from each of the four corners of the field and one from the middle, and count the grains on all five. Divide the count by five (the average ear), multiply by one maa (1/20) and then by three: the result is the paddy, in kalam, from one maa of land (100 kuzhi by the 12-foot rod). The verse is given as printed in 1868, with its words run together.',
  inputs: [
    { key: 'grains', labelTa: 'ஐந்து கதிர்களிலும் உள்ள நெல்மணிகள்', labelEn: 'Grains counted on the five ears', unitTa: 'நெல்', default: 500 },
  ],
  formula: 'grains/5/20*3',
  outputs: [{ key: 'result', labelTa: 'ஒரு மா நிலத்தின் விளைச்சல்', unitTa: 'கலம்' }],
  workedExample: { inputs: { grains: 500 }, result: 15, fromBook: true },
  stepsTa: [
    'நான்கு மூலைகளிலும் நடுவிலும் எடுத்த ஐந்து கதிர்களில் எண்ணிய நெல்: 500',
    'ஐந்தால் வகுக்க: 500 ÷ 5 = 100 (ஒரு கதிருக்கு)',
    'ஒரு மாவால் (1/20) பெருக்க: 100 × 1/20 = 5',
    'மூன்றால் பெருக்க: 5 × 3 = 15',
    'விடை: ஒரு மா நிலத்தில் 15 கலம் நெல்',
  ],
  modernNoteTa: 'மாதிரி எடுத்து மதிப்பிடும் முறை இது: மூலைகளிலும் நடுவிலும் எடுத்த ஐந்து கதிர்கள் வயல் முழுவதற்கும் சான்றாகின்றன. 1/20, 3 ஆகிய பெருக்கிகள் நூல் தரும் விதி; ஒரு மா நிலத்தில் எத்தனை கதிர் என்ற கணக்கை நூல் விளக்கவில்லை.',
  review: { by: 'second reader: verse and worked example compared with the 1868 page images', severity: 'none', arbitrated: false },
  reviewNotes: 'Verse agrees letter for letter; gloss confirmed: 12-foot rod, 100 kuzhi to a maa, five ears, 500 grains, a fifth 100, by a maa 5, by three 15 kalam.',
  notes: '1868 printing: verse at the foot of p. 25, gloss p. 25 to the top of p. 26 (numbered 55). Gloss: 100 kuzhi by the 12-foot rod make one maa; grains on five ears (four corners and the middle) 500; a fifth is 100; times one maa (1/20) is 5; times 3 is 15 kalam.',
});
save('methods.json', methods);

// ---- this printing's reading beside items the app already has ----------------------------------------------
const VARIANTS = {
  'horses-ten-forts-1': {
    page: 42,
    verse: 'பத்துமதிலுடையான்பார்வேந்தன்வாசலுக்கு\nவைத்தமதிலடைவேவாசலுக்கு- அத்தி\nநீருண்ணப்போம்போதும் வரும்போதுந்தான்சரியாய்\nஎண்ணுங்கோளே ழாண்டிருந்து.',
    noteTa: '1998 பதிப்பில் நான்காம் அடி ‘எண்ணுங்கோள்’ என்பதோடு நின்றுவிடுகிறது. 1868 அச்சில் அது ‘எண்ணுங்கோ ளேழாண் டிருந்து’ என்று முழுமையாக உள்ளது: ஏழு ஆண்டின் நாள்கள் (7 × 360 = 2520) என்பதே விடைக்கான குறிப்பு; உரை அடுத்த பக்கத்தில் (ப. 43) அப்படியே கணக்கிட்டு 2520 யானைகள் என்று முடிக்கிறது. இப்பதிப்பில் கணக்கு குதிரைகளைப் பற்றியதல்ல, யானைகளைப் பற்றியது (‘அத்தி’ = யானை); எண்கள் அதே.',
    noteEn: 'In the 1998 edition the fourth line breaks off at "eṇṇuṅkōḷ". The 1868 printing has it whole, ending "ēḻāṇṭiruntu": the days of seven years (7 × 360 = 2520) are the clue to the answer, and the gloss on the next page (p. 43) works it out so: 2520 elephants. Here the puzzle is told of elephants (atti), not horses; the numbers are the same.',
  },
  'elephant-herd-1': {
    page: 32,
    verse: 'புனமூன்றில்மேய்ந்துவழியைந்திற்சென்று\nஇனமானவேழ்குளநீருண்டு—கனமான\nகாவொன்பதிற்சென்றுகாடவர்கோன்பட்டணத்தில்\nபோவதுவாசற்பத்திற்புக்கு.',
    noteTa: '1998 பதிப்போடு ஒப்பிட மூன்று இடங்களில் பாடம் வேறுபடுகிறது: ‘எழுகுள’ என்பதற்கு ‘ஏழ்குள’; ‘கணமான’ என்பதற்கு ‘கனமான’; ‘போதுவா சல்பத்தில்’ என்பதற்குப் ‘போவது வாசற் பத்திற்’. கணக்கும் விடையும் (3 × 5 × 7 × 9 × 10 = 9450) இரண்டிலும் ஒன்றே. இதே பதிப்பின் 43-ஆம் பக்கத்தில், பத்து வாசல் இல்லாமல் 3 × 5 × 7 × 9 = 945 என்று முடியும் இன்னொரு வடிவமும் உள்ளது.',
    noteEn: 'Three readings differ from the 1998 edition (ēḻkuḷa for eḻukuḷa, kaṉamāṉa for kaṇamāṉa, and the last line reads "pōvatu vācaṟ pattiṟ pukku"). The sum and the answer (3 × 5 × 7 × 9 × 10 = 9450) are the same. On p. 43 the same printing has another form without the ten gates, ending at 3 × 5 × 7 × 9 = 945.',
  },
  'flowers-5': {
    page: 44,
    noteTa: '1998 பதிப்பில் விடைப் பகுதியின் முதற்சொல் பொருளற்ற ‘நூயக’. 1868 அச்சில் அதே இடத்தில் ‘மலர்-’ என்பதைத் தொடர்ந்து ௱௲௧ என்ற மூன்று எண் குறிகள் உள்ளன. ஆக அது சொல் அல்ல, எண்; குறிகளை எழுத்துகளாகப் படித்ததால் வந்த வடிவம் என்று தோன்றுகிறது. (1,01,001 என்பதற்கு ௱௲௲௧ என்று நான்கு குறிகள் வேண்டும்; ஒரு ௲ விடுபட்டுள்ளது.) பத்து மடங்கான பின் உள்ள பூக்கள் 10,10,010 (பத்துலட்சத்துப் பதினாயிரத்துப் பத்து). அதைச் சொல்லும் சொல் இரண்டு அச்சுகளிலும் பிழைபட்டுள்ளது: 1998 பதிப்பில் ‘பதினாலாயிரத்திப் பத்து’ (14,010); 1868 அச்சில் ‘பதினாறாயிரத்து’ (16,010) என்று படிக்கத் தோன்றுகிறது. ஆனால் அடுத்து, மீந்த பூக்களை 1868 அச்சு எண் குறிகளால் ௰௲௰ (10,010) என்று சரியாகத் தருகிறது; அதுவே கணக்கை உறுதிப்படுத்துகிறது.',
    noteEn: 'In the 1998 edition the answer begins with a meaningless word. At that point the 1868 printing has, after "flowers", three numeral signs (hundred, thousand, one): it is a number, not a word, and the 1998 form looks like those signs read as letters. (1,01,001 needs four signs; one "thousand" is missing.) After the tenfold increase there are 10,10,010 flowers. The word for that number is damaged in both printings: 14,010 in the 1998 edition, and what reads as "sixteen thousand" (16,010) in the 1868 printing. But the 1868 printing then gives the flowers left over in numeral signs as 10,010, which is what the sum requires.',
  },
  'market-2': {
    page: 51,
    noteTa: '1998 பதிப்பில் குறிக்கப்பட்ட இரு அச்சுப்பிழைகளும் 1868 அச்சில் இல்லை. ‘மூத்தவன் கொண்டு வருகிற பணம்’ என்றே அதில் உள்ளது (ப. 51). விடைப் பகுதியில் மீந்த மிளகின் அளவு கால் பலம் என்று, பழைய கால் குறியால் அச்சிடப்பட்டுள்ளது (ப. 52); 1998 பதிப்பின் ‘2’ அந்தக் குறியைப் படித்ததில் நேர்ந்த பிழையாக இருக்கலாம்.',
    noteEn: 'Neither misprint noted for the 1998 edition is in the 1868 printing. It reads "koṇṭu varukiṟa paṇam" (p. 51), and in the answer the pepper left over is a quarter palam, printed with the old sign for a quarter (p. 52); the "2" of the 1998 edition may be a misreading of that sign.',
  },
  'table-sum': {
    page: 17,
    verse: 'ஓதியவாயிலொருவாய்த்தொகைதன்னை\nஆறினால்மாறியமர்ந்தபொருடன்னை\nஅஞ்சினாலாயபயன்களையத்தோன்றுமே\nதுஞ்சாஅலகுநிலை,',
    noteTa: '1998 பதிப்பின் பாடத்தில் உறுதியற்றிருந்த சொற்கள் இங்குத் தெளிவாக உள்ளன: ‘ஒருவாய்த் தொகை’, ‘அமர்ந்த பொருள்’, ‘அஞ்சினால் ஆய பயன் களையத் தோன்றுமே’, ‘துஞ்சா அலகுநிலை’. உரையும் அதே கணக்கைத் தருகிறது: 100 × 6 = 600; அதில் 5 தள்ள 595. அதை நினைவில் வைக்க ‘மல்லிகை யைந்து மலர்ந்தபூத் தொண்ணூறு கொள்ளுவா ரைவர் பறித்து’ என்ற அடிகள் தொடர்கின்றன.',
    noteEn: 'The words that were uncertain in the 1998 text are clear here. The gloss gives the same working: 100 × 6 = 600, less 5 is 595, followed by the lines that hold the number in memory (five jasmines, ninety blossoms, five pickers).',
  },
  'jackfruit-segments': {
    page: 33,
    verse: 'பலவின்சுளையறியவேண்டுதிரேலாங்கு\nசிறுமுள்ளுக்காம்பருக்கெண்ணி-யறுகாக\nஆறிற்பெருக்கியே யைந்தினுக்கீந்திடவே\nவேறெண்ணவேண்டாஞ்சுளை',
    noteTa: '1998 பதிப்பின் ‘லேண்டாம்’ அச்சுப்பிழை என்பதை இது உறுதிப்படுத்துகிறது: 1868 அச்சில் ‘வேறெண்ண வேண்டாஞ் சுளை’. முதலடியில் ‘வேண்டிதிரேல்’ என்பதற்கு ‘வேண்டுதிரேல்’ என்றும், மூன்றாமடியில் ‘ஈய்ந்திடவே’ என்பதற்கு ‘ஈந்திடவே’ என்றும் உள்ளது. உரையின் எடுத்துக்காட்டும் அதுவே: 100 முள் × 6 = 600; ÷ 5 = 120 சுளை (ப. 34).',
    noteEn: 'This confirms that "lēṇṭām" in the 1998 edition is a misprint: the 1868 printing has "vēṇṭāñ cuḷai". It also reads vēṇṭutirēl in line 1 and īntiṭavē in line 3. The worked example in the gloss is the same: 100 spikes × 6 = 600; ÷ 5 = 120 segments (p. 34).',
  },
  'paddy-to-rice': {
    page: 30,
    verse: 'நெல்லோடரிசிநிறையுணரவேண்டுதிரேல்\nசொல்லாலேசொல்லதனைத்தான்மாறி—நல்லதொரு\nமாகாணியிற்கழிக்கவாணுதலாய்வந்ததுவே\nகாகாணிமோசமிலைகாண்,',
    noteTa: '1998 பதிப்பில் பாடலின் முதற்சொல் ‘நொல்லோ’ என்று அச்சாகியுள்ளது. 1868 அச்சில் அது ‘நெல்லோடரிசி’ (நெல்லோடு அரிசி) என்று சரியாக உள்ளது. இரண்டாமடியில் ‘சொல்தனை’ என்பதற்குச் ‘சொல்லதனை’ என்றும், நான்காமடியில் ‘மோசமில்லை’ என்பதற்கு ‘மோசமிலை’ என்றும் உள்ளது.',
    noteEn: 'In the 1998 edition the verse begins with the misprint "nollō". The 1868 printing has "nellōṭarici" (paddy with rice). It also reads collataṉai in line 2 and mōcamilai in line 4.',
  },
  drum_field_thudi_maththalam: {
    page: 22,
    verse: 'துடிமுழவுதோரை சுளகெறும்புசூலம்\nதுடிமுழவமாகியகோல்தன்னை—யெழின்மூன்றில்\nதாண்டியகோல்தன்னைத் தவறாமற்கூறாக்கி\nவேண்டியகைக்கொண்டு விளம்பு,',
    noteTa: 'இதே விதிக்கு 1868 அச்சு தரும் வெண்பா இது; 1998 பதிப்பின் பாடலில் விடுபட்ட இடம் (……) உள்ளது. உரை: துடி, முழவு, தோரை, சுளகு, எறும்பு, சூலம் போன்ற நிலங்களில் தலை, கடை, நடு ஆகிய மூன்று அகலங்களையும் அளந்து கூட்டி, மூன்றில் ஒன்றை நடு நீளத்தால் பெருக்க வேண்டும். எடுத்துக்காட்டு: 18 + 12 + 30 = 60; மூன்றில் ஒன்று 20; 20 × 15 = 300 குழி.',
    noteEn: 'The 1868 printing gives this venba for the same rule; the verse in the 1998 edition has a gap. Gloss: for fields shaped like a drum, a winnow, an ant or a trident, measure the width at the head, the foot and the middle, take a third of their sum and multiply by the length. Example: 18 + 12 + 30 = 60; a third is 20; 20 × 15 = 300 kuzhi.',
  },
};
const stamp = (list, file) => {
  let n = 0;
  for (const x of list) { if (VARIANTS[x.id]) { x.edition1868 = VARIANTS[x.id]; n++; } }
  return n;
};
let done = 0;
for (const f of fs.readdirSync(dir).filter((x) => /^puzzles_.*\.json$/.test(x))) { const d = load(f); const n = stamp(d); if (n) { save(f, d); done += n; } }
{ const d = load('methods.json'); const n = stamp(d); save('methods.json', d); done += n; }
{ const d = load('land.json'); const n = stamp(d.methods); save('land.json', d); done += n; }
if (done !== Object.keys(VARIANTS).length) throw new Error(`readings attached to ${done} items, expected ${Object.keys(VARIANTS).length}`);

// ---- the author's verse as this printing reads it ---------------------------------------------------------
const ms = load('history_manuscripts.json');
ms.author.selfReferenceVerse1868 = {
  text: 'பொன்னிநாட்டுப் பொருந்தியபுகழோன்\nமன்னர்கோமான் வழிமுதலுடையோன்\nமுத்தமிழ்தெரிவோன் முகரியம்பெரும்பதி\nமத்திமத்தலத்தின் மறையவர்வாழுங்\nகுற்றமில்காட்சிக் கொறுக்கையர்கோமான்\nபுத்தன்புதல்வன் காரியென்பவனே.',
  ref: '1868 அச்சுப் பதிப்பு, ப. 5 (ஆக்கியோன் பெயர் — அகவல்)',
  // [reading of the 1998 edition, reading of the 1868 printing]
  differs: [['புகழின்', 'புகழோன்'], ['வழிமுழு துடையோன்', 'வழிமுதலுடையோன்'], ['மத்தியத் தியத்தின்', 'மத்திமத்தலத்தின்'], ['குத்தமில் காட்சி', 'குற்றமில்காட்சிக்'], ['கொறுக்கையர் பெருமான்', 'கொறுக்கையர்கோமான்']],
  noteTa: '1868 அச்சுப் பதிப்பில் இதே பாடல் ஐந்து இடங்களில் வேறுபடுகிறது. நாடு, பதி, ஊர், தந்தை, பெயர் ஆகியவற்றைச் சொல்லும் சொற்கள் இரண்டிலும் ஒன்றே.',
};
save('history_manuscripts.json', ms);

console.log('1868 printing recorded: 4 history items, 1 method,', done, 'readings, author verse.');
