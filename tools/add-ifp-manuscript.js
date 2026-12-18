// Adds a palm-leaf manuscript of கணக்கதிகாரம் that can be seen online: Adyar Library, Chennai, no. 74385,
// digitised in the French Institute of Pondicherry's "Archive of Mathematical Practices" (item 21351).
// The 1998 edition's manuscript catalogue has no Adyar Library entry, so this is an outside item with its
// source links; it is shown on the ஓலைச்சுவடிகள் tab. Only the record is used: the images are not copied
// (they are CC BY-NC-SA 4.0 and stay on the archive's site). Safe to re-run.
const fs = require('fs');
const path = require('path');
const f = path.join(__dirname, '..', 'app', 'data', 'history_external.json');
const ext = JSON.parse(fs.readFileSync(f, 'utf8'));
const item = {
  id: 'adyar-74385-kanakkatikaram-palm-leaf',
  kind: 'manuscript',
  tab: 'manuscripts',
  titleTa: 'அடையாறு நூலக ஓலைச்சுவடி (எண் 74385) — இணையத்தில் பார்க்கக்கூடிய கணக்கதிகாரச் சுவடி',
  titleEn: 'Adyar Library palm-leaf manuscript no. 74385: a Kanakkatikaram manuscript that can be viewed online',
  periodTa: 'காலம் குறிக்கப்படவில்லை',
  centuryCE: null,
  summaryTa: 'சென்னை அடையாறு நூலகம் மற்றும் ஆராய்ச்சி மையத்தில் உள்ள கணக்கதிகார ஓலைச்சுவடி; நூலக எண் 74385. ஆவணப் பதிவின்படி இதில் 34 ஓலைகள் உள்ளன; பக்கத்துக்கு ஏறத்தாழ 8 வரிகள்; சுவடி நல்ல நிலையில் உள்ளது. புதுச்சேரி பிரெஞ்சு ஆய்வு நிறுவனத்தின் ‘கணித நடைமுறைகளின் ஆவணக் காப்பகம்’ (Archive of Mathematical Practices) இதை 44 படங்களாக வெளியிட்டுள்ளது: கட்டுப் பலகையில் நூலகச் சீட்டு, ‘கணக்கதிகாரம்’ என்று எழுதிய தலைப்பு ஓலை, பின்னர் எழுத்து ஓலைகள். சுவடி எழுதப்பட்ட காலமோ எழுதியவர் பெயரோ பதிவில் இல்லை. 1998 பதிப்பின் சுவடிப் பட்டியலில் அடையாறு நூலகச் சுவடி எதுவும் இடம்பெறவில்லை; ஆகவே இது அப்பட்டியலுக்குக் கூடுதலான ஒரு சான்று. இதே காப்பகத்தின் ‘Kanakkatikaram’ தொகுப்பில், சென்னை, தஞ்சாவூர், திருவனந்தபுரம், திருப்பதி நூலகங்களின் கணக்கதிகாரம், ஆஸ்தான கோலாகலம் முதலிய சுவடிகளும் படங்களாகக் கிடைக்கின்றன. படங்களைப் பார்த்ததில் தெரிவது: முதல் ஏழு படங்கள் கட்டுப் பலகைகளும் நூலகச் சீட்டும்; எட்டாம் படத்தில் தலைப்பு ஓலையும் முதல் ஓலையும்; ஓலைகள் இடப்பக்க ஓரத்தில் தமிழ் எண்களால் ௧ முதல் ௩௪ வரை இடைவிடாமல் எண்ணிடப்பட்டுள்ளன; பெரும்பாலான பக்கங்களில் 8 வரிகள்; பாடம் 34-ஆம் ஓலையின் முன்பக்கத்தில் இரண்டு வரிகளோடு முடிகிறது; அதன் பின் எழுதப்படாத ஓலைகள். எழுத்து தெளிவானது; புள்ளி இடப்படவில்லை. ஆனால் வெளியிடப்பட்ட படங்களில் ஓர் ஓலையின் அகலம் ஏறத்தாழ 1,250 புள்ளிகள் மட்டுமே (ஒரு வரிக்குச் சுமார் 11 புள்ளிகள்); பெரிதாக்கிப் பார்த்தும் தொடர்ச்சியாக நம்பகமாகப் படிக்க முடியவில்லை. ஆகவே இச்சுவடியின் பாடம் இச்செயலியில் தரப்படவில்லை; அச்சுப் பதிப்புகளோடு ஒப்பிடவும் இல்லை. படங்கள் காப்பகத்தின் தளத்திலேயே உள்ளன; இச்செயலி அவற்றை நகலெடுக்கவில்லை.',
  summaryEn: 'A palm-leaf manuscript of the Kanakkatikaram in the Adyar Library and Research Centre, Chennai, catalogue number 74385. The archive record gives 34 leaves with about 8 lines to a side, in good condition. The Archive of Mathematical Practices of the French Institute of Pondicherry has published it as 44 images: the cover board with the library label, a title leaf reading "கணக்கதிகாரம்", then the written leaves. The record gives no date or scribe. The manuscript catalogue in the 1998 edition has no Adyar Library entry, so this adds to that list. The same archive\'s "Kanakkatikaram" collection also has images of Kanakkatikaram, Asthana Kolakalam and related manuscripts from libraries in Chennai, Thanjavur, Thiruvananthapuram and Tirupati. What the images show: the first seven are the boards and the library label; the eighth has the title leaf and leaf 1; the leaves are numbered in the left margin in Tamil numerals from 1 to 34 without a gap; most sides have 8 lines; the text ends with two lines on the front of leaf 34, followed by blank leaves. The hand is clear and written without dots. But a leaf is only about 1,250 pixels wide in the published images (about 11 pixels to a line), and even enlarged it could not be read continuously with confidence. So the text of this manuscript is not given here and has not been compared with the printed editions. The images stay on the archive\'s site and are not copied here.',
  quote: null,
  mathTopicTa: 'சுவடிகள்',
  sources: [
    { title: 'Kanakkathikaaram, KRS_ADL_CHN_74385 — Archive of Mathematical Practices, French Institute of Pondicherry (images, CC BY-NC-SA 4.0)', url: 'https://echoes.ifpindia.org/item/21351' },
    { title: 'The same record as data (identifier, repository, description, 44 media)', url: 'https://echoes.ifpindia.org/api/items/21351' },
    { title: '"Kanakkatikaram" collection of the same archive', url: 'https://echoes.ifpindia.org/api/items?item_set_id=42831' },
    { title: 'Adyar Library and Research Centre, The Theosophical Society', url: 'https://www.ts-adyar.org/adyar-library-and-research-centre' },
  ],
  verification: 'verified',
  notes: 'Record read on 2026-12-18. The IIIF manifest address supplied (…/iiif/item/21351/manifest.json) returned "page not found"; the same item is served at /item/21351 and /api/items/21351. Fields: identifier KRS_ADL_CHN_74385; type Palm Leaf Manuscript; original title கணக்கதிகாரம்; language Tamil; catalog number 74385; current repository Adyar Library & Research Center, Chennai; description "The manuscript appears to be in good shape. Has a total of 34 leaves with about 8 lines per side."; rights CC BY-NC-SA 4.0; 44 media (KRS_ADL_CHN_74385_0001 … _0044). Image 0001 shows the board with the label "ADYAR LIBRARY No. 74385"; image 0008 a title leaf and a written leaf. All 44 original-size images were examined on 2026-12-18 (largest 1362 x 401 px). Images 1-7 boards and label; 8 title leaf + leaf 1 recto; then each image has the verso of one leaf and the recto of the next; 42 has leaf 33 verso and leaf 34 recto (two lines of text and a short third); 43-44 blank leaves and board. Tamil foliation 1-34 is continuous; modern pencil numbers repeat it. Leaf 1 opens with invocatory verses that do not begin with the 1868 printing\'s first verse; single words can be made out (திருமால், கணக்கு, வணங்கி, வள்ளி) but no continuous reading was reliable, so none is recorded.',
  addedBy: 'ifp-archive',
};
const i = ext.items.findIndex((x) => x.id === item.id);
if (i < 0) ext.items.push(item); else ext.items[i] = { ...ext.items[i], ...item };
fs.writeFileSync(f, JSON.stringify(ext, null, 1) + '\n');
console.log('Adyar Library manuscript recorded.');
