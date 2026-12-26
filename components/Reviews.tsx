import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ReleasedProduct, ViewState } from '../types';
import { MessageSquareQuote, Star, Check, AlertTriangle, ArrowUpRight } from 'lucide-react';

interface ReviewsProps {
  products: ReleasedProduct[];
  onNavigate?: (view: string) => void;
}

type ReviewFilter = 'all' | 'top' | 'critical';

const Reviews: React.FC<ReviewsProps> = ({ products, onNavigate }) => {
  const [filter, setFilter] = useState<ReviewFilter>('all');

  const reviewedProducts = useMemo(
    () => products.filter((p) => p.aiReview || p.reviewBreakdown),
    [products]
  );

  const displayedProducts = useMemo(() => {
    if (filter === 'top') return [...reviewedProducts].sort((a, b) => b.rating - a.rating);
    if (filter === 'critical') return [...reviewedProducts].sort((a, b) => a.rating - b.rating);
    return reviewedProducts;
  }, [reviewedProducts, filter]);

  const avgScore = useMemo(() => {
    if (reviewedProducts.length === 0) return null;
    return reviewedProducts.reduce((s, p) => s + p.rating, 0) / reviewedProducts.length;
  }, [reviewedProducts]);

  const getScoreTone = (score: number) => {
    if (score >= 7.8) return { text: 'text-emerald-400', bar: '#10b981', badge: 'bg-emerald-500/12 border-emerald-500/30 text-emerald-300' };
    if (score >= 5.5) return { text: 'text-amber-400', bar: '#f59e0b', badge: 'bg-amber-500/12 border-amber-500/30 text-amber-300' };
    return { text: 'text-rose-400', bar: '#f43f5e', badge: 'bg-rose-500/12 border-rose-500/30 text-rose-300' };
  };

  return (
    <div className="p-5 md:p-7 max-w-5xl mx-auto pb-24 md:pb-10 space-y-6">
      {/* Editorial Masthead */}
      <div className="pb-5 border-b border-white/[0.08] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Hardware press &amp; lab reviews
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Benchmark evaluations, thermal teardowns, and Era value verdicts
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {avgScore !== null && (
            <div className="px-3 py-1.5 rounded-lg bg-zinc-925 border border-white/[0.08] text-xs font-mono tabular-nums flex items-center gap-2">
              <span className="text-zinc-400 font-sans">Avg</span>
              <span className={`font-bold ${getScoreTone(avgScore).text}`}>
                {avgScore.toFixed(1)}
              </span>
              <span className="text-zinc-500">/10</span>
            </div>
          )}

          {reviewedProducts.length > 1 && (
            <div
              role="tablist"
              aria-label="Sort reviews"
              className="flex items-center p-0.5 rounded-lg bg-zinc-925 border border-white/[0.08] text-[11px]"
            >
              {(
                [
                  { id: 'all', label: 'Recent' },
                  { id: 'top', label: 'Highest' },
                  { id: 'critical', label: 'Lowest' },
                ] as { id: ReviewFilter; label: string }[]
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(tab.id)}
                    className={`press-scale relative px-2.5 py-1 rounded-md font-medium ${
                      active ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="reviews-filter-pill"
                        transition={{ type: 'spring', stiffness: 460, damping: 35 }}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-md bg-zinc-800 shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {displayedProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-zinc-925 rounded-2xl border border-dashed border-white/[0.1] text-center px-6">
          <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center mb-4">
            <MessageSquareQuote size={22} className="text-zinc-400" />
          </div>
          <p className="text-sm font-semibold text-white">No devices reviewed yet</p>
          <p className="text-xs text-zinc-400 mt-1.5 mb-5 max-w-sm leading-relaxed text-pretty">
            Launch a handset from the Phone Studio. Critics will judge its silicon, thermals, endurance, and MSRP directly against the current Era benchmark.
          </p>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate(ViewState.DESIGN)}
              className="press-scale px-4 py-2.5 rounded-xl text-white text-xs font-semibold flex items-center gap-1.5 hover:brightness-110"
              style={{ backgroundColor: 'var(--brand-accent)' }}
            >
              Open Phone Studio <ArrowUpRight size={14} />
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {displayedProducts.map((p, idx) => {
            const rb = p.reviewBreakdown;
            const msrp = p.marketPrices?.global || 199;
            const bom = p.stats?.productionCost || 60;
            const margin = msrp - bom;
            const scoreTone = getScoreTone(p.rating);

            return (
              <motion.article
                key={p.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: Math.min(idx * 0.05, 0.25), ease: [0.25, 1, 0.5, 1] }}
                className="bg-zinc-925 rounded-2xl border border-white/[0.08] p-5 md:p-6 space-y-5"
              >
                {/* Header */}
                <div className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-white/[0.06]">
                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1">
                      {rb?.publication || 'AnandTech Silicon Lab'} · Era {p.era || 1} ({p.launchYear})
                    </div>
                    <h3 className="text-xl font-bold text-white tracking-tight">{p.name}</h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-400 font-mono tabular-nums mt-1.5">
                      <span>MSRP <strong className="text-zinc-200">${msrp}</strong></span>
                      <span aria-hidden="true" className="text-zinc-700">·</span>
                      <span>BOM <strong className="text-zinc-200">${bom}</strong></span>
                      <span aria-hidden="true" className="text-zinc-700">·</span>
                      <span className={margin >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                        {margin >= 0 ? `+$${margin}` : `-$${Math.abs(margin)}`} margin
                      </span>
                    </div>
                  </div>

                  <div
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border font-mono tabular-nums ${scoreTone.badge}`}
                  >
                    <Star size={16} fill="currentColor" />
                    <span className="text-2xl font-bold leading-none">{p.rating.toFixed(1)}</span>
                    <span className="text-xs opacity-70 self-end">/10</span>
                  </div>
                </div>

                {/* 4 Sub-Score Telemetry Bars */}
                {rb && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { label: 'Silicon & Thermals', val: rb.siliconScore },
                      { label: 'Optics & Display', val: rb.opticsScore },
                      { label: 'Endurance', val: rb.enduranceScore },
                      { label: 'Era Value & Build', val: rb.valueScore },
                    ].map((s) => {
                      const t = getScoreTone(s.val);
                      return (
                        <div
                          key={s.label}
                          className="bg-zinc-950/75 p-3 rounded-xl border border-white/[0.06] space-y-2"
                        >
                          <div className="flex justify-between items-baseline gap-2">
                            <span className="text-[11px] text-zinc-400 truncate">{s.label}</span>
                            <span className={`text-xs font-mono font-bold tabular-nums shrink-0 ${t.text}`}>
                              {s.val.toFixed(1)}
                            </span>
                          </div>
                          <div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.min(100, Math.max(4, s.val * 10))}%` }}
                              transition={{ duration: 0.55, delay: 0.08, ease: [0.25, 1, 0.5, 1] }}
                              className="h-full rounded-full"
                              style={{ backgroundColor: t.bar }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Verdict Pull-Quote */}
                <blockquote className="text-zinc-100 text-[15px] leading-relaxed pl-4 border-l-2 py-0.5 text-pretty" style={{ borderColor: scoreTone.bar }}>
                  &ldquo;{rb?.verdict || p.aiReview}&rdquo;
                </blockquote>

                {/* Pros & Cons */}
                {rb && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-white/[0.06] text-xs">
                    <div className="space-y-2">
                      <div className="text-[11px] font-mono uppercase tracking-wider font-semibold text-emerald-400">
                        Strengths
                      </div>
                      {rb.pros.map((pro, i) => (
                        <div key={i} className="flex items-start gap-2.5 text-zinc-300 leading-snug">
                          <Check size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                          <span>{pro}</span>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2">
                      <div className="text-[11px] font-mono uppercase tracking-wider font-semibold text-rose-400">
                        Critiques &amp; flaws
                      </div>
                      {rb.cons.map((con, i) => (
                        <div key={i} className="flex items-start gap-2.5 text-zinc-300 leading-snug">
                          <AlertTriangle size={14} className="text-rose-400 shrink-0 mt-0.5" />
                          <span>{con}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Reviews;
