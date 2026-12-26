import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ResearchNode } from '../types';
import { RARITY_COLORS, ERAS } from '../constants';
import {
  Lock,
  Unlock,
  Beaker,
  Cpu,
  Monitor,
  Battery,
  Zap,
  Camera,
  Factory,
  Grid,
  Headphones,
  Signal,
  Rocket,
  Music,
  Layers,
  Shield,
  Activity,
  Thermometer,
  Loader2,
  CheckCircle2,
  User,
  Search,
  Terminal,
  Bot,
  BatteryCharging,
  Speaker,
  Smartphone,
  ZoomIn,
  ZoomOut,
  Maximize,
  Sun,
  GitBranch,
  LayoutGrid,
  Sliders,
  X,
} from 'lucide-react';

interface ResearchTreeProps {
  nodes: ResearchNode[];
  onUnlock: (id: string) => void;
  researchPoints: number;
  researchQueue?: string[];
  currentEra?: number;
  onOpenLab?: (tab: 'CPU' | 'OS' | 'ACCESSORY' | 'CHARGER') => void;
}

const getLabTabForCategory = (category: string): 'CPU' | 'OS' | 'ACCESSORY' | 'CHARGER' | null => {
  if (category === 'CPU') return 'CPU';
  if (category === 'Software' || category === 'Display') return 'OS';
  if (category === 'Audio' || category === 'Connectivity' || category === 'Manufacturing')
    return 'ACCESSORY';
  if (category === 'Battery') return 'CHARGER';
  return null;
};

const CATEGORIES = [
  { id: 'ALL', label: 'All Branches', icon: Grid },
  { id: 'CPU', label: 'Silicon & Cooling', icon: Cpu },
  { id: 'Display', label: 'Display Tech', icon: Monitor },
  { id: 'Camera', label: 'Optics & Sensors', icon: Camera },
  { id: 'Battery', label: 'Power & Charging', icon: Battery },
  { id: 'Software', label: 'OS & Neural AI', icon: Zap },
  { id: 'Manufacturing', label: 'Chassis & Materials', icon: Factory },
  { id: 'Buttons', label: 'Buttons & Input', icon: Sliders },
  { id: 'Connectivity', label: 'Modems & RF', icon: Signal },
  { id: 'Audio', label: 'Acoustics', icon: Headphones },
];

const ICON_MAP: Record<string, any> = {
  cpu: Cpu,
  monitor: Monitor,
  camera: Camera,
  battery: Battery,
  zap: Zap,
  factory: Factory,
  grid: Grid,
  headphones: Headphones,
  music: Music,
  layers: Layers,
  shield: Shield,
  activity: Activity,
  thermometer: Thermometer,
  brain: Beaker,
  satellite: Rocket,
  wifi: Signal,
  user: User,
  layout: Grid,
  terminal: Terminal,
  bot: Bot,
  sun: Sun,
  'zoom-in': Search,
  'battery-full': Battery,
  'battery-charging': BatteryCharging,
  speaker: Speaker,
  smartphone: Smartphone,
};

const COL_WIDTH = 310;
const ROW_HEIGHT = 136;

