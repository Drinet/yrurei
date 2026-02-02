export interface Odds {
  site: string;
  over: number;
  under: number;
}

export interface ArbitrageResult {
  found: boolean;
  overSite: string;
  underSite: string;
  overOdds: number;
  underOdds: number;
  profitMargin: number;
  profitPercentage: number;
  betOnOver: number;
  betOnUnder: number;
  totalStake: number;
  profit: number;
  roi: number;
}

export function calculateArbitrage(oddsArray: Odds[], stakeAmount: number = 100): ArbitrageResult | null {
  if (oddsArray.length < 2) return null;

  let bestArbitrage: ArbitrageResult | null = null;
  let bestROI = 0;

  for (let i = 0; i < oddsArray.length; i++) {
    for (let j = 0; j < oddsArray.length; j++) {
      if (i === j) continue;

      const oddsA = oddsArray[i];
      const oddsB = oddsArray[j];

      // Calculate implied probability for OVER on site A and UNDER on site B
      const impliedProbA = 1 / oddsA.over;
      const impliedProbB = 1 / oddsB.under;
      const totalImpliedProb = impliedProbA + impliedProbB;

      // Arbitrage exists if combined probability < 1
      if (totalImpliedProb < 0.99) {
        const profitMargin = (1 - totalImpliedProb) * 100;
        const betOnOver = (stakeAmount * impliedProbB) / totalImpliedProb;
        const betOnUnder = (stakeAmount * impliedProbA) / totalImpliedProb;
        const totalStake = betOnOver + betOnUnder;
        const profit = stakeAmount - totalStake;
        const roi = (profit / totalStake) * 100;

        if (roi > bestROI) {
          bestROI = roi;
          bestArbitrage = {
            found: true,
            overSite: oddsA.site,
            underSite: oddsB.site,
            overOdds: oddsA.over,
            underOdds: oddsB.under,
            profitMargin,
            profitPercentage: (profit / totalStake) * 100,
            betOnOver: Math.round(betOnOver * 100) / 100,
            betOnUnder: Math.round(betOnUnder * 100) / 100,
            totalStake: Math.round(totalStake * 100) / 100,
            profit: Math.round(profit * 100) / 100,
            roi,
          };
        }
      }
    }
  }

  return bestArbitrage;
}
