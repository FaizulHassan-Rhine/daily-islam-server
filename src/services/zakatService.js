const GOLD_NISAB_GRAMS = 87.48;
const SILVER_NISAB_GRAMS = 612.36;
const RATE = 0.025;

export function calculateZakat({
  cash = 0,
  bank = 0,
  goldGrams = 0,
  goldPricePerGram = 0,
  silverGrams = 0,
  silverPricePerGram = 0,
  investments = 0,
  businessAssets = 0,
  receivables = 0,
  debts = 0,
  nisab = "gold",
}) {
  const goldValue = goldGrams * goldPricePerGram;
  const silverValue = silverGrams * silverPricePerGram;
  const assets = cash + bank + goldValue + silverValue + investments + businessAssets + receivables;
  const eligible = Math.max(assets - debts, 0);
  const nisabValue =
    nisab === "silver" ? SILVER_NISAB_GRAMS * silverPricePerGram : GOLD_NISAB_GRAMS * goldPricePerGram;
  const due = eligible >= nisabValue && nisabValue > 0 ? eligible * RATE : 0;

  return {
    assets,
    debts,
    eligible,
    nisab,
    nisabThreshold: nisabValue,
    nisabMet: nisabValue > 0 && eligible >= nisabValue,
    rate: RATE,
    estimatedZakat: round2(due),
    constants: {
      goldNisabGrams: GOLD_NISAB_GRAMS,
      silverNisabGrams: SILVER_NISAB_GRAMS,
    },
    disclaimer:
      "This calculator is educational. Nisab, zakatable assets, and debts can differ by madhab and circumstance. Consult a qualified scholar for unusual cases.",
  };
}

function round2(n) {
  return Math.round(n * 100) / 100;
}
