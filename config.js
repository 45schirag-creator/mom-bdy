/**
 * ============================================================================
 *  V1 — VELVET CINEMA | REUSABLE PERSONALIZED BIRTHDAY TEMPLATE
 * ============================================================================
 *  All personal details, copy, photos, and music live ONLY in this file.
 *  To reuse for someone else, edit the fields below—no HTML/JS changes needed.
 */
window.BIRTHDAY_CONFIG = {
  recipientName: "Radhika",
  displayName: "Maa",
  dateOfBirth: "26 December 1987",
  editionLabel: "For Radhika · 26 Dec 1987",
  milestoneLabel: "26 December 1987 se aaj tak — har din ko ghar banaane ke liye",
  dateLabel: "26 December",
  musicPath: "./assets/song/janam_janam_maa.mp3", // Falls back automatically to built-in warm score if missing

  ui: {
    prevLabel: "Prev",
    nextLabel: "Next",
    audioToggleLabel: "Toggle background music",
    holdBadge: "HOLD",
    holdingBadge: "DIMMING",
    holdReadyBadge: "READY",
    holdIdleHint: "1.2s pyaar se dabaye rakhein",
    micCalibratingBtn: "Listening…",
    micCalibratingStatus: "Hawa calibrate ho rahi hai…",
    micReadyBtn: "Blow Gently",
    micReadyStatus: "Ab flame ke paas halka sa phoonk maarein",
    micFallbackBtn: "1s Hold Karein",
    micFallbackStatusPrefix: "Mic band hai — ",
    candleIdleStatus: "Mic on karein ya flame 1s hold karein",
    candleHoldStatus: "Wish poori ho rahi hai…",
    scratchCanvasHint: "PYAAR SE SCRATCH KAREIN",
    scratchProgressSuffix: "% revealed",
    scratchCompletedLabel: "Aapka Birthday Pass taiyaar hai",
  },

  intro: {
    eyebrow: "Private Screening · 26 Dec 1987",
    headline: "Happy Birthday, Maa",
    subtitle:
      "Aaj ki shaam sirf aapke naam, Maa. Kuch chhote pal, aur woh dil ki baatein jo hum roz keh nahi paate.",
    ctaLabel: "Shuru Karein",
  },

  holdStage: {
    eyebrow: "Scene 01 · House Lights",
    title: "Shaam Roshan Karein",
    instruction:
      "Is golden ring ko 1.2 second dabaye rakhein — aaj saari roshni sirf aapke liye hai.",
    holdingLabel: "Lights dim ho rahi hain…",
    unlockedLabel: "Ab sirf aap aur yeh khoobsurat shaam",
  },

  filmReel: {
    eyebrow: "Scene 02 · Yaadon Ka Safar",
    title: "Chhote Pal, Anmol Yaadein",
    subtitle: "Har frame ko swipe ya tap karke dekhein.",
    frames: [
      {
        code: "FRAME 01A",
        year: "Subah Ka Sukoon",
        title: "Ghar Ki Pehli Roshni",
        caption:
          "Sabke jaagne se pehle hi aapka sab kuch pyaar se sambhaal lena — woh sukoon kisi aur jagah nahi milta.",
        photo: "./assets/demo-1.jpg",
        artTheme: "dawn-lamp",
      },
      {
        code: "FRAME 02B",
        year: "Mushkil Waqt",
        title: "Bina Kahe Samajhna",
        caption:
          "Jab bhi zindagi thodi uljhi lagi, aapki ek shaant muskaan aur aawaz ne hamesha sambhaal liya.",
        photo: "./assets/demo-2.jpg",
        artTheme: "horizon-moon",
      },
      {
        code: "FRAME 03C",
        year: "Shaam Ki Baatein",
        title: "Ghar Ki Raunak",
        caption:
          "Na kisi bade occasion ki zaroorat thi, na kisi bahane ki — bas aapke saath baithkar hasna hi kaafi tha.",
        photo: "./assets/demo-3.jpg",
        artTheme: "velvet-table",
      },
      {
        code: "FRAME 04D",
        year: "26 Dec 1987 · Aaj",
        title: "Ab Aapka Waqt",
        caption:
          "1987 se aaj tak aapne sabko diya hai. Ab waqt hai aapke thoda theharne ka, aur bina kisi fikar ke muskurane ka.",
        photo: "./assets/demo-4.jpg",
        artTheme: "botanical-gold",
      },
    ],
  },

  flipCard: {
    eyebrow: "Scene 03 · Behind The Scenes",
    title: "Jo Kisi Ne Dekha Nahi",
    instruction: "Card par tap karein — peeche ek dil ki sachai likhi hai.",
    frontLabel: "BEHIND THE SMILE · RADHIKA",
    frontTitle: "Jo Har Din Bina Jataye Kiya",
    frontPhoto: "./assets/demo-3.jpg",
    backHeading: "Ek Sachai…",
    backQuote:
      "Bade tohfe ya khaas din nahi — dil mein hamesha woh chhote pal rehte hain jab aapne khud thake hone ke baad bhi sabse pehle humara khayal rakha.",
    backFooter: "Wapas palatne ke liye tap karein",
  },

  candle: {
    eyebrow: "Scene 04 · Ek Khoobsurat Wish",
    title: "Aankhein Band Karke Wish Maangein",
    subtitle:
      "Mic on karke halka sa phoonk maarein — ya flame ko 1 second dabaye rakhein.",
    wishPrompt:
      "“Dua hai ki yeh naya saal aapko utni hi shaanti, sehat aur khushi de, jitni aapne bina maange hum sabko di hai.”",
    micButtonLabel: "Mic On Karein",
    holdHint: "Flame 1s hold karein",
    postBlowTitle: "Dil Ki Dua Aasmaan Tak",
    postBlowSubtitle: "Is wish ko apne dil mein rakhein. Jab mann kare, aage badhein.",
  },

  scratchCard: {
    eyebrow: "Scene 05 · Chhota Sa Tohfa",
    title: "Apna Birthday Pass Scratch Karein",
    instruction: "Golden foil par pyaar se ungli ghumayein.",
    revealBadge: "SPECIAL PASS · RADHIKA",
    revealTitle: "Ek Poora Din — Sirf Aapki Marzi Ka",
    revealDetail:
      "Pasand ka dinner, long drive, ya bina kisi kaam ke ek aaram bhara din — tareekh aap batayein, baaki sab humara.",
    code: "PASS · RADHIKA-2026-VIP",
  },

  letter: {
    eyebrow: "Scene 06 · Dil Se",
    title: "Chitthi Kholein",
    instruction: "Letter padhne ke liye laal wax seal par tap karein.",
    sealInitial: "R",
    heading: "Pyaari Maa,",
    date: "26 December",
    paragraphs: [
      "26 December 1987 ko duniya mein ek aisi roshni aayi thi, jisne aage chalkar humare poore ghar ko roshan kar diya. Shayad hum roz thank you nahi keh paate, kyunki aapka saath hona itna apna lagta hai ki hum bhool jaate hain iske peeche aapki kitni mehnat, tyaag aur sabr chhupa hota hai.",
      "Har chhoti chinta khud par le lena, apni thakaan chhupakar humari har khushi ka khayal rakhna, aur har mushkil mein chupchaap humari dhaal ban jaana — yeh sirf aap hi kar sakti hain, Maa.",
      "Aapne hamesha sabko pehle rakha hai, par aaj ke din bas itna yaad dilana tha ki aap humari sirf taaqat nahi, is ghar ki dhadkan aur sabse sukoon bhari jagah hain.",
      "Janamdin ki dil se badhai, Maa. Ishwar kare aapki muskaan kabhi kam na ho aur har aane wala kal aapko dher saara sukoon de.",
    ],
    closing: "Hamesha aapke pyaar aur aashirwad ke saath,",
    signature: "Aapka Parivaar",
  },

  finale: {
    eyebrow: "Finale · Dil Ki Baat",
    title: "Happy Birthday, Maa",
    subtitle:
      "Yeh toh bas ek chhoti si koshish thi — jo aapne humare liye kiya hai uske saamne lafz bhi kam pad jaate hain.",
    cakeHint: "Tap to Cut the Cake",
    encoreButtonLabel: "Dil Se Ek Aakhri Baat",
    postscriptLabel: "EK AAKHRI VAADA",
    postscript:
      "Zindagi kitni bhi tez kyun na ho jaye ya hum kahin bhi chale jayein, aap hamesha woh ghar rahengi jahan lautkar sab kuch theek lagta hai.",
    credits: [
      { role: "Starring", name: "Radhika (Maa)" },
      { role: "Born On", name: "26 December 1987" },
      { role: "Superpower", name: "Bina Kahe Samajhna" },
    ],
    saveCardLabel: "Save Keepsake Card",
    replayLabel: "Phir Se Dekhein",
  },
};
