import React from 'react';
import { motion } from 'framer-motion';
import { CompanyProfile, ViewState } from '../types';
import { ERAS } from '../constants';
import {
  LayoutDashboard,
  Smartphone,
  Beaker,
  Globe,
  CircuitBoard,
  MessageSquareQuote,
} from 'lucide-react';
import { CompanyLogo } from './CompanyLogo';

interface SidebarProps {
  currentView: string;
  setView: (view: string) => void;
  companyProfile?: CompanyProfile;
  currentEra?: number;
  unlockedCount?: number;
  totalResearchCount?: number;
  reviewCount?: number;
}

const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  setView,
  companyProfile,
  currentEra = 1,
  unlockedCount = 0,
  totalResearchCount = 1,
  reviewCount = 0,
}) => {
  const menuItems = [
    { id: ViewState.DASHBOARD, label: 'Overview', icon: LayoutDashboard },
    { id: ViewState.DESIGN, label: 'Phone Studio', icon: Smartphone },
    { id: ViewState.LAB, label: 'Component Lab', icon: CircuitBoard },
    { id: ViewState.RESEARCH, label: 'R&D Tree', icon: Beaker },
    { id: ViewState.MARKETS, label: 'Markets', icon: Globe },
    {
      id: ViewState.REVIEWS,
      label: 'Reviews',
      icon: MessageSquareQuote,
      badge: reviewCount > 0 ? reviewCount : undefined,
    },
  ];

  const brandName = companyProfile?.name || 'Silicon Dreams';
  const brandColor = companyProfile?.color || '#6366f1';
  const eraMeta = ERAS.find((e) => e.tier === currentEra) || ERAS[0];
  const progressPct = Math.min(
    100,
    Math.round((unlockedCount / Math.max(1, totalResearchCount)) * 100)
  );

  return (
    <aside
      aria-label="Primary navigation"
      className="w-full md:w-[216px] landscape:w-[184px] bg-zinc-925 border-t md:border-t-0 md:border-r landscape:border-t-0 landscape:border-r border-white/[0.08] flex md:flex-col landscape:flex-col justify-between z-40 shrink-0 order-last md:order-first landscape:order-first pb-safe md:pb-0"
    >
      {/* Brand Header */}
      <div className="hidden md:flex landscape:flex items-center gap-3 px-4 h-14 border-b border-white/[0.08] shrink-0">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-white shadow-sm ring-1 ring-white/15"
          style={{ backgroundColor: brandColor }}
        >
          <CompanyLogo logoId={companyProfile?.logo} size={15} className="text-white" />
        </div>
        <div className="min-w-0">
          <div className="text-[13px] font-bold tracking-tight text-white truncate leading-tight">
            {brandName}
          </div>
          <div className="text-[10px] text-zinc-400 font-mono truncate leading-tight mt-0.5">
            OEM Studio · E{currentEra}
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 flex md:flex-col landscape:flex-col justify-around md:justify-start landscape:justify-start p-1.5 md:p-3 gap-0.5 md:gap-1 overflow-x-auto md:overflow-y-auto no-scrollbar">
        <div className="hidden md:block px-2.5 pb-1.5 pt-1 text-[10px] font-mono uppercase tracking-[0.14em] text-zinc-500">
          Workspace
        </div>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`press-scale relative flex flex-col md:flex-row landscape:flex-row items-center justify-center md:justify-start landscape:justify-start gap-1 md:gap-2.5 px-2.5 md:px-3 py-2 rounded-lg flex-1 md:flex-none min-h-[44px] md:min-h-[38px] ${
                isActive
                  ? 'text-white font-semibold'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04] font-medium'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="sidebar-active-bg"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-lg pointer-events-none"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.07)',
                    boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.11)',
                  }}
                />
              )}
              {isActive && (
                <motion.span
                  layoutId="sidebar-active-bar"
                  transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                  aria-hidden="true"
                  className="hidden md:block landscape:block absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full pointer-events-none"
                  style={{ backgroundColor: brandColor }}
                />
              )}
              <Icon
                size={16}
                strokeWidth={isActive ? 2.2 : 1.75}
                className="relative z-10 shrink-0 transition-colors"
                style={{ color: isActive ? brandColor : undefined }}
              />
              <span className="relative z-10 text-[10px] md:text-[13px] tracking-tight truncate">
                {item.label}
              </span>
              {item.badge !== undefined && (
                <span
                  className="relative z-10 hidden md:inline-flex landscape:inline-flex ml-auto text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-full tabular-nums text-zinc-200 bg-white/[0.08]"
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Era & R&D Progress Card (Desktop / Landscape) */}
      <div className="hidden md:block landscape:block p-3 border-t border-white/[0.08] shrink-0">
        <button
          type="button"
          onClick={() => setView(ViewState.RESEARCH)}
          className="press-scale w-full text-left p-3 rounded-xl bg-zinc-900/90 hover:bg-zinc-850 border border-white/[0.08] space-y-2"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-zinc-400">
              {eraMeta.title.split('·')[0].trim()}
            </span>
            <span className="text-[10px] font-mono font-bold text-zinc-200 tabular-nums">
              {progressPct}%
            </span>
          </div>
          <div className="text-xs font-semibold text-white truncate">{eraMeta.subtitle}</div>
          <div className="w-full h-1.5 rounded-full bg-zinc-950 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.max(4, progressPct)}%`,
                backgroundColor: brandColor,
              }}
            />
          </div>
          <div className="text-[10px] font-mono text-zinc-400 tabular-nums flex justify-between">
            <span>{unlockedCount}/{totalResearchCount} tech</span>
            <span>{eraMeta.startYear}–{eraMeta.endYear}</span>
          </div>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
