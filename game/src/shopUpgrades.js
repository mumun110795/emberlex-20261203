// shopUpgrades.js — the parlour shop, open between rounds. Five permanent upgrades with
// before→after numbers, and two consumables. Every price and effect lives here; the season
// applies the effects, the shop screen quotes them.

export const UPGRADES = [
  {
    id: "second-tray", name: "SECOND TRAY", price: 40,
    before: "tray of 7 tiles", after: "tray of 9 tiles",
    blurb: "Two more tiles a round — long words stop dying one letter short.",
  },
  {
    id: "deep-inkwell", name: "DEEP INKWELL", price: 30,
    before: "+6 ink at dawn", after: "+10 ink at dawn",
    blurb: "Long words are ink-hungry; a deeper well feeds them.",
  },
  {
    id: "gilded-tiles", name: "GILDED TILES", price: 45,
    before: "+0 pts a word", after: "+2 pts on every word you play",
    blurb: "A whisper of gold leaf on every tile you own.",
  },
  {
    id: "letter-lens", name: "LETTER LENS", price: 25,
    before: "rival intent is a hint", after: "rival intent names her exact word",
    blurb: "A brass lens: read her tray as clearly as your own.",
  },
  {
    id: "ash-charm", name: "ASH CHARM", price: 35,
    before: "ash letters are dead", after: "one ash letter a round plays at faded value",
    blurb: "A charm of cold ash: once a round, the dead may speak — quietly.",
  },
];

export const CONSUMABLES = [
  {
    id: "ember-shield", name: "EMBER SHIELD", price: 18,
    blurb: "Protects one letter from its next strike — buy it, then click the letter on the strip.",
  },
  {
    id: "vowel-voucher", name: "VOWEL VOUCHER", price: 12,
    blurb: "Your next word: one vowel tile costs no ink and does not strike the strip.",
  },
];

export function shopItem(id) {
  return UPGRADES.find((u) => u.id === id) || CONSUMABLES.find((c) => c.id === id) || null;
}
