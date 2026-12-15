/**
 * ============================================================================
 * MOTHER'S BIRTHDAY EXPERIENCE — SINGLE SOURCE OF TRUTH CONFIG
 * ============================================================================
 * Swap names, date, audio, or the 4 memory photo URLs here without touching
 * HTML, CSS, or app logic.
 * ============================================================================
 */

const CONFIG = {
  momName: "Radhika",
  senderName: "Yukti & Deetya",
  birthdayDate: "26 December",
  monogram: "R",
  audioUrl: "assets/audio/janam_janam_maa.mp3",
  balloonPopUrl: "assets/ballon pop/balloon-pop.mp3",
  cakeCutUrl: "assets/cake cut/yodguard-healing-magic-6-378666.mp3",
  memoryPhotos: [
    "assets/pics/1.svg",
    "assets/pics/2.svg",
    "assets/pics/3.svg",
    "assets/pics/4.svg"
  ],

  slide1: {
    eyebrow: "A LITTLE SURPRISE FOR YOU ❤️",
    heading: "Mumma, Aaj Aapka Din Hai!",
    subheading: "Toh aaj thoda relax kariye, baaki sab baad mein. Kuch plan kiya hai aapke liye!",
    ctaText: "Chalo Dekhte Hain! →"
  },

  slide2: {
    eyebrow: "LITTLE THINGS WE LOVE",
    heading: "Mumma Ki Kuch Signature Baatein!",
    subheading: "Kuch aadatein toh aapki trademark hain. 😂",
    cards: [
      {
        title: "The Food Reminder",
        body: 'Pet bhar gaya ho tab bhi aapka "Kuch aur kha lo" toh aana hi hai.'
      },
      {
        title: "The Investigation",
        body: "Ghar mein kuch bhi ho, aapko poori story chahiye. Koi update miss nahi hona chahiye!"
      },
      {
        title: "The Advice",
        body: "Advice maango ya mat maango, aapke paas hamesha ready rehti hai."
      },
      {
        title: "Our Random Talks",
        body: "Kabhi gossip, kabhi serious baatein, kabhi bas aise hi timepass. Best part of the day!"
      }
    ]
  },

  slide3: {
    eyebrow: "YOUR DAY, YOUR RULES",
    heading: "Mumma, Ek Wish Toh Banti Hai!",
    subheading: "Aur please, is baar wish apne liye maangna. Har baar hum sabke liye nahi!",
    micCtaText: "Mic On Karein & Phoonk Maarein 🎙️",
    micListeningText: "Mic On Hai — Phoonk Maarein 🎙️",
    holdFallbackText: "Mic issue? Yahan hold karke blow karein",
    doneHeading: "Wish Maang Li?",
    doneSubheading: "Bas ab universe se request hai ki iss baar pending wishes bhi clear ho jaayein. ❤️"
  },

  slide4: {
    eyebrow: "POP SOME HAPPINESS",
    heading: "Three Balloons, Three Little Surprises!",
    subheading: "Ek-ek karke pop karo. Andar aapke liye kuch hai!",
    doneHeading: "All Three Unlocked! 🎉",
    doneSubheading: "Ab toh officially aapka birthday celebration mode ON hai!",
    balloons: [
      {
        id: "aaram",
        label: "AARAM",
        variant: "maroon",
        message: "Aaj koi kaam nahi! Thoda rest, favourite show aur full me-time. Aaj kisi ko kuch nahi chahiye aapse. 😂"
      },
      {
        id: "khushi",
        label: "KHUSHI",
        variant: "gold",
        message: "Aap bas aise hi haste raho. Aur haan, apni khushi ko bhi priority dena thoda zaroori hai!"
      },
      {
        id: "treat",
        label: "TREAT",
        variant: "ivory",
        message: "Aaj jo khana hai woh banega. Favourite food, favourite dessert. Calories aur kitchen ki tension kal!"
      }
    ]
  },

  slide5: {
    eyebrow: "BIRTHDAY PRIVILEGE • {birthdayDate}",
    heading: "Aaj Aapki Chhutti!",
    subheading: "Presenting your one-day VIP pass.",
    perks: [
      "No kitchen duty.",
      "No unnecessary work.",
      "Unlimited favourite food.",
      "Full permission to relax.",
      "Aaj complaints department band hai. 😂"
    ],
    footerText: "Valid for today. Extensions can be requested.",
    activateText: "Activate VIP Pass",
    stampText: "ACTIVATED ✓"
  },

  slide6: {
    envelopePrompt: "Kholne ke liye seal par tap karein",
    eyebrow: "JUST SOMETHING WE WANTED TO SAY",
    heading: "Mumma, You Know What?",
    body: "Kabhi-kabhi hum aapko irritate karte hain, kabhi argue bhi, but honestly, you're our favourite person to share literally everything with. Thank you for handling all our drama, listening to our random stories and always being there. Bas aise hi khush raho, apna dhyaan rakho aur apne liye bhi thoda time nikalo. Love you Mumma! ❤️"
  },

  slide7: {
    cakePrompt: "Cake par tap karke cut karein 🎂",
    eyebrow: "AND THAT'S A WRAP!",
    heading: "Happiest Birthday, Mumma! ❤️",
    subheading: "Bas aise hi haste raho, enjoy karo aur apni favourite wali life jiyo. You deserve all the happiness!",
    signOff: "Lots of love, {senderName} ❤️",
    screenshotHint: "Screenshot this keepsake 📸",
    replayText: "Phir Se Dekhein"
  }
};

window.CONFIG = CONFIG;
