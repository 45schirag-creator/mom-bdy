/**
 * ============================================================================
 *  MAA BIRTHDAY KEEPSAKE — SINGLE CENTRAL CONFIG
 * ============================================================================
 *  Swap names, birthday date, optional birth year, gift copy, music, and
 *  the 5 photo paths right here without touching HTML, CSS, or app logic.
 */
const CONFIG = {
  recipientName: "Radhika",
  displayName: "Maa",
  recipientFullTitle: "Maa",
  daughterName: "Yukti",

  birthdayDate: "26 December",
  birthYear: "1987",
  showBirthYear: false, // Set to true if you want the birth year shown on the Keepsake Card

  editionLabel: "For Radhika",
  musicPath: "./assets/song/janam_janam_maa.mp3", // Plays on "Shuru Karein"; falls back to warm score if missing

  photos: {
    memory1: "./assets/photo-1.jpg",
    memory2: "./assets/photo-2.jpg",
    memory3: "./assets/photo-3.jpg",
    memory4: "./assets/photo-4.jpg",
    unseenEffort: "./assets/photo-5.jpg",
  },

  gift: {
    badge: "BIRTHDAY GIFT PASS",
    title: "Aaj Full Chhutti Pass",
    detail:
      "Aaj kitchen aur ghar ke kaam se chhutti. Sirf aaram, aapki pasand ka khaana, aur ek treat meri taraf se.",
    code: "SIRF MAA KE LIYE",
  },

  ui: {
    prevLabel: "Prev",
    nextLabel: "Next",
    audioToggleLabel: "Background music on ya mute karein",
    holdBadge: "HOLD",
    holdingBadge: "WAIT...",
    holdReadyBadge: "DONE",
    holdIdleHint: "",
    micCalibratingBtn: "Sun rahe hain...",
    micCalibratingStatus: "Mic tayyar ho raha hai...",
    micReadyBtn: "Phoonk maarein",
    micReadyStatus: "Candle ke paas halka sa phoonk maarein",
    micFallbackBtn: "2 second hold karein",
    micFallbackStatusPrefix: "Mic off hai, ",
    candleIdleStatus: "Ya candle par 2 second ungli rakhein",
    candleHoldStatus: "Wish maang rahe hain...",
    scratchCanvasHint: "SCRATCH KAREIN",
    scratchProgressSuffix: "% khul gaya",
    scratchCompletedLabel: "Gift khul gaya!",
  },

  intro: {
    eyebrow: "26 December · For You",
    headline: "Happy Birthday, Maa",
    subtitle:
      "Aaj koi badi speech nahi. Bas kuch chhoti si baatein jo main roz bol nahi paati.",
    ctaLabel: "Shuru Karein",
  },

  holdStage: {
    eyebrow: "Ready?",
    title: "Aage Chalein, Maa?",
    instruction: "Is circle par 1 second apni ungli rakhein.",
    holdingLabel: "Bas ek second...",
    unlockedLabel: "Khul gaya!",
  },

  filmReel: {
    eyebrow: "Yaadein",
    title: "Kuch Chhoti Si Baatein",
    subtitle: "Swipe karein ya arrow use karein",
    frames: [
      {
        title: "2 Minute Ka Gussa",
        caption:
          "Pehle daant lagana ki 'phone kam chalaya kar', aur phir 10 minute baad chupchaap meri pasand ki chai ya khaana le aana.",
        photo: "./assets/photo-1.jpg",
        artTheme: "dawn-lamp",
      },
      {
        title: "Bina Bole Samajh Jaana",
        caption:
          "Duniya ko lagta hai main theek hoon, par aap bas ek baar chehra dekh kar pooch leti ho, 'Aaj kya hua?'",
        photo: "./assets/photo-2.jpg",
        artTheme: "horizon-moon",
      },
      {
        title: "Subah Ka Alarm System",
        caption:
          "Mera 'bas 5 minute aur' aur aapka 'abhi 9 baj gaye' bolna, jabki ghadi mein 7:30 hi baje hote hain.",
        photo: "./assets/photo-3.jpg",
        artTheme: "velvet-table",
      },
      {
        title: "Shaam Ki Chai & Baatein",
        caption:
          "Din kitna bhi thakaane wala ho, aapke saath baith kar bina kisi wajah ke hasna aaj bhi sabse achha lagta hai.",
        photo: "./assets/photo-4.jpg",
        artTheme: "botanical-gold",
      },
    ],
  },

  flipCard: {
    eyebrow: "Ek Baat",
    title: "Jo Aap Kabhi Bolti Nahi",
    instruction: "Padhne ke liye card par tap karein",
    frontLabel: "MAA",
    frontTitle: "Jo Aap Kabhi Bolti Nahi",
    frontPhoto: "./assets/photo-5.jpg",
    backHeading: "Sach Kahun Toh",
    backQuote:
      "Ghar mein kisko kya pasand hai, kiski dawai kahan rakhi hai, kaun thaka hua hai, aapko sab yaad rehta hai. Bas khud ka aaram aap aksar bhool jaati ho. Main sab notice karti hoon, bas bol nahi paati.",
    backFooter: "Wapas dekhne ke liye tap karein",
  },

  candle: {
    eyebrow: "Ek Wish",
    title: "Ab Ek Wish Maangiye",
    subtitle:
      "Ek shart hai. Aaj ghar walon ya mere liye nahi, sirf apne liye koi wish maangna.",
    wishPrompt:
      "Umeed hai yeh saal aapke liye bahut saari khushiyan aur aaram le kar aaye.",
    micButtonLabel: "Mic On Karein",
    holdHint: "Ya candle par 2 second ungli rakhein",
    postBlowTitle: "Wish Maang Li!",
    postBlowSubtitle: "Ab jab mann kare, aage badhein.",
  },

  scratchCard: {
    eyebrow: "Chhota Sa Gift",
    title: "Aapke Liye Ek Chhota Sa Gift",
    instruction: "Card ko halke se scratch karein",
    revealBadge: "BIRTHDAY GIFT PASS",
    revealTitle: "Aaj Full Chhutti Pass",
    revealDetail:
      "Aaj kitchen aur ghar ke kaam se chhutti. Sirf aaram, aapki pasand ka khaana, aur ek treat meri taraf se.",
    code: "SIRF MAA KE LIYE",
  },

  letter: {
    eyebrow: "Aapke Liye",
    title: "Ek Chhota Sa Note",
    instruction: "Kholne ke liye seal par tap karein",
    sealInitial: "R",
    heading: "Pyaari Maa,",
    date: "26 December",
    paragraphs: [
      "Sach bolun toh main roz thank you bolne wali beti nahi hoon. Kai baar chidchida bhi jaati hoon, ulta jawab bhi de deti hoon, aur aksar aapki baaton ko 'haan haan pata hai' bol kar taal deti hoon.",
      "Par sach mein, jab bhi bahar sab kuch thoda zyada lagne lagta hai, toh ghar aakar aapse baat karke hi sab theek lagta hai. Main aaj jo bhi kar paa rahi hoon, uske peeche aapka hi support aur bharosa hai.",
      "Bas hamesha aise hi hasti rehna, thoda apna bhi dhyan rakhna, aur mujhe aise hi daant-daant ke sambhalte rehna. Happy Birthday, Maa.",
    ],
    closing: "Aapki,",
    signature: "Yukti",
  },

  finale: {
    eyebrow: "Ek Chhota Sa Cake",
    title: "Happy Birthday, Maa",
    subtitle: "Cake par tap karke cut karein.",
    cakeHint: "Cake par tap karein",
    encoreButtonLabel: "Bas Ek Baat Aur",
    postscriptLabel: "FOR MAA",
    postscript: "Aap paas ho toh sab kuch theek lagta hai. Happy Birthday, Maa.",
    saveCardLabel: "Keepsake Save Karein",
    replayLabel: "Phir Se Dekhein",
  },
};

