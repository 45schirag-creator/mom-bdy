/**
 * ============================================================================
 *  V3 — EDITORIAL POLAROID (FLAGSHIP) | 60-Second Customization Config
 * ============================================================================
 *  Swap recipientName, dateLabel, polaroids, letterPages, scratchPass, and
 *  optional musicPath below to personalize in under a minute.
 */
window.BIRTHDAY_CONFIG = {
  recipientName: "Mom",
  monogram: "M",
  issueLabel: "Issue No. 03 · Keepsake Folio",
  dateLabel: "December 2026",
  musicPath: "", // Optional: e.g. "./assets/piano-warm.mp3"

  cover: {
    eyebrow: "Private Editorial Edition",
    headline: "For Mom, In Warm Ink",
    subtitle:
      "A tactile folio of Polaroids, quiet truths, a birthday wish, and two unfolded pages of gratitude.",
    holdLabel: "HOLD TO OPEN",
    holdHint: "Press & hold 1.2s to break the ribbon",
  },

  polaroids: {
    eyebrow: "Chapter I · The Stack",
    title: "Four Polaroids to Hold",
    instruction: "Drag & flick left or right to cycle cards · Tap any card to read the back.",
    cards: [
      {
        caption: "Sunlit kitchen mornings",
        date: "CHAPTER 01",
        photo: "",
        artTheme: "sienna-sun",
        backNote:
          "You always made mornings feel unhurried—warm light across the counter, tea steeping, and steady reassurance before the world rushed in.",
      },
      {
        caption: "The art of showing up",
        date: "CHAPTER 02",
        photo: "",
        artTheme: "botanical-press",
        backNote:
          "Whether it was a small worry or a turning point, you showed up with calm hands, sharp humor, and zero hesitation.",
      },
      {
        caption: "Laughter around the table",
        date: "CHAPTER 03",
        photo: "",
        artTheme: "terracotta-arch",
        backNote:
          "The best evenings have never needed an occasion—just your stories, good food, and the whole room leaning in.",
      },
      {
        caption: "This new chapter ahead",
        date: "CHAPTER 04",
        photo: "",
        artTheme: "golden-horizon",
        backNote:
          "May this year return to you every ounce of ease, beauty, and joy you have spent a lifetime giving away.",
      },
    ],
  },

  editorialSlips: {
    eyebrow: "Chapter II · Marginalia",
    title: "Things Worth Remembering",
    quote:
      "“Home was never an address—it was the unmistakable calm of knowing you were on our side.”",
    slips: [
      {
        num: "01",
        heading: "Quiet Generosity",
        text: "You notice the smallest details before anyone else thinks to mention them.",
      },
      {
        num: "02",
        heading: "Grace Under Pressure",
        text: "Even on the hardest days, your warmth never lost its gentleness.",
      },
      {
        num: "03",
        heading: "Timeless Style",
        text: "Effortless poise in everything—from handwritten notes to Sunday dinners.",
      },
    ],
  },

  candle: {
    eyebrow: "Chapter III · The Flame",
    title: "Make a Birthday Wish",
    subtitle:
      "Calibrate your mic to watch the live breath meter respond—or press and hold the flame for 2 seconds.",
    micButtonLabel: "Enable Live Breath Mic",
    holdHint: "Hold flame 2s to blow out",
    postBlowTitle: "Wish Carried on Warm Air",
    wishMessage: "“Here is to your brightest, softest, happiest year yet.”",
  },

  scratchPass: {
    eyebrow: "Chapter IV · Keepsake Pass",
    title: "Scratch the Sienna Foil",
    instruction: "Rub away the metallic terracotta foil to uncover your birthday invitation.",
    revealBadge: "EDITORIAL GIFT PASS",
    revealTitle: "A Weekend Retreat & Dinner of Your Choice",
    revealDetail:
      "Pick the destination, pick the date, and let us handle every itinerary detail from doorstep to dessert.",
    code: "FOLIO · 2026 · PASS",
  },

  letter: {
    eyebrow: "Chapter V · Unfolding Letter",
    title: "Two Pages Under Wax",
    instruction: "Tap the burnt-sienna wax seal to break it and unfold both pages.",
    sealInitial: "M",
    pages: [
      {
        pageLabel: "PAGE 01 OF 02",
        heading: "Dearest Mom,",
        date: "December 2026",
        paragraphs: [
          "As another year turns, I wanted to give you something slower than a quick message—something you could hold onto, turn page by page, and revisit whenever you need a reminder of how deeply you are loved.",
          "Looking back, it is remarkable how much of who we are is woven from your patience, your quiet sacrifices, and the standards of kindness you lived out every single day.",
        ],
        ctaNext: "Turn to Page 02 →",
      },
      {
        pageLabel: "PAGE 02 OF 02",
        heading: "Looking Ahead,",
        date: "Always",
        paragraphs: [
          "My greatest wish for your birthday is simple: that you let yourself be celebrated as wholeheartedly as you have always celebrated everyone else.",
          "Take the slow mornings, book the trips, keep laughing until your eyes crinkle, and know how grateful we are for every single chapter with you.",
        ],
        closing: "With endless love and admiration,",
        signature: "Your Family",
        ctaPrev: "← Back to Page 01",
      },
    ],
  },

  exportStage: {
    eyebrow: "Chapter VI · Print Edition",
    title: "Your 9:16 Portrait Keepsake",
    subtitle: "Save or share a high-resolution editorial keepsake card for your camera roll.",
    downloadLabel: "Download 9:16 Card",
    shareLabel: "Share Card",
  },

  colophon: {
    eyebrow: "Colophon · Fin",
    title: "Happy Birthday, Mom",
    dedication:
      "Printed in digital cotton paper, burnt sienna, and warm gold—crafted exclusively for you.",
    meta: [
      { label: "Dedicated To", value: "Mom" },
      { label: "Edition", value: "December 2026 · No. 03" },
      { label: "Binding", value: "Non-Scrolling Interactive Folio" },
    ],
    replayLabel: "Re-read from Cover",
  },
};
