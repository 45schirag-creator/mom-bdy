/**
 * ============================================================================
 *  V2 — OBSIDIAN & CHAMPAGNE GOLD | 60-Second Customization Config
 * ============================================================================
 *  Edit recipient name, milestone stats, vault cards, wish presets, scratch gift,
 *  letter copy, and optional musicPath below.
 */
window.BIRTHDAY_CONFIG = {
  recipientName: "Mom",
  monogram: "M",
  editionLabel: "Obsidian Edition · Private Vault",
  dateLabel: "December 2026",
  musicPath: "", // Optional: e.g. "./assets/score.mp3"

  intro: {
    eyebrow: "Limited Keepsake · Volume II",
    headline: "A Golden Year, Mom",
    subtitle:
      "Crafted in obsidian and champagne gold—celebrating your poise, generosity, and every quiet miracle you make look effortless.",
    ctaLabel: "Enter the Vault",
  },

  bentoStats: {
    eyebrow: "01 · By the Numbers",
    title: "A Legacy Measured in Grace",
    tiles: [
      {
        value: 365,
        suffix: "×",
        label: "Mornings brightened",
        detail: "Every single day shaped by your warmth.",
        accent: "gold",
      },
      {
        value: 1000,
        suffix: "+",
        label: "Shared cups of tea",
        detail: "And the unhurried wisdom poured alongside them.",
        accent: "obsidian",
      },
      {
        value: 24,
        suffix: "/7",
        label: "Steadfast shelter",
        detail: "Your calm presence in every season.",
        accent: "obsidian",
      },
      {
        value: 100,
        suffix: "%",
        label: "Irreplaceable",
        detail: "No tribute could ever match what you give.",
        accent: "gold-border",
      },
    ],
  },

  vaultDeck: {
    eyebrow: "02 · The Memory Vault",
    title: "Three Chapters in Gold",
    instruction: "Tap any card to flip 180°, or use Next / Swipe inside the vault.",
    cards: [
      {
        tag: "CHAPTER I",
        title: "Quiet Architect",
        photo: "",
        artTheme: "prism-gold",
        backHeading: "What you built",
        backText:
          "You turned ordinary afternoons into traditions and made home the safest place on earth.",
      },
      {
        tag: "CHAPTER II",
        title: "Unshakeable Poise",
        photo: "",
        artTheme: "eclipse-ring",
        backHeading: "How you lead",
        backText:
          "Never loud, never rushed—just steady strength, sharp humor, and boundless patience.",
      },
      {
        tag: "CHAPTER III",
        title: "Radiant Ahead",
        photo: "",
        artTheme: "horizon-gold",
        backHeading: "Our toast to you",
        backText:
          "May every door ahead open with ease, joy, and the same kindness you give freely.",
      },
    ],
  },

  candle: {
    eyebrow: "03 · Calibrated Flame",
    title: "Make Your Wish",
    subtitle:
      "Enable the mic (auto-calibrated to your room) and blow steadily—or press and hold the flame for 2 seconds.",
    micButtonLabel: "Calibrate & Enable Mic",
    holdHint: "Hold flame 2s to blow",
    postBlowTitle: "Embers Released",
    wishMessage: "“To a year of calm mornings, luminous evenings, and dreams fulfilled.”",
  },

  lantern: {
    eyebrow: "04 · Wish Lantern",
    title: "Send a Lantern Skyward",
    subtitle: "Choose or write your wish below, then drag the lantern upward to release it.",
    presets: [
      "Endless health & peace",
      "A sunlit coastal getaway",
      "Joy in every small morning",
    ],
    defaultWish: "Endless health & peace",
    releasedLabel: "Your lantern is rising into the obsidian sky.",
  },

  scratchCard: {
    eyebrow: "05 · Champagne Foil Pass",
    title: "Scratch to Claim",
    instruction: "Rub across the brushed champagne gold foil.",
    revealBadge: "GOLD CONCIERGE PASS",
    revealTitle: "Dinner & Celebration Night on Us",
    revealDetail:
      "Your favorite restaurant, zero dishes, zero errands—just an evening dedicated completely to you.",
    code: "OBSIDIAN · 2026 · GOLD",
  },

  letter: {
    eyebrow: "06 · Sealed Letter",
    title: "Break the Gold Seal",
    instruction: "Tap the embossed wax seal to unfold your letter.",
    sealInitial: "M",
    heading: "Dearest Mom,",
    date: "December 2026",
    paragraphs: [
      "Every milestone feels richer because you have been the steady compass behind it all.",
      "This year, we want you to receive even a fraction of the care, wonder, and unhurried joy you so effortlessly create for everyone else.",
      "Thank you for your laughter, your honesty, your warmth, and your timeless elegance—today and always.",
    ],
    closing: "With deepest love,",
    signature: "Your Family",
  },

  keepsakeCard: {
    eyebrow: "07 · 9:16 Keepsake Card",
    title: "Save Your Birthday Edition",
    subtitle:
      "Download a bespoke 9:16 obsidian-and-gold portrait keepsake card stamped with today's date and your released wish.",
    downloadLabel: "Download 9:16 PNG",
    shareLabel: "Share Keepsake",
    replayLabel: "Replay Experience",
  },
};
