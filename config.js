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
    holdingBadge: "RUKEIN...",
    holdReadyBadge: "DONE",
    holdIdleHint: "",
    micCalibratingBtn: "Sun rahe hain...",
    micCalibratingStatus: "Mic tayyar ho raha hai...",
    micReadyBtn: "Phoonk Maaro",
    micReadyStatus: "Candle ke paas halka sa phoonk maaro",
    micFallbackBtn: "1s Hold Karo",
    micFallbackStatusPrefix: "Mic band hai — ",
    candleIdleStatus: "Ya flame ko 1 second touch karke rakho",
    candleHoldStatus: "Wish maang rahe hain...",
    balloonProgressSuffix: " / 3 popped",
    balloonCompletedLabel: "Aapka Birthday Pass khul gaya!",
  },

  intro: {
    eyebrow: "26 December · Aaj Aapka Din",
    headline: "Happy Birthday, Maa",
    subtitle:
      "Aaj koi lambi speech nahi — bas woh chhoti-chhoti baatein jo main roz keh nahi paati.",
    ctaLabel: "Shuru Karein",
  },

  holdStage: {
    eyebrow: "Bas Ek Pal",
    title: "Surprise Kholte Hain, Maa?",
    instruction: "Is gold circle ko bas 1 second touch karke rakho.",
    holdingLabel: "Bas ek second...",
    unlockedLabel: "Khul gaya!",
  },

  filmReel: {
    eyebrow: "Humari Chhoti Duniya",
    title: "Woh Pal Jo Dil Mein Rehte Hain",
    subtitle: "Ek-ek karke dekho, Maa",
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
        title: "Subah Ka Pyaara Alarm",
        caption:
          "Mera 'bas 5 minute aur' aur aapka '9 baj gaye uth ja' bolna, jabki ghadi mein 7:30 hi baje hote hain.",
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
    eyebrow: "Dil Ki Baat",
    title: "Jo Aap Kabhi Jatati Nahi",
    instruction: "Card ko palat kar dekho, Maa",
    frontLabel: "SIRF AAPKE LIYE",
    frontTitle: "Bina Shor Ke Sab Sambhaalna",
    frontPhoto: "./assets/photo-5.jpg",
    backHeading: "Sach Kahun Toh…",
    backQuote:
      "Ghar mein kisko kya pasand hai, kiski dawai kahan rakhi hai, kaun thaka hua hai — aapko sab yaad rehta hai. Bas khud ka aaram aap aksar bhool jaati ho. Main sab dekhti hoon Maa, bas roz bol nahi paati.",
    backFooter: "Wapas dekhne ke liye tap karo",
  },

  candle: {
    eyebrow: "Ek Pyaari Si Wish",
    title: "Apne Liye Ek Wish Maango",
    subtitle:
      "Ek shart hai. Aaj ghar walon ya mere liye nahi, sirf apne liye koi wish maangna.",
    wishPrompt:
      "Umeed hai yeh saal aapke liye bahut saari khushiyan aur aaram le kar aaye.",
    micButtonLabel: "Mic On Karo",
    holdHint: "Ya flame ko 1 second touch karke rakho",
    postBlowTitle: "Wish Poori Ho!",
    postBlowSubtitle: "Dil se maangi dua zaroor poori hoti hai. Jab mann kare, aage badho.",
  },

  balloonStage: {
    eyebrow: "Chhota Sa Surprise",
    title: "Teeno Balloons Pop Karo, Maa",
    instruction: "Har balloon mein aapke liye ek chhoti si baat chhupi hai.",
    balloons: [
      { label: "Aaram", tone: "maroon" },
      { label: "Muskaan", tone: "gold" },
      { label: "Treat", tone: "ivory" },
    ],
    revealBadge: "BIRTHDAY GIFT PASS",
    revealTitle: "Aaj Full Chhutti Pass",
    revealDetail:
      "Aaj kitchen aur ghar ke kaam se chhutti. Sirf aaram, aapki pasand ka khaana, aur ek treat meri taraf se.",
    code: "SIRF MAA KE LIYE",
  },

  letter: {
    eyebrow: "Dil Se",
    title: "Chitthi Aapke Naam",
    instruction: "Kholne ke liye seal par tap karo",
    sealInitial: "R",
    heading: "Pyaari Maa,",
    date: "26 December",
    paragraphs: [
      "Sach bolun toh main roz thank you bolne wali beti nahi hoon. Kai baar chidchida bhi jaati hoon, ulta jawab bhi de deti hoon, aur aksar aapki baaton ko 'haan haan pata hai' bol kar taal deti hoon.",
      "Par sach mein, jab bhi duniya thodi bhaari lagne lagti hai, toh ghar aakar aapse baat karke hi sab theek lagta hai. Main aaj jo bhi kar paa rahi hoon, uske peeche aapka hi saath aur bharosa hai.",
      "Bas hamesha aise hi muskurati rehna, thoda apna bhi khayal rakhna, aur mujhe aise hi daant-daant ke sambhalte rehna. Happy Birthday, Maa.",
    ],
    closing: "Aapki,",
    signature: "Yukti",
  },

  finale: {
    eyebrow: "Janamdin Ka Cake",
    title: "Happy Birthday, Maa",
    subtitle: "Cake par tap karke cut karo.",
    cakeHint: "Cake par tap karo",
    encoreButtonLabel: "Ek Aakhri Baat, Maa",
    postscriptLabel: "HAMESHA KE LIYE",
    postscript: "Aap paas ho toh sab kuch theek lagta hai. Happy Birthday, Maa.",
    saveCardLabel: "Keepsake Save Karo",
    replayLabel: "Phir Se Dekho",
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
CONFIG.balloonStage.revealBadge = CONFIG.gift.badge;
CONFIG.balloonStage.revealTitle = CONFIG.gift.title;
CONFIG.balloonStage.revealDetail = CONFIG.gift.detail;
CONFIG.balloonStage.code = CONFIG.gift.code;
CONFIG.finale.credits = [
  { role: "TO", name: CONFIG.recipientFullTitle },
  { role: "BIRTHDAY", name: CONFIG.dateOfBirth },
  { role: "FROM", name: CONFIG.daughterName },
];

window.CONFIG = CONFIG;
window.BIRTHDAY_CONFIG = CONFIG;
