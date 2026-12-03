// rivalRoster.js — the five wordsmiths of the Emberlex parlour. Each has a face (drawn by
// renderFaces.js from these parameters), a way of choosing words, and a way of burning the
// alphabet against you. Mabel Crumb holds the champion's chair: she duels in rounds 11 and 12.

export const RIVALS = [
  {
    id: "mabel", name: "MABEL CRUMB", title: "The Champion",
    trait: "hoarder",
    face: { skin: "#e8b48c", hair: "#a8906c", style: "bun", accessory: "specs", trim: "#7a4a21" },
    voice: "Hoards her Q and Z for the finale and lets the parlour burn around her.",
  },
  {
    id: "tobias", name: "TOBIAS WREN", title: "The Marathoner",
    trait: "longform",
    face: { skin: "#c98d5f", hair: "#4a3220", style: "cap", accessory: "none", trim: "#31572c" },
    voice: "Plays the longest word his tray allows, every round, whatever it costs in ink.",
  },
  {
    id: "prudence", name: "PRUDENCE VALE", title: "The Contract Shark",
    trait: "shark",
    face: { skin: "#f0c8a0", hair: "#8c2f1b", style: "curls", accessory: "earring", trim: "#5b2a86" },
    voice: "Reads both contracts first and only plays a word that satisfies one, at the top multiplier.",
  },
  {
    id: "ezra", name: "EZRA FLINT", title: "The Spoiler",
    trait: "spoiler",
    face: { skin: "#a06a3c", hair: "#22201e", style: "bald", accessory: "monocle", trim: "#37474f" },
    voice: "Plays a decent word, then burns the letter your best word cannot live without.",
  },
  {
    id: "constance", name: "SISTER CONSTANCE", title: "The Minimalist",
    trait: "minimal",
    face: { skin: "#eec39b", hair: "#6b4a2f", style: "hood", accessory: "none", trim: "#455a64" },
    voice: "Short words, little ink, no waste — and she burns the common letters everyone needs.",
  },
];

// Who holds the featured chair in each of the 12 rounds (the champion defends rounds 11–12).
export const FEATURED_BY_ROUND = [
  "tobias", "prudence", "ezra", "constance", "tobias", "prudence",
  "ezra", "constance", "tobias", "ezra", "mabel", "mabel",
];

export function rivalById(id) {
  return RIVALS.find((r) => r.id === id);
}
