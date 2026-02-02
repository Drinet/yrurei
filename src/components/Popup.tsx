import { useState } from 'react';
import { Trash2, Plus, TrendingUp } from 'lucide-react';
import { calculateArbitrage, Odds, ArbitrageResult } from '../utils/arbitrage';

export function Popup() {
  const [odds, setOdds] = useState<Odds[]>([
    { site: '', over: 0, under: 0 },
  ]);
  const [stakeAmount, setStakeAmount] = useState(100);
  const [arbitrage, setArbitrage] = useState<ArbitrageResult | null>(null);

  const handleOddsChange = (index: number, field: keyof Odds, value: string | number) => {
    const newOdds = [...odds];
    if (field === 'site') {
      newOdds[index].site = value as string;
    } else {
      newOdds[index][field] = parseFloat(value as string) || 0;
    }
    setOdds(newOdds);

    // Auto-calculate arbitrage
    const result = calculateArbitrage(newOdds.filter(o => o.site && o.over && o.under), stakeAmount);
    setArbitrage(result);
  };

  const addOddsRow = () => {
    setOdds([...odds, { site: '', over: 0, under: 0 }]);
  };

  const removeOddsRow = (index: number) => {
    if (odds.length > 1) {
      const newOdds = odds.filter((_, i) => i !== index);
      setOdds(newOdds);
      const result = calculateArbitrage(newOdds.filter(o => o.site && o.over && o.under), stakeAmount);
      setArbitrage(result);
    }
  };

  const handleStakeChange = (value: string) => {
    const stake = parseFloat(value) || 0;
    setStakeAmount(stake);
    const result = calculateArbitrage(odds.filter(o => o.site && o.over && o.under), stake);
    setArbitrage(result);
  };

  return (
    <div className="w-[500px] bg-gradient-to-br from-slate-50 to-slate-100 min-h-screen">
      <div className="p-6">
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp className="w-6 h-6 text-blue-600" />
          <h1 className="text-2xl font-bold text-slate-900">Arbitrage Finder</h1>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-4 mb-6 border border-slate-200">
          <label className="block text-sm font-semibold text-slate-700 mb-2">Total Stake</label>
          <input
            type="number"
            value={stakeAmount}
            onChange={(e) => handleStakeChange(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50"
            placeholder="100"
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-semibold text-slate-700 mb-3">Betting Sites Odds</label>
          <div className="space-y-3">
            {odds.map((odd, index) => (
              <div key={index} className="bg-white rounded-lg shadow-sm p-4 border border-slate-200">
                <div className="grid grid-cols-3 gap-2 mb-2">
                  <input
                    type="text"
                    value={odd.site}
                    onChange={(e) => handleOddsChange(index, 'site', e.target.value)}
                    placeholder="Site name (e.g., 7bet)"
                    className="px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 text-sm"
                  />
                  <div>
                    <label className="text-xs text-slate-600">Over</label>
                    <input
                      type="number"
                      value={odd.over || ''}
                      onChange={(e) => handleOddsChange(index, 'over', e.target.value)}
                      placeholder="1.50"
                      step="0.01"
                      className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-600">Under</label>
                    <input
                      type="number"
                      value={odd.under || ''}
                      onChange={(e) => handleOddsChange(index, 'under', e.target.value)}
                      placeholder="1.50"
                      step="0.01"
                      className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 text-sm"
                    />
                  </div>
                </div>
                {odds.length > 1 && (
                  <button
                    onClick={() => removeOddsRow(index)}
                    className="w-full mt-2 py-1 text-red-600 hover:bg-red-50 rounded-md flex items-center justify-center gap-1 text-sm transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>
          <button
            onClick={addOddsRow}
            className="w-full mt-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2 font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Site
          </button>
        </div>

        {arbitrage && arbitrage.found && (
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg shadow-lg p-5 border-2 border-green-400">
            <h2 className="text-xl font-bold text-green-900 mb-4">Arbitrage Found!</h2>

            <div className="space-y-3 mb-4 text-sm">
              <div className="flex justify-between">
                <span className="text-green-800">Bet OVER on:</span>
                <span className="font-semibold text-green-900">{arbitrage.overSite} @ {arbitrage.overOdds.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-green-800">Bet UNDER on:</span>
                <span className="font-semibold text-green-900">{arbitrage.underSite} @ {arbitrage.underOdds.toFixed(2)}</span>
              </div>
            </div>

            <div className="bg-white bg-opacity-60 rounded-lg p-3 space-y-2 text-sm mb-4 border border-green-200">
              <div className="flex justify-between">
                <span className="text-slate-700">Stake on OVER:</span>
                <span className="font-mono font-semibold text-slate-900">${arbitrage.betOnOver.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-700">Stake on UNDER:</span>
                <span className="font-mono font-semibold text-slate-900">${arbitrage.betOnUnder.toFixed(2)}</span>
              </div>
              <div className="border-t border-green-200 pt-2 mt-2">
                <div className="flex justify-between">
                  <span className="text-green-800 font-semibold">Total Stake:</span>
                  <span className="font-mono font-bold text-green-900">${arbitrage.totalStake.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="bg-green-900 bg-opacity-10 rounded-lg p-3 border border-green-300">
              <div className="flex justify-between items-center mb-1">
                <span className="font-semibold text-green-900">Guaranteed Profit:</span>
                <span className="text-2xl font-bold text-green-600">${arbitrage.profit.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-green-800">ROI:</span>
                <span className="text-sm font-semibold text-green-700">{arbitrage.roi.toFixed(2)}%</span>
              </div>
            </div>
          </div>
        )}

        {!arbitrage || !arbitrage.found ? (
          <div className="bg-slate-100 rounded-lg p-4 text-center text-slate-600">
            <p className="text-sm">Enter odds from at least 2 sites to find arbitrage opportunities</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
