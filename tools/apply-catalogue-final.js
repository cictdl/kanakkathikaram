// One-off: applies the nine wording points the final checker raised on app/data/history_manuscripts.json
// (all minor: our own wording instead of the editor's phrasing, one source page, one count sentence).
// Each replacement asserts that the old text is present, so the script cannot silently do the wrong thing.
const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '..', 'app', 'data', 'history_manuscripts.json');
const m = JSON.parse(fs.readFileSync(file, 'utf8'));
let n = 0;
function swap(obj, key, from, to) {
  if (!String(obj[key]).includes(from)) {
    if (String(obj[key]).includes(to)) return; // already applied
    throw new Error(`text not found in ${key}: ${from.slice(0, 40)}`);
  }
  obj[key] = obj[key].replace(from, to); n++;
}
const find = (arr, pred, what) => { const x = arr.find(pred); if (!x) throw new Error('not found: ' + what); return x; };

// 0. the count sentence: which five manuscripts are meant
swap(m.overviewTa, 0, 'பின்னிணைப்பு 2-இல் இல்லாமல் பின்னிணைப்பு 3-இல் வரும் ஐந்து சுவடி எண்களையும் சேர்த்து,',
  'பின்னிணைப்பு 2-இன் அட்டவணையிலும் அதன் இறுதிக் குறிப்பிலும் இடம்பெறாமல் பின்னிணைப்பு 3-இல் வரும் மேலும் ஐந்து சுவடிகளையும் (R. 1345, D. 1999, R. 3161, R. 10263; மதுரைத் தமிழ்ச் சங்கம் 15) சேர்த்து,');
swap(m.overviewEn, 0, 'With the five shelf-marks that are in Appendix 3 but not in Appendix 2,',
  'With five more manuscripts that appear in Appendix 3 but in neither the table nor the closing note of Appendix 2 (R. 1345, D. 1999, R. 3161, R. 10263 and Madurai Tamil Sangam 15),');

// 1. private manuscript 216
const p216 = find(m.manuscripts, (x) => x.number === '216' && /தனியார்/.test(x.libraryTa), 'private 216');
swap(p216, 'noteTa', 'தனியாரிடமுள்ள மூன்று கணக்கதிகாரச் சுவடிகளும் நூல் பதிப்பில் பயன்படுத்தப்பட்டன என்று ப. 618 கூறுகிறது;',
  'தனியாரிடம் உள்ள மூன்று கணக்கதிகாரச் சுவடிகளும் இப்பதிப்புக்குப் பயன்பட்டன என்று பின்னிணைப்பு 2-இன் இறுதிக் குறிப்பு (ப. 618) சொல்கிறது;');

// 2. the two manuscripts with colophons, and their collection
const iits = find(m.collections, (c) => c.libraryTa === 'உலகத் தமிழாராய்ச்சி நிறுவனம்', 'IITS collection');
swap(iits, 'notesTa', 'இத்தொகுப்புக்குப் பயன்படுத்தப்பட்ட இருபதுக்கும் மேற்பட்ட சுவடிகளில், முன், பின் குறிப்புகள் காணப்பட்டவை இரண்டு மட்டுமே; அவை இங்குள்ள',
  'இத்தொகுப்பை உருவாக்க உதவிய சுவடிகள் இருபதுக்கும் அதிகம்; அவற்றுள் முன்குறிப்போ பின்குறிப்போ உள்ளவை இரண்டே என்று நூல் சொல்கிறது. அவ்விரண்டும் இங்குள்ள');
const ms87 = find(m.manuscripts, (x) => x.number === '87' && x.libraryTa === 'உலகத் தமிழாராய்ச்சி நிறுவனம்', 'IITS 87');
swap(ms87, 'noteTa', 'இத்தொகுப்புக்குப் பயன்படுத்தப்பட்ட இருபதுக்கும் மேற்பட்ட சுவடிகளில், முன், பின் குறிப்புகள் காணப்பட்ட இரண்டே சுவடிகளில் ஒன்று (பக். 86–87).',
  'இத்தொகுப்பை உருவாக்க உதவிய இருபதுக்கும் அதிகமான சுவடிகளுள், முன்குறிப்போ பின்குறிப்போ உள்ளவை என்று நூல் சொல்லும் இரண்டில் இது ஒன்று (பக். 86–87).');
