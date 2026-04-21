export const APP_CONFIG = {
  subscription: {
    monthlyFee: 49,
    yearlyFee: 490,
    minCharityPercent: 10,
  },
  scores: {
    minValue: 1,
    maxValue: 45,
    maxStored: 5,
  },
  draws: {
    monthlyCadence: true,
    picksPerDraw: 5,
  },
  prizePoolShare: {
    fiveMatch: 0.4,
    fourMatch: 0.35,
    threeMatch: 0.25,
  },
} as const;