// Keep computed compatibility aliases clean so swapping CONFIG fields updates everything automatically
CONFIG.dateOfBirth = CONFIG.showBirthYear && CONFIG.birthYear
  ? `${CONFIG.birthdayDate} ${CONFIG.birthYear}`
  : CONFIG.birthdayDate;
CONFIG.dateLabel = CONFIG.birthdayDate;
CONFIG.milestoneLabel = "";
CONFIG.filmReel.frames[0].photo = CONFIG.photos.memory1;
CONFIG.filmReel.frames[1].photo = CONFIG.photos.memory2;
CONFIG.filmReel.frames[2].photo = CONFIG.photos.memory3;
CONFIG.filmReel.frames[3].photo = CONFIG.photos.memory4;
CONFIG.flipCard.frontPhoto = CONFIG.photos.unseenEffort;
CONFIG.scratchCard.revealBadge = CONFIG.gift.badge;
CONFIG.scratchCard.revealTitle = CONFIG.gift.title;
CONFIG.scratchCard.revealDetail = CONFIG.gift.detail;
CONFIG.scratchCard.code = CONFIG.gift.code;
CONFIG.finale.credits = [
  { role: "TO", name: CONFIG.recipientFullTitle },
  { role: "BIRTHDAY", name: CONFIG.dateOfBirth },
  { role: "FROM", name: CONFIG.daughterName },
];

window.CONFIG = CONFIG;
window.BIRTHDAY_CONFIG = CONFIG;