const ms295 = find(m.manuscripts, (x) => x.number === '295' && x.libraryTa === 'உலகத் தமிழாராய்ச்சி நிறுவனம்', 'IITS 295');
swap(ms295, 'noteTa', 'இத்தொகுப்புக்குப் பயன்படுத்தப்பட்ட இருபதுக்கும் மேற்பட்ட சுவடிகளில், முன், பின் குறிப்புகள் காணப்பட்ட இரண்டே சுவடிகளில் மற்றொன்று (பக். 86–87):',
  'இத்தொகுப்பை உருவாக்க உதவிய இருபதுக்கும் அதிகமான சுவடிகளுள், முன்குறிப்போ பின்குறிப்போ உள்ளவை என்று நூல் சொல்லும் இரண்டில் இது மற்றொன்று (பக். 86–87):');

// 3. கணக்கு நூல்: our own wording
const kn = find(m.relatedWorks, (w) => w.titleTa === 'கணக்கு நூல்', 'கணக்கு நூல்');
const knNew = "அச்சில் வெளிவராத தமிழ்க் கணக்கு நூலாகப் பதிப்புரை குறிப்பிடும் பெயர் (பக். 1, 4). தமிழ்க் கணக்கு நூல்களில் கணக்கதிகாரமும் ஆஸ்தான கோலாகலமும் மட்டுமே அச்சேறியுள்ளன, 'கணக்கு நூல்' என்ற சுவடி இன்னும் அச்சேறவில்லை என்ற இரண்டு செய்திகளையும் டாக்டர் கி. நாச்சிமுத்து எழுதிய கட்டுரை ஒன்றிலிருந்து தெரிந்துகொண்டதாகப் பதிப்பாசிரியர் சொல்கிறார் (ப. 1). பின்னிணைப்பு 2-இல் (ப. 616) இப்பெயரில் ஒரு சுவடி உள்ளது: சென்னை அரசினர் கீழ்த்திசைச் சுவடிகள் நூலகம், R. 497. பதிப்புரை குறிப்பிடும் சுவடி இதுதானா என்பதை நூல் கூறவில்லை.";
if (kn.noteTa !== knNew) { kn.noteTa = knNew; n++; }

// 4. the 1998 edition compared "printed books", not specifically "old" ones
const ed98 = find(m.printedEditions, (e) => e.year === 1998, '1998 edition');
swap(ed98, 'noteTa', 'பிற கணக்கதிகாரச் சுவடிகளையும் பழைய அச்சு நூல்களையும் ஒப்பிட்டு', 'பிற கணக்கதிகாரச் சுவடிகளையும் கணக்கதிகார அச்சு நூல்களையும் ஒப்பிட்டு');

// 5. 1862 is the earliest printing the book mentions, not the earliest printing
swap(m.overviewTa, 4, 'கணக்கதிகாரத்தின் மிகப் பழைய அச்சுப் பதிப்பு 1862-இல் வந்தது', 'கணக்கதிகாரத்தின் அச்சுப் பதிப்புகளில் நூல் குறிப்பிடும் மிகப் பழையது 1862-இல் வந்தது');

// 6. புவனதீபம் is printed only in the editor's lists (pp. 5, 85)
const bd = find(m.lostWorks, (w) => w.titleTa === 'புவனதீபம்', 'புவனதீபம்');
if (bd.source.printedPage !== 5) { bd.source = { printedPage: 5, pdfPage: 22 }; n++; }

// 7. திரிபுவன திலகம்: what the page prints, without naming a manuscript the book does not name
const tt = find(m.lostWorks, (w) => w.titleTa === 'திரிபுவன திலகம்', 'திரிபுவன திலகம்');
const ttNew = "மறைந்துபோன தமிழ்க் கணக்கு நூலாகப் பதிப்பாசிரியர் குறிப்பிடுகிறார். இந்நூலில் அச்சாகியுள்ள உரையில் (ப. 113) 'அரிபுவனகில தவசம்' என்று உள்ளது; அடிக்குறிப்பு தரும் பாடவேறுபாடுகள் 'திரிபுவன தினகம்', 'திரிபுவனதிலகம்'. நூற்பெயர் 'திரிபுவன திலகம்' (பக். 5, 85), 'திரிபுவனதிலகம்' (பக். 64, 83) என இரு வடிவங்களிலும் அச்சாகியுள்ளது.";
if (tt.noteTa !== ttNew) { tt.noteTa = ttNew; n++; }

// 8. the commentary prints the name as one word
const nameNew = "காரி (கொறுக்கையூர் காரி; உரையில் 'காரிநாயனார்')";
if (m.author.nameTa !== nameNew) { m.author.nameTa = nameNew; n++; }

fs.writeFileSync(file, JSON.stringify(m, null, 1) + '\n');
console.log('changes applied:', n);