const ResearchTree: React.FC<ResearchTreeProps> = ({
  nodes,
  onUnlock,
  researchPoints,
  researchQueue = [],
  currentEra: propEra,
  onOpenLab,
}) => {
  const [activeCat, setActiveCat] = useState('ALL');
  const [viewMode, setViewMode] = useState<'tree' | 'grid'>('tree');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [transform, setTransform] = useState({ x: 40, y: 48, scale: 0.78 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // Determine the current active Era: lowest tier (1..6) that still has locked nodes
  const activeEra = useMemo(() => {
    if (propEra) return propEra;
    for (let t = 1; t <= 6; t++) {
      const tierNodes = nodes.filter((n) => n.tier === t);
      if (tierNodes.some((n) => !n.unlocked)) {
        return t;
      }
    }
    return 6;
  }, [nodes, propEra]);

  const currentEraMeta = ERAS.find((e) => e.tier === activeEra) || ERAS[0];

  const filteredNodes = useMemo(
    () => (activeCat === 'ALL' ? nodes : nodes.filter((n) => n.category === activeCat)),
    [nodes, activeCat]
  );

  // Compute deterministic timeline coordinates (X = Tier/Era, Y = Category & Branch Row)
  const layout = useMemo(() => {
    const positions: Record<string, { x: number; y: number }> = {};
    const catOrder = [
      'CPU',
      'Display',
      'Camera',
      'Battery',
      'Software',
      'Manufacturing',
      'Buttons',
      'Connectivity',
      'Audio',
    ];

    const activeCats =
      activeCat === 'ALL' ? catOrder : catOrder.filter((c) => c === activeCat);

    let currentRowOffset = 0;
    const bandBounds: { category: string; top: number; height: number }[] = [];

    activeCats.forEach((cat) => {
      const catNodes = filteredNodes.filter((n) => n.category === cat);
      if (catNodes.length === 0) return;

      const byTier: Record<number, ResearchNode[]> = {};
      let maxInTier = 1;
      catNodes.forEach((n) => {
        if (!byTier[n.tier]) byTier[n.tier] = [];
        byTier[n.tier].push(n);
        if (byTier[n.tier].length > maxInTier) maxInTier = byTier[n.tier].length;
      });

      const bandHeight = Math.max(1, maxInTier) * ROW_HEIGHT;
      bandBounds.push({
        category: cat,
        top: currentRowOffset,
        height: bandHeight,
      });

      Object.entries(byTier).forEach(([tierStr, tierNodes]) => {
        const tier = Number(tierStr);
        tierNodes.forEach((node, idx) => {
          const x = (tier - 1) * COL_WIDTH + 160;
          const totalSlotHeight = tierNodes.length * ROW_HEIGHT;
          const startY =
            currentRowOffset + (bandHeight - totalSlotHeight) / 2 + ROW_HEIGHT / 2;
          const y = startY + idx * ROW_HEIGHT;
          positions[node.id] = { x, y };
        });
      });

      currentRowOffset += bandHeight + 32;
    });

    return { positions, bandBounds, totalHeight: Math.max(600, currentRowOffset) };
  }, [filteredNodes, activeCat]);

  const resetView = () => {
    const eraOffsetX = Math.max(0, (activeEra - 1) * COL_WIDTH * 0.72 - 140);
    setTransform({
      x: Math.round(36 - eraOffsetX),
      y: 84,
      scale: activeCat === 'ALL' ? 0.78 : 0.92,
    });
  };

  useEffect(() => {
    resetView();
  }, [activeCat, activeEra]);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const scaleAdjust = e.deltaY > 0 ? 0.92 : 1.08;
    const newScale = Math.max(0.35, Math.min(transform.scale * scaleAdjust, 1.8));

    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      const newX = mouseX - (mouseX - transform.x) * (newScale / transform.scale);
      const newY = mouseY - (mouseY - transform.y) * (newScale / transform.scale);
      setTransform({ x: newX, y: newY, scale: newScale });
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedNodeId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - transform.x, y: e.clientY - transform.y });
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    setTransform((prev) => ({
      ...prev,
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    }));
  };

  const handlePointerUp = () => setIsDragging(false);

  const unlockedCount = nodes.filter((n) => n.unlocked).length;
  const activeEraNodes = nodes.filter((n) => n.tier === activeEra);
  const activeEraUnlockedCount = activeEraNodes.filter((n) => n.unlocked).length;

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) || null,
    [nodes, selectedNodeId]
  );

  // Strict Era rule check: node can ONLY unlock if it is in the current active Era (no before or after)
  const canNodeUnlock = (node: ResearchNode) => {
    if (node.unlocked || researchQueue.includes(node.id)) return false;
    if (node.tier !== activeEra) return false;
    const reqsMet =
      !node.requires ||
      node.requires.every((reqId) => nodes.find((n) => n.id === reqId)?.unlocked);
    return reqsMet && researchPoints >= node.cost;
  };

  const getEraLockReason = (node: ResearchNode) => {
    if (node.tier < activeEra) return `Past Era (${ERAS[node.tier - 1]?.title.split('·')[0].trim()})`;
    if (node.tier > activeEra)
      return `Locked · Complete Era ${activeEra} (${activeEraUnlockedCount}/${activeEraNodes.length}) first`;
    const reqsMet =
      !node.requires ||
      node.requires.every((reqId) => nodes.find((n) => n.id === reqId)?.unlocked);
    if (!reqsMet) {
      const missing = node.requires
        ?.map((r) => nodes.find((n) => n.id === r)?.name || r)
        .join(', ');
      return `Requires: ${missing}`;
    }
    if (researchPoints < node.cost) return `Need ${node.cost} RP`;
    return `Unlock (${node.cost} RP)`;
  };

  return (
    <div className="h-full flex flex-col p-4 md:p-6 overflow-hidden relative bg-zinc-950 pb-20 md:pb-6">
      {/* Header & Branch Filter Bar */}
      <div className="shrink-0 mb-4 relative z-20">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
                Historical R&D Timeline (2000–2026)
              </h2>
              <span className="px-2.5 py-0.5 rounded-md bg-indigo-500/20 border border-indigo-400/40 text-indigo-300 text-xs font-mono font-bold">
                {currentEraMeta.title} ({activeEraUnlockedCount}/{activeEraNodes.length})
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              Strict Era Progression: Complete all {currentEraMeta.title.split('·')[0].trim()} technologies before advancing to the next historical era
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 items-center">
            <div className="flex bg-zinc-925 p-1 rounded-lg border border-white/[0.08]">
              <button
                type="button"
                onClick={() => setViewMode('tree')}
                className={`press-scale relative px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 ${
                  viewMode === 'tree'
                    ? 'text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {viewMode === 'tree' && (
                  <motion.span
                    layoutId="research-view-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 35 }}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-md shadow-sm"
                    style={{ backgroundColor: 'var(--brand-accent)' }}
                  />
                )}
                <GitBranch size={13} className="relative z-10" />
                <span className="relative z-10">Timeline</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`press-scale relative px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 ${
                  viewMode === 'grid'
                    ? 'text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {viewMode === 'grid' && (
                  <motion.span
                    layoutId="research-view-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 35 }}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-md shadow-sm"
                    style={{ backgroundColor: 'var(--brand-accent)' }}
                  />
                )}
                <LayoutGrid size={13} className="relative z-10" />
                <span className="relative z-10">Catalog</span>
              </button>
            </div>

            {researchQueue.length > 0 && (
              <div
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border"
                style={{
                  backgroundColor: 'var(--brand-accent-soft)',
                  borderColor: 'var(--brand-accent-border)',
                }}
              >
                <Loader2 size={13} className="animate-spin text-white" />
                <span className="text-xs font-medium text-white tabular-nums">
                  Researching ({researchQueue.length})
                </span>
              </div>
            )}

            <div className="bg-zinc-925 px-3 py-1.5 rounded-lg border border-white/[0.08] flex items-center gap-2">
              <span className="text-xs text-zinc-400">Unlocked</span>
              <span className="text-xs font-bold text-white font-mono tabular-nums">
                {unlockedCount}/{nodes.length}
              </span>
            </div>

            <div
              className="bg-zinc-925 px-3.5 py-1.5 rounded-lg border flex items-center gap-2"
              style={{ borderColor: 'var(--brand-accent-border)' }}
            >
              <span className="text-xs text-zinc-400">Available</span>
              <span
                className="text-sm font-bold font-mono tabular-nums"
                style={{ color: 'var(--brand-accent)' }}
              >
                {researchPoints} RP
              </span>
            </div>
          </div>
        </div>

        <div className="flex overflow-x-auto no-scrollbar gap-1.5 pb-1">
          {CATEGORIES.map((cat) => {
            const active = activeCat === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCat(cat.id)}
                className={`press-scale relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-white border-transparent'
                    : 'bg-zinc-925 border-white/[0.06] text-zinc-400 hover:text-white hover:bg-zinc-900'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="research-cat-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 35 }}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-lg shadow-sm"
                    style={{ backgroundColor: 'var(--brand-accent)' }}
                  />
                )}
                <cat.icon size={13} className="relative z-10" />
                <span className="relative z-10">{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* VIEW 1: INTERACTIVE HISTORICAL TIMELINE TREE */}
      {viewMode === 'tree' ? (
        <div
          ref={containerRef}
          className="flex-1 relative z-10 overflow-hidden rounded-2xl border border-white/[0.08] bg-zinc-925 cursor-grab active:cursor-grabbing select-none touch-none"
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {/* Subtle Engineering Grid Background */}
          <div
            className="absolute inset-0 pointer-events-none opacity-30"
            style={{
              backgroundImage:
                'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
          />

          {/* Zoom Controls */}
          <div className="absolute bottom-4 right-4 z-30 flex flex-col gap-1.5">
            <button
              onClick={() =>
                setTransform((t) => ({ ...t, scale: Math.min(1.8, t.scale * 1.15) }))
              }
              className="p-2 bg-zinc-900/90 hover:bg-zinc-800 text-white rounded-lg border border-white/10 shadow-lg"
              title="Zoom In"
            >
              <ZoomIn size={16} />
            </button>
            <button
              onClick={() =>
                setTransform((t) => ({ ...t, scale: Math.max(0.35, t.scale / 1.15) }))
              }
              className="p-2 bg-zinc-900/90 hover:bg-zinc-800 text-white rounded-lg border border-white/10 shadow-lg"
              title="Zoom Out"
            >
              <ZoomOut size={16} />
            </button>
            <button
              onClick={resetView}
              className="p-2 bg-zinc-900/90 hover:bg-zinc-800 text-white rounded-lg border border-white/10 shadow-lg"
              title="Reset View"
            >
              <Maximize size={16} />
            </button>
          </div>

          {/* Pan & Zoom Canvas */}
          <div
            className="absolute origin-top-left"
            style={{
              transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
            }}
          >
            {/* Era Column Headers */}
            {ERAS.map((era) => {
              const colLeft = (era.tier - 1) * COL_WIDTH + 30;
              const isCurrentEra = era.tier === activeEra;
              const isPastEra = era.tier < activeEra;
              return (
                <div
                  key={era.tier}
                  className={`absolute -top-20 w-[260px] px-3 py-1.5 rounded-lg border flex flex-col pointer-events-none ${
                    isCurrentEra
                      ? 'bg-sky-950/80 border-sky-400/60 shadow-[0_0_20px_rgba(56,189,248,0.2)]'
                      : isPastEra
                      ? 'bg-indigo-950/60 border-indigo-500/40'
                      : 'bg-zinc-900/80 border-white/10 opacity-60'
                  }`}
                  style={{ left: colLeft }}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[10px] font-mono font-bold uppercase tracking-wider ${
                        isCurrentEra
                          ? 'text-sky-300'
                          : isPastEra
                          ? 'text-indigo-300'
                          : 'text-zinc-400'
                      }`}
                    >
                      {era.title}
                    </span>
                    <span className="text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-black/40 text-zinc-300">
                      {isCurrentEra ? 'ACTIVE ERA' : isPastEra ? 'COMPLETE' : 'LOCKED ERA'}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-zinc-300 truncate">
                    {era.subtitle}
                  </span>
                </div>
              );
            })}

            {/* Category Swimlane Labels */}
            {layout.bandBounds.map((band) => (
              <div
                key={band.category}
                className="absolute left-0 rounded-xl border border-white/[0.04] bg-white/[0.01] pointer-events-none"
                style={{
                  top: band.top,
                  width: ERAS.length * COL_WIDTH,
                  height: band.height,
                }}
              >
                <div className="sticky left-2 top-3 px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-widest text-zinc-500">
                  {band.category}
                </div>
              </div>
            ))}

            {/* Dependency Curves */}
            <svg
              className="absolute overflow-visible pointer-events-none"
              style={{ left: 0, top: 0, width: 1, height: 1 }}
            >
              {filteredNodes.map((node) => {
                if (!node.requires || !layout.positions[node.id]) return null;
                return node.requires.map((reqId) => {
                  const reqPos = layout.positions[reqId];
                  const nodePos = layout.positions[node.id];
                  if (!reqPos || !nodePos) return null;

                  const isUnlocked = node.unlocked;
                  const reqUnlocked = nodes.find((n) => n.id === reqId)?.unlocked;
                  const inActiveEra = node.tier === activeEra;

                  let stroke = 'rgba(255,255,255,0.1)';
                  if (isUnlocked) stroke = '#6366f1';
                  else if (reqUnlocked && inActiveEra) stroke = '#38bdf8';

                  const x1 = reqPos.x + 110;
                  const y1 = reqPos.y;
                  const x2 = nodePos.x - 110;
                  const y2 = nodePos.y;
                  const cx = (x1 + x2) / 2;

                  return (
                    <path
                      key={`${node.id}-${reqId}`}
                      d={`M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`}
                      fill="none"
                      stroke={stroke}
                      strokeWidth={isUnlocked ? 2.5 : 1.75}
                      strokeDasharray={isUnlocked ? 'none' : '5 5'}
                    />
                  );
                });
              })}
            </svg>

            {/* Research Node Cards */}
            {filteredNodes.map((node) => {
              const pos = layout.positions[node.id];
              if (!pos) return null;

              const isQueued = researchQueue.includes(node.id);
              const canAfford = researchPoints >= node.cost;
              const isCurrentEra = node.tier === activeEra;
              const requirementsMet =
                isCurrentEra &&
                (!node.requires ||
                  node.requires.every((reqId) => nodes.find((n) => n.id === reqId)?.unlocked));
              const NodeIcon = node.icon && ICON_MAP[node.icon] ? ICON_MAP[node.icon] : Beaker;

              return (
                <div
                  key={node.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedNodeId(node.id);
                    if (canNodeUnlock(node)) {
                      onUnlock(node.id);
                    }
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 w-[220px] p-3 rounded-xl border transition-all cursor-pointer ${
                    node.unlocked
                      ? 'bg-indigo-950/70 border-indigo-500/60 shadow-[0_0_20px_rgba(99,102,241,0.2)]'
                      : isQueued
                      ? 'bg-cyan-950/80 border-cyan-400 animate-pulse'
                      : requirementsMet
                      ? canAfford
                        ? 'bg-zinc-900/95 border-sky-500/60 hover:border-sky-400 shadow-lg'
                        : 'bg-zinc-900/90 border-white/15 hover:border-white/30'
                      : 'bg-zinc-950/85 border-white/5 opacity-50 hover:opacity-80'
                  }`}
                  style={{ left: pos.x, top: pos.y }}
                >
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${
                          node.unlocked
                            ? 'bg-indigo-600/30 border-indigo-400/40 text-indigo-300'
                            : requirementsMet
                            ? 'bg-sky-500/15 border-sky-400/30 text-sky-300'
                            : 'bg-zinc-900 border-white/10 text-zinc-500'
                        }`}
                      >
                        <NodeIcon size={14} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          {node.year && (
                            <span className="text-[9px] font-mono font-bold text-amber-400">
                              {node.year}
                            </span>
                          )}
                          <span className="text-[9px] font-mono uppercase text-zinc-400">
                            {node.category}
                          </span>
                        </div>
                        <div className="text-xs font-bold text-white truncate">{node.name}</div>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {node.unlocked ? (
                        <CheckCircle2 size={14} className="text-indigo-400" />
                      ) : isQueued ? (
                        <Loader2 size={14} className="animate-spin text-cyan-400" />
                      ) : requirementsMet ? (
                        <Unlock size={13} className={canAfford ? 'text-sky-400' : 'text-zinc-500'} />
                      ) : (
                        <Lock size={13} className="text-zinc-600" />
                      )}
                    </div>
                  </div>

                  <p className="text-[10px] text-zinc-400 line-clamp-2 leading-snug mb-2">
                    {node.description}
                  </p>

                  <div className="flex items-center justify-between pt-1.5 border-t border-white/10 text-[10px] font-mono">
                    <div className="flex gap-1.5 flex-wrap">
                      {node.bonus &&
                        Object.entries(node.bonus)
                          .filter(([k]) => k !== 'cost')
                          .slice(0, 2)
                          .map(([k, v]) => (
                            <span
                              key={k}
                              className="px-1.5 py-0.5 rounded bg-white/5 text-emerald-400 uppercase font-bold"
                            >
                              {k} +
                              {v as number}
                            </span>
                          ))}
                    </div>

                    {node.unlocked ? (
                      <span className="text-indigo-300 font-bold">ACTIVE</span>
                    ) : isQueued ? (
                      <span className="text-cyan-300 font-bold">QUEUED</span>
                    ) : !isCurrentEra ? (
                      <span className="text-zinc-500 font-bold">ERA {node.tier}</span>
                    ) : (
                      <span
                        className={`font-bold ${
                          canAfford && requirementsMet ? 'text-cyan-400' : 'text-zinc-500'
                        }`}
                      >
                        {node.cost} RP
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Selected Node Detail Bar */}
          <AnimatePresence>
            {selectedNode && (
              <motion.div
                key={selectedNode.id}
                initial={{ opacity: 0, y: 16, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.98 }}
                transition={{ duration: 0.22, ease: [0.25, 1, 0.5, 1] }}
                className="absolute bottom-4 left-4 right-16 z-30 max-w-xl bg-zinc-900/95 backdrop-blur-md border border-white/[0.14] p-4 rounded-xl shadow-2xl flex items-start justify-between gap-4"
              >
                <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/25">
                    {selectedNode.year} · Era {selectedNode.tier}
                  </span>
                  <span className="text-xs font-bold text-white truncate">{selectedNode.name}</span>
                </div>
                <p className="text-[11px] text-zinc-300 mt-1.5 leading-relaxed">{selectedNode.description}</p>
                {selectedNode.labUnlocks && (
                  <div className="mt-1.5 text-[10px] font-mono text-zinc-300 flex items-center gap-1.5">
                    <Beaker size={11} style={{ color: 'var(--brand-accent)' }} className="shrink-0" />
                    <span>{selectedNode.labUnlocks}</span>
                  </div>
                )}
              </div>
              <div className="flex items-start gap-2 shrink-0">
                <div className="flex flex-col gap-1.5">
                  {!selectedNode.unlocked && !researchQueue.includes(selectedNode.id) && (
                    <button
                      type="button"
                      onClick={() => onUnlock(selectedNode.id)}
                      disabled={!canNodeUnlock(selectedNode)}
                      className="press-scale px-3 py-2 rounded-lg text-white disabled:bg-zinc-800 disabled:text-zinc-500 font-bold text-xs shrink-0 hover:brightness-110"
                      style={
                        canNodeUnlock(selectedNode)
                          ? { backgroundColor: 'var(--brand-accent)' }
                          : undefined
                      }
                    >
                      {getEraLockReason(selectedNode)}
                    </button>
                  )}
                  {onOpenLab && getLabTabForCategory(selectedNode.category) && (
                    <button
                      type="button"
                      onClick={() => {
                        const targetTab = getLabTabForCategory(selectedNode.category);
                        if (targetTab) onOpenLab(targetTab);
                      }}
                      className="press-scale px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 border border-white/[0.1] font-semibold text-[10px] uppercase tracking-wider"
                    >
                      Open in Lab
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedNodeId(null)}
                  aria-label="Close node details"
                  className="press-scale p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.08]"
                >
                  <X size={14} />
                </button>
              </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ) : (
        /* VIEW 2: STRUCTURED ERA CATALOG GRID */
        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-6 pr-1">
          {ERAS.map((era) => {
            const eraNodes = filteredNodes.filter((n) => n.tier === era.tier);
            if (eraNodes.length === 0) return null;
            const isCurrentEra = era.tier === activeEra;
            const isPastEra = era.tier < activeEra;

            return (
              <div
                key={era.tier}
                className={`border rounded-xl p-4 space-y-3 ${
                  isCurrentEra
                    ? 'bg-sky-950/20 border-sky-500/40'
                    : isPastEra
                    ? 'bg-zinc-900/40 border-indigo-500/30'
                    : 'bg-zinc-900/30 border-white/10 opacity-75'
                }`}
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-indigo-400 uppercase">
                        {era.title}
                      </span>
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase ${
                          isCurrentEra
                            ? 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
                            : isPastEra
                            ? 'bg-indigo-500/20 text-indigo-300'
                            : 'bg-zinc-800 text-zinc-400'
                        }`}
                      >
                        {isCurrentEra
                          ? 'Active Era · Unlocking Now'
                          : isPastEra
                          ? 'Completed Era'
                          : `Locked · Complete Era ${activeEra} First`}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white mt-0.5">{era.subtitle}</h3>
                  </div>
                  <span className="text-xs font-mono text-zinc-400">
                    {eraNodes.filter((n) => n.unlocked).length} / {eraNodes.length} Unlocked
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                  {eraNodes.map((node) => {
                    const isQueued = researchQueue.includes(node.id);
                    const unlockable = canNodeUnlock(node);
                    const NodeIcon =
                      node.icon && ICON_MAP[node.icon] ? ICON_MAP[node.icon] : Beaker;
                    const rarityClass = RARITY_COLORS[node.rarity] || RARITY_COLORS.Common;
                    const labTab = getLabTabForCategory(node.category);

                    return (
                      <div
                        key={node.id}
                        className={`p-3.5 rounded-xl border flex flex-col justify-between gap-2.5 transition-all ${
                          node.unlocked
                            ? 'bg-indigo-950/40 border-indigo-500/50'
                            : isQueued
                            ? 'bg-cyan-950/40 border-cyan-400/60'
                            : isCurrentEra
                            ? 'bg-zinc-900 border-white/15 hover:border-sky-400/50'
                            : 'bg-zinc-950/70 border-white/5 opacity-60'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span
                              className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border ${rarityClass}`}
                            >
                              {node.year ? `${node.year} · ` : ''}
                              {node.category}
                            </span>
                            {node.unlocked ? (
                              <span className="text-[10px] font-mono text-indigo-400 font-bold flex items-center gap-1">
                                <CheckCircle2 size={12} /> Unlocked
                              </span>
                            ) : isQueued ? (
                              <span className="text-[10px] font-mono text-cyan-400 font-bold flex items-center gap-1">
                                <Loader2 size={12} className="animate-spin" /> Queued
                              </span>
                            ) : (
                              <span className="text-xs font-mono font-bold text-cyan-400">
                                {node.cost} RP
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2 mb-1">
                            <NodeIcon size={15} className="text-sky-400 shrink-0" />
                            <h4 className="text-xs font-bold text-white truncate">{node.name}</h4>
                          </div>
                          <p className="text-[11px] text-zinc-400 leading-relaxed">
                            {node.description}
                          </p>
                          {node.labUnlocks && (
                            <div className="mt-2 px-2 py-1 rounded bg-sky-950/40 border border-sky-500/20 text-[9px] font-mono text-sky-300">
                              {node.labUnlocks}
                            </div>
                          )}
                        </div>

                        <div className="space-y-2 pt-2 border-t border-white/5">
                          {node.bonus && (
                            <div className="flex flex-wrap gap-1.5">
                              {Object.entries(node.bonus)
                                .filter(([k]) => k !== 'cost')
                                .map(([k, v]) => (
                                  <span
                                    key={k}
                                    className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 uppercase"
                                  >
                                    {k} +
                                    {v as number}
                                  </span>
                                ))}
                            </div>
                          )}

                          <div className="flex gap-1.5">
                            {!node.unlocked && !isQueued && (
                              <button
                                onClick={() => onUnlock(node.id)}
                                disabled={!unlockable}
                                className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold uppercase transition-colors ${
                                  unlockable
                                    ? 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                                    : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                                }`}
                              >
                                {getEraLockReason(node)}
                              </button>
                            )}
                            {node.unlocked && onOpenLab && labTab && (
                              <button
                                onClick={() => onOpenLab(labTab)}
                                className="w-full py-1.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500 text-indigo-300 hover:text-white border border-indigo-500/30 text-[10px] font-bold uppercase transition-colors"
                              >
                                Use in Component Lab
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ResearchTree;
