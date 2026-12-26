import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { GameResources } from '../types';
import { ERAS } from '../constants';
import { Play, Pause, FastForward, Save, Check } from 'lucide-react';

interface TopBarProps {
  resources: GameResources;
  speed: number;
  setSpeed: (speed: number) => void;
  saveGame: () => void;
  isSaving?: boolean;
  brandColor?: string;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const TopBar: React.FC<TopBarProps> = ({
  resources,
  speed,
  setSpeed,
  saveGame,
  isSaving,
  brandColor = '#6366f1',
}) => {
  // Keyboard shortcut: Space pauses/resumes when not typing in an input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        !target ||
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable
      ) {
        return;
      }
      if (e.code === 'Space' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setSpeed(speed === 0 ? 1 : 0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [speed, setSpeed]);

  const formatMoney = (amount: number) => {
    const abs = Math.abs(amount);
    const sign = amount < 0 ? '-' : '';
    if (abs >= 1_000_000_000) return `${sign}$${(abs / 1_000_000_000).toFixed(2)}B`;
    if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
    if (abs >= 1_000) return `${sign}$${(abs / 1_000).toFixed(1)}K`;
    return `${sign}$${Math.round(abs)}`;
  };

  const currentMonthName = MONTHS[resources.month] || 'Jan';
  const currentEraObj = ERAS.find((e) => e.tier === (resources.era || 1)) || ERAS[0];
  const weeklyNet = resources.weeklyNet ?? 0;
  const isRunning = speed > 0;

  return (
    <header className="h-14 w-full shrink-0 border-b border-white/[0.08] bg-zinc-925/95 backdrop-blur-md px-3.5 md:px-6 flex items-center justify-between gap-3 z-30 select-none">
      {/* Left: Financial & Operational Telemetry */}
      <div className="flex items-center gap-3 md:gap-5 overflow-x-auto no-scrollbar min-w-0">
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[11px] font-medium text-zinc-400">Cash</span>
          <span
            className={`text-[13px] font-mono font-bold tabular-nums ${
              resources.cash < 0 ? 'text-rose-400' : 'text-white'
            }`}
          >
            {formatMoney(resources.cash)}
          </span>
          <span
            className={`text-[11px] font-mono tabular-nums px-1.5 py-0.5 rounded-md ${
              weeklyNet > 0
                ? 'bg-emerald-500/12 text-emerald-400'
                : weeklyNet < 0
                ? 'bg-rose-500/12 text-rose-400'
                : 'bg-white/[0.05] text-zinc-400'
            }`}
          >
            {weeklyNet >= 0 ? '+' : ''}
            {formatMoney(weeklyNet)}/wk
          </span>
        </div>

        <span className="h-3.5 w-px bg-white/[0.08] shrink-0" aria-hidden="true" />

        <div className="flex items-baseline gap-1.5 shrink-0">
          <span className="text-[11px] font-medium text-zinc-400">Share</span>
          <span className="text-[13px] font-mono font-semibold text-white tabular-nums">
            {(resources.globalShare ?? 0).toFixed(1)}%
          </span>
        </div>

        <span className="h-3.5 w-px bg-white/[0.08] shrink-0" aria-hidden="true" />

        <div className="flex items-baseline gap-1.5 shrink-0">
          <span className="text-[11px] font-medium text-zinc-400">R&amp;D</span>
          <span
            className="text-[13px] font-mono font-semibold tabular-nums"
            style={{ color: brandColor }}
          >
            {resources.techPoints} RP
          </span>
        </div>

        <span className="h-3.5 w-px bg-white/[0.08] hidden sm:inline shrink-0" aria-hidden="true" />

        <div className="hidden sm:flex items-baseline gap-1.5 shrink-0">
          <span className="text-[11px] font-medium text-zinc-400">Rep</span>
          <span className="text-[13px] font-mono font-semibold text-zinc-200 tabular-nums">
            {resources.reputation}
            <span className="text-zinc-500 font-normal">/100</span>
          </span>
        </div>
      </div>

      {/* Right: Era Timeline & Simulation Controls */}
      <div className="flex items-center gap-2.5 shrink-0">
        <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-white/[0.03] border border-white/[0.07] text-xs font-mono tabular-nums">
          <span
            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
              isRunning ? 'bg-emerald-400 animate-pulse' : 'bg-zinc-500'
            }`}
            aria-hidden="true"
          />
          <span className="text-zinc-400 font-sans font-medium truncate max-w-[140px]">
            {currentEraObj.subtitle}
          </span>
          <span className="text-zinc-700" aria-hidden="true">·</span>
          <span className="font-semibold text-white">
            {currentMonthName} {resources.year}
          </span>
          <span className="text-zinc-400">W{resources.week}</span>
        </div>

        {/* Speed Segmented Control */}
        <div
          role="group"
          aria-label="Simulation speed"
          className="flex items-center p-0.5 rounded-lg bg-zinc-950 border border-white/[0.1]"
        >
          {[
            { id: 0, label: 'Pause simulation (Space)', icon: Pause },
            { id: 1, label: 'Normal speed 1x', icon: Play },
            { id: 2, label: 'Fast speed 2x', icon: FastForward },
          ].map((ctrl) => {
            const Icon = ctrl.icon;
            const active = speed === ctrl.id;
            return (
              <button
                key={ctrl.id}
                type="button"
                onClick={() => setSpeed(ctrl.id)}
                title={ctrl.label}
                aria-label={ctrl.label}
                aria-pressed={active}
                className={`press-scale relative w-8 h-7 rounded-md flex items-center justify-center ${
                  active ? 'text-white' : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="speed-active-bg"
                    transition={{ type: 'spring', stiffness: 480, damping: 36 }}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-md shadow-sm"
                    style={{
                      backgroundColor: ctrl.id === 0 ? '#27272a' : brandColor,
                    }}
                  />
                )}
                <Icon size={12} className="relative z-10" fill={active ? 'currentColor' : 'none'} />
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={saveGame}
          disabled={isSaving}
          aria-label="Save progress"
          title="Save progress"
          className={`press-scale h-8 px-3 rounded-lg text-xs font-medium border flex items-center gap-1.5 ${
            isSaving
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
              : 'bg-zinc-900 hover:bg-zinc-850 border-white/[0.1] text-zinc-200'
          }`}
        >
          {isSaving ? <Check size={13} strokeWidth={2.5} /> : <Save size={13} />}
          <span className="hidden sm:inline">{isSaving ? 'Saved' : 'Save'}</span>
        </button>
      </div>
    </header>
  );
};

export default TopBar;
