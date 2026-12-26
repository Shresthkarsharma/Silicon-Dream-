import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { MARKETS, ERAS, ERA_BENCHMARKS, computeRealisticMarketShare } from '../constants';
import { GameResources, ReleasedProduct, CompanyProfile } from '../types';
import { Globe, Lock, Unlock } from 'lucide-react';

interface MarketViewProps {
  resources: GameResources;
  unlockedMarkets: string[];
  onUnlock: (id: string, cost: number) => void;
  products?: ReleasedProduct[];
  companyProfile?: CompanyProfile;
}

const MarketView: React.FC<MarketViewProps> = ({
  resources,
  unlockedMarkets,
  onUnlock,
  products = [],
  companyProfile,
}) => {
  const [selectedMarketId, setSelectedMarketId] = useState('global');

  const companyName = companyProfile?.name || 'Your Company';
  const companyColor = companyProfile?.color || '#6366f1';

  const currentEra = resources.era || 1;
  const eraObj = ERAS.find((e) => e.tier === currentEra) || ERAS[0];
  const eraBench = ERA_BENCHMARKS[currentEra] || ERA_BENCHMARKS[1];

  const selectedMarket = MARKETS[selectedMarketId.toUpperCase()] || MARKETS['GLOBAL'];
  const isUnlocked = unlockedMarkets.includes(selectedMarketId);

  const shareInfo = useMemo(
    () =>
      computeRealisticMarketShare(
        currentEra,
        selectedMarketId,
        products,
        resources.reputation,
        isUnlocked,
        companyName,
        companyColor
      ),
    [currentEra, selectedMarketId, products, resources.reputation, isUnlocked, companyName, companyColor]
  );

  const regionalPriceCeiling = Math.round(
    eraBench.fairPrice *
      (selectedMarketId === 'indian' ? 0.72 : selectedMarketId === 'chinese' ? 0.92 : 1.25)
  );

  const scaledUnlockCost = Math.round(
    selectedMarket.unlockCost * (0.5 + currentEra * 0.25)
  );

  return (
    <div className="h-full flex flex-col md:flex-row p-4 md:p-6 gap-5 overflow-y-auto md:overflow-hidden bg-zinc-950 pb-20 md:pb-6">
      {/* Left: Regional Selector */}
      <div className="w-full md:w-72 shrink-0 flex flex-col gap-2.5">
        <div className="pb-3 border-b border-white/[0.08]">
          <h2 className="text-lg font-bold text-white tracking-tight">Regional markets</h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            {eraObj.title} · {unlockedMarkets.length}/{Object.keys(MARKETS).length} active
          </p>
        </div>

        <div className="space-y-2 md:overflow-y-auto custom-scrollbar pr-0.5">
          {Object.values(MARKETS).map((m: any) => {
            const unlocked = unlockedMarkets.includes(m.id);
            const active = selectedMarketId === m.id;
            const mShare = computeRealisticMarketShare(
              currentEra,
              m.id,
              products,
              resources.reputation,
              unlocked,
              companyName,
              companyColor
            );

            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMarketId(m.id)}
                className={`press-scale w-full text-left p-3.5 rounded-xl border ${
                  active
                    ? 'bg-zinc-900 text-white'
                    : 'bg-zinc-925 border-white/[0.08] text-zinc-300 hover:bg-zinc-900/80 hover:border-white/[0.14]'
                }`}
                style={active ? { borderColor: companyColor } : undefined}
              >
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-[13px] font-semibold">{m.name}</span>
                  {unlocked ? (
                    <Unlock size={13} className="text-emerald-400 shrink-0" />
                  ) : (
                    <Lock size={13} className="text-zinc-500 shrink-0" />
                  )}
                </div>
                <div className="flex justify-between text-[11px] text-zinc-400 font-mono tabular-nums mb-2">
                  <span>{(mShare.monthlyIndustryUnits / 1000).toFixed(1)}k/mo</span>
                  <span style={unlocked ? { color: companyColor } : undefined}>
                    {unlocked ? `${mShare.playerShare.toFixed(1)}% share` : 'Locked'}
                  </span>
                </div>
                {/* Region share mini-bar */}
                <div className="h-1 w-full rounded-full overflow-hidden flex bg-zinc-950 gap-[1px]">
                  {mShare.breakdown.map((entry) =>
                    entry.value > 0 ? (
                      <div
                        key={entry.name}
                        style={{
                          width: `${entry.value}%`,
                          backgroundColor: entry.color,
                        }}
                      />
                    ) : null
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Regional Intelligence & Era Rivals */}
      <div className="flex-1 bg-zinc-925 rounded-2xl border border-white/[0.08] overflow-hidden flex flex-col min-w-0">
        <div className="p-5 md:p-6 border-b border-white/[0.08] flex flex-wrap justify-between items-center gap-4">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl font-bold text-white tracking-tight">
                {selectedMarket.name}
              </h1>
              <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-md bg-white/[0.06] text-zinc-300 border border-white/[0.08]">
                {eraBench.years}
              </span>
            </div>
            <p className="text-zinc-400 text-xs mt-1 max-w-xl text-pretty">
              {selectedMarket.description}
            </p>
          </div>

          {!isUnlocked && (
            <button
              type="button"
              onClick={() => onUnlock(selectedMarket.id, scaledUnlockCost)}
              disabled={resources.cash < scaledUnlockCost}
              className="press-scale px-4 py-2.5 rounded-xl text-xs font-bold text-white disabled:bg-zinc-800 disabled:text-zinc-500 disabled:cursor-not-allowed shadow-sm hover:brightness-110"
              style={
                resources.cash >= scaledUnlockCost
                  ? { backgroundColor: companyColor }
                  : undefined
              }
            >
              Establish Distribution (${(scaledUnlockCost / 1_000_000).toFixed(2)}M)
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-5 md:p-6 space-y-6">
          {/* Regional Economic Parameters */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-white/[0.08] border border-white/[0.08] rounded-xl overflow-hidden">
            <div className="bg-zinc-950 p-4">
              <div className="text-[11px] text-zinc-400">Monthly volume</div>
              <div className="text-lg font-mono font-bold text-white tabular-nums mt-1">
                {shareInfo.monthlyIndustryUnits.toLocaleString()}
              </div>
            </div>

            <div className="bg-zinc-950 p-4">
              <div className="text-[11px] text-zinc-400">Price sweet spot</div>
              <div className="text-lg font-mono font-bold text-emerald-400 tabular-nums mt-1">
                ≤ ${regionalPriceCeiling}
              </div>
            </div>

            <div className="bg-zinc-950 p-4">
              <div className="text-[11px] text-zinc-400">Import tariff</div>
              <div className="text-lg font-mono font-bold text-amber-400 tabular-nums mt-1">
                {(selectedMarket.tariffs * 100).toFixed(0)}%
              </div>
            </div>

            <div className="bg-zinc-950 p-4">
              <div className="text-[11px] text-zinc-400">Your share</div>
              <div
                className="text-lg font-mono font-bold tabular-nums mt-1"
                style={{ color: isUnlocked ? companyColor : '#71717a' }}
              >
                {isUnlocked ? `${shareInfo.playerShare.toFixed(1)}%` : 'Locked'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Historical Era Competitors */}
            <div className="bg-zinc-950/70 p-5 rounded-xl border border-white/[0.06]">
              <div className="flex justify-between items-baseline mb-3.5 gap-2">
                <h3 className="text-xs font-semibold text-white">
                  Market share breakdown ({eraBench.years})
                </h3>
                <span className="text-[11px] font-mono text-zinc-400 tabular-nums">
                  {shareInfo.monthlyPlayerUnits.toLocaleString()}/mo yours
                </span>
              </div>

              <div className="h-3 w-full rounded-full overflow-hidden flex bg-zinc-900 mb-5 gap-[2px]">
                {shareInfo.breakdown.map((r) =>
                  r.value > 0 ? (
                    <div
                      key={r.name}
                      style={{
                        width: `${r.value}%`,
                        backgroundColor: r.color,
                      }}
                      title={`${r.name}: ${r.value.toFixed(1)}%`}
                    />
                  ) : null
                )}
              </div>

              <div className="divide-y divide-white/[0.06]">
                {shareInfo.breakdown.map((r) => {
                  const isPlayer = r.name === companyName;
                  return (
                    <div
                      key={r.name}
                      className="py-2.5 flex items-center justify-between text-xs gap-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-sm shrink-0"
                          style={{ backgroundColor: r.color }}
                        />
                        <span
                          className={
                            isPlayer
                              ? 'font-bold text-white'
                              : 'font-medium text-zinc-200'
                          }
                        >
                          {r.name}
                        </span>
                        <span className="text-zinc-500 truncate">{r.focus}</span>
                      </div>
                      <span
                        className="font-mono font-semibold tabular-nums shrink-0"
                        style={{ color: isPlayer ? companyColor : '#d4d4d8' }}
                      >
                        {r.value.toFixed(1)}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Regional Consumer Priorities */}
            <div className="bg-zinc-950/70 p-5 rounded-xl border border-white/[0.06] flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-semibold text-white mb-4">
                  Buyer purchase priorities
                </h3>
                <div className="space-y-4">
                  {Object.entries(selectedMarket.featureWeight).map(([key, weight]: any) => (
                    <div key={key}>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="text-zinc-200 font-medium capitalize">{key}</span>
                        <span className="font-mono text-zinc-400 tabular-nums">
                          {weight}× weight
                        </span>
                      </div>
                      <div className="h-2 bg-zinc-900 rounded-full overflow-hidden">
                        <motion.div
                          key={`${selectedMarketId}-${key}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, (weight / 2) * 100)}%` }}
                          transition={{ duration: 0.45, ease: [0.25, 1, 0.5, 1] }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: companyColor }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {!isUnlocked && (
                <div className="mt-5 pt-4 border-t border-white/[0.06] flex items-center gap-2.5 text-xs text-zinc-400">
                  <Globe size={15} className="text-zinc-500 shrink-0" />
                  <span>
                    Unlock {selectedMarket.name} to ship handsets into this region each week.
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MarketView;
