// One-off: record the pre-1862 printings of கணக்கதிகாரம் (documented outside the 1998 edition) as structured
// entries on the outside-the-book item, so the editions timeline can list them. Safe to re-run.
const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '..', 'app', 'data', 'history_external.json');
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const item = data.items.find((x) => x.id === 'kanakkatikaram-early-printed-editions');
if (!item) throw new Error('item not found');
const held = 'ரோஜா முத்தையா ஆராய்ச்சி நூலகத்தில் உள்ள படி';
item.editions = [
  { year: 1855, titleTa: 'கணக்கதிகாரம்', publisherTa: 'மெய்ஞ்ஞானவிளக்க அச்சுக்கூடம்', placeTa: '',
    noteTa: `இராட்சத ஆண்டு, வைகாசி. மதுரைநாயகர் ஓர் அச்சுப் பிரதியையும் சில ஏட்டுப் பிரதிகளையும் கொண்டு பாடத்தை அமைத்தார் என்று தலைப்புப் பக்கம் கூறுகிறது; ஆகவே இதற்கு முன்பே ஓர் அச்சுப் பதிப்பு இருந்தது. ${held}.` },
  { year: 1856, titleTa: 'கணக்கதிகாரம்', publisherTa: 'வேதாந்தவிளக்க அச்சுக்கூடம்', placeTa: '', noteTa: `நள ஆண்டு, ஆடி; 76 பக்கங்கள். ${held}.` },
  { year: 1857, titleTa: 'கணக்கதிகாரம்', publisherTa: 'கல்விக்கடல் அச்சுக்கூடம்', placeTa: '', noteTa: `நள ஆண்டு, தை; 76 பக்கங்கள். ${held}.` },
];
fs.writeFileSync(file, JSON.stringify(data, null, 1) + '\n');
console.log('editions recorded on', item.id + ':', item.editions.map((e) => e.year).join(', '));
