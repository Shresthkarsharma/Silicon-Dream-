import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  ReleasedProduct,
  CustomCPU,
  CustomOS,
  Accessory,
  CompanyProfile,
  ViewState,
} from '../types';
import { ERAS, ERA_BENCHMARKS, computeRealisticMarketShare } from '../constants';
import {
  TrendingUp,
  Smartphone,
  Cpu,
  Globe,
  Star,
  Ban,
  Headphones,
  Zap,
  CircuitBoard,
  ArrowUpRight,
  ChevronRight,
} from 'lucide-react';
import { CompanyLogo } from './CompanyLogo';

interface DashboardProps {
  products: ReleasedProduct[];
  salesHistory: { week: number; revenue: number }[];
  unlockedMarkets: string[];
  customCPUs?: CustomCPU[];
  customOSs?: CustomOS[];
  accessories?: Accessory[];
  currentEra?: number;
  reputation?: number;
  weeklyNet?: number;
  weeklyOpex?: number;
  companyProfile?: CompanyProfile;
  onDiscontinueProduct?: (id: string | number) => void;
  onToggleCpuLicensing?: (cpuId: string) => void;
  onNavigate?: (view: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({
  products,
  salesHistory,
  customCPUs = [],
  customOSs = [],
  accessories = [],
  currentEra = 1,
  reputation = 15,
  weeklyNet = 0,
  weeklyOpex = 12000,
  companyProfile,
  onDiscontinueProduct,
  onToggleCpuLicensing,
  onNavigate,
}) => {
  const [selectedProduct, setSelectedProduct] = useState<ReleasedProduct | null>(null);

  const companyName = companyProfile?.name || 'Your Company';
  const companyColor = companyProfile?.color || '#6366f1';

  const totalUnitsSold = useMemo(
    () => products.reduce((acc, p) => acc + (p.totalSold || 0), 0),
    [products]
  );
  const totalNetProfit = useMemo(
    () => products.reduce((acc, p) => acc + (p.totalProfit || 0), 0),
    [products]
  );
  const currentWeeklyGross =
    salesHistory.length > 0 ? salesHistory[salesHistory.length - 1].revenue : 0;

  const activeEraObj = ERAS.find((e) => e.tier === currentEra) || ERAS[0];
  const eraBench = ERA_BENCHMARKS[currentEra] || ERA_BENCHMARKS[1];

  const marketShareModel = useMemo(
    () =>
      computeRealisticMarketShare(
        currentEra,
        'global',
        products,
        reputation,
        true,
        companyName,
        companyColor
      ),
    [currentEra, products, reputation, companyName, companyColor]
  );

  const componentMetrics = useMemo(() => {
    const cpuWeeklyRev = customCPUs.reduce((s, c) => s + (c.revenue || 0), 0);
    const osWeeklyRev = customOSs.reduce((s, o) => s + (o.revenue || 0), 0);
    const accWeeklyProfit = accessories.reduce((s, a) => s + (a.weeklyProfit || 0), 0);
    const totalWeeklyCompRev = cpuWeeklyRev + osWeeklyRev + accWeeklyProfit;

    const totalCompCumulativeRev =
      customCPUs.reduce((s, c) => s + (c.totalRevenue || 0), 0) +
      customOSs.reduce((s, o) => s + (o.totalRevenue || 0), 0) +
      accessories.reduce((s, a) => s + (a.totalProfit || 0), 0);

    const totalGearUnitsSold = accessories.reduce((s, a) => s + (a.totalSold || 0), 0);
    const totalCpuChipsLicensed = customCPUs.reduce((s, c) => s + (c.totalSold || 0), 0);

    return {
      cpuWeeklyRev,
      osWeeklyRev,
      accWeeklyProfit,
      totalWeeklyCompRev,
      totalCompCumulativeRev,
      totalGearUnitsSold,
      totalCpuChipsLicensed,
    };
  }, [customCPUs, customOSs, accessories]);

  const formatMoney = (val: number) => {
    const abs = Math.abs(val);
    const sign = val < 0 ? '-' : '';
    if (abs >= 1_000_000_000) return `${sign}$${(abs / 1_000_000_000).toFixed(2)}B`;
    if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
    if (abs >= 1_000) return `${sign}$${(abs / 1_000).toFixed(0)}K`;
    return `${sign}$${Math.round(abs).toLocaleString()}`;
  };

  const totalComponentsCount = customCPUs.length + customOSs.length + accessories.length;

  return (
    <div className="h-full overflow-y-auto custom-scrollbar bg-zinc-950 text-zinc-100 pb-20 md:pb-8">
      <div className="max-w-7xl mx-auto p-5 md:p-7 space-y-7">
        {/* Executive Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div className="flex items-center gap-3.5">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center text-white shadow-md ring-1 ring-white/15 shrink-0"
              style={{ backgroundColor: companyColor }}
            >
              <CompanyLogo logoId={companyProfile?.logo} size={21} className="text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-bold tracking-tight text-white">{companyName}</h2>
                <span className="text-[10px] font-mono font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-white/[0.06] text-zinc-300 border border-white/[0.08]">
                  Era {currentEra} · {eraBench.years}
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-1 tabular-nums">
                {activeEraObj.subtitle} · Fair MSRP{' '}
                <span className="font-mono text-zinc-200 font-medium">${eraBench.fairPrice}</span>
                {' · '}
                Weekly OpEx{' '}
                <span className="font-mono text-rose-400 font-medium">
                  -{formatMoney(weeklyOpex)}
                </span>
              </p>
            </div>
          </div>

          {onNavigate && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate(ViewState.LAB)}
                className="press-scale px-3.5 py-2 bg-zinc-900 hover:bg-zinc-850 border border-white/[0.1] text-zinc-100 text-xs font-semibold rounded-lg flex items-center gap-1.5"
              >
                <CircuitBoard size={14} style={{ color: companyColor }} />
                <span>Component Lab</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate(ViewState.DESIGN)}
                className="press-scale px-3.5 py-2 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-sm hover:brightness-110"
                style={{ backgroundColor: companyColor }}
              >
                <Smartphone size={14} />
                <span>Design Phone</span>
              </button>
            </div>
          )}
        </div>

        {/* KPI Strip (Clean hairlines, generous padding, zero visual noise) */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.25, 1, 0.5, 1] }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/[0.08] border border-white/[0.08] rounded-2xl overflow-hidden"
        >
          <div className="bg-zinc-925 p-5">
            <div className="text-[11px] font-medium text-zinc-400">Weekly gross revenue</div>
            <div className="text-2xl font-mono font-bold text-white tabular-nums mt-1.5 tracking-tight">
              {formatMoney(currentWeeklyGross)}
            </div>
            <div className="text-[11px] font-mono mt-1.5 text-zinc-400 tabular-nums">
              Net{' '}
              <span className={weeklyNet >= 0 ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
                {weeklyNet >= 0 ? '+' : ''}
                {formatMoney(weeklyNet)}/wk
              </span>
            </div>
          </div>

          <div className="bg-zinc-925 p-5">
            <div className="text-[11px] font-medium text-zinc-400">Ecosystem &amp; licensing</div>
            <div
              className="text-2xl font-mono font-bold tabular-nums mt-1.5 tracking-tight"
              style={{ color: companyColor }}
            >
              +{formatMoney(componentMetrics.totalWeeklyCompRev)}
            </div>
            <div className="text-[11px] font-mono text-zinc-400 mt-1.5 tabular-nums">
              Lifetime {formatMoney(componentMetrics.totalCompCumulativeRev)}
            </div>
          </div>

          <div className="bg-zinc-925 p-5">
            <div className="text-[11px] font-medium text-zinc-400">Global market share</div>
            <div className="text-2xl font-mono font-bold text-white tabular-nums mt-1.5 tracking-tight">
              {marketShareModel.playerShare.toFixed(1)}%
            </div>
            <div className="text-[11px] font-mono text-zinc-400 mt-1.5 tabular-nums">
              {marketShareModel.monthlyPlayerUnits.toLocaleString()} /{' '}
              {marketShareModel.monthlyIndustryUnits.toLocaleString()} mo.
            </div>
          </div>

          <div className="bg-zinc-925 p-5">
            <div className="text-[11px] font-medium text-zinc-400">Handsets shipped</div>
            <div className="text-2xl font-mono font-bold text-white tabular-nums mt-1.5 tracking-tight">
              {totalUnitsSold.toLocaleString()}
            </div>
            <div className="text-[11px] font-mono text-zinc-400 mt-1.5 tabular-nums">
              P&amp;L{' '}
              <span className={totalNetProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                {formatMoney(totalNetProfit)}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Main Analytical Grid: Revenue Trajectory + Era Market Share */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Revenue Chart */}
          <div className="lg:col-span-7 bg-zinc-925 border border-white/[0.08] rounded-2xl p-5 flex flex-col min-h-[300px]">
            <div className="flex items-start justify-between gap-3 mb-5">
              <div>
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <TrendingUp size={15} style={{ color: companyColor }} />
                  <span>Weekly revenue trajectory</span>
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Combined handsets, OEM silicon royalties, and audio gear sales
                </p>
              </div>
              <span className="text-[11px] font-mono text-zinc-400 px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.06] shrink-0">
                30w window
              </span>
            </div>

            <div className="flex-1 w-full min-h-[200px]">
              {salesHistory.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center gap-3 px-4 border border-dashed border-white/[0.08] rounded-xl bg-zinc-950/60">
                  <TrendingUp size={22} className="text-zinc-600" />
                  <div>
                    <p className="text-xs font-medium text-zinc-300">No sales recorded yet</p>
                    <p className="text-[11px] text-zinc-500 mt-0.5">
                      Launch a device or unpause the timeline (Space) to start tracking revenue.
                    </p>
                  </div>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={salesHistory} margin={{ top: 6, right: 6, left: -8, bottom: 0 }}>
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={companyColor} stopOpacity={0.32} />
                        <stop offset="100%" stopColor={companyColor} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                    <XAxis
                      dataKey="week"
                      stroke="#71717a"
                      fontSize={10}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => `W${v}`}
                    />
                    <YAxis
                      stroke="#71717a"
                      fontSize={10}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) =>
                        v >= 1000000 ? `$${(v / 1000000).toFixed(1)}M` : `$${(v / 1000).toFixed(0)}k`
                      }
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#131317',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: '10px',
                        fontSize: '12px',
                        boxShadow: '0 12px 28px rgba(0,0,0,0.45)',
                      }}
                      labelStyle={{ color: '#a1a1aa', fontSize: '11px', marginBottom: '2px' }}
                      labelFormatter={(w) => `Week ${w}`}
                      formatter={(value: any) => [`$${Number(value).toLocaleString()}`, 'Revenue']}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke={companyColor}
                      strokeWidth={2}
                      fill="url(#revGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Realistic Era Market Share Breakdown */}
          <div className="lg:col-span-5 bg-zinc-925 border border-white/[0.08] rounded-2xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-2 mb-1">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Globe size={15} style={{ color: companyColor }} />
                  <span>Global share ({eraBench.years})</span>
                </h3>
                {onNavigate && (
                  <button
                    type="button"
                    onClick={() => onNavigate(ViewState.MARKETS)}
                    className="text-[11px] font-medium text-zinc-400 hover:text-white flex items-center gap-0.5 transition-colors"
                  >
                    Markets <ChevronRight size={13} />
                  </button>
                )}
              </div>
              <p className="text-xs text-zinc-400 mb-4">
                Incumbents scaled against {companyName}&apos;s active volume
              </p>

              {/* Stacked share overview bar */}
              <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-zinc-950 gap-[2px] mb-5">
                {marketShareModel.breakdown.map((entry) =>
                  entry.value > 0 ? (
                    <div
                      key={entry.name}
                      style={{
                        width: `${entry.value}%`,
                        backgroundColor: entry.color,
                      }}
                      title={`${entry.name}: ${entry.value.toFixed(1)}%`}
                    />
                  ) : null
                )}
              </div>

              <div className="space-y-3">
                {marketShareModel.breakdown.map((entry) => {
                  const isPlayer = entry.name === companyName;
                  return (
                    <div key={entry.name} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-sm shrink-0"
                            style={{ backgroundColor: entry.color }}
                          />
                          <span
                            className={`truncate ${
                              isPlayer ? 'font-bold text-white' : 'font-medium text-zinc-300'
                            }`}
                          >
                            {entry.name}
                          </span>
                          <span className="text-[11px] text-zinc-500 truncate hidden sm:inline">
                            {entry.focus}
                          </span>
                        </div>
                        <span
                          className={`font-mono tabular-nums shrink-0 ${
                            isPlayer ? 'font-bold text-white' : 'text-zinc-300'
                          }`}
                          style={isPlayer ? { color: companyColor } : undefined}
                        >
                          {entry.value.toFixed(1)}%
                        </span>
                      </div>
                      <div className="w-full h-1 bg-zinc-950 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.max(1.5, entry.value)}%` }}
                          transition={{ duration: 0.55, ease: [0.25, 1, 0.5, 1] }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: entry.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 pt-3.5 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-zinc-400">
              <span>Era {currentEra} target spec</span>
              <span className="font-mono text-zinc-200 tabular-nums">
                P {eraBench.targetPerf} · C {eraBench.targetCamera} · B {eraBench.targetBattery}
              </span>
            </div>
          </div>
        </div>

        {/* Commercial Handset Lineup */}
        <section className="bg-zinc-925 border border-white/[0.08] rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Smartphone size={15} style={{ color: companyColor }} />
                <span>Handset lineup</span>
                <span className="text-[11px] font-mono text-zinc-400 font-normal tabular-nums">
                  ({products.length})
                </span>
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Select any model to inspect hardware configuration, benchmarks, and press verdict
              </p>
            </div>
          </div>

          {products.length === 0 ? (
            <div className="py-10 px-4 text-center border border-dashed border-white/[0.08] rounded-xl bg-zinc-950/60 flex flex-col items-center gap-3">
              <Smartphone size={24} className="text-zinc-600" />
              <div>
                <p className="text-xs font-medium text-zinc-300">No handsets shipped yet</p>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  Configure your first device in the Phone Studio to enter the market.
                </p>
              </div>
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate(ViewState.DESIGN)}
                  className="press-scale px-3.5 py-2 rounded-lg text-xs font-semibold text-white flex items-center gap-1.5"
                  style={{ backgroundColor: companyColor }}
                >
                  Open Phone Studio <ArrowUpRight size={13} />
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/[0.08] text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                    <th className="py-2.5 pr-4">Model</th>
                    <th className="py-2.5 px-3">Launch</th>
                    <th className="py-2.5 px-3">Score</th>
                    <th className="py-2.5 px-3 text-right">MSRP / BOM</th>
                    <th className="py-2.5 px-3 text-right">Wkly Units</th>
                    <th className="py-2.5 px-3 text-right">Shipped</th>
                    <th className="py-2.5 px-3 text-right">Net P&amp;L</th>
                    <th className="py-2.5 pl-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] text-xs">
                  {products.map((p) => {
                    const msrp = p.marketPrices?.global || p.design?.retailPrice || 399;
                    const bom = p.stats?.productionCost || 120;
                    const margin = msrp - bom;
                    const isSelected = selectedProduct?.id === p.id;
                    return (
                      <tr
                        key={p.id}
                        onClick={() => setSelectedProduct(isSelected ? null : p)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-white/[0.05]' : 'hover:bg-white/[0.025]'
                        }`}
                      >
                        <td className="py-3 pr-4 font-semibold text-white">
                          <div className="flex items-center gap-2">
                            <span>{p.name}</span>
                            {p.design?.accessory && (
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/[0.06] text-zinc-300 border border-white/[0.08]">
                                +{p.design.accessory.name}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-3 font-mono text-zinc-400 tabular-nums">
                          {p.launchYear} · E{p.era || 1}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`inline-flex items-center gap-1 font-mono font-bold px-2 py-0.5 rounded-md text-[11px] tabular-nums ${
                              p.rating >= 8
                                ? 'bg-emerald-500/15 text-emerald-400'
                                : p.rating >= 6
                                ? 'bg-amber-500/15 text-amber-400'
                                : 'bg-rose-500/15 text-rose-400'
                            }`}
                          >
                            <Star size={10} fill="currentColor" /> {p.rating.toFixed(1)}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-mono text-right tabular-nums whitespace-nowrap">
                          <span className="text-white">${msrp}</span>
                          <span className="text-zinc-500"> / ${bom}</span>
                          <span
                            className={`ml-1.5 text-[10px] ${
                              margin > 0 ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                          >
                            {margin >= 0 ? `+$${margin}` : `-$${Math.abs(margin)}`}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-mono text-right tabular-nums text-zinc-200">
                          {p.discontinued ? '—' : (p.weeklyUnits || 0).toLocaleString()}
                        </td>
                        <td className="py-3 px-3 font-mono text-right tabular-nums text-zinc-200">
                          {(p.totalSold || 0).toLocaleString()}
                        </td>
                        <td
                          className={`py-3 px-3 font-mono text-right font-semibold tabular-nums ${
                            p.totalProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {formatMoney(p.totalProfit)}
                        </td>
                        <td
                          className="py-3 pl-3 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {p.discontinued ? (
                            <span className="text-[10px] font-mono uppercase text-zinc-500">
                              EOL
                            </span>
                          ) : (
                            onDiscontinueProduct && (
                              <button
                                type="button"
                                onClick={() => onDiscontinueProduct(p.id)}
                                className="press-scale px-2 py-1 rounded-md border border-white/[0.1] hover:border-rose-500/40 hover:bg-rose-500/10 text-[10px] font-mono text-zinc-400 hover:text-rose-300 inline-flex items-center gap-1"
                                title="End production to stop SKU maintenance overhead"
                              >
                                <Ban size={10} /> End
                              </button>
                            )
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Selected Product Teardown Drawer */}
          <AnimatePresence>
            {selectedProduct && (
              <motion.div
                key={selectedProduct.id}
                initial={{ opacity: 0, height: 0, y: -6 }}
                animate={{ opacity: 1, height: 'auto', y: 0 }}
                exit={{ opacity: 0, height: 0, y: -6 }}
                transition={{ duration: 0.24, ease: [0.25, 1, 0.5, 1] }}
                className="overflow-hidden"
              >
                <div className="mt-4 pt-4 border-t border-white/[0.08] grid grid-cols-1 md:grid-cols-3 gap-5 bg-zinc-950/70 p-4 rounded-xl">
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                      Hardware configuration
                    </div>
                    <div className="text-sm font-bold text-white mt-1">{selectedProduct.name}</div>
                <dl className="mt-2.5 space-y-1.5 text-xs font-mono">
                  <div className="flex justify-between gap-2">
                    <dt className="text-zinc-500">SoC</dt>
                    <dd className="text-zinc-200 truncate">{selectedProduct.design?.cpu?.name}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-zinc-500">Display</dt>
                    <dd className="text-zinc-200 truncate">{selectedProduct.design?.display?.name}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-zinc-500">Camera</dt>
                    <dd className="text-zinc-200 truncate">{selectedProduct.design?.rearCamera?.name}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-zinc-500">Audio</dt>
                    <dd className="text-zinc-200 truncate">
                      {selectedProduct.design?.audioPort === 'jackless'
                        ? 'USB-C Digital'
                        : '3.5mm Analog'}
                      {selectedProduct.design?.accessory
                        ? ` + ${selectedProduct.design.accessory.name}`
                        : ''}
                    </dd>
                  </div>
                </dl>
              </div>

              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                  Era {selectedProduct.era || currentEra} benchmarks
                </div>
                <div className="grid grid-cols-2 gap-2.5 mt-2.5 text-xs font-mono tabular-nums">
                  {[
                    { label: 'Compute', val: selectedProduct.stats?.performance },
                    { label: 'Optics', val: selectedProduct.stats?.camera },
                    { label: 'Battery', val: selectedProduct.stats?.batteryLife },
                    { label: 'Appeal', val: selectedProduct.stats?.appeal },
                  ].map((m) => (
                    <div
                      key={m.label}
                      className="bg-zinc-900 p-2.5 rounded-lg border border-white/[0.06]"
                    >
                      <span className="text-zinc-400 block text-[10px] font-sans">{m.label}</span>
                      <span className="text-white font-bold text-sm">{m.val}</span>
                      <span className="text-zinc-500 text-[10px]"> pts</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                  Press verdict · {selectedProduct.reviewBreakdown?.publication || 'Hardware Lab'}
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed mt-2 text-pretty">
                  &ldquo;{selectedProduct.aiReview}&rdquo;
                </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Component, Silicon Licensing & Audio Ecosystem Ledger */}
        <section className="bg-zinc-925 border border-white/[0.08] rounded-2xl p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-white/[0.06]">
            <div>
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Headphones size={15} style={{ color: companyColor }} />
                <span>Silicon licensing &amp; ecosystem ledger</span>
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                B2B chip royalties, standalone audio gear sales, and GaN charger revenue
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right font-mono tabular-nums">
                <div className="text-[10px] text-zinc-400 font-sans">Weekly division net</div>
                <div className="text-sm font-bold text-emerald-400">
                  +{formatMoney(componentMetrics.totalWeeklyCompRev)}/wk
                </div>
              </div>
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate(ViewState.LAB)}
                  className="press-scale px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-850 border border-white/[0.1] text-zinc-100 text-xs font-semibold"
                >
                  Open Lab
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
            <div className="bg-zinc-950/70 border border-white/[0.06] rounded-xl p-3.5">
              <div className="text-[11px] text-zinc-400">Silicon royalties</div>
              <div className="text-base font-mono font-bold text-white tabular-nums mt-0.5">
                +{formatMoney(componentMetrics.cpuWeeklyRev)}/wk
              </div>
              <div className="text-[10px] font-mono text-zinc-500 mt-0.5 tabular-nums">
                {componentMetrics.totalCpuChipsLicensed.toLocaleString()} licensed
              </div>
            </div>
            <div className="bg-zinc-950/70 border border-white/[0.06] rounded-xl p-3.5">
              <div className="text-[11px] text-zinc-400">Audio &amp; chargers</div>
              <div className="text-base font-mono font-bold text-white tabular-nums mt-0.5">
                +{formatMoney(componentMetrics.accWeeklyProfit)}/wk
              </div>
              <div className="text-[10px] font-mono text-zinc-500 mt-0.5 tabular-nums">
                {componentMetrics.totalGearUnitsSold.toLocaleString()} sold
              </div>
            </div>
            <div className="bg-zinc-950/70 border border-white/[0.06] rounded-xl p-3.5">
              <div className="text-[11px] text-zinc-400">OS cloud services</div>
              <div className="text-base font-mono font-bold text-white tabular-nums mt-0.5">
                +{formatMoney(componentMetrics.osWeeklyRev)}/wk
              </div>
              <div className="text-[10px] font-mono text-zinc-500 mt-0.5 tabular-nums">
                {customOSs.length} active platform{customOSs.length === 1 ? '' : 's'}
              </div>
            </div>
            <div className="bg-zinc-950/70 border border-white/[0.06] rounded-xl p-3.5">
              <div className="text-[11px] text-zinc-400">Cumulative profit</div>
              <div className="text-base font-mono font-bold text-emerald-400 tabular-nums mt-0.5">
                {formatMoney(componentMetrics.totalCompCumulativeRev)}
              </div>
              <div className="text-[10px] font-mono text-zinc-500 mt-0.5 tabular-nums">
                {totalComponentsCount} developed SKU{totalComponentsCount === 1 ? '' : 's'}
              </div>
            </div>
          </div>

          {totalComponentsCount === 0 ? (
            <div className="py-8 px-4 text-center border border-dashed border-white/[0.08] rounded-xl bg-zinc-950/60">
              <Cpu size={22} className="text-zinc-600 mx-auto mb-2" />
              <p className="text-xs font-medium text-zinc-300">No custom components yet</p>
              <p className="text-[11px] text-zinc-500 mt-1">
                Tape out custom SoCs, wired or wireless audio gear, or GaN chargers inside the Component Lab.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/[0.08] text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                    <th className="py-2 pr-3">SKU</th>
                    <th className="py-2 px-3">Category</th>
                    <th className="py-2 px-3 text-right">Pricing / Royalty</th>
                    <th className="py-2 px-3 text-right">Wkly Vol</th>
                    <th className="py-2 px-3 text-right">Wkly Net</th>
                    <th className="py-2 px-3 text-right">Total Sold</th>
                    <th className="py-2 pl-3 text-right">Total Earned</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] text-xs">
                  {customCPUs.map((cpu) => (
                    <tr key={cpu.id} className="hover:bg-white/[0.02]">
                      <td className="py-2.5 pr-3">
                        <div className="font-semibold text-white flex items-center gap-1.5">
                          <Cpu size={13} className="text-amber-400 shrink-0" />
                          <span>{cpu.name}</span>
                        </div>
                        <div className="text-[10px] font-mono text-zinc-500 tabular-nums">
                          {cpu.nm}nm · {cpu.cores}C @ {cpu.speed}GHz · {cpu.score} pts
                        </div>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-zinc-300">
                        <span className="px-2 py-0.5 rounded-md bg-white/[0.05] text-zinc-300 border border-white/[0.08]">
                          SoC · E{cpu.era || 1}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-right">
                        {onToggleCpuLicensing ? (
                          <button
                            type="button"
                            onClick={() => onToggleCpuLicensing(cpu.id)}
                            className={`press-scale px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold border ${
                              cpu.sellToRivals !== false
                                ? 'bg-emerald-500/12 text-emerald-300 border-emerald-500/30'
                                : 'bg-white/[0.06] text-zinc-200 border-white/[0.12]'
                            }`}
                            title="Toggle OEM licensing vs in-house exclusive"
                          >
                            {cpu.sellToRivals !== false
                              ? `$${cpu.licensingPrice || 20}/chip OEM`
                              : 'Exclusive'}
                          </button>
                        ) : (
                          <span className="text-zinc-300">${cpu.licensingPrice || 20}/chip</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-right text-zinc-200 tabular-nums">
                        {(cpu.weeklyUnits || 0).toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-right text-emerald-400 font-semibold tabular-nums">
                        +{formatMoney(cpu.revenue || 0)}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-right text-zinc-300 tabular-nums">
                        {(cpu.totalSold || 0).toLocaleString()}
                      </td>
                      <td className="py-2.5 pl-3 font-mono text-right text-emerald-400 font-semibold tabular-nums">
                        {formatMoney(cpu.totalRevenue || 0)}
                      </td>
                    </tr>
                  ))}

                  {accessories.map((acc) => {
                    const isCharger = acc.type === 'Charger';
                    const badgeLabel = isCharger
                      ? `${acc.wattage || 10}W ${acc.gan ? 'GaN' : 'USB'}`
                      : acc.audioCategory === 'wired_headphones'
                      ? 'Studio Cans'
                      : acc.audioCategory === 'wired_earphones'
                      ? '3.5mm IEM'
                      : acc.audioCategory === 'usb_c_wired'
                      ? 'USB-C IEM'
                      : acc.audioCategory === 'bt_neckband'
                      ? 'Neckband'
                      : 'TWS Buds';

                    return (
                      <tr key={acc.id} className="hover:bg-white/[0.02]">
                        <td className="py-2.5 pr-3">
                          <div className="font-semibold text-white flex items-center gap-1.5">
                            {isCharger ? (
                              <Zap size={13} className="text-emerald-400 shrink-0" />
                            ) : (
                              <Headphones size={13} style={{ color: companyColor }} className="shrink-0" />
                            )}
                            <span>{acc.name}</span>
                          </div>
                          <div className="text-[10px] font-mono text-zinc-500 tabular-nums">
                            {isCharger
                              ? `${acc.ports || 1}x out · Appeal +${acc.appeal}`
                              : `${acc.driverSize || 10}mm · ${acc.ancDb || 0}dB ANC · Appeal +${acc.appeal}`}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[11px]">
                          <span className="px-2 py-0.5 rounded-md bg-white/[0.05] text-zinc-300 border border-white/[0.08]">
                            {badgeLabel} · E{acc.era || 1}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-right text-zinc-200 tabular-nums">
                          ${acc.price} <span className="text-zinc-500">(BOM ${acc.cost})</span>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-right text-zinc-200 tabular-nums">
                          {(acc.weeklyUnits || 0).toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-right text-emerald-400 font-semibold tabular-nums">
                          +{formatMoney(acc.weeklyProfit || 0)}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-right text-zinc-300 tabular-nums">
                          {(acc.totalSold || 0).toLocaleString()}
                        </td>
                        <td className="py-2.5 pl-3 font-mono text-right text-emerald-400 font-semibold tabular-nums">
                          {formatMoney(acc.totalProfit || 0)}
                        </td>
                      </tr>
                    );
                  })}

                  {customOSs.map((os) => (
                    <tr key={os.id} className="hover:bg-white/[0.02]">
                      <td className="py-2.5 pr-3">
                        <div className="font-semibold text-white">
                          {os.name} v{os.version}
                        </div>
                        <div className="text-[10px] font-mono text-zinc-500 tabular-nums">
                          Kernel {os.features}/10 · Sec {os.security}/10 · Appeal +{os.appeal}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px]">
                        <span className="px-2 py-0.5 rounded-md bg-white/[0.05] text-zinc-300 border border-white/[0.08]">
                          OS · E{os.era || 1}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-right text-zinc-300">
                        Cloud &amp; Ads
                      </td>
                      <td className="py-2.5 px-3 font-mono text-right text-zinc-300 tabular-nums">
                        {(os.weeklyUnits || 0).toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-right text-emerald-400 font-semibold tabular-nums">
                        +{formatMoney(os.revenue || 0)}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-right text-zinc-500">—</td>
                      <td className="py-2.5 pl-3 font-mono text-right text-emerald-400 font-semibold tabular-nums">
                        {formatMoney(os.totalRevenue || 0)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
