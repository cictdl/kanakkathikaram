App.view('about', {
  title: 'நூல் பற்றி',
  render(main) {
    const { en } = App;
    main.innerHTML = `
      <div class="page-head"><h1>நூல் பற்றி</h1></div>
      <div class="card">
        <h2>கணக்கதிகாரம்</h2>
        <p>கணக்கதிகாரம், பண்டைய மற்றும் இடைக்காலத் தமிழ்ச் சமூகத்தின் கணிதம், அளவியல், உலோகவியல், அன்றாடக் கணக்கியல்
        ஆகியவற்றைச் செய்யுள் வடிவில் விளக்கும் நூல். சோழ நாட்டுக் கொறுக்கையூரைச் சேர்ந்த, புத்தன் என்பவரின் புதல்வர்
        <b>காரி நாயனார்</b> இதனை இயற்றினார். பொதுவாகக் கி.பி. 15ஆம் நூற்றாண்டைச் சேர்ந்ததாகக் கருதப்படுகிறது.</p>
        ${en('Kanakkathikaram explains mathematics, measurement, metallurgy and everyday accounting in verse. Its author, Kari Nayanar son of Puthan, was from Korukkaiyur in the Chola country; the work is usually dated to the 15th century CE.')}
        <h3>நூலின் அமைப்பு</h3>
        <ul>
          <li><b>பாயிரம், பொதுச் செய்திகள்</b> — எண்கள், பின்னங்கள், அளவைகள், மதிப்பீட்டு விதிகள்.</li>
          <li><b>பொருள் பாகுபாடு</b> — நிலம், பொன், நெல், அரிசி, கால், நீர், கல் பற்றிய கணக்குகள்.</li>
          <li><b>பொதுக் கணக்குகள்</b> — கூட்டுத்தொகை, பின்னப் பங்கு, பங்கிடுதல், பூக்கள், சந்தை, தனித்த கணக்குகள், கணக்குப் பாடல்கள்.</li>
          <li><b>ஆணிக்கோவை, எண் சுவடி, பெருங்குழி</b> — வாய்ப்பாடுகளும் அட்டவணைகளும்.</li>
        </ul>
      </div>
      <div class="card">
        <h2>இந்தச் செயலியின் மூலம்</h2>
        <p>செய்யுள்களும் கணக்குகளும் தஞ்சாவூர் சரசுவதி மகால் நூலகம் வெளியிட்ட <cite>கணக்கதிகாரம் (தொகுப்பு நூல்)</cite>
        (வெளியீட்டு எண் 388, 1998; பதிப்பாசிரியர் திருமதி சத்தியபாமா காமேஸ்வரன்) பதிப்பிலிருந்து எடுக்கப்பட்டவை.
        ஒவ்வொரு கணக்கிலும் நூலின் பக்க எண் குறிக்கப்பட்டுள்ளது. விளக்கங்கள் இந்தச் செயலிக்காகப் புதிதாக எழுதப்பட்டவை.</p>
        <p class="note">செய்யுள்கள் வருடப்பட்ட (scanned) பக்கங்களின் எழுத்துணரியிலிருந்து (OCR) சீர்செய்யப்பட்டவை; சில சொற்கள் தவறாக இருக்கலாம்.
        திருத்தங்களை வரவேற்கிறோம்.</p>
        ${en('Verses and problems are taken from the Saraswathi Mahal Library edition (Thanjavur, 1998). Page numbers are given for each item. Explanations are written afresh for this app. Verses were cleaned from OCR of scanned pages and may contain errors.')}
      </div>`;
  },
});
