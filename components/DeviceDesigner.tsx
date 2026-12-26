import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TECH_TREE,
  COLORS,
  MATERIALS,
  SUPPLIERS,
  BUTTON_TYPES,
  ERA_BENCHMARKS,
  ERA_PHONE_MODELS,
  WIRED_EARPHONE_MODELS,
  WIRELESS_AIRBUD_MODELS,
  ERAS,
} from '../constants';
import {
  PhoneMockup,
  getDefaultArchetypeForEra,
  resolvePhoneModel,
} from './PhoneMockup';
import { CustomCPU, CustomOS, Accessory, CompanyProfile } from '../types';
import {
  Cpu,
  Battery,
  Camera,
  Loader2,
  Zap,
  Monitor,
  Rocket,
  Gauge,
  Settings2,
  Palette,
  Check,
  DollarSign,
  Lock,
  Layers,
  Play,
  Factory,
  Sliders,
  Headphones,
  Smartphone,
} from 'lucide-react';

interface DeviceDesignerProps {
  currentDesign: any;
  setCurrentDesign: (design: any) => void;
  unlockedTech: string[];
  launchProduct: () => void;
  isLaunching: boolean;
  isFlipped: boolean;
  setIsFlipped: (flipped: boolean) => void;
  customCPUs: CustomCPU[];
  customOSs: CustomOS[];
  accessories?: Accessory[];
  liveStats?: {
    performance: number;
    camera: number;
    batteryLife: number;
    appeal: number;
    productionCost: number;
  } | null;
  currentEra?: number;
  cash?: number;
  onOpenLab?: () => void;
  companyProfile?: CompanyProfile;
}

const FLASH_STYLES = [
  { id: 'none', label: 'None' },
  { id: 'single', label: 'Single LED' },
  { id: 'dual', label: 'Dual Tone' },
  { id: 'quad', label: 'Quad LED' },
  { id: 'ring', label: 'Ring Light' },
  { id: 'rgb_ring', label: 'RGB Ring' },
  { id: 'xenon', label: 'Xenon Tube' },
  { id: 'laser_dot', label: 'Laser AF + LED' },
];

const OS_FEATURES = [
  { id: 'aod', label: 'Always On Display', power: 5, appeal: 5 },
  { id: '120hz', label: '120Hz ProMotion UI', power: 8, appeal: 10 },
  { id: 'ai', label: 'System Neural Core', power: 4, appeal: 12 },
  { id: 'bloat', label: 'Partner Bundle', power: 0, appeal: -5, profit: 10 },
  { id: 'fingerprint', label: 'Ultrasonic Touch ID', power: 1, appeal: 5 },
  { id: 'face_id', label: '3D Biometric Scan', power: 2, appeal: 7 },
];

type StudioTab = 'models' | 'body' | 'processor' | 'display' | 'camera' | 'battery' | 'os_audio';

