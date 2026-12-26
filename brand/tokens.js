/**
 * Infusette — design tokens from the brand guidelines (ArroWolf, v01).
 * Single source of truth: imported by the storefront's Tailwind config.
 * Change a brand colour here and it updates everywhere.
 */
module.exports = {
  colors: {
    canari: {
      DEFAULT: "#00545E", // Bleu Canari, dominant colour
      70: "#4D878E",
      50: "#80AAAF",
      20: "#CCDDDF",
    },
    sauge: {
      DEFAULT: "#B7B981", // Vert, dominant colour
      70: "#CDCEA7",
      50: "#DBDCC0",
      20: "#F1F1E6",
    },
    nuit: "#00313B", // Bleu Foncé
    beige: "#F5F3EB", // Beige Clair
    creme: "#FFFCF4", // Jaune Clair
    // Pack accents (from the packaging mockups)
    pack: {
      selfcare: "#B8365F",
      concentration: "#B9D3B0",
    },
  },
  fonts: {
    sans: ["Montserrat", "system-ui", "sans-serif"],
    // Arabic: Montserrat has no Arabic glyphs, Tajawal pairs well with it
    arabic: ["Tajawal", "Montserrat", "system-ui", "sans-serif"],
  },
}