export default function DeviceDesigner({
  currentDesign,
  setCurrentDesign,
  unlockedTech,
  launchProduct,
  isLaunching,
  isFlipped,
  setIsFlipped,
  customCPUs,
  customOSs,
  accessories = [],
  liveStats,
  currentEra = 1,
  cash = 2500000,
  onOpenLab,
  companyProfile,
}: DeviceDesignerProps) {
  const eraBench = ERA_BENCHMARKS[currentEra] || ERA_BENCHMARKS[1];
  const [activeTab, setActiveTab] = useState<StudioTab>('models');
  const [modelEraTab, setModelEraTab] = useState<number>(currentEra);
  const [audioBundleFilter, setAudioBundleFilter] = useState<'wired' | 'airbuds' | 'custom'>('wired');
  const [showOS, setShowOS] = useState(false);
  const [scale, setScale] = useState(0.88);
  const [showBom, setShowBom] = useState(false);
  const [benchmarkStatus, setBenchmarkStatus] = useState<'idle' | 'running' | 'done'>('idle');
  const [benchScore, setBenchScore] = useState(0);

  useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (h < 680) setScale(0.62);
      else if (h < 780) setScale(0.72);
      else if (h < 880 || w < 1100) setScale(0.8);
      else setScale(0.88);
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    setModelEraTab(currentEra);
    const defaultArch = getDefaultArchetypeForEra(currentEra);
    if (!currentDesign.chassisArchetype || currentDesign.lastSyncedEra !== currentEra) {
      setCurrentDesign({
        ...currentDesign,
        chassisArchetype: defaultArch,
        phoneModelId: defaultArch,
        lastSyncedEra: currentEra,
      });
    }
  }, [currentEra]);

  const customAudioGear = useMemo(
    () => accessories.filter((a) => a.type !== 'Charger'),
    [accessories]
  );
  const customChargers = useMemo(
    () => accessories.filter((a) => a.type === 'Charger'),
    [accessories]
  );

  const availableParts = useMemo(() => {
    const parts: Record<string, any[]> = {};
    const unlockedCameras = (TECH_TREE.camera || []).filter((t: any) =>
      unlockedTech.includes(t.id)
    );

    parts.display = (TECH_TREE.display || []).filter((t: any) => unlockedTech.includes(t.id));
    parts.battery = (TECH_TREE.battery || []).filter((t: any) => unlockedTech.includes(t.id));
    parts.manufacturing = (TECH_TREE.manufacturing || []).filter((t: any) =>
      unlockedTech.includes(t.id)
    );
    parts.frontCamera = unlockedCameras.filter((c: any) => c.id.startsWith('fc_'));
    parts.rearCamera = unlockedCameras.filter((c: any) => c.id.startsWith('rc_'));

    const staticCpu = (TECH_TREE.cpu || []).filter((t: any) => unlockedTech.includes(t.id));
    const mappedCustomCpu = customCPUs.map((c) => ({
      ...c,
      cost: c.productionCost,
      name: `${c.name} (In-House)`,
      bonus: {
        perf: c.score,
        cost: c.productionCost,
        appeal: 15 + (c.gpuTier || 2) * 3,
        battery: c.nm <= 4 ? 12 : c.nm <= 7 ? 6 : 0,
      },
      description: `${c.cores}C @ ${c.speed}GHz (${c.nm}nm) • ${c.npuCores || 8} TOPS NPU`,
      rarity: 'Legendary',
      isCustom: true,
    }));
    parts.cpu = [...mappedCustomCpu, ...staticCpu];

    const staticOs = (TECH_TREE.software || []).filter((t: any) => unlockedTech.includes(t.id));
    const mappedCustomOs = customOSs.map((o) => ({
      ...o,
      cost: o.productionCost || 0,
      name: `${o.name} v${o.version} (In-House)`,
      bonus: {
        perf: o.performance,
        appeal: o.appeal,
        battery: o.batteryImpact || 0,
        camera: o.hasAI ? 14 : 6,
      },
      description: `Security ${o.security}/10 • Smoothness ${o.uiSmooth}/10 • Features ${o.features}/10`,
      rarity: 'Epic',
      isCustom: true,
    }));
    parts.os = [...mappedCustomOs, ...staticOs];

    return parts;
  }, [unlockedTech, customCPUs, customOSs]);

  const tuning = currentDesign.tuning || {};

  const costs = useMemo(() => {
    const activeModel = resolvePhoneModel(currentDesign, currentEra);
    const matCost = MATERIALS.find((m) => m.id === currentDesign.material)?.cost ?? 15;
    const btnSpec =
      BUTTON_TYPES.find(
        (b) => b.id === (currentDesign.buttonStyle || activeModel.defaultButton || 'standard')
      ) || BUTTON_TYPES[0];
    const supplierMult = currentDesign.supplier?.costMultiplier ?? 1.0;
    const lensCount = currentDesign.rearCamera?.lenses || 2;
    const opticsCost =
      (currentDesign.rearCamera?.bonus?.cost ?? 15) +
      (currentDesign.frontCamera?.bonus?.cost ?? 8) +
      (lensCount - 1) * 6 +
      (tuning.videoBitrate === 'prores_log' ? 6 : 0);

    const ramGb = currentDesign.ram || eraBench.ramOptions[0] || 8;
    const ramCost = Math.max(4, Math.round(ramGb * 2.2));

    const baseParts = [
      {
        label: `Model: ${activeModel.name}`,
        val: activeModel.cost || 10,
      },
      {
        label: 'Processor & RAM',
        val:
          (currentDesign.cpu?.bonus?.cost ??
            (currentDesign.cpu?.isCustom ? currentDesign.cpu.productionCost : 25)) + ramCost,
      },
      { label: 'Display', val: currentDesign.display?.bonus?.cost ?? 20 },
      { label: 'Optics & ISP', val: opticsCost },
      { label: 'Battery Cell', val: currentDesign.battery?.bonus?.cost ?? 15 },
      {
        label: 'OS & Firmware',
        val:
          currentDesign.os?.bonus?.cost ??
          (currentDesign.os?.isCustom ? currentDesign.os.productionCost : 0),
      },
      {
        label: 'Chassis & Tactile Keys',
        val: (currentDesign.manufacturing?.bonus?.cost ?? 10) + matCost + btnSpec.cost,
      },
      {
        label: `Assembly (${currentDesign.supplier?.name?.split(' ')[0] || 'FoxTech'})`,
        val: Math.round(25 * supplierMult),
      },
    ];

    if (currentDesign.customCharger) {
      baseParts.push({
        label: `Bundled Charger: ${currentDesign.customCharger.name}`,
        val: currentDesign.customCharger.cost ?? currentDesign.customCharger.unitCost ?? 8,
      });
    }

    if (currentDesign.accessory) {
      baseParts.push({
        label: `Bundled Audio: ${currentDesign.accessory.name}`,
        val: currentDesign.accessory.cost ?? currentDesign.accessory.unitCost ?? 10,
      });
    }

    const rawTotal = baseParts.reduce((a, b) => a + (b.val || 0), 0);
    const total = currentDesign.osFeatures?.includes('bloat')
      ? Math.max(30, rawTotal - 10)
      : rawTotal;
    return { breakdown: baseParts, total };
  }, [currentDesign, tuning, currentEra, eraBench]);

  const computedStats = useMemo(() => {
    if (liveStats) return liveStats;
    return {
      performance: 60,
      camera: 50,
      batteryLife: 55,
      appeal: 50,
      productionCost: costs.total,
    };
  }, [liveStats, costs.total]);

  const selectPart = (field: string, part: any) => {
    const nextDesign = { ...currentDesign, [field]: part };
    if (field === 'os' && part.isCustom) {
      const nextFeats = new Set<string>(currentDesign.osFeatures || []);
      if (part.hasAOD) nextFeats.add('aod');
      if (part.hasAI) nextFeats.add('ai');
      if (part.hasBloatware) nextFeats.add('bloat');
      nextDesign.osFeatures = Array.from(nextFeats);
      if (part.notchStyle) {
        nextDesign.frontCamera = {
          ...nextDesign.frontCamera,
          type: part.notchStyle,
        };
      }
    }
    setCurrentDesign(nextDesign);
    setBenchmarkStatus('idle');
  };

  const updateTuningField = (key: string, val: any) => {
    setCurrentDesign({
      ...currentDesign,
      tuning: {
        ...(currentDesign.tuning || {}),
        [key]: val,
      },
    });
    setBenchmarkStatus('idle');
  };

  const toggleOsFeature = (id: string) => {
    const feats = currentDesign.osFeatures || [];
    if (feats.includes(id)) {
      setCurrentDesign({ ...currentDesign, osFeatures: feats.filter((f: string) => f !== id) });
    } else {
      setCurrentDesign({ ...currentDesign, osFeatures: [...feats, id] });
    }
  };

  const runBenchmark = () => {
    setBenchmarkStatus('running');
    setTimeout(() => {
      const score = Math.round(
        computedStats.performance * 245 +
          (currentDesign.ram || 8) * 320 +
          (tuning.refreshTarget || 90) * 18
      );
      setBenchScore(score);
      setBenchmarkStatus('done');
    }, 600);
  };

  const handleTabChange = (tab: StudioTab) => {
    setActiveTab(tab);
    if (tab === 'camera' || tab === 'body') {
      setIsFlipped(true);
    } else if (tab === 'display' || tab === 'os_audio') {
      setIsFlipped(false);
    }
  };

  const selectPhoneModel = (model: (typeof ERA_PHONE_MODELS)[0]) => {
    const defaultBtnSpec = BUTTON_TYPES.find((b) => b.id === model.defaultButton);
    const canUseDefaultBtn = defaultBtnSpec && unlockedTech.includes(defaultBtnSpec.reqTech);
    setCurrentDesign({
      ...currentDesign,
      chassisArchetype: model.id,
      phoneModelId: model.id,
      roundness: model.visual.roundness,
      buttonStyle: canUseDefaultBtn ? model.defaultButton : currentDesign.buttonStyle || 'standard',
    });
  };

  const renderPartList = (list: any[], field: string) => {
    const currentPart = (currentDesign as any)[field];
    if (!list || list.length === 0) {
      return (
        <div className="p-6 text-center flex flex-col items-center justify-center text-zinc-500 bg-zinc-925/60 rounded-xl border border-white/[0.06]">
          <Lock size={16} className="mb-1.5" />
          <span className="text-xs">Unlock more nodes in R&amp;D Lab.</span>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 gap-2">
        {list.map((part) => {
          const isSelected = currentPart?.id === part.id;
          const partBom = part.bonus?.cost ?? part.cost ?? 0;
          return (
            <button
              key={part.id}
              onClick={() => selectPart(field, part)}
              className={`press-scale relative p-3 rounded-xl border text-left ${
                isSelected
                  ? 'text-white shadow-sm'
                  : 'bg-zinc-925 border-white/[0.07] hover:border-white/[0.16]'
              }`}
              style={
                isSelected
                  ? {
                      backgroundColor: 'var(--brand-accent-soft)',
                      borderColor: 'var(--brand-accent)',
                    }
                  : undefined
              }
            >
              <div className="flex justify-between items-start gap-2">
                <div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {part.isCustom && (
                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-indigo-500/25 text-indigo-300 border border-indigo-400/30">
                        IN-HOUSE
                      </span>
                    )}
                    {part.year && (
                      <span className="text-[9px] font-mono font-bold text-amber-400">
                        {part.year}
                      </span>
                    )}
                    <span
                      className={`font-semibold text-xs ${
                        isSelected ? 'text-white' : 'text-slate-200'
                      }`}
                    >
                      {part.name}
                    </span>
                  </div>
                  {part.description && (
                    <div className="text-[11px] text-slate-400 mt-0.5">{part.description}</div>
                  )}
                </div>
                <div className="text-[11px] font-mono font-semibold text-emerald-400 shrink-0">
                  ${partBom}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mt-2 text-[10px] font-mono">
                {part.bonus?.perf !== undefined && part.bonus.perf !== 0 && (
                  <span className="text-sky-400">PERF +{part.bonus.perf}</span>
                )}
                {part.bonus?.camera !== undefined && part.bonus.camera !== 0 && (
                  <span className="text-indigo-400">OPTICS +{part.bonus.camera}</span>
                )}
                {part.bonus?.battery !== undefined && part.bonus.battery !== 0 && (
                  <span className="text-emerald-400">
                    BAT {part.bonus.battery > 0 ? `+${part.bonus.battery}` : part.bonus.battery}
                  </span>
                )}
                {part.bonus?.appeal !== undefined && part.bonus.appeal !== 0 && (
                  <span className="text-amber-400">APPEAL +{part.bonus.appeal}</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    );
  };

  const activeModel = resolvePhoneModel(currentDesign, currentEra);
  const retailPrice = currentDesign.retailPrice ?? eraBench.fairPrice ?? 799;
  const unitMargin = retailPrice - costs.total;
  const totalLaunchCost = eraBench.toolingCost + costs.total * 1000;
  const canAffordLaunch = cash >= totalLaunchCost;

  return (
    <div className="flex flex-col lg:flex-row h-full w-full bg-zinc-950 overflow-hidden">
      {/* LEFT: 3D HARDWARE STAGE (Non-overlapping Header + 3D Viewport + Benchmark Dock) */}
      <div className="flex-1 relative flex flex-col justify-between bg-zinc-950 overflow-hidden min-h-[340px] lg:min-h-0">
        {/* Subtle Engineering Grid & Brand Spotlight */}
        <div className="absolute inset-0 pointer-events-none studio-grid opacity-90" aria-hidden="true" />
        <div
          className="absolute inset-0 pointer-events-none"
          aria-hidden="true"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 48%, var(--brand-accent-soft), transparent 62%)',
          }}
        />

        {/* Top Stage Header Bar */}
        <div className="relative z-30 shrink-0 px-4 md:px-6 py-2.5 border-b border-white/[0.08] bg-zinc-925/90 backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div>
              <label
                htmlFor="phone-model-name-input"
                className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 block"
              >
                Model · Era {currentEra} ({eraBench.years})
              </label>
              <input
                id="phone-model-name-input"
                className="mt-0.5 bg-zinc-950 border border-white/[0.12] rounded-lg px-2.5 py-1 outline-none text-xs md:text-sm font-bold text-white w-44 md:w-56 transition-colors"
                value={currentDesign.name}
                onChange={(e) => setCurrentDesign({ ...currentDesign, name: e.target.value })}
                placeholder="Model Name"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-3 py-1.5 rounded-lg bg-zinc-950 border border-white/[0.08] text-xs flex items-center gap-2">
              <Smartphone size={13} style={{ color: 'var(--brand-accent)' }} className="shrink-0" />
              <span className="font-semibold text-white truncate max-w-[140px] sm:max-w-none">
                {activeModel.name}
              </span>
              <span className="hidden sm:inline text-[10px] font-mono text-zinc-400">
                {activeModel.category}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIsFlipped(!isFlipped)}
              className="press-scale px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-850 border border-white/[0.1] text-zinc-200 text-xs font-medium"
              title="Toggle Front / Rear View"
            >
              {isFlipped ? 'View Front' : 'View Rear'}
            </button>

            {onOpenLab && (
              <button
                type="button"
                onClick={onOpenLab}
                className="press-scale px-3 py-1.5 rounded-lg text-white text-xs font-semibold border"
                style={{
                  backgroundColor: 'var(--brand-accent-soft)',
                  borderColor: 'var(--brand-accent-border)',
                }}
              >
                + Lab
              </button>
            )}
          </div>
        </div>

        {/* Center 3D Phone Mockup Stage */}
        <div className="relative z-10 flex-1 min-h-0 flex items-center justify-center p-2 overflow-hidden">
          <PhoneMockup
            design={currentDesign}
            isFlipped={isFlipped}
            scale={scale}
            showOS={showOS}
            setShowOS={setShowOS}
            updateDesign={setCurrentDesign}
            companyProfile={companyProfile}
            currentEra={currentEra}
          />
        </div>

        {/* Bottom Era Benchmark Comparison Bar */}
        <div className="relative z-20 shrink-0 hidden md:flex items-center justify-between bg-zinc-950/90 border-t border-white/[0.08] px-5 py-2.5">
          <div className="text-xs text-zinc-400">
            <span className="font-semibold text-white">Era {currentEra} Target Benchmark</span>
            <span className="ml-1.5 text-zinc-500 font-mono">vs {eraBench.leadRival}</span>
          </div>

          <div className="flex items-center gap-5 font-mono text-xs tabular-nums">
            {[
              { label: 'Compute', val: computedStats.performance, target: eraBench.targetPerf },
              { label: 'Optics', val: computedStats.camera, target: eraBench.targetCamera },
              { label: 'Battery', val: computedStats.batteryLife, target: eraBench.targetBattery },
              { label: 'Appeal', val: computedStats.appeal, target: eraBench.targetAppeal },
            ].map((stat) => {
              const beats = stat.val >= stat.target;
              return (
                <div key={stat.label} className="flex items-baseline gap-1.5">
                  <span className="font-sans text-zinc-400">{stat.label}</span>
                  <span className={`font-bold ${beats ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {stat.val}
                  </span>
                  <span className="text-zinc-500">/ {stat.target}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* RIGHT: SIMPLIFIED 7-TAB ENGINEERING STUDIO */}
      <div className="w-full lg:w-[440px] bg-zinc-925 border-t lg:border-t-0 lg:border-l border-white/[0.08] flex flex-col z-20 shrink-0 h-1/2 lg:h-full">
        {/* Top Navigation Bar (7 Direct Tabs) */}
        <div className="p-2 border-b border-white/[0.08] bg-zinc-950/70 shrink-0">
          <div className="grid grid-cols-7 gap-1" role="tablist" aria-label="Phone engineering tabs">
            {(
              [
                { id: 'models', icon: Smartphone, label: 'Models' },
                { id: 'body', icon: Palette, label: 'Body' },
                { id: 'processor', icon: Cpu, label: 'SoC' },
                { id: 'display', icon: Monitor, label: 'Screen' },
                { id: 'camera', icon: Camera, label: 'Camera' },
                { id: 'battery', icon: Battery, label: 'Power' },
                { id: 'os_audio', icon: Headphones, label: 'OS/Audio' },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleTabChange(tab.id)}
                  className={`press-scale relative flex flex-col items-center justify-center py-2 px-1 rounded-lg ${
                    active
                      ? 'text-white font-semibold'
                      : 'bg-zinc-900/70 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-850'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="studio-tab-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 35 }}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-lg shadow-sm"
                      style={{ backgroundColor: 'var(--brand-accent)' }}
                    />
                  )}
                  <tab.icon size={14} className="relative z-10" />
                  <span className="relative z-10 text-[10px] mt-1 tracking-tight truncate w-full text-center">
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Single-Scroll Inspector Body */}
        <div className="flex-1 p-4 min-h-0 overflow-y-auto custom-scrollbar space-y-4">
          {/* 1. MODELS TAB (60 Era Phone Models - 10 Per Era) */}
          {activeTab === 'models' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white uppercase tracking-wider">
                    60 Era Phone Blueprints
                  </div>
                  <div className="text-[10px] text-slate-400">
                    10 distinct models per era · Flip, Slider, Rotator, QWERTY, Bar & Foldables
                  </div>
                </div>
                <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  Era {currentEra}
                </span>
              </div>

              {/* Era 1..6 Selector Bar */}
              <div className="grid grid-cols-6 gap-1 bg-slate-950 p-1 rounded-xl border border-white/[0.08]">
                {ERAS.map((e) => {
                  const unlocked = e.tier <= currentEra;
                  const active = modelEraTab === e.tier;
                  return (
                    <button
                      key={e.tier}
                      onClick={() => setModelEraTab(e.tier)}
                      className={`py-1.5 rounded-lg text-[10px] font-mono font-bold transition-colors flex flex-col items-center justify-center ${
                        active
                          ? 'bg-indigo-600 text-white shadow'
                          : unlocked
                          ? 'text-slate-300 hover:bg-slate-900'
                          : 'text-slate-600 hover:bg-slate-900/50'
                      }`}
                    >
                      <span>Era {e.tier}</span>
                      <span className="text-[8px] opacity-75">{unlocked ? '10' : '🔒'}</span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 gap-2">
                {ERA_PHONE_MODELS.filter((m) => m.era === modelEraTab).map((model, idx) => {
                  const isEraUnlocked = modelEraTab <= currentEra;
                  const isSelected = activeModel.id === model.id;
                  return (
                    <button
                      key={model.id}
                      disabled={!isEraUnlocked}
                      onClick={() => selectPhoneModel(model)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        isSelected
                          ? 'bg-sky-500/15 border-sky-400 text-white shadow-sm'
                          : isEraUnlocked
                          ? 'bg-slate-900/75 border-white/[0.07] text-slate-200 hover:border-white/20'
                          : 'bg-slate-950/50 border-white/[0.03] text-slate-500 opacity-55 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5 text-[9px] font-mono text-slate-400">
                            <span>
                              #{idx + 1} · {model.year}
                            </span>
                            <span className="text-indigo-300">· {model.category}</span>
                          </div>
                          <div className="text-xs font-bold text-white mt-0.5">{model.name}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">{model.subtitle}</div>
                        </div>
                        <div className="flex flex-col items-end shrink-0">
                          {isEraUnlocked ? (
                            <span className="text-xs font-mono font-bold text-emerald-400">
                              +${model.cost}
                            </span>
                          ) : (
                            <Lock size={12} className="text-slate-600" />
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 mt-2 pt-1.5 border-t border-white/[0.05] text-[9px] font-mono">
                        {model.bonus.perf > 0 && (
                          <span className="text-sky-400">PERF +{model.bonus.perf}</span>
                        )}
                        {model.bonus.camera > 0 && (
                          <span className="text-indigo-400">OPTICS +{model.bonus.camera}</span>
                        )}
                        {model.bonus.battery > 0 && (
                          <span className="text-emerald-400">BAT +{model.bonus.battery}</span>
                        )}
                        {model.bonus.appeal > 0 && (
                          <span className="text-amber-400">APPEAL +{model.bonus.appeal}</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. BODY & KEYS TAB (Color, Material, Ergonomics, Buttons, Audio Port & ODM) */}
          {activeTab === 'body' && (
            <div className="space-y-4">
              {/* Colorway & Finish */}
              <div className="bg-slate-900/60 p-3.5 rounded-xl border border-white/[0.06] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Palette size={12} className="text-sky-400" /> Anodized Colorway ({COLORS.length} Finishes)
                  </div>
                  <span className="text-[10px] font-mono font-bold text-sky-300">
                    {COLORS.find((c) => c.hex === currentDesign.color)?.name || 'Custom Finish'}
                  </span>
                </div>
                <div className="grid grid-cols-8 gap-2">
                  {COLORS.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setCurrentDesign({ ...currentDesign, color: c.hex })}
                      className={`w-7 h-7 rounded-full border-2 transition-transform ${
                        currentDesign.color === c.hex
                          ? 'border-white scale-110 ring-2 ring-sky-400/50 shadow-md'
                          : 'border-white/20 opacity-80 hover:opacity-100 hover:scale-105'
                      }`}
                      style={{ backgroundColor: c.hex }}
                      title={c.name}
                    />
                  ))}
                </div>
              </div>

              {/* Surface Material & Size */}
              <div className="bg-slate-900/60 p-3.5 rounded-xl border border-white/[0.06] space-y-3">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Layers size={12} className="text-sky-400" /> Chassis Material & Dimensions
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {MATERIALS.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setCurrentDesign({ ...currentDesign, material: m.id })}
                      className={`py-2 px-2.5 rounded-lg text-[10px] font-semibold uppercase border transition-colors flex justify-between items-center ${
                        currentDesign.material === m.id
                          ? 'bg-sky-500/15 text-sky-300 border-sky-400'
                          : 'bg-slate-950 border-white/[0.06] text-slate-400 hover:text-white'
                      }`}
                    >
                      <span className="truncate">{m.name}</span>
                      <span className="font-mono text-[9px] text-emerald-400 shrink-0 ml-1">
                        +${m.cost}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  {(['compact', 'standard', 'max'] as const).map((sz) => (
                    <button
                      key={sz}
                      onClick={() => setCurrentDesign({ ...currentDesign, size: sz })}
                      className={`py-1.5 rounded-lg text-[10px] font-semibold uppercase border ${
                        (currentDesign.size || 'standard') === sz
                          ? 'bg-sky-500/15 border-sky-400 text-sky-300'
                          : 'bg-slate-950 border-white/[0.06] text-slate-400 hover:text-white'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>

                <div>
                  <div className="flex justify-between text-[10px] text-zinc-400 font-mono mb-1.5">
                    <span>CORNER RADIUS</span>
                    <span className="text-cyan-400">{currentDesign.roundness ?? 32}px</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[
                      { val: 8, lbl: '8px Sharp' },
                      { val: 20, lbl: '20px Boxy' },
                      { val: 32, lbl: '32px Curved' },
                      { val: 44, lbl: '44px Pebble' },
                    ].map((r) => (
                      <button
                        key={r.val}
                        onClick={() =>
                          setCurrentDesign({
                            ...currentDesign,
                            roundness: r.val,
                          })
                        }
                        className={`py-1.5 rounded-lg text-[10px] font-mono font-bold border transition-colors ${
                          Math.abs((currentDesign.roundness ?? 32) - r.val) <= 6
                            ? 'bg-cyan-500/15 border-cyan-400 text-cyan-300'
                            : 'bg-zinc-950 border-white/[0.06] text-zinc-400 hover:text-white'
                        }`}
                      >
                        {r.lbl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Structural Manufacturing Node */}
              <div className="space-y-2">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Chassis Engineering Process
                </div>
                {renderPartList(availableParts.manufacturing, 'manufacturing')}
              </div>

              {/* Tactile & Solid-State Buttons (Single Unified Location) */}
              <div className="bg-slate-900/60 p-3.5 rounded-xl border border-white/[0.06] space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Sliders size={12} className="text-sky-400" /> Physical & Solid-State Keys
                  </div>
                  <span className="text-[9px] font-mono text-slate-500">R&D Unlocked</span>
                </div>
                <div className="grid grid-cols-1 gap-1.5 max-h-52 overflow-y-auto pr-1">
                  {BUTTON_TYPES.map((btn) => {
                    const isUnlocked = unlockedTech.includes(btn.reqTech);
                    const isSelected =
                      (currentDesign.buttonStyle || activeModel.defaultButton || 'standard') ===
                      btn.id;
                    return (
                      <button
                        key={btn.id}
                        disabled={!isUnlocked}
                        onClick={() => setCurrentDesign({ ...currentDesign, buttonStyle: btn.id })}
                        className={`p-2 rounded-lg border text-left transition-all ${
                          isSelected
                            ? 'bg-sky-500/15 border-sky-400 text-white'
                            : isUnlocked
                            ? 'bg-slate-950 border-white/[0.06] text-slate-200 hover:border-white/20'
                            : 'bg-slate-950/40 border-white/[0.03] text-slate-500 opacity-50 cursor-not-allowed'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span>
                            E{btn.era} · {btn.name}
                          </span>
                          <span className="text-[10px] font-mono text-emerald-400">
                            {isUnlocked ? `+$${btn.cost}` : '🔒'}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{btn.description}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Audio Jack & ODM Assembly Partner */}
              <div className="bg-slate-900/60 p-3.5 rounded-xl border border-white/[0.06] space-y-3">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Headphones size={12} className="text-sky-400" /> Audio Jack & ODM Factory
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {[
                    {
                      id: '35mm',
                      label: '3.5mm Analog Headphone Jack',
                      desc: 'Supports Wired Earphones & Studio Cans (+4 Appeal)',
                      minEra: 1,
                    },
                    {
                      id: 'hifi_dac_35mm',
                      label: '3.5mm + 32-Bit Quad-DAC Amp',
                      desc: 'Drives high-impedance Studio Headphones (+10 Appeal, +$10 BOM)',
                      minEra: 2,
                    },
                    {
                      id: 'jackless',
                      label: 'Jackless USB-C & Bluetooth Only',
                      desc: 'IP68 seal & battery space (+8 Bat, -$4 BOM, boosts Airbuds)',
                      minEra: 4,
                    },
                  ]
                    .filter((p) => currentEra >= p.minEra)
                    .map((port) => {
                      const active = (currentDesign.audioPort || '35mm') === port.id;
                      return (
                        <button
                          key={port.id}
                          onClick={() => setCurrentDesign({ ...currentDesign, audioPort: port.id })}
                          className={`p-2 rounded-lg border text-left transition-colors ${
                            active
                              ? 'bg-sky-500/15 border-sky-400 text-white'
                              : 'bg-slate-950 border-white/[0.06] text-slate-300'
                          }`}
                        >
                          <div className="flex justify-between text-xs font-semibold">
                            <span>{port.label}</span>
                            {active && <Check size={12} className="text-sky-400" />}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">{port.desc}</div>
                        </button>
                      );
                    })}
                </div>

                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  {SUPPLIERS.map((sup) => {
                    const active = (currentDesign.supplier?.id || 'fox') === sup.id;
                    return (
                      <button
                        key={sup.id}
                        onClick={() => setCurrentDesign({ ...currentDesign, supplier: sup })}
                        className={`p-2 rounded-lg border text-left transition-colors ${
                          active
                            ? 'bg-sky-500/15 border-sky-400 text-white'
                            : 'bg-slate-950 border-white/[0.06] text-slate-400'
                        }`}
                      >
                        <div className="text-[10px] font-bold truncate">
                          {sup.name.split(' ')[0]}
                        </div>
                        <div className="text-[9px] font-mono text-sky-400">
                          QA {sup.quality}% · {sup.costMultiplier}x
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 3. PROCESSOR & MEMORY TAB */}
          {activeTab === 'processor' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  System-on-Chip (In-House & Supplier Silicon)
                </div>
                {renderPartList(availableParts.cpu, 'cpu')}
              </div>

              <div className="bg-slate-900/70 p-3.5 rounded-xl border border-white/[0.07] space-y-3.5">
                <div>
                  <div className="text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-wider">
                    LPDDR Memory Capacity (Era {currentEra})
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {eraBench.ramOptions.map((gb) => (
                      <button
                        key={gb}
                        onClick={() => setCurrentDesign({ ...currentDesign, ram: gb })}
                        className={`py-1.5 rounded-lg text-[10px] font-mono font-bold border ${
                          (currentDesign.ram || eraBench.ramOptions[0]) === gb
                            ? 'bg-sky-500/15 border-sky-400 text-sky-300'
                            : 'bg-slate-950 border-white/[0.06] text-slate-400 hover:text-white'
                        }`}
                      >
                        {gb < 1 ? `${gb * 1024}MB` : `${gb}GB`}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-wider flex items-center gap-1.5">
                    <Gauge size={12} className="text-sky-400" /> Thermal & Clock Governor
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(['eco', 'balanced', 'turbo', 'extreme'] as const).map((m) => (
                      <button
                        key={m}
                        onClick={() => updateTuningField('mode', m)}
                        className={`py-1.5 rounded-lg text-[10px] font-bold uppercase border transition-colors ${
                          (tuning.mode || 'balanced') === m
                            ? 'bg-sky-500/15 border-sky-400 text-sky-300'
                            : 'bg-slate-950 border-white/[0.06] text-slate-400 hover:text-white'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between p-2.5 bg-slate-950 rounded-lg border border-white/[0.06]">
                  <div>
                    <div className="text-[9px] text-slate-400 uppercase font-semibold">
                      Synthetic Compute Benchmark
                    </div>
                    <div className="text-base font-bold text-white font-mono tabular-nums">
                      {benchmarkStatus === 'done' ? benchScore.toLocaleString() : '—'}
                    </div>
                  </div>
                  <button
                    onClick={runBenchmark}
                    disabled={benchmarkStatus === 'running'}
                    className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs flex items-center gap-1.5"
                  >
                    {benchmarkStatus === 'running' ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : (
                      <Play size={13} />
                    )}
                    Test
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 4. DISPLAY & FRONT CUTOUT TAB */}
          {activeTab === 'display' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Display Panel Technology
                </div>
                {renderPartList(availableParts.display, 'display')}
              </div>

              <div className="bg-zinc-900/60 p-3.5 rounded-xl border border-white/[0.06] space-y-3.5">
                <div>
                  <div className="text-[10px] font-bold text-zinc-400 uppercase mb-1.5">
                    Front 3D Cutout Architecture
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      'hole_punch',
                      'dynamic_island',
                      'notch_wide',
                      'notch_drop',
                      'bezel',
                      'pop_up',
                      'under_display',
                    ].map((s) => (
                      <button
                        key={s}
                        onClick={() =>
                          setCurrentDesign({
                            ...currentDesign,
                            frontCamera: { ...currentDesign.frontCamera, type: s },
                          })
                        }
                        className={`py-1.5 px-2 text-[10px] font-semibold uppercase rounded-lg border transition-colors ${
                          (currentDesign.frontCamera?.type || 'hole_punch') === s
                            ? 'bg-cyan-500/15 border-cyan-400 text-cyan-300'
                            : 'bg-zinc-950 border-white/[0.06] text-zinc-400 hover:text-white'
                        }`}
                      >
                        {s.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>

                {(currentDesign.frontCamera?.type || 'hole_punch') === 'hole_punch' && (
                  <div className="grid grid-cols-2 gap-2 pt-1 border-t border-white/[0.06]">
                    <div>
                      <div className="text-[9px] font-mono text-zinc-400 uppercase mb-1">
                        3D Cutout Placement
                      </div>
                      <div className="grid grid-cols-3 gap-1">
                        {[
                          { lbl: 'Left', x: 22 },
                          { lbl: 'Center', x: 50 },
                          { lbl: 'Right', x: 78 },
                        ].map((pos) => (
                          <button
                            key={pos.lbl}
                            onClick={() =>
                              setCurrentDesign({
                                ...currentDesign,
                                frontCamera: {
                                  ...currentDesign.frontCamera,
                                  type: 'hole_punch',
                                  posX: pos.x,
                                  posY: 6.5,
                                },
                              })
                            }
                            className={`py-1 rounded text-[9px] font-mono font-bold border ${
                              Math.abs((currentDesign.frontCamera?.posX ?? 50) - pos.x) < 12
                                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                                : 'bg-zinc-950 border-white/[0.06] text-zinc-400 hover:text-white'
                            }`}
                          >
                            {pos.lbl}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] font-mono text-zinc-400 uppercase mb-1">
                        3D Cutout Geometry
                      </div>
                      <div className="grid grid-cols-2 gap-1">
                        {[
                          { lbl: '1x Circle', n: 1 },
                          { lbl: '2x Pill', n: 2 },
                        ].map((opt) => (
                          <button
                            key={opt.n}
                            onClick={() =>
                              setCurrentDesign({
                                ...currentDesign,
                                frontCamera: {
                                  ...currentDesign.frontCamera,
                                  type: 'hole_punch',
                                  lenses: opt.n,
                                },
                              })
                            }
                            className={`py-1 rounded text-[9px] font-mono font-bold border ${
                              (currentDesign.frontCamera?.lenses || 1) === opt.n
                                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                                : 'bg-zinc-950 border-white/[0.06] text-zinc-400 hover:text-white'
                            }`}
                          >
                            {opt.lbl}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {currentEra >= 3 && (
                  <div>
                    <div className="text-[10px] font-bold text-zinc-400 mb-1.5 uppercase">
                      Refresh Rate Target
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[60, 90, 120, 144].map((hz) => (
                        <button
                          key={hz}
                          onClick={() => updateTuningField('refreshTarget', hz)}
                          className={`py-1.5 rounded-lg text-[10px] font-mono font-bold border ${
                            (tuning.refreshTarget || 90) === hz
                              ? 'bg-cyan-500/15 border-cyan-400 text-cyan-300'
                              : 'bg-zinc-950 border-white/[0.06] text-zinc-400'
                          }`}
                        >
                          {hz}Hz
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <div className="flex justify-between text-[10px] text-zinc-400 font-mono mb-1.5">
                    <span>BEZEL THICKNESS</span>
                    <span className="text-cyan-400">{currentDesign.bezelWidth ?? 5}px</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[
                      { val: 2, lbl: '2px Razor' },
                      { val: 4, lbl: '4px Ultra' },
                      { val: 6, lbl: '6px Slim' },
                      { val: 10, lbl: '10px Classic' },
                    ].map((bz) => (
                      <button
                        key={bz.val}
                        onClick={() =>
                          setCurrentDesign({
                            ...currentDesign,
                            bezelWidth: bz.val,
                          })
                        }
                        className={`py-1.5 rounded-lg text-[10px] font-mono font-bold border transition-colors ${
                          Math.abs((currentDesign.bezelWidth ?? 5) - bz.val) <= 1
                            ? 'bg-cyan-500/15 border-cyan-400 text-cyan-300'
                            : 'bg-zinc-950 border-white/[0.06] text-zinc-400 hover:text-white'
                        }`}
                      >
                        {bz.lbl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 5. CAMERA & OPTICS TAB (Rear + Island + Front Selfie Unified) */}
          {activeTab === 'camera' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Primary Rear Camera Sensor
                </div>
                {renderPartList(availableParts.rearCamera, 'rearCamera')}
              </div>

              {/* Camera Island & Lenses Configuration */}
              <div className="bg-slate-900/60 p-3.5 rounded-xl border border-white/[0.06] space-y-3.5">
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase mb-1.5">
                    Active Rear Lenses ({currentDesign.rearCamera?.lenses || 2})
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {[1, 2, 3, 4, 5].map((l) => (
                      <button
                        key={l}
                        onClick={() =>
                          setCurrentDesign({
                            ...currentDesign,
                            rearCamera: { ...currentDesign.rearCamera, lenses: l },
                          })
                        }
                        className={`py-1.5 text-xs font-mono font-bold rounded-lg border ${
                          (currentDesign.rearCamera?.lenses || 2) === l
                            ? 'bg-sky-500/15 border-sky-400 text-sky-300'
                            : 'bg-slate-950 border-white/[0.06] text-slate-400 hover:text-white'
                        }`}
                      >
                        {l}x
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase mb-1.5">
                    Island Housing Shape & Placement
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 mb-2">
                    {['squircle', 'circle', 'pill', 'square', 'hexagon', 'none'].map((s) => (
                      <button
                        key={s}
                        onClick={() =>
                          setCurrentDesign({
                            ...currentDesign,
                            camDesign: { ...currentDesign.camDesign, shape: s },
                          })
                        }
                        className={`py-1.5 text-[10px] font-semibold uppercase rounded-lg border ${
                          currentDesign.camDesign?.shape === s
                            ? 'bg-sky-500/15 border-sky-400 text-sky-300'
                            : 'bg-slate-950 border-white/[0.06] text-slate-400 hover:text-white'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {['top-left', 'top-center', 'top-right', 'center'].map((p) => (
                      <button
                        key={p}
                        onClick={() =>
                          setCurrentDesign({
                            ...currentDesign,
                            camDesign: { ...currentDesign.camDesign, position: p },
                          })
                        }
                        className={`py-1.5 text-[10px] font-semibold uppercase rounded-lg border ${
                          (currentDesign.camDesign?.position || 'top-left') === p
                            ? 'bg-sky-500/15 border-sky-400 text-sky-300'
                            : 'bg-slate-950 border-white/[0.06] text-slate-400 hover:text-white'
                        }`}
                      >
                        {p.replace('-', ' ')}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 flex items-center gap-1.5">
                    <Zap size={11} className="text-amber-400" /> Strobe & Flash System
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {FLASH_STYLES.map((f) => (
                      <button
                        key={f.id}
                        onClick={() =>
                          setCurrentDesign({
                            ...currentDesign,
                            camDesign: { ...currentDesign.camDesign, flash: f.id },
                          })
                        }
                        className={`py-1.5 px-2 text-[10px] font-semibold rounded-lg border text-left truncate ${
                          (currentDesign.camDesign?.flash || 'single') === f.id
                            ? 'bg-sky-500/15 border-sky-400 text-sky-300'
                            : 'bg-slate-950 border-white/[0.06] text-slate-400 hover:text-white'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Front Selfie Camera Sensor
                </div>
                {renderPartList(availableParts.frontCamera, 'frontCamera')}
              </div>
            </div>
          )}

          {/* 6. BATTERY & CHARGING TAB */}
          {activeTab === 'battery' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Battery Cell Chemistry
                </div>
                {renderPartList(availableParts.battery, 'battery')}
              </div>

              {currentEra >= 2 && (
                <div className="bg-slate-900/70 p-3.5 rounded-xl border border-white/[0.07] space-y-3">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">
                    BMS Fast-Charge Profile
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: 'longevity', label: '80% Eco Guard' },
                      { id: 'balanced', label: 'Adaptive PD' },
                      { id: 'hypercharge', label: 'HyperBoost' },
                    ].map((c) => (
                      <button
                        key={c.id}
                        onClick={() => updateTuningField('chargeCurve', c.id)}
                        className={`py-1.5 rounded-lg text-[10px] font-semibold border ${
                          (tuning.chargeCurve || 'balanced') === c.id
                            ? 'bg-sky-500/15 border-sky-400 text-sky-300'
                            : 'bg-slate-950 border-white/[0.06] text-slate-400'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* In-Box Custom Charger Bundle */}
              <div className="bg-slate-900/60 p-3.5 rounded-xl border border-white/[0.06] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">
                    In-Box Charger Bundle
                  </span>
                  {onOpenLab && (
                    <button
                      onClick={onOpenLab}
                      className="text-[9px] font-mono text-indigo-400 hover:underline"
                    >
                      + Build in Lab
                    </button>
                  )}
                </div>
                {customChargers.length === 0 ? (
                  <div className="text-[10px] text-slate-500">
                    Standard 5W/18W brick included. Build custom GaN chargers in Component Lab to bundle.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-1.5">
                    {customChargers.map((chg) => {
                      const active = currentDesign.customCharger?.id === chg.id;
                      return (
                        <button
                          key={chg.id}
                          onClick={() =>
                            setCurrentDesign({
                              ...currentDesign,
                              customCharger: active ? null : chg,
                            })
                          }
                          className={`p-2 rounded-lg border text-left flex justify-between items-center ${
                            active
                              ? 'bg-emerald-500/20 border-emerald-400 text-white'
                              : 'bg-slate-950 border-white/10 text-slate-300'
                          }`}
                        >
                          <span className="text-xs font-bold">
                            {chg.name} ({chg.wattage || 65}W)
                          </span>
                          <span className="text-[10px] font-mono text-emerald-400">
                            {active ? 'BUNDLED' : `+${chg.appeal} Appeal • +$${chg.cost}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 7. OS & AUDIO BUNDLE TAB (OS + 12 Wired Earphones + 12 Wireless Airbuds + Custom Lab Gear) */}
          {activeTab === 'os_audio' && (
            <div className="space-y-4">
              {/* In-Box Audio Bundle: 12 Wired Earphones, 12 Wireless Airbuds & Custom Lab Audio */}
              <div className="bg-slate-900/70 p-3.5 rounded-xl border border-indigo-500/30 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                    <Headphones size={12} className="text-indigo-400" />
                    <span>In-Box Audio Bundle</span>
                  </div>
                  {currentDesign.accessory && (
                    <button
                      onClick={() => setCurrentDesign({ ...currentDesign, accessory: null })}
                      className="text-[9px] font-mono text-rose-400 hover:underline"
                    >
                      Remove Bundle
                    </button>
                  )}
                </div>

                {/* Filter between 12 Wired Earphones, 12 Wireless Airbuds, and Custom Lab Audio */}
                <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-lg border border-white/[0.06]">
                  <button
                    onClick={() => setAudioBundleFilter('wired')}
                    className={`py-1 rounded text-[9px] font-mono font-bold ${
                      audioBundleFilter === 'wired'
                        ? 'bg-sky-500 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    12 Wired Buds
                  </button>
                  <button
                    onClick={() => setAudioBundleFilter('airbuds')}
                    className={`py-1 rounded text-[9px] font-mono font-bold ${
                      audioBundleFilter === 'airbuds'
                        ? 'bg-sky-500 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    12 Airbuds
                  </button>
                  <button
                    onClick={() => setAudioBundleFilter('custom')}
                    className={`py-1 rounded text-[9px] font-mono font-bold ${
                      audioBundleFilter === 'custom'
                        ? 'bg-sky-500 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Lab Gear ({customAudioGear.length})
                  </button>
                </div>

                {audioBundleFilter === 'custom' ? (
                  customAudioGear.length === 0 ? (
                    <div className="text-[10px] text-slate-400 py-2">
                      No custom audio gear fabricated yet. Switch to "12 Wired Buds" or "12 Airbuds" above, or open the Component Lab.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-1.5 max-h-52 overflow-y-auto pr-1">
                      {customAudioGear.map((ear) => {
                        const active = currentDesign.accessory?.id === ear.id;
                        return (
                          <button
                            key={ear.id}
                            onClick={() =>
                              setCurrentDesign({
                                ...currentDesign,
                                accessory: active ? null : ear,
                              })
                            }
                            className={`p-2 rounded-lg border text-left flex justify-between items-center ${
                              active
                                ? 'bg-emerald-500/20 border-emerald-400 text-white'
                                : 'bg-slate-950/80 border-white/10 text-slate-300'
                            }`}
                          >
                            <span className="text-xs font-bold truncate">{ear.name}</span>
                            <span className="text-[10px] font-mono text-emerald-400 shrink-0">
                              {active ? 'BUNDLED' : `+${ear.appeal} Appeal • +$${ear.cost ?? ear.unitCost ?? 10}`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )
                ) : (
                  <div className="grid grid-cols-1 gap-1.5 max-h-56 overflow-y-auto pr-1">
                    {(audioBundleFilter === 'wired'
                      ? WIRED_EARPHONE_MODELS
                      : WIRELESS_AIRBUD_MODELS
                    ).map((m) => {
                      const unlocked = m.era <= currentEra;
                      const active = currentDesign.accessory?.id === m.id;
                      const isWiredItem = 'connector' in m;
                      const derivedCategory = isWiredItem
                        ? m.connector === 'usb_c'
                          ? 'usb_c_wired'
                          : 'wired_earphones'
                        : m.style === 'bt_earhook' ||
                          m.style === 'neck_collar' ||
                          m.style === 'sport_wing'
                        ? 'bt_neckband'
                        : m.style === 'touch_dots' ||
                          m.style === 'kidney_bean' ||
                          m.style === 'coaxial_ldac' ||
                          m.style === 'open_cuff'
                        ? 'tws_dot'
                        : 'tws_stem';
                      return (
                        <button
                          key={m.id}
                          disabled={!unlocked}
                          onClick={() =>
                            setCurrentDesign({
                              ...currentDesign,
                              accessory: active
                                ? null
                                : {
                                    id: m.id,
                                    name: m.name,
                                    type: isWiredItem ? 'WiredEarphones' : 'Earbuds',
                                    audioCategory: derivedCategory,
                                    audioModelId: m.id,
                                    color: m.defaultColor,
                                    cost: m.cost,
                                    unitCost: m.cost,
                                    price: m.cost * 3,
                                    appeal: m.appeal,
                                  },
                            })
                          }
                          className={`p-2 rounded-lg border text-left transition-all ${
                            active
                              ? 'bg-emerald-500/20 border-emerald-400 text-white'
                              : unlocked
                              ? 'bg-slate-950/80 border-white/10 text-slate-200 hover:border-white/25'
                              : 'bg-slate-950/30 border-white/5 text-slate-600 opacity-50 cursor-not-allowed'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold flex items-center gap-1.5 truncate">
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-white/30 shrink-0"
                                style={{ backgroundColor: m.defaultColor }}
                              />
                              <span className="truncate">
                                E{m.era} · {m.name}
                              </span>
                            </span>
                            <span className="text-[10px] font-mono text-emerald-400 shrink-0">
                              {active
                                ? 'BUNDLED'
                                : unlocked
                                ? `+${m.appeal} Appeal • +$${m.cost}`
                                : '🔒'}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">{m.description}</div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Operating System Selection */}
              <div className="space-y-2">
                <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Settings2 size={12} style={{ color: 'var(--brand-accent)' }} /> Operating System &amp; Firmware
                </div>
                {renderPartList(availableParts.os, 'os')}
              </div>

              {/* OS Features */}
              <div className="space-y-1.5">
                <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                  Software Stack Modules
                </div>
                {OS_FEATURES.map((feat) => {
                  const active = currentDesign.osFeatures?.includes(feat.id);
                  return (
                    <button
                      key={feat.id}
                      onClick={() => toggleOsFeature(feat.id)}
                      className={`press-scale w-full p-2.5 rounded-xl border text-left flex justify-between items-center ${
                        active
                          ? 'text-white'
                          : 'bg-zinc-925 border-white/[0.07] hover:border-white/[0.16]'
                      }`}
                      style={
                        active
                          ? {
                              backgroundColor: 'var(--brand-accent-soft)',
                              borderColor: 'var(--brand-accent-border)',
                            }
                          : undefined
                      }
                    >
                      <div>
                        <div className={`text-xs font-semibold ${active ? 'text-white' : 'text-zinc-200'}`}>
                          {feat.label}
                        </div>
                        <div className="text-[10px] text-zinc-400 font-mono">
                          {feat.profit
                            ? `-$${feat.profit} BOM • ${feat.appeal} Appeal`
                            : `+${feat.appeal} Appeal • -${feat.power} Battery`}
                        </div>
                      </div>
                      <div
                        className={`w-4 h-4 rounded flex items-center justify-center border ${
                          active ? 'text-white' : 'border-zinc-700'
                        }`}
                        style={
                          active
                            ? {
                                backgroundColor: 'var(--brand-accent)',
                                borderColor: 'var(--brand-accent)',
                              }
                            : undefined
                        }
                      >
                        {active && <Check size={11} strokeWidth={3} />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Commercial Pricing, BOM & Launch Footer */}
        <div className="p-4 bg-zinc-950 border-t border-white/[0.08] shrink-0 space-y-3">
          {/* Retail Price Slider */}
          <div className="bg-zinc-925 px-3.5 py-2.5 rounded-xl border border-white/[0.08]">
            <div className="flex justify-between items-center text-xs font-mono mb-2">
              <div className="flex items-center gap-2">
                <label htmlFor="msrp-slider" className="text-zinc-300 font-sans font-medium">
                  Retail MSRP
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setCurrentDesign({ ...currentDesign, retailPrice: eraBench.fairPrice })
                  }
                  className="text-[10px] font-sans underline underline-offset-2 hover:text-white"
                  style={{ color: 'var(--brand-accent)' }}
                >
                  Fair: ${eraBench.fairPrice}
                </button>
              </div>
              <div className="flex items-center gap-2 tabular-nums">
                <span className="text-white font-bold">${retailPrice}</span>
                <span
                  className={`text-[11px] font-semibold ${
                    unitMargin > 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {unitMargin >= 0 ? `+$${unitMargin}` : `-$${Math.abs(unitMargin)}`}/u
                </span>
              </div>
            </div>
            <input
              id="msrp-slider"
              type="range"
              min={eraBench.minPrice}
              max={Math.round(eraBench.maxPrice * 1.35)}
              step="10"
              value={retailPrice}
              onChange={(e) =>
                setCurrentDesign({
                  ...currentDesign,
                  retailPrice: parseInt(e.target.value, 10),
                })
              }
              className="studio-slider w-full cursor-pointer"
            />
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowBom((v) => !v)}
              aria-expanded={showBom}
              className="press-scale w-full flex justify-between items-center bg-zinc-925 hover:bg-zinc-900 px-3.5 py-2.5 rounded-xl border border-white/[0.08] text-xs"
            >
              <div className="flex items-center gap-2">
                <DollarSign size={14} className="text-emerald-400" />
                <span className="text-zinc-400">Unit BOM:</span>
                <span className="font-mono font-bold text-white tabular-nums">${costs.total}</span>
                <span className="text-[10px] text-zinc-500 font-sans">
                  {showBom ? '(Hide)' : '(Details)'}
                </span>
              </div>
              <div className="font-mono text-zinc-300 tabular-nums">
                Launch: ${(totalLaunchCost / 1000).toFixed(0)}K
              </div>
            </button>

            {/* BOM Breakdown Popover (Click/Tap accessible) */}
            <AnimatePresence>
              {showBom && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.18, ease: [0.25, 1, 0.5, 1] }}
                  className="absolute bottom-full left-0 w-full mb-2 bg-zinc-900/95 backdrop-blur-md border border-white/[0.14] rounded-xl p-4 shadow-2xl z-50"
                >
                  <div className="text-xs font-semibold text-white mb-2.5 border-b border-white/[0.08] pb-2 flex justify-between">
                    <span>Bill of materials</span>
                    <button
                      type="button"
                      onClick={() => setShowBom(false)}
                      className="text-zinc-400 hover:text-white text-[11px]"
                    >
                      Close
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-y-1.5 font-mono text-xs tabular-nums">
                    {costs.breakdown.map((item, i) => (
                      <div key={i} className="flex justify-between gap-3">
                        <span className="text-zinc-400 font-sans truncate">{item.label}</span>
                        <span className="text-emerald-400 shrink-0">${item.val}</span>
                      </div>
                    ))}
                    <div className="flex justify-between pt-2 mt-1 border-t border-white/[0.08] text-zinc-300">
                      <span className="font-sans">Era {currentEra} factory tooling</span>
                      <span>${(eraBench.toolingCost / 1000).toFixed(0)}K</span>
                    </div>
                    <div className="flex justify-between text-zinc-300">
                      <span className="font-sans">Initial 1,000-unit batch</span>
                      <span>${costs.total}K</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={launchProduct}
            disabled={isLaunching || !currentDesign.name || !canAffordLaunch}
            className="press-scale w-full py-3 rounded-xl font-bold text-white disabled:bg-zinc-800 disabled:text-zinc-500 flex items-center justify-center gap-2 text-xs shadow-md hover:brightness-110"
            style={
              !isLaunching && currentDesign.name && canAffordLaunch
                ? { backgroundColor: 'var(--brand-accent)' }
                : undefined
            }
          >
            {isLaunching ? <Loader2 className="animate-spin" size={15} /> : <Rocket size={15} />}
            <span>
              {canAffordLaunch
                ? `Launch Production ($${(totalLaunchCost / 1000).toFixed(0)}K)`
                : `Need $${(totalLaunchCost / 1000).toFixed(0)}K Capital`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

