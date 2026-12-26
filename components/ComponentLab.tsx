import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Cpu,
  CircuitBoard,
  PenTool,
  BatteryCharging,
  Zap,
  Activity,
  Factory,
  DollarSign,
  Globe,
  Move,
  Shield,
  Layers,
  Smartphone,
  Wifi,
  Users,
  Music,
  Mic,
  Lock,
  Unlock,
  Headphones,
  Clock,
  Bot,
  Briefcase,
  Settings,
  Beaker,
  GitBranch,
  CheckCircle2,
  Sparkles,
  Thermometer,
  TrendingUp,
  Cable,
} from 'lucide-react';
import { AudioCategory, CustomCPU, CustomOS, Accessory } from '../types';
import {
  ERAS,
  TECH_TREE,
  CPU_LITHO_NODES,
  WIRED_EARPHONE_MODELS,
  WIRELESS_AIRBUD_MODELS,
  deriveLabCapabilities,
} from '../constants';
import AudioThreeViewport from './AudioThreeViewport';

export type LabTab = 'CPU' | 'OS' | 'ACCESSORY' | 'CHARGER';
type SubView = 'DESIGN' | 'MFG' | 'MARKET';

interface ComponentLabProps {
  money: number;
  onSpend: (amount: number) => void;
  onAddCPU: (cpu: CustomCPU, equipInPhone?: boolean) => void;
  onAddOS: (os: CustomOS, equipInPhone?: boolean) => void;
  onAddAccessory: (acc: Accessory, equipInPhone?: boolean) => void;
  onToggleCpuLicensing?: (cpuId: string) => void;
  customCPUs?: CustomCPU[];
  customOSs?: CustomOS[];
  accessories?: Accessory[];
  onEquipExisting?: (type: 'CPU' | 'OS' | 'ACCESSORY' | 'CHARGER', item: any) => void;
  unlockedTech?: string[];
  currentEra?: number;
  currentYear?: number;
  onEarnRP?: (rp: number) => void;
  onOpenResearch?: () => void;
  initialTab?: LabTab;
}

const CHIP_SKINS: Record<
  string,
  { id: string; name: string; bg: string; text: string; border: string; pcb: string; shine?: string }
> = {
  gold: {
    id: 'gold',
    name: 'Prestige Gold',
    bg: 'bg-gradient-to-br from-amber-400 via-yellow-300 to-amber-700',
    text: 'text-amber-950',
    border: 'border-amber-300',
    pcb: 'bg-[#07361e]',
  },
  neon: {
    id: 'neon',
    name: 'Cyber Cyan',
    bg: 'bg-gradient-to-br from-slate-900 via-cyan-950 to-sky-900',
    text: 'text-cyan-300',
    border: 'border-cyan-400',
    pcb: 'bg-slate-950',
    shine: 'shadow-[0_0_25px_rgba(34,211,238,0.45)]',
  },
  stealth: {
    id: 'stealth',
    name: 'Stealth Carbon',
    bg: 'bg-gradient-to-br from-zinc-700 via-zinc-800 to-zinc-950',
    text: 'text-zinc-200',
    border: 'border-zinc-500',
    pcb: 'bg-[#121316]',
  },
  crimson: {
    id: 'crimson',
    name: 'Redline',
    bg: 'bg-gradient-to-br from-rose-700 via-red-700 to-rose-950',
    text: 'text-rose-100',
    border: 'border-rose-400',
    pcb: 'bg-[#1f070b]',
  },
  emerald: {
    id: 'emerald',
    name: 'Emerald Wafer',
    bg: 'bg-gradient-to-br from-emerald-600 via-teal-700 to-emerald-950',
    text: 'text-emerald-100',
    border: 'border-emerald-400',
    pcb: 'bg-[#042f2e]',
  },
  violet: {
    id: 'violet',
    name: 'Ultraviolet EUV',
    bg: 'bg-gradient-to-br from-violet-600 via-purple-700 to-indigo-950',
    text: 'text-purple-100',
    border: 'border-purple-400',
    pcb: 'bg-[#1e1b4b]',
  },
  titanium: {
    id: 'titanium',
    name: 'Brushed Ti',
    bg: 'bg-gradient-to-br from-stone-300 via-zinc-400 to-stone-600',
    text: 'text-zinc-950',
    border: 'border-stone-200',
    pcb: 'bg-[#1c1917]',
  },
  cobalt: {
    id: 'cobalt',
    name: 'Cobalt Sapphire',
    bg: 'bg-gradient-to-br from-blue-600 via-indigo-700 to-slate-950',
    text: 'text-blue-100',
    border: 'border-blue-400',
    pcb: 'bg-[#0f172a]',
  },
};

const ACC_COLORS = [
  { hex: '#f8fafc', name: 'Frost White' },
  { hex: '#18181b', name: 'Obsidian Black' },
  { hex: '#cbd5e1', name: 'Starlight Silver' },
  { hex: '#a8a29e', name: 'Natural Titanium' },
  { hex: '#d6b899', name: 'Desert Bronze' },
  { hex: '#e11d48', name: 'Product Crimson' },
  { hex: '#ea580c', name: 'Cyber Orange' },
  { hex: '#eab308', name: 'Champagne Gold' },
  { hex: '#10b981', name: 'Emerald Jade' },
  { hex: '#064e3b', name: 'Alpine Green' },
  { hex: '#06b6d4', name: 'Electric Cyan' },
  { hex: '#2563eb', name: 'Cobalt Sapphire' },
  { hex: '#1e293b', name: 'Nordic Navy' },
  { hex: '#7c3aed', name: 'Ultraviolet' },
  { hex: '#c026d3', name: 'Neon Magenta' },
  { hex: '#f472b6', name: 'Rose Gold' },
];

const SLIDER_THEMES: Record<string, { badge: string; bar: string; thumb: string }> = {
  cyan: {
    badge: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    bar: 'bg-gradient-to-r from-sky-600 to-cyan-400',
    thumb: 'border-sky-400',
  },
  purple: {
    badge: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
    bar: 'bg-gradient-to-r from-indigo-600 to-purple-400',
    thumb: 'border-indigo-400',
  },
  emerald: {
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    bar: 'bg-gradient-to-r from-emerald-600 to-teal-400',
    thumb: 'border-emerald-400',
  },
  amber: {
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    bar: 'bg-gradient-to-r from-amber-600 to-yellow-400',
    thumb: 'border-amber-400',
  },
  red: {
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    bar: 'bg-gradient-to-r from-rose-600 to-red-400',
    thumb: 'border-rose-400',
  },
};

function ConfigCard({ title, badge, children, icon: Icon, className = '' }: any) {
  return (
    <div
      className={`bg-zinc-900/75 border border-white/[0.08] rounded-xl p-3.5 shadow-sm mb-3 ${className}`}
    >
      {title && (
        <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-white/[0.06]">
          <div className="flex items-center gap-2">
            {Icon && <Icon size={14} style={{ color: 'var(--brand-accent)' }} />}
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-zinc-200">{title}</h3>
          </div>
          {badge && (
            <span className="text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded bg-white/[0.06] text-zinc-300 border border-white/[0.08]">
              {badge}
            </span>
          )}
        </div>
      )}
      <div>{children}</div>
    </div>
  );
}

function GlassSlider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  unit,
  color = 'cyan',
  ceilingHint,
}: any) {
  const theme = SLIDER_THEMES[color] || SLIDER_THEMES.cyan;
  const safeSpan = Math.max(0.0001, max - min);
  const clampedValue = Math.max(min, Math.min(max, value));
  const pct = Math.max(0, Math.min(100, ((clampedValue - min) / safeSpan) * 100));
  const isSingleValue = max <= min;

  return (
    <div className="mb-3 last:mb-0">
      <div className="flex justify-between items-center mb-1.5 gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider truncate">
            {label}
          </span>
          {ceilingHint && (
            <span className="text-[8px] font-mono text-zinc-300 bg-white/[0.05] border border-white/[0.08] px-1.5 py-0.5 rounded shrink-0">
              Max {max}
              {unit} ({ceilingHint})
            </span>
          )}
        </div>
        <span
          className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border tabular-nums shrink-0 ${theme.badge}`}
        >
          {clampedValue}
          {unit}
        </span>
      </div>
      <div className="relative h-4 flex items-center cursor-pointer">
        <div className="absolute w-full h-1.5 bg-zinc-950 rounded-full overflow-hidden border border-white/[0.06]">
          <div
            className="h-full transition-all"
            style={{
              width: `${isSingleValue ? 100 : pct}%`,
              backgroundColor: 'var(--brand-accent)',
            }}
          />
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          disabled={isSingleValue}
          value={clampedValue}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="absolute w-full h-full opacity-0 z-10 cursor-pointer disabled:cursor-not-allowed"
        />
        <div
          className="absolute w-3.5 h-3.5 bg-white rounded-full shadow border-2 pointer-events-none transition-all"
          style={{
            left: `calc(${isSingleValue ? 100 : pct}% - 7px)`,
            borderColor: 'var(--brand-accent)',
          }}
        />
      </div>
    </div>
  );
}

function Toggle({ label, value, onChange, icon: Icon, locked = false, lockReason = '' }: any) {
  return (
    <button
      type="button"
      onClick={() => {
        if (!locked) onChange(!value);
      }}
      disabled={locked}
      title={locked ? `Requires R&D: ${lockReason}` : label}
      className={`press-scale flex-1 py-2 px-2.5 rounded-lg border flex items-center justify-between ${
        locked
          ? 'bg-zinc-950/40 border-white/[0.04] text-zinc-600 cursor-not-allowed'
          : value
          ? 'text-white'
          : 'bg-zinc-950/80 border-white/[0.08] text-zinc-400 hover:text-zinc-200'
      }`}
      style={
        !locked && value
          ? {
              backgroundColor: 'var(--brand-accent-soft)',
              borderColor: 'var(--brand-accent-border)',
            }
          : undefined
      }
    >
      <div className="flex items-center gap-1.5 min-w-0">
        {locked ? (
          <Lock size={12} className="text-zinc-600 shrink-0" />
        ) : (
          Icon && (
            <Icon
              size={13}
              style={{ color: value ? 'var(--brand-accent)' : '#71717a' }}
            />
          )
        )}
        <div className="text-left min-w-0">
          <div className="text-[10px] font-bold uppercase tracking-tight truncate">{label}</div>
          {locked && lockReason && (
            <div className="text-[8px] font-mono text-amber-500/80 truncate">{lockReason}</div>
          )}
        </div>
      </div>
      <div
        className="w-2.5 h-2.5 rounded-full shrink-0"
        style={{
          backgroundColor: locked
            ? '#18181b'
            : value
            ? 'var(--brand-accent)'
            : '#27272a',
        }}
      />
    </button>
  );
}

export default function ComponentLab({
  money,
  onSpend,
  onAddCPU,
  onAddOS,
  onAddAccessory,
  onToggleCpuLicensing,
  customCPUs = [],
  customOSs = [],
  accessories = [],
  onEquipExisting,
  unlockedTech = [
    'cpu_1',
    'disp_1',
    'bat_1',
    'mfg_1',
    'rc_1',
    'fc_1',
    'os_1',
    'btn_membrane',
    'net_2g',
    'aud_mono',
  ],
  currentEra = 1,
  currentYear = 2000,
  onEarnRP,
  onOpenResearch,
  initialTab = 'CPU',
}: ComponentLabProps) {
  const [activeTab, setActiveTab] = useState<LabTab>(initialTab);
  const [subView, setSubView] = useState<SubView>('DESIGN');
  const [scale, setScale] = useState(1);
  const [islandExpanded, setIslandExpanded] = useState(false);

  useEffect(() => {
    if (initialTab) setActiveTab(initialTab);
  }, [initialTab]);

  // Derive live R&D-unlocked engineering capabilities
  const caps = useMemo(() => deriveLabCapabilities(unlockedTech), [unlockedTech]);
  const currentEraMeta = useMemo(
    () => ERAS.find((e) => e.tier === currentEra) || ERAS[0],
    [currentEra]
  );

  // Lookup helper for R&D node metadata
  const findTechNode = (id: string | null) => {
    if (!id) return null;
    for (const branch of Object.values(TECH_TREE)) {
      const found = branch.find((n: any) => n.id === id);
      if (found) return found;
    }
    return null;
  };

  const [cpuDesign, setCpuDesign] = useState({
    name: 'Silicon S1',
    cores: caps.cpu.bestLitho.maxCores,
    nm: caps.cpu.bestLitho.nm,
    speed: caps.cpu.bestLitho.maxSpeed,
    skin: 'gold',
    gpuTier: caps.cpu.bestLitho.maxGpu,
    npuCores: caps.cpu.bestLitho.maxNpu,
    licensingPrice: Math.min(20, caps.cpu.bestLitho.maxRoyalty),
    sellToRivals: true,
  });

  const [osDesign, setOsDesign] = useState({
    name: 'CoreOS',
    version: `${currentEra}.0`,
    features: caps.os.maxFeat,
    security: caps.os.maxSec,
    uiSmooth: caps.os.maxSmooth,
    adDensity: 0,
    supportYears: caps.os.maxSupport,
    monthlyUserFee: 0,
    hasAOD: caps.os.canAOD,
    hasAI: caps.os.canAI,
    hasBloatware: false,
    notchStyle:
      caps.os.notchOptions.filter((n) => n.unlocked).slice(-1)[0]?.id || 'classic_bezel',
  });

  const defaultAudioCat =
    caps.accessory.audioCategories.filter((c) => c.unlocked).slice(-1)[0]?.id ||
    'wired_earphones';

  const [accDesign, setAccDesign] = useState({
    name: 'Sonic Stage I',
    audioCategory: defaultAudioCat as AudioCategory,
    audioModelId:
      defaultAudioCat === 'wired_earphones'
        ? 'we_1_mono_handsfree'
        : defaultAudioCat === 'usb_c_wired'
        ? 'we_8_usbc_active_anc'
        : defaultAudioCat === 'bt_neckband'
        ? 'wb_2_retractable_collar'
        : defaultAudioCat === 'tws_dot'
        ? 'wb_5_isolation_touch_dots'
        : 'wb_4_classic_long_stem',
    color: '#18181b',
    skin: 'gloss',
    driverSize: caps.accessory.maxDriver,
    ancDb: caps.accessory.maxAnc,
    transparency: caps.accessory.canTransparency,
    spatialAudio: caps.accessory.canSpatial,
    codecs: caps.accessory.codecs[caps.accessory.codecs.length - 1] || 'SBC',
    btVersion: caps.accessory.btVer,
    multipoint: caps.accessory.canMultipoint,
    latency: caps.accessory.latency,
    batteryBuds: caps.accessory.maxBudsHours,
    batteryCase: caps.accessory.maxCaseHours,
    wirelessCharging: caps.accessory.canWirelessCharge,
    ipRating: caps.accessory.maxIpRating,
    cableMaterial: (caps.accessory.canSilverCable
      ? 'silver_litz'
      : caps.accessory.canOfcCable
      ? 'ofc_braided'
      : 'tpe') as 'tpe' | 'ofc_braided' | 'silver_litz',
    impedance: 32,
    hasInlineMic: true,
    price: 49,
    lidOpen: true,
    budsEjected: true,
  });

  const [chargerDesign, setChargerDesign] = useState({
    name: 'PowerBrick',
    type: 'Charger',
    color: '#f8fafc',
    formFactor: 'brick',
    wattage: caps.charger.maxWattage,
    ports: caps.charger.maxPorts,
    gan: caps.charger.canGan,
    price: Math.min(29, caps.charger.maxPrice),
  });

  const activeAudioCatMeta = useMemo(
    () =>
      caps.accessory.audioCategories.find((c) => c.id === accDesign.audioCategory) ||
      caps.accessory.audioCategories[0],
    [caps.accessory.audioCategories, accDesign.audioCategory]
  );

  // Automatically clamp/sync any out-of-bounds parameters whenever R&D capabilities change
  useEffect(() => {
    const selectedLitho =
      CPU_LITHO_NODES.find(
        (n) => n.nm === cpuDesign.nm && unlockedTech.includes(n.reqTech)
      ) || caps.cpu.bestLitho;

    setCpuDesign((prev) => ({
      ...prev,
      nm: selectedLitho.nm,
      cores: Math.min(prev.cores, selectedLitho.maxCores),
      speed: Number(Math.min(prev.speed, selectedLitho.maxSpeed).toFixed(1)),
      gpuTier: Math.min(prev.gpuTier, selectedLitho.maxGpu),
      npuCores: Math.min(prev.npuCores, selectedLitho.maxNpu),
      licensingPrice: Math.min(prev.licensingPrice, selectedLitho.maxRoyalty),
    }));

    const validNotches = caps.os.notchOptions.filter((n) => n.unlocked).map((n) => n.id);
    setOsDesign((prev) => ({
      ...prev,
      features: Math.min(prev.features, caps.os.maxFeat),
      security: Math.min(prev.security, caps.os.maxSec),
      uiSmooth: Math.min(prev.uiSmooth, caps.os.maxSmooth),
      supportYears: Math.min(prev.supportYears, caps.os.maxSupport),
      monthlyUserFee: Math.min(prev.monthlyUserFee, caps.os.maxFee),
      adDensity: Math.min(prev.adDensity, caps.os.maxAds),
      hasAOD: caps.os.canAOD ? prev.hasAOD : false,
      hasAI: caps.os.canAI ? prev.hasAI : false,
      hasBloatware: caps.os.canBloatware ? prev.hasBloatware : false,
      notchStyle: validNotches.includes(prev.notchStyle)
        ? prev.notchStyle
        : validNotches[validNotches.length - 1] || 'classic_bezel',
    }));

    const unlockedAudioCats = caps.accessory.audioCategories
      .filter((c) => c.unlocked)
      .map((c) => c.id);

    setAccDesign((prev) => {
      const nextCat = unlockedAudioCats.includes(prev.audioCategory)
        ? prev.audioCategory
        : unlockedAudioCats[unlockedAudioCats.length - 1] || 'wired_earphones';
      const isCans = nextCat === 'wired_headphones';
      const maxDrv = isCans ? caps.accessory.maxCanDriver : caps.accessory.maxDriver;
      const minDrv = isCans ? 30 : 6;
      return {
        ...prev,
        audioCategory: nextCat,
        driverSize: Math.max(minDrv, Math.min(prev.driverSize, maxDrv)),
        ancDb: Math.min(prev.ancDb, caps.accessory.maxAnc),
        transparency: caps.accessory.canTransparency ? prev.transparency : false,
        spatialAudio: caps.accessory.canSpatial ? prev.spatialAudio : false,
        codecs: caps.accessory.codecs.includes(prev.codecs)
          ? prev.codecs
          : caps.accessory.codecs[caps.accessory.codecs.length - 1] || 'SBC',
        btVersion: caps.accessory.btVer,
        multipoint: caps.accessory.canMultipoint ? prev.multipoint : false,
        latency: caps.accessory.latency,
        batteryBuds: Math.min(prev.batteryBuds, caps.accessory.maxBudsHours),
        batteryCase: Math.min(prev.batteryCase, caps.accessory.maxCaseHours),
        wirelessCharging: caps.accessory.canWirelessCharge ? prev.wirelessCharging : false,
        ipRating: Math.min(prev.ipRating, caps.accessory.maxIpRating),
        impedance: Math.min(prev.impedance, caps.accessory.maxImpedance),
      };
    });

    setChargerDesign((prev) => ({
      ...prev,
      wattage: Math.min(prev.wattage, caps.charger.maxWattage),
      ports: Math.min(prev.ports, caps.charger.maxPorts),
      gan: caps.charger.canGan ? prev.gan : false,
      formFactor: caps.charger.forms.includes(prev.formFactor) ? prev.formFactor : 'brick',
      price: Math.min(prev.price, caps.charger.maxPrice),
    }));
  }, [caps, unlockedTech]);

  // 1-Click Sync to Highest Unlocked R&D Ceiling for the active tab
  const syncToRDCeiling = () => {
    if (activeTab === 'CPU') {
      const top = caps.cpu.bestLitho;
      setCpuDesign((prev) => ({
        ...prev,
        nm: top.nm,
        cores: top.maxCores,
        speed: top.maxSpeed,
        gpuTier: top.maxGpu,
        npuCores: top.maxNpu,
      }));
    } else if (activeTab === 'OS') {
      const bestNotch =
        caps.os.notchOptions.filter((n) => n.unlocked).slice(-1)[0]?.id || 'classic_bezel';
      setOsDesign((prev) => ({
        ...prev,
        version: `${currentEra}.0`,
        features: caps.os.maxFeat,
        security: caps.os.maxSec,
        uiSmooth: caps.os.maxSmooth,
        supportYears: caps.os.maxSupport,
        hasAOD: caps.os.canAOD,
        hasAI: caps.os.canAI,
        notchStyle: bestNotch,
      }));
    } else if (activeTab === 'ACCESSORY') {
      const topAudioCat =
        caps.accessory.audioCategories.filter((c) => c.unlocked).slice(-1)[0]?.id ||
        'wired_earphones';
      const isCans = topAudioCat === 'wired_headphones';
      setAccDesign((prev) => ({
        ...prev,
        audioCategory: topAudioCat,
        driverSize: isCans ? caps.accessory.maxCanDriver : caps.accessory.maxDriver,
        ancDb: caps.accessory.maxAnc,
        transparency: caps.accessory.canTransparency,
        spatialAudio: caps.accessory.canSpatial,
        codecs: caps.accessory.codecs[caps.accessory.codecs.length - 1] || 'SBC',
        btVersion: caps.accessory.btVer,
        multipoint: caps.accessory.canMultipoint,
        latency: caps.accessory.latency,
        batteryBuds: caps.accessory.maxBudsHours,
        batteryCase: caps.accessory.maxCaseHours,
        wirelessCharging: caps.accessory.canWirelessCharge,
        ipRating: caps.accessory.maxIpRating,
        cableMaterial: caps.accessory.canSilverCable
          ? 'silver_litz'
          : caps.accessory.canOfcCable
          ? 'ofc_braided'
          : 'tpe',
        impedance: caps.accessory.maxImpedance,
      }));
    } else if (activeTab === 'CHARGER') {
      setChargerDesign((prev) => ({
        ...prev,
        wattage: caps.charger.maxWattage,
        ports: caps.charger.maxPorts,
        gan: caps.charger.canGan,
        formFactor: caps.charger.forms[caps.charger.forms.length - 1] || 'brick',
      }));
    }
  };

  // Active Lithography Node Spec for selected CPU nm
  const activeLithoSpec = useMemo(
    () => CPU_LITHO_NODES.find((n) => n.nm === cpuDesign.nm) || caps.cpu.bestLitho,
    [cpuDesign.nm, caps.cpu.bestLitho]
  );

  // Active R&D Foundation & Next R&D Target Banner Data
  const divisionRDStatus = useMemo(() => {
    if (activeTab === 'CPU') {
      const currentTech = findTechNode(activeLithoSpec.reqTech);
      const nextTech = findTechNode(caps.cpu.nextLitho?.reqTech || null);
      return {
        branch: 'CPU & Silicon Lithography',
        activeNodeName: currentTech?.name || '180nm ARM9 Baseband',
        activeEraTier: currentTech?.tier || 1,
        nextNode: nextTech,
        summary: `Max ${activeLithoSpec.nm}nm • ${activeLithoSpec.maxCores}C • ${activeLithoSpec.maxSpeed}GHz • ${activeLithoSpec.maxNpu} TOPS`,
      };
    }
    if (activeTab === 'OS') {
      const currentTech = findTechNode(caps.os.id);
      const nextTech = findTechNode(caps.os.nextSwId);
      return {
        branch: 'Software Kernel & Display UX',
        activeNodeName: currentTech?.name || 'Monochrome RTOS',
        activeEraTier: currentTech?.tier || 1,
        nextNode: nextTech,
        summary: `Kernel ${caps.os.maxFeat}/10 • Sec ${caps.os.maxSec}/10 • ${caps.os.maxSupport}Yr Support`,
      };
    }
    if (activeTab === 'ACCESSORY') {
      const currentTech = findTechNode(caps.accessory.id);
      const nextTech = findTechNode(caps.accessory.nextAudId);
      const unlockedCatNames = caps.accessory.audioCategories
        .filter((c) => c.unlocked)
        .map((c) => c.shortLabel)
        .join(', ');
      return {
        branch: 'Wired & Wireless Audio Ecosystem',
        activeNodeName: currentTech?.name || 'Piezo Buzzer & 3.5mm Wired Buds',
        activeEraTier: currentTech?.tier || 1,
        nextNode: nextTech,
        summary: `Unlocked: ${unlockedCatNames} • Max ${caps.accessory.maxAnc}dB ANC`,
      };
    }
    const currentTech = findTechNode(caps.charger.id);
    const nextTech = findTechNode(caps.charger.nextChgId);
    return {
      branch: 'Power Electronics & GaN Charging',
      activeNodeName: currentTech?.name || '900mAh Removable NiMH',
      activeEraTier: currentTech?.tier || 1,
      nextNode: nextTech,
      summary: `Max ${caps.charger.maxWattage}W • ${caps.charger.maxPorts} Port(s) • ${
        caps.charger.canGan ? 'GaN II Unlocked' : 'Silicon Rectifier'
      }`,
    };
  }, [activeTab, activeLithoSpec, caps]);

  const [rotation, setRotation] = useState({ x: -18, y: 28 });
  const [isDragging, setIsDragging] = useState(false);
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });

  const dragStart = useRef({ x: 0, y: 0 });
  const lastRotation = useRef({ x: -18, y: 28 });

  useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (h < 560) setScale(0.75);
      else if (w < 768) setScale(0.85);
      else setScale(1);
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // ============================================================================
  // ERA-ACCURATE & R&D-INTERCONNECTED ENGINEERING FORMULAS
  // ============================================================================
  const bomDiscountMult = caps.hasTitaniumDiscount ? 0.92 : 1.0;

  const lithoPerfBase = useMemo(() => {
    const map: Record<number, number> = {
      180: 14,
      90: 26,
      45: 42,
      28: 62,
      14: 90,
      7: 122,
      5: 162,
      3: 205,
      2: 255,
    };
    return map[cpuDesign.nm] || 20;
  }, [cpuDesign.nm]);

  const thermalBonusPts =
    (caps.cpu.hasVaporChamber ? 12 : 0) + (caps.cpu.hasCryoMatrix ? 28 : 0);

  const cpuScore = Math.max(
    14,
    Math.round(
      lithoPerfBase +
        cpuDesign.cores * 8 +
        cpuDesign.speed * 18 +
        cpuDesign.gpuTier * 14 +
        cpuDesign.npuCores * 1.5 +
        thermalBonusPts
    )
  );

  const cpuUnitCost = Math.max(
    8,
    Math.round(
      (10 +
        (180 / Math.max(2, cpuDesign.nm)) * 0.85 +
        cpuDesign.cores * 3.2 +
        cpuDesign.gpuTier * 5 +
        cpuDesign.npuCores * 0.45) *
        bomDiscountMult
    )
  );

  const thermalCostDiscount =
    1 - (caps.cpu.hasVaporChamber ? 0.08 : 0) - (caps.cpu.hasCryoMatrix ? 0.12 : 0);
  const cpuCost = Math.round(
    (35000 + activeLithoSpec.era * 45000 + cpuUnitCost * 1800) * thermalCostDiscount
  );
  const cpuRevenue = cpuDesign.sellToRivals
    ? Math.round(cpuScore * 380 + cpuDesign.licensingPrice * 1600)
    : 0;
  const waferYield = Math.min(
    99.4,
    Math.max(
      74,
      86 +
        (cpuDesign.nm >= 28 ? 8 : cpuDesign.nm >= 7 ? 4 : 0) +
        (caps.cpu.hasVaporChamber ? 4 : 0) +
        (caps.cpu.hasCryoMatrix ? 5 : 0)
    )
  );

  const osAppeal = Math.max(
    10,
    Math.min(
      100,
      Math.round(
        18 +
          osDesign.features * 3.8 +
          osDesign.security * 2.4 +
          osDesign.uiSmooth * 2.6 -
          osDesign.adDensity * 10 +
          (osDesign.hasAOD ? 6 : 0) +
          (osDesign.hasAI ? 12 : 0) +
          (caps.os.hasFoldableUx ? 5 : 0) +
          (caps.os.hasMicroLedHdr ? 8 : 0) -
          (osDesign.hasBloatware ? 9 : 0)
      )
    )
  );
  const osPerf = Math.max(
    10,
    Math.round(
      osDesign.uiSmooth * 6 +
        osDesign.features * 3 +
        (osDesign.hasAI ? 14 : 0) -
        osDesign.adDensity * 4
    )
  );
  const aodDrain = osDesign.hasAOD ? (caps.os.hasLtpoAod ? -2 : -5) : 0;
  const osBatteryImpact = aodDrain + (osDesign.hasAI ? -4 : 0) + (osDesign.uiSmooth >= 8 ? 4 : 0);
  const osDevCost = 18000 + divisionRDStatus.activeEraTier * 16000 + osDesign.features * 3500;
  const osRevenue =
    Math.round(osDesign.monthlyUserFee * 32000) +
    osDesign.adDensity * 55000 +
    (osDesign.hasBloatware ? 35000 : 0);

  // Wired vs Wireless Audio Unit Cost & Acoustic Appeal
  const isWirelessAudio = activeAudioCatMeta.isWireless;
  const isOverEarCans = activeAudioCatMeta.isOverEar;

  const cableCostBonus =
    accDesign.cableMaterial === 'silver_litz'
      ? 8
      : accDesign.cableMaterial === 'ofc_braided'
      ? 4
      : 1;

  const accUnitCost = Math.max(
    4,
    Math.round(
      ((isOverEarCans ? 14 : isWirelessAudio ? 10 : 4) +
        (isOverEarCans
          ? Math.max(0, accDesign.driverSize - 30) * 0.8
          : Math.max(0, accDesign.driverSize - 6) * 1.5) +
        (accDesign.ancDb / 5) * 2.2 +
        (isWirelessAudio
          ? (accDesign.transparency ? 3 : 0) +
            (accDesign.spatialAudio ? 6 : 0) +
            (accDesign.codecs === 'LDAC' ? 5 : accDesign.codecs === 'APTX' ? 3 : 1) +
            (accDesign.multipoint ? 2 : 0) +
            (accDesign.wirelessCharging ? 4 : 0)
          : cableCostBonus +
            (accDesign.hasInlineMic ? 2 : 0) +
            (accDesign.audioCategory === 'usb_c_wired' ? 3 : 0)) +
        Math.max(0, accDesign.ipRating - 2) * 1.2) *
        bomDiscountMult
    )
  );
  const accDevCost = 14000 + divisionRDStatus.activeEraTier * 11000 + accUnitCost * 600;
  const accProfit = accDesign.price - accUnitCost;
  const accAppeal = Math.min(
    100,
    Math.max(
      10,
      Math.round(
        (isOverEarCans ? 20 : isWirelessAudio ? 16 : 10) +
          accDesign.ancDb * 0.75 +
          (isOverEarCans
            ? (accDesign.driverSize - 28) * 0.8
            : (accDesign.driverSize - 6) * 1.8) +
          (isWirelessAudio
            ? accDesign.batteryBuds * 1.6 +
              (accDesign.codecs === 'LDAC'
                ? 14
                : accDesign.codecs === 'APTX'
                ? 9
                : accDesign.codecs === 'AAC'
                ? 5
                : 2) +
              (accDesign.spatialAudio ? 10 : 0) +
              (accDesign.transparency ? 5 : 0) +
              (accDesign.wirelessCharging ? 5 : 0)
            : (accDesign.cableMaterial === 'silver_litz'
                ? 14
                : accDesign.cableMaterial === 'ofc_braided'
                ? 8
                : 2) +
              (accDesign.impedance >= 64 ? 8 : 3) +
              (accDesign.hasInlineMic ? 4 : 0)) +
          accDesign.ipRating * 1.8
      )
    )
  );

  const chargerUnitCost = Math.max(
    4,
    Math.round(
      (4 +
        chargerDesign.wattage * 0.12 +
        chargerDesign.ports * 2.2 +
        (chargerDesign.gan ? 6 : 0) +
        (chargerDesign.formFactor === 'slim' ? 3 : 1)) *
        bomDiscountMult
    )
  );
  const chargerDevCost = 12000 + divisionRDStatus.activeEraTier * 8000 + chargerUnitCost * 450;
  const chargerProfit = chargerDesign.price - chargerUnitCost;
  const chargerAppeal = Math.min(
    100,
    Math.max(
      10,
      Math.round(
        15 +
          chargerDesign.wattage * 0.26 +
          chargerDesign.ports * 6 +
          (chargerDesign.gan ? 16 : 0) +
          (chargerDesign.formFactor === 'slim' ? 5 : 0)
      )
    )
  );

  const currentDevCost =
    activeTab === 'CPU'
      ? cpuCost
      : activeTab === 'OS'
      ? osDevCost
      : activeTab === 'ACCESSORY'
      ? accDevCost
      : chargerDevCost;

  const currentUnitCost =
    activeTab === 'CPU'
      ? cpuUnitCost
      : activeTab === 'OS'
      ? 0
      : activeTab === 'ACCESSORY'
      ? accUnitCost
      : chargerUnitCost;

  const rpReward = useMemo(() => {
    const tierBase = divisionRDStatus.activeEraTier * 6;
    if (activeTab === 'CPU') return tierBase + Math.round(cpuScore / 18);
    if (activeTab === 'OS') return tierBase + Math.round(osAppeal / 8);
    if (activeTab === 'ACCESSORY') return tierBase + Math.round(accAppeal / 9);
    return tierBase + Math.round(chargerAppeal / 10);
  }, [activeTab, divisionRDStatus.activeEraTier, cpuScore, osAppeal, accAppeal, chargerAppeal]);

  const currentCodename =
    activeTab === 'CPU'
      ? cpuDesign.name
      : activeTab === 'OS'
      ? osDesign.name
      : activeTab === 'ACCESSORY'
      ? accDesign.name
      : chargerDesign.name;

  const setCurrentCodename = (name: string) => {
    if (activeTab === 'CPU') setCpuDesign({ ...cpuDesign, name });
    else if (activeTab === 'OS') setOsDesign({ ...osDesign, name });
    else if (activeTab === 'ACCESSORY') setAccDesign({ ...accDesign, name });
    else setChargerDesign({ ...chargerDesign, name });
  };

  const handleLaunch = (equipInPhone = false) => {
    if (money < currentDevCost) return;
    onSpend(currentDevCost);
    if (onEarnRP) onEarnRP(rpReward);

    if (activeTab === 'CPU') {
      onAddCPU(
        {
          id: `cpu_${Date.now()}`,
          name: cpuDesign.name,
          cores: cpuDesign.cores,
          nm: cpuDesign.nm,
          speed: cpuDesign.speed,
          power: 35 + cpuDesign.gpuTier * 10,
          productionCost: cpuUnitCost,
          score: cpuScore,
          revenue: cpuRevenue,
          licensingPrice: cpuDesign.licensingPrice,
          sellToRivals: cpuDesign.sellToRivals,
          weeklyUnits: 0,
          totalSold: 0,
          totalRevenue: 0,
          year: currentYear,
          era: currentEra,
          baseTechId: activeLithoSpec.reqTech,
          rpEarned: rpReward,
          skin: cpuDesign.skin,
          gpuTier: cpuDesign.gpuTier,
          npuCores: cpuDesign.npuCores,
        },
        equipInPhone
      );
    } else if (activeTab === 'OS') {
      onAddOS(
        {
          id: `os_${Date.now()}`,
          name: osDesign.name,
          version: osDesign.version,
          features: osDesign.features,
          security: osDesign.security,
          uiSmooth: osDesign.uiSmooth,
          appeal: osAppeal,
          performance: osPerf,
          productionCost: 0,
          revenue: osRevenue,
          weeklyUnits: 0,
          totalSold: 0,
          totalRevenue: 0,
          year: currentYear,
          era: currentEra,
          baseTechId: caps.os.id,
          rpEarned: rpReward,
          batteryImpact: osBatteryImpact,
          hasAOD: osDesign.hasAOD,
          hasAI: osDesign.hasAI,
          hasBloatware: osDesign.hasBloatware,
          notchStyle: osDesign.notchStyle,
        },
        equipInPhone
      );
    } else if (activeTab === 'ACCESSORY') {
      const mappedType =
        accDesign.audioCategory === 'wired_headphones'
          ? 'Headphones'
          : accDesign.audioCategory === 'wired_earphones' ||
            accDesign.audioCategory === 'usb_c_wired'
          ? 'WiredEarphones'
          : accDesign.audioCategory === 'bt_neckband'
          ? 'Neckband'
          : 'Earbuds';

      onAddAccessory(
        {
          id: `acc_${Date.now()}`,
          name: accDesign.name,
          type: mappedType,
          audioCategory: accDesign.audioCategory,
          audioModelId: accDesign.audioModelId,
          connector: activeAudioCatMeta.connector,
          cableMaterial: accDesign.cableMaterial,
          impedance: accDesign.impedance,
          hasInlineMic: accDesign.hasInlineMic,
          cost: accUnitCost,
          price: accDesign.price,
          appeal: accAppeal,
          compatibility: ['all'],
          color: accDesign.color,
          skin: accDesign.skin,
          shape: accDesign.audioCategory,
          ancDb: accDesign.ancDb,
          driverSize: accDesign.driverSize,
          batteryBuds: isWirelessAudio ? accDesign.batteryBuds : 0,
          codecs: isWirelessAudio ? accDesign.codecs : 'Lossless Analog/PCM',
          spatialAudio: accDesign.spatialAudio,
          btVersion: isWirelessAudio ? accDesign.btVersion : activeAudioCatMeta.connector.toUpperCase(),
          weeklyUnits: 0,
          weeklyRevenue: 0,
          weeklyProfit: 0,
          totalSold: 0,
          totalRevenue: 0,
          totalProfit: 0,
          year: currentYear,
          era: currentEra,
          baseTechId: caps.accessory.id,
          rpEarned: rpReward,
        },
        equipInPhone
      );
    } else if (activeTab === 'CHARGER') {
      onAddAccessory(
        {
          id: `chg_${Date.now()}`,
          name: chargerDesign.name,
          type: 'Charger',
          cost: chargerUnitCost,
          price: chargerDesign.price,
          appeal: chargerAppeal,
          compatibility: ['all'],
          color: chargerDesign.color,
          shape: chargerDesign.formFactor,
          wattage: chargerDesign.wattage,
          ports: chargerDesign.ports,
          gan: chargerDesign.gan,
          weeklyUnits: 0,
          weeklyRevenue: 0,
          weeklyProfit: 0,
          totalSold: 0,
          totalRevenue: 0,
          totalProfit: 0,
          year: currentYear,
          era: currentEra,
          baseTechId: caps.charger.id,
          rpEarned: rpReward,
        },
        equipInPhone
      );
    }
  };

  const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDragging(true);
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    dragStart.current = { x: clientX, y: clientY };
    lastRotation.current = { ...rotation };
  };

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    setGlare({ x: (x / rect.width) * 100, y: (y / rect.height) * 100, opacity: 1 });

    if (!isDragging) return;
    const deltaX = clientX - dragStart.current.x;
    const deltaY = clientY - dragStart.current.y;
    setRotation({
      x: Math.max(-65, Math.min(65, lastRotation.current.x - deltaY * 0.5)),
      y: lastRotation.current.y + deltaX * 0.55,
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  // ============================================================================
  // 3D MODEL 1: ERA-ACCURATE SILICON PROCESSOR PACKAGE & DIE (Chip3D)
  // ============================================================================
  const renderChip3D = () => {
    const skin = CHIP_SKINS[cpuDesign.skin] || CHIP_SKINS.gold;
    const chipEra = activeLithoSpec.era || currentEra;
    const pcbBgClass =
      chipEra === 1
        ? 'bg-[#2a1b2e] border-amber-400/50'
        : chipEra === 2
        ? 'bg-[#063b21] border-emerald-400/35'
        : skin.pcb;

    return (
      <div
        className="relative w-64 h-64 select-none"
        style={{
          transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Volumetric 3D Fiberglass / Ceramic Substrate Stack (-6px to +6px) */}
        {[-6, -4, -2, 0, 2, 4, 6].map((z, idx) => (
          <div
            key={`pcb-slice-${z}`}
            className={`absolute inset-0 ${pcbBgClass} rounded-xl border pointer-events-none`}
            style={{
              transform: `translateZ(${z}px)`,
              filter: `brightness(${0.68 + idx * 0.05})`,
            }}
          />
        ))}

        {/* ERA I (180nm-130nm): Gull-Wing Leaded QFP Pins along all 4 perimeter sides */}
        {chipEra === 1 && (
          <>
            {[16, 28, 40, 52, 64, 76, 84].map((pos) => (
              <React.Fragment key={pos}>
                {[-1, 1, 3].map((pz) => (
                  <React.Fragment key={pz}>
                    <div
                      className="absolute -top-3 w-2 h-3 bg-gradient-to-b from-amber-200 to-amber-500 border border-amber-700"
                      style={{ left: `${pos}%`, transform: `translateZ(${pz}px)` }}
                    />
                    <div
                      className="absolute -bottom-3 w-2 h-3 bg-gradient-to-t from-amber-200 to-amber-500 border border-amber-700"
                      style={{ left: `${pos}%`, transform: `translateZ(${pz}px)` }}
                    />
                    <div
                      className="absolute -left-3 w-3 h-2 bg-gradient-to-r from-amber-200 to-amber-500 border border-amber-700"
                      style={{ top: `${pos}%`, transform: `translateZ(${pz}px)` }}
                    />
                    <div
                      className="absolute -right-3 w-3 h-2 bg-gradient-to-l from-amber-200 to-amber-500 border border-amber-700"
                      style={{ top: `${pos}%`, transform: `translateZ(${pz}px)` }}
                    />
                  </React.Fragment>
                ))}
              </React.Fragment>
            ))}
          </>
        )}

        {/* Top Substrate Face */}
        <div
          className={`absolute inset-0 ${pcbBgClass} rounded-xl border shadow-2xl`}
          style={{
            transform: 'translateZ(6.5px)',
            transformStyle: 'preserve-3d',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
        >
          {/* Lithographic Wafer & Trace Grid */}
          <div
            className="absolute inset-0 rounded-xl opacity-25 pointer-events-none"
            style={{
              backgroundImage:
                'linear-gradient(rgba(52,211,153,0.28) 1px, transparent 1px), linear-gradient(90deg, rgba(52,211,153,0.28) 1px, transparent 1px)',
              backgroundSize: chipEra <= 2 ? '18px 18px' : '10px 10px',
            }}
          />

          {/* Corner Pin-1 Fiduciary Markers */}
          <div className="absolute top-2 left-2 w-3.5 h-3.5 border-t-2 border-l-2 border-amber-400/90" />
          <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-black/50 border border-white/10 text-[7px] font-mono text-amber-300 font-bold">
            ERA {chipEra} • {activeLithoSpec.nm}NM
          </div>
          <div className="absolute bottom-2 left-2 w-2 h-2 rounded-full bg-amber-400/60" />
          <div className="absolute bottom-2 right-2 w-2 h-2 rounded-full bg-amber-400/60" />

          {/* Perimeter SMD Decoupling Capacitors */}
          {[22, 40, 58, 76].map((pos, idx) => (
            <React.Fragment key={idx}>
              <div
                className="absolute top-2.5 w-3 h-1.5 bg-amber-200/85 border border-amber-600/60 rounded-[1px]"
                style={{ left: `${pos}%`, transform: 'translateZ(2px)' }}
              />
              <div
                className="absolute bottom-2.5 w-3 h-1.5 bg-amber-200/85 border border-amber-600/60 rounded-[1px]"
                style={{ left: `${pos}%`, transform: 'translateZ(2px)' }}
              />
              <div
                className="absolute left-2.5 w-1.5 h-3 bg-amber-200/85 border border-amber-600/60 rounded-[1px]"
                style={{ top: `${pos}%`, transform: 'translateZ(2px)' }}
              />
              <div
                className="absolute right-2.5 w-1.5 h-3 bg-amber-200/85 border border-amber-600/60 rounded-[1px]"
                style={{ top: `${pos}%`, transform: 'translateZ(2px)' }}
              />
            </React.Fragment>
          ))}

          {/* Volumetric 3D Silicon Interposer & Heatspreader Base Stack (2px to 10px) */}
          {[2, 4, 6, 8, 10].map((iz, iIdx) => (
            <div
              key={`ihs-slice-${iz}`}
              className={`absolute ${
                iz <= 4 ? 'inset-6 bg-slate-950 border-white/15' : `inset-8 ${skin.bg} ${skin.border}`
              } rounded-lg border pointer-events-none`}
              style={{
                transform: `translateZ(${iz}px)`,
                filter: `brightness(${0.72 + iIdx * 0.06})`,
              }}
            />
          ))}

          {/* ERA-SPECIFIC DIE / IHS ARCHITECTURE */}
          {chipEra === 2 ? (
            /* ERA II (90nm-65nm): Dual-Die OMAP App Processor + Discrete 3G RF Baseband */
            <div
              className="absolute inset-8 flex flex-col gap-2"
              style={{
                transform: 'translateZ(11.5px)',
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
            >
              <div
                className={`flex-1 ${skin.bg} rounded-lg border-2 ${skin.border} p-2 flex flex-col items-center justify-center shadow-lg ${skin.text}`}
              >
                <div className="text-[8px] font-mono font-bold uppercase opacity-75">
                  OMAP APPLICATION DIE
                </div>
                <div className="text-sm font-black uppercase tracking-tight">{cpuDesign.name}</div>
                <div className="text-[8px] font-mono font-bold">
                  {activeLithoSpec.nm}nm • {cpuDesign.speed}GHz
                </div>
              </div>
              <div className="h-14 bg-zinc-900 rounded-lg border border-sky-400/40 p-1.5 flex items-center justify-between px-3 shadow-md">
                <div>
                  <div className="text-[7px] font-mono text-sky-400 font-bold uppercase">
                    COMPANION RF DIE
                  </div>
                  <div className="text-[9px] font-mono font-bold text-white">
                    3G UMTS + {cpuDesign.gpuTier}G GFX
                  </div>
                </div>
                <CircuitBoard size={16} className="text-sky-400" />
              </div>
            </div>
          ) : chipEra === 6 ? (
            /* ERA VI (3nm-2nm): 3D CoWoS Multi-Chiplet GAA Tile Architecture */
            <div
              className="absolute inset-7 bg-slate-950/90 rounded-lg border-2 border-cyan-400/50 p-2 flex flex-col justify-between shadow-[0_0_25px_rgba(34,211,238,0.3)] overflow-hidden"
              style={{
                transform: 'translateZ(11.5px)',
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
            >
              <div className="grid grid-cols-2 gap-1.5 flex-1">
                <div
                  className={`${skin.bg} ${skin.text} rounded border ${skin.border} p-1.5 flex flex-col justify-between`}
                >
                  <span className="text-[7px] font-mono font-bold uppercase opacity-80">
                    GAA COMPUTE TILE
                  </span>
                  <span className="text-xs font-black font-mono">{cpuDesign.cores}C CPU</span>
                  <span className="text-[7px] font-mono font-bold">{cpuDesign.speed}GHz</span>
                </div>
                <div className="bg-gradient-to-br from-indigo-950 via-purple-900 to-slate-900 text-indigo-200 rounded border border-indigo-400/50 p-1.5 flex flex-col justify-between">
                  <span className="text-[7px] font-mono font-bold uppercase text-indigo-300">
                    NEURAL NPU TILE
                  </span>
                  <span className="text-xs font-black font-mono text-amber-300">
                    {cpuDesign.npuCores} TOPS
                  </span>
                  <span className="text-[7px] font-mono">INT4 / FP8 AI</span>
                </div>
                <div className="bg-gradient-to-br from-emerald-950 via-teal-900 to-slate-900 text-emerald-200 rounded border border-emerald-400/50 p-1.5 flex flex-col justify-between">
                  <span className="text-[7px] font-mono font-bold uppercase text-emerald-300">
                    RAY-TRACE GPU
                  </span>
                  <span className="text-xs font-black font-mono">Tier {cpuDesign.gpuTier}G</span>
                  <span className="text-[7px] font-mono">HW Mesh Shaders</span>
                </div>
                <div className="bg-slate-900 text-slate-200 rounded border border-white/20 p-1.5 flex flex-col justify-between">
                  <span className="text-[7px] font-mono font-bold uppercase text-sky-300">
                    3D CoWoS I/O
                  </span>
                  <span className="text-[10px] font-black uppercase truncate">{cpuDesign.name}</span>
                  <span className="text-[7px] font-mono text-amber-300">
                    {activeLithoSpec.nm}nm GAA
                  </span>
                </div>
              </div>
            </div>
          ) : (
            /* ERA I, III, IV, V: Classic IHS / FinFET / EUV Package with Era Badge */
            <div
              className={`absolute inset-8 ${skin.bg} rounded-lg border-2 ${skin.border} ${
                skin.shine || ''
              } flex flex-col items-center justify-center shadow-[0_12px_24px_rgba(0,0,0,0.65)] overflow-hidden`}
              style={{
                transform: 'translateZ(11.5px)',
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
            >
              {/* Die Core Grid Overlay for Era IV-V FinFET/EUV */}
              {chipEra >= 4 && (
                <div className="absolute inset-2 grid grid-cols-4 gap-1 opacity-20 pointer-events-none">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="border border-current rounded-[2px]" />
                  ))}
                </div>
              )}

              {/* Subtle Iridescent Wafer Diffraction Shimmer */}
              <div
                aria-hidden="true"
                className="animate-wafer-shimmer absolute inset-0 pointer-events-none opacity-25 mix-blend-screen"
                style={{
                  backgroundImage:
                    'linear-gradient(115deg, transparent 0%, rgba(56,189,248,0.5) 28%, rgba(167,139,250,0.45) 50%, rgba(52,211,153,0.4) 72%, transparent 100%)',
                }}
              />

              <div
                className={`${skin.text} relative z-10 flex flex-col items-center text-center px-2`}
              >
                <Cpu size={36} strokeWidth={1.6} className="mb-1" />
                <div className="text-base font-extrabold tracking-tight uppercase leading-none">
                  {cpuDesign.name}
                </div>
                <div className="text-[8px] font-mono font-bold uppercase tracking-widest opacity-85 mt-1">
                  {activeLithoSpec.label} • {cpuDesign.speed}GHZ
                </div>
                <div className="flex gap-2 mt-2 pt-1.5 border-t border-current/25 text-[8px] font-mono font-bold">
                  <span>{cpuDesign.cores}C CPU</span>
                  <span>{cpuDesign.gpuTier}G GPU</span>
                  {cpuDesign.npuCores > 0 && <span>{cpuDesign.npuCores}T NPU</span>}
                </div>
                <div className="text-[7px] font-mono uppercase opacity-75 mt-1">
                  {chipEra === 1
                    ? 'CERAMIC PGA • ERA I'
                    : chipEra === 3
                    ? 'POP DUAL-CORE • ERA III'
                    : chipEra === 4
                    ? '64-BIT FINFET • ERA IV'
                    : 'EUV NPU DIE • ERA V'}
                </div>
              </div>

              <div
                className="absolute inset-0 pointer-events-none mix-blend-overlay"
                style={{
                  background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.8) 0%, transparent 55%)`,
                  opacity: glare.opacity,
                }}
              />
            </div>
          )}
        </div>

        {/* Backside Gold BGA / PGA Pin Array */}
        <div
          className={`absolute inset-0 ${pcbBgClass} rounded-xl border border-amber-500/35 p-4 flex items-center justify-center`}
          style={{
            transform: 'translateZ(-6.5px) rotateY(180deg)',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
        >
          <div
            className="w-full h-full rounded-lg border border-amber-400/25 flex items-center justify-center"
            style={{
              backgroundImage: 'radial-gradient(#f59e0b 1.75px, transparent 1.75px)',
              backgroundSize: chipEra <= 2 ? '14px 14px' : '8px 8px',
            }}
          >
            <div className="w-20 h-20 rounded bg-slate-950/90 border border-amber-400/40 p-2 grid grid-cols-4 gap-1 place-items-center">
              {Array.from({ length: 16 }).map((_, i) => (
                <div
                  key={i}
                  className="w-2.5 h-1.5 bg-amber-300/90 border border-amber-600 rounded-[1px]"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ============================================================================
  // 3D MODEL 2: REAL THREE.JS WEBGL 3D AUDIO ECOSYSTEM (Accessory3D)
  // ============================================================================
  const renderAccessory3D = () => (
    <AudioThreeViewport accDesign={accDesign} rotation={rotation} scale={scale} />
  );

  const _legacyRenderAccessory3D = () => {
    const isLightShell =
      accDesign.color === '#f8fafc' ||
      accDesign.color === '#cbd5e1' ||
      accDesign.color === '#d6b899' ||
      accDesign.color === '#eab308';
    const textColor = isLightShell ? 'text-zinc-900' : 'text-zinc-100';
    const cableColor =
      accDesign.cableMaterial === 'silver_litz'
        ? '#e2e8f0'
        : accDesign.cableMaterial === 'ofc_braided'
        ? '#d97706'
        : '#52525b';

    // Helper: 3D Multi-Layered Angled Acoustic Nozzle & Translucent Silicone / Memory-Foam Eartip
    const render3DSiliconeNozzle = (
      isLeft: boolean,
      mode: 'silicone' | 'foam_tip' | 'double_flange' | 'none' = 'silicone'
    ) => {
      if (mode === 'none') return null;
      const isMemoryFoam = mode === 'foam_tip';
      const isDoubleFlange = mode === 'double_flange';
      return (
        <div
          className={`absolute top-2 ${
            isLeft ? '-right-3.5' : '-left-3.5'
          } w-6 h-6 pointer-events-none`}
          style={{
            transform: `translateZ(0px) rotateZ(${isLeft ? 22 : -22}deg)`,
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Metallic Acoustic Sound Bore Nozzle */}
          <div
            className={`absolute top-1.5 ${
              isLeft ? 'left-0' : 'right-0'
            } w-3.5 h-3 rounded-sm border border-white/25`}
            style={{
              background: 'linear-gradient(180deg, #d4d4d8 0%, #52525b 100%)',
              transform: 'translateZ(0px)',
            }}
          />
          {/* 5-Layer Volumetric Silicone / Memory Foam Umbrella Tip */}
          {[-2.5, -1.2, 0, 1.2, 2.5].map((z, idx) => (
            <div
              key={z}
              className={`absolute inset-y-0.5 ${
                isLeft ? 'right-0' : 'left-0'
              } ${isDoubleFlange ? 'w-5.5' : 'w-4.5'} h-5 ${
                isMemoryFoam ? 'rounded-md' : 'rounded-full'
              } border border-white/20 flex items-center justify-center`}
              style={{
                width: isDoubleFlange ? '20px' : '18px',
                background: isMemoryFoam
                  ? '#18181b'
                  : idx === 4
                  ? 'radial-gradient(circle at 35% 30%, rgba(255,255,255,0.5), rgba(39,39,42,0.92) 72%)'
                  : 'rgba(24,24,27,0.9)',
                transform: `translateZ(${z}px) scale(${idx === 2 ? 1 : 0.88})`,
                boxShadow: idx === 2 ? '0 3px 8px rgba(0,0,0,0.75)' : undefined,
              }}
            >
              {idx === 4 && (
                <div
                  className="w-2 h-3 rounded-full bg-black border border-sky-400/50"
                  style={{
                    backgroundImage:
                      'radial-gradient(rgba(255,255,255,0.4) 0.5px, transparent 0.5px)',
                    backgroundSize: '2px 2px',
                  }}
                />
              )}
            </div>
          ))}
        </div>
      );
    };

    // Helper: 3D Stepped Termination Plug (3.5mm Gold TRRS / 2.5mm Mono / USB-C Hi-Res DAC)
    const render3DTerminationPlug = (connectorLabel: string, isUsbC: boolean) => (
      <div
        className="absolute bottom-1 left-1/2 -translate-x-1/2 flex items-center z-20"
        style={{ transform: 'translateX(-50%) translateZ(8px)', transformStyle: 'preserve-3d' }}
      >
        {/* Flexible Strain Relief Boot */}
        <div className="w-3 h-2 bg-zinc-800 rounded-l-sm border-y border-l border-white/20" />
        {/* Knurled CNC Barrel Shell */}
        <div
          className="px-2.5 py-1 bg-zinc-900 border border-white/25 rounded-sm shadow-xl flex items-center gap-1.5"
          style={{
            backgroundImage:
              'linear-gradient(180deg, rgba(255,255,255,0.2) 0%, transparent 50%, rgba(0,0,0,0.55) 100%)',
          }}
        >
          <div className="w-1.5 h-1.5 rounded-full bg-sky-400 shadow-[0_0_5px_#38bdf8]" />
          <span className="text-[7px] font-mono font-bold text-sky-300 tracking-wider uppercase whitespace-nowrap">
            {connectorLabel}
          </span>
        </div>
        {/* Connector Tip */}
        {isUsbC ? (
          <div
            className="w-4 h-2.5 rounded-r-sm border border-zinc-300 flex items-center justify-center shadow"
            style={{
              background: 'linear-gradient(180deg, #f4f4f5 0%, #71717a 100%)',
            }}
          >
            <div className="w-2.5 h-0.5 bg-zinc-950 rounded-full" />
          </div>
        ) : (
          <div
            className="w-7 h-2 rounded-r-full border-y flex items-center justify-evenly shadow"
            style={{
              background: 'linear-gradient(180deg, #fde047 0%, #ca8a04 55%, #854d0e 100%)',
              borderColor: '#a16207',
            }}
          >
            <div className="w-[1.5px] h-full bg-zinc-950" />
            <div className="w-[1.5px] h-full bg-zinc-950" />
            <div className="w-[1.5px] h-full bg-zinc-950" />
          </div>
        )}
      </div>
    );

    // ------------------------------------------------------------------------
    // 2A: OVER-EAR STUDIO HEADPHONES (Era II+ 3.5mm Hi-Fi Cans)
    // ------------------------------------------------------------------------
    if (accDesign.audioCategory === 'wired_headphones') {
      return (
        <div
          className="relative w-64 h-72 select-none"
          style={{
            transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Floating Spec Badge */}
          <div
            className="absolute -top-4 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-zinc-950/95 border border-sky-400/40 text-[8px] font-mono text-sky-300 whitespace-nowrap shadow-lg"
            style={{ transform: 'translateX(-50%) translateZ(16px)' }}
          >
            STUDIO MONITOR CANS • {accDesign.driverSize}MM • {accDesign.impedance}Ω
          </div>

          {/* 3D Padded Headband Arch (7 volumetric slices) */}
          {[-9, -6, -3, 0, 3, 6, 9].map((z) => (
            <div
              key={z}
              className="absolute top-3 left-6 w-52 h-36 rounded-t-full border-t-[15px] border-x-[11px] border-b-0 pointer-events-none"
              style={{
                borderColor: accDesign.color,
                filter: `brightness(${0.78 + (z + 9) * 0.022})`,
                transform: `translateZ(${z}px)`,
              }}
            />
          ))}
          {/* Inner Memory-Foam Headband Cushion */}
          <div
            className="absolute top-[19px] left-10 w-44 h-28 rounded-t-full border-t-[8px] border-zinc-900 pointer-events-none"
            style={{ transform: 'translateZ(2px)' }}
          />

          {/* Left & Right Telescoping Stainless Yokes (Physically attached to Headband & Earcups) */}
          {(['left', 'right'] as const).map((side) => (
            <div
              key={side}
              className={`absolute top-[112px] ${
                side === 'left' ? 'left-[22px]' : 'right-[22px]'
              } w-3.5 h-12 rounded-full border border-white/30 flex flex-col items-center justify-evenly`}
              style={{
                background: 'linear-gradient(90deg, #f4f4f5, #71717a, #27272a)',
                transform: 'translateZ(3px)',
              }}
            >
              <div className="w-2 h-[1px] bg-black/50" />
              <div className="w-2 h-[1px] bg-black/50" />
              <div className="w-2 h-[1px] bg-black/50" />
            </div>
          ))}

          {/* Left & Right 9-Layer Volumetric Over-Ear Circumaural Earcups */}
          {(['left', 'right'] as const).map((side) => {
            const isLeft = side === 'left';
            return (
              <div
                key={side}
                className={`absolute top-[120px] ${
                  isLeft ? 'left-[8px]' : 'right-[8px]'
                } w-16 h-24`}
                style={{
                  transform: `rotateZ(${isLeft ? -6 : 6}deg)`,
                  transformStyle: 'preserve-3d',
                }}
              >
                {[-12, -9, -6, -3, 0, 3, 6, 9, 12].map((z, idx) => {
                  const isCushion = isLeft ? idx >= 6 : idx <= 2;
                  const isOuterCap = isLeft ? idx === 0 : idx === 8;
                  const isFrontFace = idx === 8;
                  return (
                    <div
                      key={z}
                      className="absolute inset-0 rounded-[28px] border border-black/35 flex flex-col items-center justify-center"
                      style={{
                        backgroundColor: isCushion ? '#18181b' : accDesign.color,
                        filter: `brightness(${0.72 + idx * 0.045})`,
                        transform: `translateZ(${z}px) scale(${isOuterCap ? 0.92 : 1})`,
                      }}
                    >
                      {isFrontFace && (
                        <div
                          className="w-11 h-16 rounded-full border border-sky-400/45 bg-zinc-950/90 flex flex-col items-center justify-center gap-1 shadow-inner"
                          style={{
                            backgroundImage:
                              'radial-gradient(rgba(56,189,248,0.28) 1px, transparent 1px)',
                            backgroundSize: '3px 3px',
                          }}
                        >
                          <span className="text-[10px] font-mono font-black text-white">
                            {isLeft ? 'L' : 'R'}
                          </span>
                          <span className="text-[7px] font-mono text-sky-300 font-bold">
                            {accDesign.driverSize}mm
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
                {/* Bottom Brass Strain-Relief Jack Barrel */}
                <div
                  className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3 h-3 rounded-b-sm border border-amber-300/60"
                  style={{
                    background: 'linear-gradient(90deg, #fde047, #ca8a04)',
                    transform: 'translateX(-50%) translateZ(4px)',
                  }}
                />
              </div>
            );
          })}

          {/* Full-Stage Connected 3D Braided Y-Cable SVG */}
          <svg
            viewBox="0 0 256 288"
            className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
            style={{ transform: 'translateZ(5px)' }}
          >
            <path
              d="M 42 216 C 44 244, 106 246, 128 254"
              fill="none"
              stroke={cableColor}
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <path
              d="M 214 216 C 212 244, 150 246, 128 254"
              fill="none"
              stroke={cableColor}
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <path
              d="M 128 254 L 128 274"
              fill="none"
              stroke={cableColor}
              strokeWidth="4.8"
              strokeLinecap="round"
            />
          </svg>

          {/* Y-Splitter Barrel */}
          <div
            className="absolute top-[246px] left-1/2 -translate-x-1/2 w-4 h-3.5 rounded-full bg-zinc-900 border border-white/30 shadow"
            style={{ transform: 'translateX(-50%) translateZ(6px)' }}
          />

          {render3DTerminationPlug(`${accDesign.impedance}Ω STUDIO 3.5MM`, false)}
        </div>
      );
    }

    // ------------------------------------------------------------------------
    // 2B: WIRED IN-EAR EARPHONES & IEMs (12 Distinct Side-Profile 3D Blueprints)
    // ------------------------------------------------------------------------
    if (
      accDesign.audioCategory === 'wired_earphones' ||
      accDesign.audioCategory === 'usb_c_wired'
    ) {
      const activeWiredModel =
        WIRED_EARPHONE_MODELS.find((m) => m.id === accDesign.audioModelId) ||
        (accDesign.audioCategory === 'usb_c_wired'
          ? WIRED_EARPHONE_MODELS[7]
          : WIRED_EARPHONE_MODELS[0]);

      const style = activeWiredModel.style;
      const isUsbC =
        accDesign.audioCategory === 'usb_c_wired' || activeWiredModel.connector === 'usb_c';
      const isMonoSingle = style === 'mono_lapel';
      const isFlatFoam = style === 'foam_flathead';
      const isHalfInEar = style === 'contoured_pod' || style === 'white_click';
      const isFlatRibbon = style === 'flat_ribbon';
      const isWalkmanCanal = style === 'walkman_canal';
      const isFlutedMetal =
        style === 'kevlar_dual' ||
        style === 'flat_ribbon' ||
        style === 'walkman_canal' ||
        style === 'usbc_anc' ||
        style === 'usbc_dsp';
      const isMmcxIem =
        style === 'resin_stage' || style === 'planar_ti' || style === 'tribrid_est';

      // Signature high-contrast cable edge & inner eartip core accent (inspired by studio reference)
      const edgeAccent =
        style === 'usbc_dsp'
          ? '#06b6d4'
          : style === 'usbc_anc'
          ? '#10b981'
          : style === 'planar_ti' || style === 'tribrid_est'
          ? '#f59e0b'
          : style === 'resin_stage'
          ? '#38bdf8'
          : '#ff3b00';

      const cordBaseColor =
        style === 'white_click' || style === 'contoured_pod'
          ? '#e4e4e7'
          : accDesign.cableMaterial === 'silver_litz'
          ? '#cbd5e1'
          : accDesign.cableMaterial === 'ofc_braided'
          ? '#451a03'
          : '#272324';

      const cordWidthClass = isFlatRibbon
        ? 'w-[7px]'
        : isMmcxIem || style === 'kevlar_dual'
        ? 'w-[5.5px]'
        : 'w-[4.5px]';

      const badgeCode =
        style === 'mono_lapel'
          ? 'MONO'
          : style === 'foam_flathead'
          ? '15MM'
          : style === 'white_click'
          ? 'POD'
          : style === 'walkman_canal'
          ? 'BASS'
          : style === 'flat_ribbon'
          ? 'PURE'
          : style === 'contoured_pod'
          ? 'AIR'
          : style === 'kevlar_dual'
          ? 'HD'
          : style === 'usbc_anc'
          ? 'ANC'
          : style === 'resin_stage'
          ? '5BA'
          : style === 'planar_ti'
          ? 'PLANAR'
          : style === 'usbc_dsp'
          ? 'DSP'
          : 'EST';

      // Helper: Side-Profile 3D Earbud Assembly (Upper 'L' faces RIGHT, Lower 'R' faces LEFT)
      const renderSideProfileEarbud = (side: 'left' | 'right') => {
        const isLeft = side === 'left'; // Upper bud = Left (points right), Lower bud = Right (points left)
        const topPos = isLeft ? 'top-[14px]' : 'top-[110px]';
        const stemLeftPos = isLeft ? 'left-[6px]' : 'left-[74px]';
        const cordLeftPos = isLeft ? 'left-[12px]' : 'left-[80px]';
        const cordHeight = isLeft ? 'h-[192px]' : 'h-[96px]';

        return (
          <div
            key={side}
            className={`absolute ${topPos} left-[68px] w-[104px] h-[78px]`}
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Vertical Drop Cable from Strain-Relief Stem to Bottom Edge */}
            <div
              className={`absolute top-[68px] ${cordLeftPos} ${cordWidthClass} ${cordHeight} pointer-events-none`}
              style={{
                backgroundColor: cordBaseColor,
                borderLeft: `2px solid ${edgeAccent}`,
                backgroundImage:
                  isMmcxIem || accDesign.cableMaterial !== 'tpe'
                    ? 'repeating-linear-gradient(45deg, rgba(255,255,255,0.14) 0px, rgba(255,255,255,0.14) 2px, transparent 2px, transparent 4px)'
                    : 'linear-gradient(90deg, rgba(255,255,255,0.18) 0%, transparent 60%, rgba(0,0,0,0.6) 100%)',
                transform: 'translateZ(0px)',
                boxShadow: '2px 0 8px rgba(0,0,0,0.65)',
              }}
            />

            {/* Detachable Gold MMCX / 2-Pin Collar for Stage / Planar / Tribrid IEMs */}
            {isMmcxIem && (
              <div
                className={`absolute top-[42px] ${
                  isLeft ? 'left-[8px]' : 'left-[76px]'
                } w-[16px] h-[7px] rounded-xs border border-amber-200/80 z-20`}
                style={{
                  background: 'linear-gradient(90deg, #fef08a 0%, #ca8a04 55%, #854d0e 100%)',
                  transform: 'translateZ(5px)',
                }}
              />
            )}

            {/* Angled 3D Tapered Strain-Relief Stem with Embossed 'L' / 'R' */}
            {[-3, -1.5, 0, 1.5, 3].map((z, sIdx) => (
              <div
                key={z}
                className={`absolute top-[40px] ${stemLeftPos} w-[20px] h-[32px] border border-white/15 flex items-end justify-center pb-1.5`}
                style={{
                  backgroundColor: isHalfInEar ? accDesign.color : '#262122',
                  backgroundImage:
                    'linear-gradient(90deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.04) 45%, rgba(0,0,0,0.65) 100%)',
                  clipPath: isLeft
                    ? 'polygon(0% 0%, 100% 0%, 82% 100%, 18% 100%)'
                    : 'polygon(0% 0%, 100% 0%, 82% 100%, 18% 100%)',
                  borderRadius: '3px 3px 6px 6px',
                  transform: `translateZ(${z}px) rotateZ(${isLeft ? -5 : 5}deg)`,
                  filter: `brightness(${0.75 + sIdx * 0.06})`,
                }}
              >
                {sIdx === 4 && (
                  <span
                    className={`text-[8px] font-mono font-black tracking-tighter ${
                      isHalfInEar && isLightShell ? 'text-zinc-500' : 'text-zinc-400/80'
                    }`}
                  >
                    {isLeft ? 'L' : 'R'}
                  </span>
                )}
              </div>
            ))}

            {/* Mono Ear-Hook Loop for Single-Ear Handsfree Blueprint */}
            {isMonoSingle && isLeft && (
              <div
                className="absolute -top-2 -left-3 w-14 h-14 rounded-full border-[4px] border-zinc-600/90 pointer-events-none"
                style={{ transform: 'translateZ(-4px)' }}
              />
            )}

            {/* -------------------------------------------------------------- */}
            {/* HORIZONTAL SIDE-PROFILE ACOUSTIC BARREL & EARTIP ASSEMBLY      */}
            {/* -------------------------------------------------------------- */}
            <div
              className="absolute top-[2px] inset-x-0 h-[50px]"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* 1. TRANSLUCENT SILICONE / MEMORY-FOAM EARTIP DOME WITH GLOWING CORE TUBE */}
              {!isFlatFoam && !isHalfInEar && (
                <div
                  className={`absolute top-[1px] ${
                    isLeft ? 'left-[58px]' : 'left-[4px]'
                  } w-[42px] h-[46px]`}
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  {/* Angled Metallic Sound Nozzle Neck */}
                  <div
                    className={`absolute top-[11px] ${
                      isLeft ? 'left-0' : 'right-0'
                    } w-[14px] h-[24px] border-y border-white/25`}
                    style={{
                      background:
                        'linear-gradient(180deg, #e4e4e7 0%, #71717a 45%, #18181b 100%)',
                      transform: 'translateZ(0px)',
                    }}
                  />

                  {/* Glowing Inner Colored Core Tube (Visible through translucent silicone!) */}
                  {[-2, 0, 2].map((z) => (
                    <div
                      key={z}
                      className={`absolute top-[10px] ${
                        isLeft ? 'left-[6px]' : 'right-[6px]'
                      } w-[20px] h-[26px] ${
                        isLeft ? 'rounded-r-lg' : 'rounded-l-lg'
                      }`}
                      style={{
                        background:
                          style === 'tribrid_est'
                            ? 'linear-gradient(180deg, #fde047 0%, #ca8a04 100%)'
                            : `linear-gradient(180deg, ${edgeAccent} 0%, #7c2d12 55%, ${edgeAccent} 100%)`,
                        boxShadow: `0 0 12px ${edgeAccent}99`,
                        transform: `translateZ(${z}px)`,
                      }}
                    />
                  ))}

                  {/* Twin-Flange Secondary Ridge for Walkman Deep-Bass Canalphone */}
                  {isWalkmanCanal && (
                    <div
                      className={`absolute top-[4px] ${
                        isLeft ? 'left-[4px]' : 'right-[4px]'
                      } w-[18px] h-[38px] rounded-full border border-white/25`}
                      style={{
                        background:
                          'radial-gradient(circle at 40% 30%, rgba(255,255,255,0.45), rgba(39,39,42,0.82) 70%)',
                        transform: 'translateZ(3px)',
                      }}
                    />
                  )}

                  {/* 7-Slice Bulbous Translucent Silicone / Memory-Foam Umbrella Dome */}
                  {[-6, -4, -2, 0, 2, 4, 6].map((z, tIdx) => {
                    const scaleTip =
                      tIdx === 0 || tIdx === 6
                        ? 0.84
                        : tIdx === 1 || tIdx === 5
                        ? 0.93
                        : 1;
                    const isFoamTip = style === 'tribrid_est';
                    return (
                      <div
                        key={z}
                        className={`absolute inset-y-0 ${
                          isLeft ? 'left-[6px]' : 'right-[6px]'
                        } w-[34px] h-[46px] border ${
                          isFoamTip ? 'border-zinc-600/80' : 'border-white/30'
                        }`}
                        style={{
                          borderRadius: isFoamTip
                            ? isLeft
                              ? '8px 18px 18px 8px'
                              : '18px 8px 8px 18px'
                            : isLeft
                            ? '14px 28px 28px 14px'
                            : '28px 14px 14px 28px',
                          background: isFoamTip
                            ? 'radial-gradient(circle at 35% 30%, #3f3f46 0%, #18181b 75%)'
                            : `radial-gradient(circle at ${
                                isLeft ? '65% 32%' : '35% 32%'
                              }, rgba(255,255,255,0.55) 0%, rgba(161,161,170,0.28) 28%, rgba(24,24,27,0.76) 68%, rgba(9,9,11,0.92) 100%)`,
                          transform: `translateZ(${z}px) scale(${scaleTip})`,
                          boxShadow:
                            tIdx === 3
                              ? 'inset 0 2px 6px rgba(255,255,255,0.35), 0 4px 12px rgba(0,0,0,0.75)'
                              : undefined,
                        }}
                      />
                    );
                  })}
                </div>
              )}

              {/* 1B. PERFORATED 15MM FOAM FLATHEAD CUSHION PAD (For foam_flathead) */}
              {isFlatFoam && (
                <div
                  className={`absolute -top-[2px] ${
                    isLeft ? 'left-[58px]' : 'left-[6px]'
                  } w-[30px] h-[52px] rounded-full border-2 border-dashed border-zinc-500/80 bg-zinc-900 flex items-center justify-center shadow-xl`}
                  style={{
                    backgroundImage:
                      'radial-gradient(rgba(255,255,255,0.22) 1px, transparent 1px)',
                    backgroundSize: '3px 3px',
                    transform: 'translateZ(4px)',
                  }}
                >
                  <div className="w-1.5 h-8 rounded-full bg-amber-400/70" />
                </div>
              )}

              {/* 1C. DIRECTIONAL ACOUSTIC HORN PORT (For contoured_pod / white_click) */}
              {isHalfInEar && (
                <div
                  className={`absolute top-[8px] ${
                    isLeft ? 'left-[64px]' : 'left-[10px]'
                  } w-[22px] h-[34px] ${
                    isLeft ? 'rounded-r-2xl' : 'rounded-l-2xl'
                  } border border-zinc-400/60 flex items-center justify-center shadow-inner`}
                  style={{
                    backgroundColor: style === 'white_click' ? '#18181b' : accDesign.color,
                    backgroundImage:
                      style === 'white_click'
                        ? 'radial-gradient(rgba(255,255,255,0.35) 1px, transparent 1px)'
                        : 'linear-gradient(180deg, rgba(255,255,255,0.45), rgba(0,0,0,0.25))',
                    backgroundSize: style === 'white_click' ? '3px 3px' : undefined,
                    transform: 'translateZ(3px)',
                  }}
                >
                  <div className="w-2 h-5 rounded-full bg-zinc-950 border border-zinc-500/70" />
                </div>
              )}

              {/* 2. STEPPED & FLUTED 3D ACOUSTIC CHAMBER BARREL (9 Volumetric Z-Slices) */}
              {[-8, -6, -4, -2, 0, 2, 4, 6, 8].map((z, bIdx) => {
                const isFrontSlice = bIdx === 8;
                const scaleBarrel =
                  bIdx === 0 || bIdx === 8
                    ? 0.88
                    : bIdx === 1 || bIdx === 7
                    ? 0.95
                    : 1;
                return (
                  <div
                    key={z}
                    className={`absolute top-[2px] ${
                      isLeft ? 'left-[16px]' : 'left-[34px]'
                    } w-[50px] h-[44px] border ${
                      isMmcxIem ? 'border-sky-400/45' : 'border-white/25'
                    } overflow-hidden flex items-center justify-center`}
                    style={{
                      borderRadius: isHalfInEar
                        ? isLeft
                          ? '22px 26px 26px 14px'
                          : '26px 22px 14px 26px'
                        : isMmcxIem
                        ? isLeft
                          ? '18px 14px 20px 12px'
                          : '14px 18px 12px 20px'
                        : '12px',
                      backgroundColor:
                        style === 'resin_stage'
                          ? `${accDesign.color}cc`
                          : accDesign.color,
                      backgroundImage:
                        'linear-gradient(180deg, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.08) 32%, rgba(0,0,0,0.45) 72%, rgba(255,255,255,0.18) 100%)',
                      transform: `translateZ(${z}px) scale(${scaleBarrel})`,
                      filter: `brightness(${0.74 + bIdx * 0.04})`,
                    }}
                  >
                    {/* Chamfered Polished Silver Ring Near Nozzle (Exact JBL / CNC Reference Detail) */}
                    <div
                      className={`absolute inset-y-0 ${
                        isLeft ? 'right-[5px]' : 'left-[5px]'
                      } w-[4px] bg-gradient-to-b from-white via-zinc-300 to-zinc-700 opacity-85`}
                    />

                    {/* Machined Horizontal Fluted Ribs (For flat_ribbon, kevlar_dual, walkman_canal, usbc) */}
                    {isFlutedMetal && isFrontSlice && (
                      <div
                        className={`w-[24px] h-[36px] ${
                          isLeft ? ' mr-1' : 'ml-1'
                        } flex flex-col justify-between py-0.5`}
                      >
                        {[0, 1, 2, 3].map((rib) => (
                          <div
                            key={rib}
                            className="w-full h-[6px] rounded-full border border-white/25 shadow-inner"
                            style={{
                              background:
                                'linear-gradient(180deg, rgba(255,255,255,0.45) 0%, rgba(24,24,27,0.85) 65%, rgba(0,0,0,0.95) 100%)',
                            }}
                          />
                        ))}
                      </div>
                    )}

                    {/* Transparent Custom Stage / Tribrid Internal Balanced Armature Drivers */}
                    {(style === 'resin_stage' || style === 'tribrid_est') && isFrontSlice && (
                      <div className="w-[34px] h-[30px] rounded-md bg-zinc-950/75 border border-sky-400/50 p-1 flex flex-col justify-between">
                        <div className="flex items-center justify-between">
                          <div className="w-3.5 h-2 rounded-[1px] bg-amber-400 border border-amber-200" />
                          <div className="w-3 h-2 rounded-[1px] bg-sky-400 border border-sky-200" />
                        </div>
                        <div className="w-full h-[2px] bg-gradient-to-r from-amber-300 via-sky-300 to-rose-400" />
                        <span className="text-[5px] font-mono font-black text-sky-300 text-center leading-none">
                          {style === 'tribrid_est' ? 'EST+BC' : '5-BA IEM'}
                        </span>
                      </div>
                    )}

                    {/* Planar Magnetic Laser-Cut Gold Acoustic Grille */}
                    {style === 'planar_ti' && isFrontSlice && (
                      <div className="w-[30px] h-[30px] rounded-full bg-zinc-950/90 border-2 border-amber-400/80 flex items-center justify-evenly px-1">
                        <div className="w-[1.5px] h-4 bg-amber-300" />
                        <div className="w-[1.5px] h-5 bg-amber-300" />
                        <div className="w-[1.5px] h-4 bg-amber-300" />
                      </div>
                    )}

                    {/* Feedforward ANC Mic Ring / DSP RGB Vent */}
                    {(style === 'usbc_anc' || style === 'usbc_dsp') && isFrontSlice && (
                      <div
                        className={`absolute top-1.5 ${
                          isLeft ? 'left-2' : 'right-2'
                        } w-2.5 h-2.5 rounded-full border ${
                          style === 'usbc_dsp'
                            ? 'border-cyan-300 bg-cyan-400 shadow-[0_0_8px_#22d3ee]'
                            : 'border-amber-300 bg-zinc-950'
                        }`}
                      />
                    )}
                  </div>
                );
              })}

              {/* 3. REAR METALLIC EMBLEM CAP (Left end on Upper 'L', Right end on Lower 'R') */}
              {[-5, -2.5, 0, 2.5, 5].map((z, cIdx) => (
                <div
                  key={z}
                  className={`absolute top-[5px] ${
                    isLeft ? 'left-0' : 'left-[66px]'
                  } w-[34px] h-[38px] rounded-full border border-white/35 flex items-center justify-center shadow-xl`}
                  style={{
                    backgroundColor: accDesign.color,
                    backgroundImage:
                      'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.45) 0%, rgba(24,24,27,0.4) 60%, rgba(0,0,0,0.8) 100%)',
                    transform: `translateZ(${z + 2}px)`,
                  }}
                >
                  {cIdx === 4 && (
                    <div className="w-[26px] h-[28px] rounded-full bg-zinc-900/90 border border-white/25 flex flex-col items-center justify-center shadow-inner">
                      <span className="text-[6.5px] font-mono font-black tracking-tighter text-white leading-none">
                        {badgeCode}
                      </span>
                      <span
                        className="text-[5px] font-mono font-bold leading-none mt-0.5"
                        style={{ color: edgeAccent }}
                      >
                        {accDesign.driverSize}MM
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      };

      return (
        <div
          className="relative w-[268px] h-[272px] select-none overflow-hidden"
          style={{
            transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Floating Blueprint Spec Header */}
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-zinc-950/95 border border-sky-400/40 text-[7.5px] font-mono text-sky-300 whitespace-nowrap shadow-lg z-30"
            style={{ transform: 'translateX(-50%) translateZ(18px)' }}
          >
            {activeWiredModel.name} • {activeWiredModel.connector.toUpperCase()}
          </div>

          {/* ================================================================ */}
          {/* COLUMN 1 (LEFT): VERTICAL INLINE REMOTE / MIC / ANC CORD         */}
          {/* ================================================================ */}
          <div
            className={`absolute top-[12px] bottom-0 left-[26px] ${cordWidthClass} pointer-events-none`}
            style={{
              backgroundColor: cordBaseColor,
              borderLeft: `2px solid ${edgeAccent}`,
              backgroundImage:
                isMmcxIem || accDesign.cableMaterial !== 'tpe'
                  ? 'repeating-linear-gradient(45deg, rgba(255,255,255,0.14) 0px, rgba(255,255,255,0.14) 2px, transparent 2px, transparent 4px)'
                  : 'linear-gradient(90deg, rgba(255,255,255,0.2) 0%, transparent 60%, rgba(0,0,0,0.65) 100%)',
              transform: 'translateZ(2px)',
              boxShadow: '2px 0 8px rgba(0,0,0,0.65)',
            }}
          />

          {/* 3D Inline Microphone / Remote Control Pod on Left Vertical Cord */}
          {[-4, -2, 0, 2, 4].map((z, rIdx) => {
            const isFront = rIdx === 4;
            const isDigitalBox = style === 'usbc_anc' || style === 'usbc_dsp';
            return (
              <div
                key={z}
                className={`absolute ${
                  isDigitalBox
                    ? 'top-[68px] left-[16px] w-[26px] h-[94px] rounded-md'
                    : 'top-[74px] left-[19px] w-[20px] h-[86px] rounded-[4px]'
                } border border-white/25 flex flex-col items-center justify-between overflow-hidden shadow-2xl`}
                style={{
                  backgroundColor: isHalfInEar ? accDesign.color : '#3b3332',
                  backgroundImage:
                    'linear-gradient(90deg, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0.06) 45%, rgba(0,0,0,0.65) 100%)',
                  transform: `translateZ(${z + 2}px)`,
                  filter: `brightness(${0.75 + rIdx * 0.06})`,
                }}
              >
                {isFront && (
                  <>
                    {/* Top Metallic Shoulder Cap */}
                    <div className="w-full h-[16px] border-b border-black/60 bg-gradient-to-b from-white/15 to-black/25 flex items-center justify-center">
                      {isDigitalBox && (
                        <span className="text-[5.5px] font-mono font-black text-emerald-300">
                          {style === 'usbc_dsp' ? '32B DSP' : 'ANC ON'}
                        </span>
                      )}
                    </div>

                    {/* Recessed Sculpted Button Channel (Matches Reference Image) */}
                    <div
                      className="w-full h-[40px] flex flex-col items-center justify-center relative"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(255,255,255,0.08) 18%, rgba(255,255,255,0.08) 82%, rgba(255,255,255,0.35) 100%)',
                      }}
                    >
                      {accDesign.hasInlineMic ? (
                        <div
                          className="w-[8px] h-[18px] rounded-full border border-black/60 shadow-inner flex items-center justify-center"
                          style={{
                            background:
                              'linear-gradient(90deg, rgba(255,255,255,0.3) 0%, rgba(63,63,70,0.9) 100%)',
                          }}
                        >
                          {isDigitalBox && (
                            <div
                              className="w-1 h-2.5 rounded-full"
                              style={{ backgroundColor: edgeAccent }}
                            />
                          )}
                        </div>
                      ) : (
                        <span className="text-[5px] font-mono text-zinc-300 rotate-90">
                          SPLITTER
                        </span>
                      )}
                    </div>

                    {/* Bottom Shoulder with Precision MEMS Microphone Pinhole */}
                    <div className="w-full h-[30px] border-t border-white/25 bg-gradient-to-b from-white/10 to-black/40 flex flex-col items-center justify-start pt-2.5 gap-1">
                      <div className="w-[3.5px] h-[3.5px] rounded-full bg-zinc-950 border border-white/30 shadow-inner" />
                    </div>
                  </>
                )}
              </div>
            );
          })}

          {/* ================================================================ */}
          {/* COLUMN 2 (CENTER): STAGGERED UPPER (L) & LOWER (R) EARBUDS       */}
          {/* ================================================================ */}
          {renderSideProfileEarbud('left')}
          {!isMonoSingle ? (
            renderSideProfileEarbud('right')
          ) : (
            /* For Mono Single-Ear Handsfree: Show 3D Lapel Collar Clip on Lower Stage */
            <div
              className="absolute top-[134px] left-[84px] w-[68px] h-[44px] rounded-xl bg-zinc-900/90 border border-white/25 flex flex-col items-center justify-center gap-1 shadow-xl"
              style={{ transform: 'translateZ(4px)' }}
            >
              <div className="w-8 h-2 rounded-full bg-zinc-700 border border-white/20" />
              <span className="text-[6.5px] font-mono font-bold text-sky-300">
                LAPEL PTT CLIP
              </span>
            </div>
          )}

          {/* ================================================================ */}
          {/* COLUMN 3 (RIGHT): VERTICAL UPWARD-POINTING PLUG (3.5MM / USB-C)  */}
          {/* ================================================================ */}
          <div
            className="absolute top-[90px] left-[204px] w-[34px] h-[182px]"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Vertical Connector Tip Pointing UPWARD */}
            {isUsbC ? (
              /* Vertical USB-C Reversible Digital Plug Tip */
              <div
                className="absolute top-[14px] left-1/2 -translate-x-1/2 w-[18px] h-[28px] rounded-t-[4px] border border-zinc-300 flex flex-col items-center justify-between py-1 shadow-lg"
                style={{
                  background:
                    'linear-gradient(90deg, #f4f4f5 0%, #a1a1aa 45%, #3f3f46 85%, #d4d4d8 100%)',
                  transform: 'translateX(-50%) translateZ(4px)',
                }}
              >
                <div className="w-2.5 h-[2px] bg-zinc-900 rounded-full" />
                <span className="text-[5px] font-mono font-black text-zinc-900">
                  USB-C
                </span>
                <div className="w-3 h-[1.5px] bg-zinc-800" />
              </div>
            ) : (
              /* Realistic Vertical 4-Pole Gold-Plated 3.5mm TRRS Jack Pin (Matches Reference Photo) */
              <div
                className="absolute top-0 left-1/2 -translate-x-1/2 w-[14px] h-[44px] flex flex-col items-center"
                style={{ transform: 'translateX(-50%) translateZ(4px)' }}
              >
                {/* Conical Beveled Gold Tip */}
                <div
                  className="w-[12px] h-[9px]"
                  style={{
                    background:
                      'linear-gradient(90deg, #fef08a 0%, #eab308 45%, #713f12 85%, #fde047 100%)',
                    clipPath: 'polygon(28% 0%, 72% 0%, 100% 65%, 82% 100%, 18% 100%, 0% 65%)',
                  }}
                />
                {/* Gold Tip Collar */}
                <div
                  className="w-[12px] h-[4px]"
                  style={{
                    background:
                      'linear-gradient(90deg, #fef08a 0%, #ca8a04 50%, #713f12 88%, #fde047 100%)',
                  }}
                />
                {/* Black Insulator Ring 1 */}
                <div className="w-[12px] h-[2.5px] bg-zinc-950" />
                {/* Gold Ring 1 */}
                <div
                  className="w-[12px] h-[7px]"
                  style={{
                    background:
                      'linear-gradient(90deg, #fef08a 0%, #ca8a04 50%, #713f12 88%, #fde047 100%)',
                  }}
                />
                {/* Black Insulator Ring 2 */}
                <div className="w-[12px] h-[2.5px] bg-zinc-950" />
                {/* Gold Ring 2 */}
                <div
                  className="w-[12px] h-[7px]"
                  style={{
                    background:
                      'linear-gradient(90deg, #fef08a 0%, #ca8a04 50%, #713f12 88%, #fde047 100%)',
                  }}
                />
                {/* Black Insulator Ring 3 (TRRS Mic Pole) */}
                {!isMonoSingle && <div className="w-[12px] h-[2.5px] bg-zinc-950" />}
                {/* Gold Sleeve Base */}
                <div
                  className="w-[13px] flex-1"
                  style={{
                    background:
                      'linear-gradient(90deg, #fef08a 0%, #ca8a04 50%, #713f12 88%, #fde047 100%)',
                  }}
                />
              </div>
            )}

            {/* 3D Cylindrical Plug Housing Barrel with Vertical Branding */}
            {[-4, -2, 0, 2, 4].map((z, pIdx) => (
              <div
                key={z}
                className="absolute top-[42px] left-1/2 -translate-x-1/2 w-[24px] h-[42px] rounded-t-[3px] border border-white/20 flex items-center justify-center shadow-xl"
                style={{
                  backgroundColor: isHalfInEar ? accDesign.color : '#272223',
                  backgroundImage:
                    'linear-gradient(90deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.05) 42%, rgba(0,0,0,0.75) 100%)',
                  transform: `translateX(-50%) translateZ(${z + 2}px)`,
                }}
              >
                {pIdx === 4 && (
                  <span
                    className={`text-[7.5px] font-mono font-black tracking-widest -rotate-90 whitespace-nowrap ${
                      isHalfInEar && isLightShell ? 'text-zinc-800' : 'text-zinc-100'
                    }`}
                  >
                    {badgeCode}
                  </span>
                )}
              </div>
            ))}

            {/* Tapered Conical Strain-Relief Boot with Molded Dimple */}
            {[-2, 0, 2].map((z, bIdx) => (
              <div
                key={z}
                className="absolute top-[83px] left-1/2 -translate-x-1/2 w-[22px] h-[28px] flex items-center justify-center"
                style={{
                  backgroundColor: isHalfInEar ? accDesign.color : '#1f1b1c',
                  backgroundImage:
                    'linear-gradient(90deg, rgba(255,255,255,0.18) 0%, transparent 45%, rgba(0,0,0,0.8) 100%)',
                  clipPath: 'polygon(4% 0%, 96% 0%, 74% 100%, 26% 100%)',
                  transform: `translateX(-50%) translateZ(${z + 2}px)`,
                }}
              >
                {bIdx === 2 && (
                  <div className="w-[5px] h-[5px] rounded-full bg-black/55 border border-white/10 shadow-inner" />
                )}
              </div>
            ))}

            {/* Vertical Plug Cable Extending to Bottom Edge */}
            <div
              className={`absolute top-[110px] bottom-0 left-1/2 -translate-x-1/2 ${cordWidthClass} pointer-events-none`}
              style={{
                backgroundColor: cordBaseColor,
                borderLeft: `2px solid ${edgeAccent}`,
                backgroundImage:
                  'linear-gradient(90deg, rgba(255,255,255,0.18) 0%, transparent 60%, rgba(0,0,0,0.65) 100%)',
                transform: 'translateX(-50%) translateZ(2px)',
              }}
            />
          </div>
        </div>
      );
    }

    // ------------------------------------------------------------------------
    // 2C: WIRELESS BLUETOOTH EAR-HOOK / SPORT TETHER / NECKBAND (Era II–III)
    // ------------------------------------------------------------------------
    const activeWirelessModel =
      WIRELESS_AIRBUD_MODELS.find((m) => m.id === accDesign.audioModelId) ||
      (accDesign.audioCategory === 'bt_neckband'
        ? WIRELESS_AIRBUD_MODELS[1]
        : accDesign.audioCategory === 'tws_dot'
        ? WIRELESS_AIRBUD_MODELS[4]
        : WIRELESS_AIRBUD_MODELS[3]);

    if (
      accDesign.audioCategory === 'bt_neckband' ||
      activeWirelessModel.style === 'bt_earhook' ||
      activeWirelessModel.style === 'neck_collar' ||
      activeWirelessModel.style === 'sport_wing'
    ) {
      // Sub-architecture C1: Executive Bluetooth Flip-Boom Ear-Hook Headset (H700 style)
      if (activeWirelessModel.style === 'bt_earhook') {
        return (
          <div
            className="relative w-64 h-64 select-none flex items-center justify-center"
            style={{
              transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
              transformStyle: 'preserve-3d',
            }}
          >
            <div
              className="absolute -top-3 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-zinc-950/90 border border-sky-400/40 text-[8px] font-mono text-sky-300 whitespace-nowrap shadow-md"
              style={{ transform: 'translateX(-50%) translateZ(16px)' }}
            >
              {activeWirelessModel.name} • BT {accDesign.btVersion}
            </div>

            {/* Curved Over-Ear Elastomer Hook Loop */}
            <div
              className="absolute top-12 left-[68px] w-16 h-24 rounded-l-full border-l-[7px] border-y-[7px] border-zinc-700"
              style={{ transform: 'translateZ(-4px)' }}
            />

            {/* Inward Ear-Canal Speaker Dome on Back */}
            <div
              className="absolute top-20 left-[112px] w-10 h-10 rounded-full bg-zinc-950 border-2 border-sky-400/50 shadow-xl"
              style={{ transform: 'translateZ(-12px)' }}
            />

            {/* 7-Slice Executive Bluetooth Headset Main Body */}
            {[-6, -4, -2, 0, 2, 4, 6].map((z, idx) => (
              <div
                key={z}
                className="absolute top-12 left-1/2 -translate-x-1/2 w-16 h-28 rounded-2xl border border-white/25 flex flex-col items-center justify-between py-3 shadow-2xl"
                style={{
                  backgroundColor: accDesign.color,
                  filter: `brightness(${0.75 + idx * 0.045})`,
                  transform: `translateX(-50%) translateZ(${z}px)`,
                }}
              >
                {idx === 6 && (
                  <>
                    <div className="w-7 h-7 rounded-full bg-zinc-950 border-2 border-sky-400 flex items-center justify-center shadow-[0_0_12px_rgba(56,189,248,0.5)]">
                      <div className="w-2 h-2 rounded-full bg-sky-400" />
                    </div>
                    <div className={`text-[7px] font-mono font-black uppercase ${textColor}`}>
                      BT {accDesign.btVersion}
                    </div>
                    <div className="w-8 h-1.5 rounded-full bg-black/40" />
                  </>
                )}
              </div>
            ))}

            {/* Folding Metallic Flip-Boom Microphone Arm */}
            {[-2, 0, 2].map((z, idx) => (
              <div
                key={z}
                className="absolute top-[152px] left-1/2 -translate-x-1/2 w-6 h-20 rounded-b-xl border border-white/30 flex flex-col items-center justify-end pb-2 shadow-xl"
                style={{
                  background: 'linear-gradient(180deg, #d4d4d8 0%, #52525b 100%)',
                  transform: `translateX(-50%) translateZ(${z}px)`,
                }}
              >
                {idx === 2 && (
                  <div className="w-3.5 h-3.5 rounded-full bg-zinc-950 border border-sky-400/60" />
                )}
              </div>
            ))}
          </div>
        );
      }

      // Sub-architecture C2: Wireless Sport Ear-Fin Tether Buds (Jaybird X-Fin style)
      if (activeWirelessModel.style === 'sport_wing') {
        return (
          <div
            className="relative w-64 h-64 select-none"
            style={{
              transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
              transformStyle: 'preserve-3d',
            }}
          >
            <div
              className="absolute -top-3 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-zinc-950/90 border border-sky-400/40 text-[8px] font-mono text-sky-300 whitespace-nowrap shadow-md"
              style={{ transform: 'translateX(-50%) translateZ(16px)' }}
            >
              {activeWirelessModel.name} • IPX{accDesign.ipRating} SPORT
            </div>

            {/* Behind-the-Neck Braided Sport Cord */}
            <svg
              viewBox="0 0 256 256"
              className="absolute inset-0 w-full h-full pointer-events-none"
              style={{ transform: 'translateZ(2px)' }}
            >
              <path
                d="M 60 88 C 52 214, 204 214, 196 88"
                fill="none"
                stroke={accDesign.color}
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            </svg>

            {/* Left & Right Sport Buds with Locked Silicone Ear-Fins */}
            {(['left', 'right'] as const).map((side) => {
              const isLeft = side === 'left';
              return (
                <div
                  key={side}
                  className={`absolute top-10 ${
                    isLeft ? 'left-8' : 'right-8'
                  } w-14 h-14`}
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  {/* Locked Crescent Silicone Sport Ear-Fin */}
                  <div
                    className={`absolute -top-5 ${
                      isLeft ? 'left-1' : 'right-1'
                    } w-9 h-7 rounded-t-full border-t-[5px] ${
                      isLeft ? 'border-l-[4px]' : 'border-r-[4px]'
                    } border-b-0`}
                    style={{
                      borderColor: accDesign.color,
                      transform: 'translateZ(2px)',
                    }}
                  />
                  {render3DSiliconeNozzle(isLeft, 'silicone')}
                  {[-5, -2.5, 0, 2.5, 5].map((z, idx) => (
                    <div
                      key={z}
                      className="absolute inset-1 rounded-2xl border border-white/25 flex flex-col items-center justify-center shadow-lg"
                      style={{
                        backgroundColor: accDesign.color,
                        filter: `brightness(${0.75 + idx * 0.055})`,
                        transform: `translateZ(${z}px)`,
                      }}
                    >
                      {idx === 4 && (
                        <div className="w-7 h-7 rounded-full bg-zinc-950/90 border border-sky-400/60 flex flex-col items-center justify-center">
                          <span className="text-[8px] font-mono font-black text-sky-300">
                            {isLeft ? 'L' : 'R'}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              );
            })}

            {/* Inline Sport Controller Pod on Left Tether */}
            <div
              className="absolute top-[134px] left-[52px] w-4 h-11 rounded-full bg-zinc-900 border border-white/30 flex flex-col items-center justify-between py-1 shadow-xl"
              style={{ transform: 'rotateZ(-14deg) translateZ(5px)' }}
            >
              <span className="text-[6px] font-mono text-white">+</span>
              <div className="w-2 h-2 rounded-full bg-sky-400" />
              <span className="text-[6px] font-mono text-white">-</span>
            </div>
          </div>
        );
      }

      // Sub-architecture C3: Ergonomic Retractable Memory-Alloy Collar Neckband
      return (
        <div
          className="relative w-64 h-64 select-none"
          style={{
            transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
            transformStyle: 'preserve-3d',
          }}
        >
          <div
            className="absolute -top-3 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-zinc-950/90 border border-sky-400/35 text-[8px] font-mono text-sky-300 whitespace-nowrap shadow-md"
            style={{ transform: 'translateX(-50%) translateZ(14px)' }}
          >
            {activeWirelessModel.name} • {accDesign.batteryBuds}H PLAYBACK
          </div>

          {/* 7-Slice Volumetric Ergonomic Collar Arch */}
          {[-6, -4, -2, 0, 2, 4, 6].map((z) => (
            <div
              key={z}
              className="absolute top-6 left-8 w-48 h-36 rounded-t-full border-t-[12px] border-x-[10px] border-b-0"
              style={{
                borderColor: accDesign.color,
                filter: `brightness(${0.78 + (z + 6) * 0.03})`,
                transform: `translateZ(${z}px)`,
              }}
            />
          ))}

          {/* Left & Right Collar Battery & DSP Modules (Bottom at X=34, Y=176 and X=222, Y=176) */}
          <div
            className="absolute top-[116px] left-[22px] w-6 h-15 rounded-full bg-zinc-900 border border-white/25 flex flex-col items-center justify-center gap-1 py-2 shadow-xl"
            style={{ height: '60px', transform: 'translateZ(6px)' }}
          >
            <div className="w-1.5 h-1.5 rounded-full bg-sky-400 shadow-[0_0_6px_#38bdf8]" />
            <span className="text-[6px] font-mono text-white/80 rotate-90">DSP</span>
          </div>
          <div
            className="absolute top-[116px] right-[22px] w-6 h-15 rounded-full bg-zinc-900 border border-white/25 flex flex-col items-center justify-center py-2 shadow-xl"
            style={{ height: '60px', transform: 'translateZ(6px)' }}
          >
            <span className="text-[6px] font-mono text-emerald-400 font-bold rotate-90">
              {accDesign.batteryBuds}H
            </span>
          </div>

          {/* Retractable Micro-Wires Connecting Collar Tips Directly to Earbuds */}
          <svg
            viewBox="0 0 256 256"
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{ transform: 'translateZ(4px)' }}
          >
            <path
              d="M 34 174 C 34 214, 62 218, 76 214"
              fill="none"
              stroke={cableColor}
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M 222 174 C 222 214, 194 218, 180 214"
              fill="none"
              stroke={cableColor}
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>

          {/* 3D Magnetic Earbuds with Angled Silicone Nozzles */}
          {(['left', 'right'] as const).map((side) => {
            const isLeft = side === 'left';
            return (
              <div
                key={side}
                className={`absolute top-[192px] ${
                  isLeft ? 'left-[64px]' : 'right-[64px]'
                } w-11 h-11`}
                style={{ transformStyle: 'preserve-3d' }}
              >
                {render3DSiliconeNozzle(isLeft, 'silicone')}
                {[-4, -2, 0, 2, 4].map((z, idx) => (
                  <div
                    key={z}
                    className="absolute inset-0 rounded-full border border-sky-400/50 flex items-center justify-center shadow-lg"
                    style={{
                      backgroundColor: accDesign.color,
                      filter: `brightness(${0.8 + idx * 0.05})`,
                      transform: `translateZ(${z}px)`,
                    }}
                  >
                    {idx === 4 && (
                      <span className={`text-[8px] font-mono font-bold ${textColor}`}>
                        {isLeft ? 'L' : 'R'}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      );
    }

    // ------------------------------------------------------------------------
    // 2D: TRUE WIRELESS (TWS) AIRBUDS & CHARGING CASE (9 Distinct TWS Blueprints)
    // ------------------------------------------------------------------------
    const lidAngle = accDesign.lidOpen ? -95 : 0;
    const isEjected = accDesign.lidOpen && accDesign.budsEjected;
    const zSlices = [-16, -12, -8, -4, 0, 4, 8, 12, 16];
    const wStyle = activeWirelessModel.style;

    const isDotForm =
      accDesign.audioCategory === 'tws_dot' ||
      wStyle === 'kidney_bean' ||
      wStyle === 'open_cuff' ||
      wStyle === 'touch_dots' ||
      wStyle === 'coaxial_ldac';
    const isBean = wStyle === 'kidney_bean';
    const isOpenRing = wStyle === 'open_cuff';
    const isTransparentCyber = wStyle === 'cyber_clear';
    const isRgbGaming = wStyle === 'rgb_gaming';
    const isLongStem = wStyle === 'long_stem';
    const isOledSmartCase = wStyle === 'oled_case_anc';
    const isCoaxialStudio = wStyle === 'coaxial_ldac';

    const renderEarbud = (side: 'left' | 'right') => {
      const isLeft = side === 'left';
      // When lid is closed, keep buds tucked inside and hidden so they never clip through the lid
      const liftY = !accDesign.lidOpen ? 30 : isEjected ? -62 : 12;
      const liftX = isEjected ? (isLeft ? -20 : 20) : 0;
      const liftZ = isEjected ? 18 : 0;
      const tiltZ = isEjected ? (isLeft ? -10 : 10) : 0;
      const tiltY = isEjected ? (isLeft ? 16 : -16) : 0;

      const headRadius = isOpenRing
        ? '9999px'
        : isBean
        ? isLeft
          ? '26px 14px 18px 26px'
          : '14px 26px 26px 18px'
        : isRgbGaming
        ? '10px'
        : isLeft
        ? '22px 18px 18px 20px'
        : '18px 22px 20px 18px';

      const tipMode =
        isOpenRing || isBean || isLongStem
          ? 'none'
          : isCoaxialStudio
          ? 'foam_tip'
          : 'silicone';

      return (
        <div
          onClick={(e) => {
            e.stopPropagation();
            setAccDesign({
              ...accDesign,
              lidOpen: true,
              budsEjected: !accDesign.budsEjected,
            });
          }}
          className={`absolute top-0 ${
            isLeft ? 'left-5' : 'right-5'
          } w-14 h-16 cursor-pointer transition-all duration-500 ease-out ${
            !accDesign.lidOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
          style={{
            transform: `translate3d(${liftX}px, ${liftY}px, ${liftZ}px) rotateY(${tiltY}deg) rotateZ(${tiltZ}deg)`,
            transformStyle: 'preserve-3d',
          }}
          title="Click to eject or dock 3D earbuds"
        >
          {/* 3D Angled Acoustic Nozzle & Silicone / Foam Ear-Tip Dome */}
          {render3DSiliconeNozzle(isLeft, tipMode)}

          {/* Open-Fit Half-In-Ear Side Speaker Grille for Long-Stem / Bean */}
          {(isLongStem || isBean) && (
            <div
              className={`absolute top-3 ${
                isLeft ? '-right-1' : '-left-1'
              } w-2 h-4 rounded-full bg-zinc-950 border border-zinc-400/50`}
              style={{ transform: 'translateZ(2px)' }}
            />
          )}

          {/* FreeClip Ti-Wire Open-Ear C-Bridge Arch + Acoustic Sphere */}
          {isOpenRing && (
            <div
              className={`absolute top-1 ${
                isLeft ? '-right-3' : '-left-3'
              } w-7 h-8 rounded-full border-4 border-sky-400/80 pointer-events-none`}
              style={{ transform: 'translateZ(2px)' }}
            />
          )}

          {/* 8-Layer Volumetric Acoustic Concha Housing */}
          {[-7, -5, -3, -1, 1, 3, 5, 7].map((z, idx) => {
            const isFront = idx === 7;
            const isBack = idx === 0;
            const scaleFactor =
              idx === 0 || idx === 7 ? 0.88 : idx === 1 || idx === 6 ? 0.95 : 1;
            return (
              <div
                key={z}
                className={`absolute top-0 ${
                  isLeft ? 'left-1.5' : 'right-1.5'
                } w-11 ${isBean ? 'h-13' : 'h-10'} ${
                  isOpenRing
                    ? 'border-[3.5px] border-sky-400/80'
                    : isRgbGaming
                    ? 'border border-emerald-400/60'
                    : 'border border-black/25'
                } flex items-center justify-center`}
                style={{
                  height: isBean ? '50px' : '40px',
                  borderRadius: headRadius,
                  backgroundColor: isTransparentCyber ? 'rgba(24,24,27,0.75)' : accDesign.color,
                  filter: `brightness(${0.74 + idx * 0.045})`,
                  transform: `translateZ(${z}px) scale(${scaleFactor})`,
                  backgroundImage: isFront
                    ? 'radial-gradient(circle at 32% 26%, rgba(255,255,255,0.48), transparent 65%)'
                    : undefined,
                }}
              >
                {isFront && (
                  <>
                    {isCoaxialStudio ? (
                      /* WF-1000XM5 Gold Reference Feedforward Mic Ring */
                      <div className="w-7 h-7 rounded-full border-2 border-amber-400 bg-zinc-950/90 flex flex-col items-center justify-center shadow-inner">
                        <div className="w-2.5 h-2.5 rounded-full bg-amber-400/80 border border-amber-200" />
                        <span className="text-[5px] font-mono text-amber-300 mt-0.5">LDAC</span>
                      </div>
                    ) : isBean ? (
                      /* Galaxy Live Glossy Kidney Bean with Upper Bass Duct */
                      <div className="flex flex-col items-center justify-between h-full py-1.5">
                        <div className="w-4 h-1.5 rounded-full bg-zinc-950/80 border border-white/20" />
                        <span className={`text-[7px] font-mono font-black ${textColor}`}>
                          {isLeft ? 'L' : 'R'}
                        </span>
                      </div>
                    ) : isDotForm ? (
                      <div className="w-7 h-7 rounded-full border-2 border-sky-400/60 bg-zinc-950/90 flex flex-col items-center justify-center shadow-inner">
                        <div className="w-2 h-2 rounded-full bg-sky-400 shadow-[0_0_6px_#38bdf8]" />
                        <span className="text-[5px] font-mono text-zinc-300 mt-0.5">
                          {isLeft ? 'L' : 'R'}
                        </span>
                      </div>
                    ) : isRgbGaming ? (
                      <div className="w-8 h-6 rounded bg-zinc-950 border border-emerald-400 flex items-center justify-center shadow-[0_0_10px_rgba(16,185,129,0.6)]">
                        <div className="w-5 h-1 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />
                      </div>
                    ) : (
                      <div className="flex items-center gap-1">
                        {/* Acoustic Pressure Relief Vent Grille */}
                        <div
                          className="w-4 h-2 rounded-full bg-zinc-950 border border-white/25 shadow-inner"
                          style={{
                            backgroundImage:
                              'radial-gradient(rgba(255,255,255,0.35) 0.5px, transparent 0.5px)',
                            backgroundSize: '2px 2px',
                          }}
                        />
                        {accDesign.ancDb > 0 && (
                          <div className="w-1.5 h-1.5 rounded-full bg-sky-400 shadow-[0_0_5px_#38bdf8]" />
                        )}
                      </div>
                    )}
                  </>
                )}
                {isBack && (
                  /* Optical In-Ear Skin Detection Sensor Window */
                  <div className="w-4 h-4 rounded-full bg-zinc-950 border border-white/20 flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-sky-400/60" />
                  </div>
                )}
              </div>
            );
          })}

          {/* 3D Sculpted Force-Sensor Stem (For Stemmed TWS Blueprints) */}
          {!isDotForm &&
            [-3.5, -1.5, 0.5, 2.5, 4].map((z, idx) => (
              <div
                key={z}
                className={`absolute top-7 ${
                  isLeft ? 'left-2.5' : 'right-2.5'
                } w-4 ${
                  isLongStem ? 'h-14' : 'h-11'
                } rounded-b-full border ${
                  isTransparentCyber
                    ? 'border-white/40'
                    : isRgbGaming
                    ? 'border-emerald-400/50'
                    : 'border-black/25'
                } flex flex-col items-center justify-between pt-2 pb-0.5 shadow-md`}
                style={{
                  backgroundColor: isTransparentCyber ? 'rgba(24,24,27,0.72)' : accDesign.color,
                  filter: `brightness(${0.78 + idx * 0.055})`,
                  transform: `translateZ(${z}px)`,
                  backgroundImage:
                    idx === 4
                      ? 'linear-gradient(90deg, rgba(255,255,255,0.38), transparent 55%, rgba(0,0,0,0.28))'
                      : undefined,
                }}
              >
                {idx === 4 && (
                  <>
                    {/* Transparent Skeleton Internal PCB & Polarity Magnet OR Force Sensor */}
                    {isTransparentCyber ? (
                      <div className="flex flex-col items-center gap-0.5">
                        <div className="w-2 h-2 rounded-full bg-rose-500 border border-white/50" />
                        <div className="w-1.5 h-3.5 rounded-sm bg-amber-400/80 border border-amber-200" />
                      </div>
                    ) : isRgbGaming ? (
                      <div className="w-1 h-5 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />
                    ) : (
                      <div className="w-1.5 h-4 rounded-full bg-black/25 border border-white/25" />
                    )}
                    {/* Bottom Gold/Metallic Charging Contact Ring */}
                    <div className="w-full h-2 bg-gradient-to-r from-zinc-300 via-white to-zinc-400 border-t border-black/30 rounded-b-full" />
                  </>
                )}
              </div>
            ))}
        </div>
      );
    };

    const caseWidthClass = isLongStem || isBean ? 'w-44' : 'w-52';

    return (
      <div
        className={`relative ${caseWidthClass} h-48 select-none mt-8`}
        style={{
          transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Interactive Case Lid / Eject Quick-Toggle Bar */}
        <div
          onMouseDown={(e) => e.stopPropagation()}
          className="absolute -top-10 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-40"
          style={{ transform: 'translateX(-50%) translateZ(24px)' }}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              const nextOpen = !accDesign.lidOpen;
              setAccDesign({
                ...accDesign,
                lidOpen: nextOpen,
                budsEjected: nextOpen ? accDesign.budsEjected : false,
              });
            }}
            className="px-2.5 py-0.5 rounded bg-zinc-900/95 border border-sky-400/40 text-[8px] font-mono font-bold text-sky-300 hover:bg-zinc-800 cursor-pointer whitespace-nowrap shadow"
          >
            {accDesign.lidOpen ? 'Close Lid' : 'Open Lid'}
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setAccDesign({
                ...accDesign,
                lidOpen: true,
                budsEjected: !accDesign.budsEjected,
              });
            }}
            className="px-2.5 py-0.5 rounded bg-zinc-900/95 border border-emerald-400/40 text-[8px] font-mono font-bold text-emerald-300 hover:bg-zinc-800 cursor-pointer whitespace-nowrap shadow"
          >
            {isEjected ? 'Dock Buds' : 'Pop Out Buds'}
          </button>
        </div>

        {/* Left & Right 3D Earbuds Container */}
        <div
          className="absolute inset-x-0 top-[44px] h-[96px]"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {renderEarbud('left')}
          {renderEarbud('right')}
        </div>

        {/* Lower Charging Case Body */}
        <div
          className="absolute inset-x-0 bottom-0 h-[108px]"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {zSlices.map((z, idx) => {
            const distFromCenter = Math.abs(z) / 16;
            const scaleXY = 1 - Math.pow(distFromCenter, 3) * 0.04;
            return (
              <div
                key={z}
                className={`absolute inset-0 ${
                  isRgbGaming ? 'rounded-b-2xl' : 'rounded-b-[36px]'
                } rounded-t-[6px] border ${
                  isTransparentCyber ? 'border-white/30' : 'border-black/20'
                }`}
                style={{
                  backgroundColor: isTransparentCyber ? 'rgba(24,24,27,0.72)' : accDesign.color,
                  filter: `brightness(${0.75 + (idx / zSlices.length) * 0.25})`,
                  transform: `translateZ(${z}px) scale(${scaleXY})`,
                }}
              />
            );
          })}

          {/* Front Face of Charging Case */}
          <div
            className={`absolute inset-0 ${
              isRgbGaming ? 'rounded-b-2xl' : 'rounded-b-[36px]'
            } rounded-t-[6px] border ${
              isTransparentCyber ? 'border-white/35' : 'border-black/20'
            } shadow-2xl flex flex-col items-center justify-between py-3`}
            style={{
              backgroundColor: isTransparentCyber ? 'rgba(24,24,27,0.78)' : accDesign.color,
              transform: 'translateZ(18px) scale(0.96)',
              backgroundImage:
                'linear-gradient(180deg, rgba(255,255,255,0.28) 0%, transparent 45%, rgba(0,0,0,0.22) 100%)',
            }}
          >
            <div className="w-full px-5 flex flex-col items-center gap-1.5">
              <div className="w-14 h-1.5 rounded-full bg-black/30 shadow-inner" />
              <div
                className={`w-2 h-2 rounded-full ${
                  isRgbGaming
                    ? 'bg-emerald-400 shadow-[0_0_8px_#10b981]'
                    : 'bg-sky-400 shadow-[0_0_8px_#38bdf8]'
                }`}
              />
            </div>

            {/* Blueprint-Specific Case Front Feature (OLED Smart Screen / Transparent Coil / RGB / Standard) */}
            {isOledSmartCase ? (
              <div className="w-28 h-14 rounded-xl bg-zinc-950 border-2 border-sky-400/60 p-1.5 flex flex-col justify-between shadow-[0_0_15px_rgba(56,189,248,0.25)]">
                <div className="flex items-center justify-between text-[6px] font-mono text-emerald-400 font-bold">
                  <span>L 100%</span>
                  <span className="text-sky-300">{accDesign.codecs}</span>
                  <span>R 100%</span>
                </div>
                <div className="text-[8px] font-mono font-black text-white text-center truncate">
                  {accDesign.ancDb > 0 ? `ANC -${accDesign.ancDb}dB` : 'HI-FI STUDIO'}
                </div>
                <div className="flex items-end justify-center gap-0.5 h-2">
                  <div className="w-1 h-1.5 bg-sky-400 rounded-t-sm" />
                  <div className="w-1 h-2 bg-emerald-400 rounded-t-sm" />
                  <div className="w-1 h-1 bg-sky-400 rounded-t-sm" />
                  <div className="w-1 h-2 bg-amber-400 rounded-t-sm" />
                  <div className="w-1 h-1.5 bg-sky-400 rounded-t-sm" />
                </div>
              </div>
            ) : isTransparentCyber ? (
              <div className="w-12 h-12 rounded-full border-4 border-amber-500/70 bg-zinc-900/90 flex items-center justify-center shadow-inner">
                <div className="w-6 h-6 rounded-full border-2 border-amber-300/60 flex items-center justify-center">
                  <span className="text-[6px] font-mono text-amber-300 font-bold">COIL</span>
                </div>
              </div>
            ) : isRgbGaming ? (
              <div className="flex flex-col items-center gap-1">
                <div className="w-20 h-1.5 rounded-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-violet-500 shadow-[0_0_10px_#10b981]" />
                <div className="text-[9px] font-mono font-black tracking-widest uppercase text-emerald-400">
                  {accDesign.name}
                </div>
              </div>
            ) : (
              <div className="text-center px-2">
                <div
                  className={`text-[10px] font-extrabold tracking-[0.22em] uppercase truncate ${textColor}`}
                >
                  {accDesign.name}
                </div>
                <div className={`text-[7px] font-mono uppercase opacity-75 mt-0.5 ${textColor}`}>
                  BT {accDesign.btVersion} • {accDesign.codecs} • {accDesign.ancDb}dB ANC
                </div>
              </div>
            )}
          </div>

          {/* Rear Face of Charging Case (Metallic Hinge + Pairing Button + Qi Coil) */}
          <div
            className={`absolute inset-0 ${
              isRgbGaming ? 'rounded-b-2xl' : 'rounded-b-[36px]'
            } rounded-t-[6px] border border-black/25 flex flex-col items-center justify-between py-3.5`}
            style={{
              backgroundColor: accDesign.color,
              filter: 'brightness(0.88)',
              transform: 'translateZ(-18px) rotateY(180deg) scale(0.96)',
            }}
          >
            <div className="w-20 h-4 bg-gradient-to-b from-zinc-200 via-zinc-400 to-zinc-600 rounded-sm border border-black/35 shadow-inner flex items-center justify-center">
              <div className="w-12 h-0.5 bg-black/30 rounded-full" />
            </div>
            <div className="w-5 h-5 rounded-full border border-black/25 bg-black/10 shadow-inner" />
            <div className={`text-[7px] font-mono text-center opacity-70 leading-tight ${textColor}`}>
              <div>
                {accDesign.driverSize}MM TRANSDUCER • BT {accDesign.btVersion}
              </div>
              <div>
                {accDesign.batteryBuds}H + {accDesign.batteryCase}H • IPX{accDesign.ipRating}
              </div>
            </div>
          </div>

          {/* Top Rim of Lower Case: Magnetic Charging Wells & Gold Pogo Pins */}
          <div
            className="absolute left-1 right-1 flex items-center justify-around px-3 rounded-full border border-black/30 bg-zinc-950"
            style={{
              top: '-16px',
              height: '32px',
              transform: 'rotateX(90deg)',
            }}
          >
            <div className="w-14 h-6 rounded-full bg-black border border-white/15 shadow-inner flex items-center justify-between px-2.5">
              <span className="text-[7px] font-mono font-bold text-zinc-400">L</span>
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              </div>
            </div>
            <div className="w-14 h-6 rounded-full bg-black border border-white/15 shadow-inner flex items-center justify-between px-2.5">
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              </div>
              <span className="text-[7px] font-mono font-bold text-zinc-400">R</span>
            </div>
          </div>

          {/* Bottom Edge: USB-C Charging Port & Status LED */}
          <div
            className="absolute left-10 right-10 flex items-center justify-center rounded-full"
            style={{
              bottom: '-14px',
              height: '28px',
              transform: 'rotateX(-90deg)',
            }}
          >
            <div className="w-8 h-3 rounded-full bg-zinc-950 border-2 border-zinc-400/50 flex items-center justify-center shadow-inner">
              <div className="w-4 h-0.5 bg-amber-400 rounded-full" />
            </div>
          </div>
        </div>

        {/* Hinged Upper Case Lid */}
        <div
          onClick={(e) => {
            e.stopPropagation();
            const nextOpen = !accDesign.lidOpen;
            setAccDesign({
              ...accDesign,
              lidOpen: nextOpen,
              budsEjected: nextOpen ? accDesign.budsEjected : false,
            });
          }}
          className="absolute inset-x-0 top-[14px] h-[54px] cursor-pointer transition-transform duration-500 ease-out"
          style={{
            transformOrigin: '50% 100% -16px',
            transform: `rotateX(${lidAngle}deg)`,
            transformStyle: 'preserve-3d',
          }}
          title="Click to open or close case lid"
        >
          {zSlices.map((z, idx) => {
            const distFromCenter = Math.abs(z) / 16;
            const scaleXY = 1 - Math.pow(distFromCenter, 3) * 0.04;
            return (
              <div
                key={z}
                className={`absolute inset-0 ${
                  isRgbGaming ? 'rounded-t-2xl' : 'rounded-t-[36px]'
                } rounded-b-[4px] border ${
                  isTransparentCyber ? 'border-white/30' : 'border-black/15'
                }`}
                style={{
                  backgroundColor: isTransparentCyber ? 'rgba(24,24,27,0.72)' : accDesign.color,
                  filter: `brightness(${0.8 + (idx / zSlices.length) * 0.22})`,
                  transform: `translateZ(${z}px) scale(${scaleXY})`,
                }}
              />
            );
          })}

          <div
            className={`absolute inset-0 ${
              isRgbGaming ? 'rounded-t-2xl' : 'rounded-t-[36px]'
            } rounded-b-[4px] border border-black/15 border-b-2 border-b-black/25 flex items-end justify-center pb-2`}
            style={{
              backgroundColor: isTransparentCyber ? 'rgba(24,24,27,0.78)' : accDesign.color,
              transform: 'translateZ(18px) scale(0.96)',
              backgroundImage:
                'linear-gradient(180deg, rgba(255,255,255,0.42) 0%, transparent 80%)',
            }}
          >
            <div className="w-12 h-1 rounded-full bg-black/25" />
          </div>

          <div
            className="absolute left-1 right-1 flex items-center justify-around px-4 rounded-full border border-black/25 bg-zinc-900"
            style={{
              bottom: '-15px',
              height: '30px',
              transform: 'rotateX(-90deg)',
            }}
          >
            <div className="w-12 h-5 rounded-full bg-black/80 border border-white/10 shadow-inner" />
            <div className="w-12 h-5 rounded-full bg-black/80 border border-white/10 shadow-inner" />
          </div>
        </div>
      </div>
    );
  };

  // ============================================================================
  // 3D MODEL 3: ERA-ACCURATE POWER ADAPTER (Charger3D)
  // ============================================================================
  const renderCharger3D = () => {
    const isBrick = chargerDesign.formFactor === 'brick';
    const isSlim = chargerDesign.formFactor === 'slim';
    const isEarlyTransformer = currentEra <= 2 && chargerDesign.wattage <= 10;

    const widthPx = isBrick ? 116 : isSlim ? 86 : 106;
    const heightPx = isBrick ? 148 : isSlim ? 152 : 108;
    const dHalf = isBrick ? 22 : isSlim ? 13 : 25;
    const radiusClass = isEarlyTransformer
      ? 'rounded-lg'
      : isBrick
      ? 'rounded-2xl'
      : isSlim
      ? 'rounded-xl'
      : 'rounded-3xl';

    const isDark = chargerDesign.color === '#18181b';
    const textColor = isDark ? 'text-white' : 'text-slate-800';
    const sliceCount = 13;

    return (
      <div
        className="relative flex items-center justify-center select-none"
        style={{
          width: `${widthPx}px`,
          height: `${heightPx}px`,
          transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* 3D Volumetric Multi-Plane Metallic AC Wall Prongs on Top */}
        {[-14, 14].map((prongX) => (
          <div
            key={`prong-${prongX}`}
            className="absolute -top-9 left-1/2 pointer-events-none"
            style={{
              width: '7px',
              height: '38px',
              transform: `translateX(calc(-50% + ${prongX}px))`,
              transformStyle: 'preserve-3d',
            }}
          >
            {[-2.5, -1, 0, 1, 2.5].map((pz) => (
              <div
                key={pz}
                className="absolute inset-0 bg-gradient-to-b from-slate-100 via-slate-300 to-slate-500 border border-slate-500 rounded-t-sm flex items-start justify-center pt-1.5 shadow"
                style={{ transform: `translateZ(${pz}px)` }}
              >
                <div className="w-1.5 h-1.5 rounded-full bg-slate-800" />
              </div>
            ))}
          </div>
        ))}

        {/* Watertight 13-Slice Volumetric 3D Adapter Body Stack */}
        {Array.from({ length: sliceCount }).map((_, i) => {
          const t = i / (sliceCount - 1);
          const z = -dHalf + t * (dHalf * 2);
          return (
            <div
              key={`chg-slice-${i}`}
              className={`absolute inset-0 ${radiusClass} border border-black/20 pointer-events-none`}
              style={{
                backgroundColor: chargerDesign.color,
                transform: `translateZ(${z.toFixed(1)}px)`,
                filter: `brightness(${(0.7 + Math.sin(t * Math.PI) * 0.28).toFixed(2)})`,
              }}
            />
          );
        })}

        {/* Front Face */}
        <div
          className={`absolute inset-0 ${radiusClass} shadow-2xl flex flex-col items-center justify-between p-4 border border-black/15 overflow-hidden`}
          style={{
            backgroundColor: chargerDesign.color,
            transform: `translateZ(${dHalf + 0.6}px)`,
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            backgroundImage: isEarlyTransformer
              ? 'repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0px, rgba(0,0,0,0.18) 3px, transparent 3px, transparent 7px)'
              : 'linear-gradient(145deg, rgba(255,255,255,0.28) 0%, transparent 50%, rgba(0,0,0,0.18) 100%)',
          }}
        >
          <div className="w-full flex justify-between items-center relative z-10">
            <div className="flex items-center gap-1.5">
              <Zap size={14} className="text-amber-500" />
              <span
                aria-hidden="true"
                className={`w-1.5 h-1.5 rounded-full ${
                  chargerDesign.gan
                    ? 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)]'
                    : 'bg-amber-400 shadow-[0_0_5px_rgba(251,191,36,0.7)]'
                }`}
              />
            </div>
            {chargerDesign.gan ? (
              <span className="text-[8px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                GaN II
              </span>
            ) : isEarlyTransformer ? (
              <span className="text-[8px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/30">
                AC-DC
              </span>
            ) : (
              <span className="text-[8px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-zinc-500/15 text-zinc-400 border border-zinc-500/30">
                Si PWM
              </span>
            )}
          </div>

          <div className="text-center my-auto relative z-10">
            <div className={`text-2xl font-black font-mono tracking-tight ${textColor}`}>
              {chargerDesign.wattage}W
            </div>
            <div
              className={`text-[8px] font-bold uppercase tracking-widest opacity-65 mt-0.5 ${textColor}`}
            >
              {chargerDesign.name}
            </div>
          </div>

          {/* Recessed Front/Bottom USB-C PD / Fast-Charge Ports */}
          <div className="w-full flex flex-col items-center gap-1 pt-1.5 border-t border-current/15 relative z-10">
            <div className="flex items-center justify-center gap-1.5">
              {isEarlyTransformer ? (
                <div className="w-4 h-4 rounded-full bg-zinc-950 border-2 border-amber-400 flex items-center justify-center shadow-inner">
                  <div className="w-1.5 h-1.5 rounded-full bg-amber-300" />
                </div>
              ) : (
                Array.from({ length: chargerDesign.ports }).map((_, i) => (
                  <div
                    key={i}
                    className="w-6 h-2 bg-zinc-950 rounded-full border border-zinc-300/60 ring-1 ring-black/40 flex items-center justify-center shadow-inner"
                  >
                    <div className="w-3.5 h-0.5 bg-amber-400 rounded-full shadow-[0_0_4px_rgba(251,191,36,0.5)]" />
                  </div>
                ))
              )}
            </div>
            <div className={`text-[7.5px] font-mono opacity-65 ${textColor}`}>
              {isEarlyTransformer
                ? '3.5MM DC BARREL'
                : `${chargerDesign.ports}x ${
                    chargerDesign.wattage >= 45 ? 'USB-C PD' : 'USB-A FAST'
                  }`}
            </div>
          </div>
        </div>

        {/* Back Regulatory & Port Face */}
        <div
          className={`absolute inset-0 ${radiusClass} border border-black/15 p-3 flex flex-col justify-between items-center`}
          style={{
            backgroundColor: chargerDesign.color,
            filter: 'brightness(0.9)',
            transform: `translateZ(-${dHalf + 0.6}px) rotateY(180deg)`,
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
        >
          <div className="w-10 h-1.5 rounded-full bg-black/25 mt-1" />
          <div className={`text-[7px] font-mono text-center opacity-55 leading-tight ${textColor}`}>
            <div className="font-bold">MODEL: {chargerDesign.name.toUpperCase()}</div>
            <div>INPUT: 100-240V~ 50/60Hz</div>
            <div>MAX OUTPUT: {chargerDesign.wattage}W PD</div>
            <div>ERA {currentEra} UL/CE CERTIFIED</div>
          </div>
          <div className="flex gap-1.5">
            {Array.from({ length: chargerDesign.ports }).map((_, i) => (
              <div
                key={i}
                className="w-7 h-2.5 bg-zinc-950 rounded-full border border-slate-500 flex items-center justify-center"
              >
                <div className="w-4 h-0.5 bg-amber-400 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // ============================================================================
  // 3D MODEL 4: ERA-ACCURATE OPERATING SYSTEM & PHONE HARDWARE MOCKUP (Software3D)
  // ============================================================================
  const renderSoftware3D = () => {
    const dHalf = 10;
    const osEra = divisionRDStatus.activeEraTier || currentEra;
    const chassisRadiusClass =
      osEra === 1 ? 'rounded-[40px]' : osEra === 2 ? 'rounded-[22px]' : 'rounded-[34px]';

    return (
      <div
        className="relative w-60 h-[430px] select-none"
        style={{
          transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Watertight 9-Slice Volumetric 3D Smartphone Chassis Stack (-9px to +9px) */}
        {[-9, -6.75, -4.5, -2.25, 0, 2.25, 4.5, 6.75, 9].map((z, idx) => (
          <div
            key={`os-chassis-${z}`}
            className={`absolute inset-0 ${chassisRadiusClass} bg-slate-800 border border-slate-600/80 pointer-events-none`}
            style={{
              transform: `translateZ(${z}px)`,
              filter: `brightness(${0.65 + idx * 0.05})`,
            }}
          />
        ))}

        {/* Protruding 3D Side Rail Volume & Power Keys */}
        {[-2, 0, 2].map((bz) => (
          <React.Fragment key={`os-btn-${bz}`}>
            <div
              className="absolute top-24 -left-1.5 w-1.5 h-10 rounded-l-full bg-slate-400 border border-white/30 pointer-events-none"
              style={{ transform: `translateZ(${bz}px)` }}
            />
            <div
              className="absolute top-36 -left-1.5 w-1.5 h-10 rounded-l-full bg-slate-400 border border-white/30 pointer-events-none"
              style={{ transform: `translateZ(${bz}px)` }}
            />
            <div
              className="absolute top-28 -right-1.5 w-1.5 h-14 rounded-r-full bg-sky-400 border border-white/40 pointer-events-none"
              style={{ transform: `translateZ(${bz}px)` }}
            />
          </React.Fragment>
        ))}

        {/* FRONT FACE — ERA-SPECIFIC PHONE HARDWARE + OS UI */}
        <div
          className={`absolute inset-0 bg-slate-950 border-2 shadow-2xl p-2 flex flex-col overflow-hidden ${
            osEra === 1
              ? 'rounded-[40px] border-slate-600 bg-slate-800'
              : osEra === 2
              ? 'rounded-[22px] border-slate-500 bg-slate-900'
              : 'rounded-[34px] border-slate-700'
          }`}
          style={{
            transform: `translateZ(${dHalf}px)`,
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
        >
          {/* ================================================================ */}
          {/* ERA I (2000-2003): CANDYBAR MONOCHROME GREEN LCD + T9 KEYPAD     */}
          {/* ================================================================ */}
          {osEra === 1 ? (
            <div className="flex-1 flex flex-col justify-between p-2 bg-slate-800 rounded-[32px] border border-white/15">
              <div className="flex flex-col items-center pt-1">
                <div className="flex gap-1 mb-1">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="w-1 h-1 rounded-full bg-black" />
                  ))}
                </div>
                <span className="text-[8px] font-mono font-black tracking-[0.25em] text-slate-300 uppercase">
                  ERA I RTOS • {currentYear}
                </span>
              </div>

              {/* Monochrome Lime-Green Backlit LCD */}
              <div className="w-full h-36 rounded-xl bg-[#84a93c] border-[3px] border-[#1f290b] p-2.5 flex flex-col justify-between text-[#111c06] font-mono shadow-inner relative overflow-hidden">
                <div
                  className="absolute inset-0 opacity-15 pointer-events-none"
                  style={{
                    backgroundImage:
                      'linear-gradient(#111c06 1px, transparent 1px), linear-gradient(90deg, #111c06 1px, transparent 1px)',
                    backgroundSize: '3px 3px',
                  }}
                />
                <div className="relative z-10 flex justify-between text-[8px] font-black border-b border-[#111c06]/30 pb-0.5">
                  <span>[||||] 2G</span>
                  <span>09:41</span>
                  <span>[####]</span>
                </div>
                <div className="relative z-10 text-center my-auto">
                  <div className="text-xs font-black uppercase tracking-wider">
                    {osDesign.name} v{osDesign.version}
                  </div>
                  <div className="text-[8px] font-bold mt-0.5">
                    FEAT {osDesign.features}/10 • SEC {osDesign.security}/10
                  </div>
                  <div className="mt-1 inline-block px-1.5 py-0.5 border border-[#111c06] text-[7px] font-black uppercase">
                    WAP 1.1 • SNAKE II
                  </div>
                </div>
                <div className="relative z-10 text-center text-[8px] font-black uppercase border-t border-[#111c06]/30 pt-0.5">
                  — Menu —
                </div>
              </div>

              {/* Navi-Key Bar */}
              <div className="flex items-center justify-between px-2 my-1">
                <div className="w-8 h-5 rounded bg-slate-300 text-slate-900 text-[8px] font-black flex items-center justify-center">
                  C
                </div>
                <div className="w-16 h-6 rounded-full bg-slate-200 border-2 border-sky-600 flex items-center justify-center">
                  <div className="w-8 h-1.5 rounded-full bg-sky-600" />
                </div>
                <div className="w-8 h-5 rounded bg-slate-300 text-slate-900 text-[8px] font-black flex items-center justify-center">
                  ▲▼
                </div>
              </div>

              {/* 3x4 T9 Physical Keypad */}
              <div className="grid grid-cols-3 gap-1.5 px-1 pb-1 flex-1">
                {['1', '2 abc', '3 def', '4 ghi', '5 jkl', '6 mno', '7 pqrs', '8 tuv', '9 wxyz', '*', '0 _', '#'].map(
                  (k) => (
                    <div
                      key={k}
                      className="rounded-full bg-slate-300 border border-slate-600 flex items-center justify-center text-[8px] font-black text-slate-900 shadow-sm"
                    >
                      {k}
                    </div>
                  )
                )}
              </div>
            </div>
          ) : osEra === 2 ? (
            /* ================================================================ */
            /* ERA II (2004-2006): SYMBIAN S60 65K COLOR TFT + 5-WAY D-PAD      */
            /* ================================================================ */
            <div className="flex-1 flex flex-col justify-between p-2 bg-slate-900 rounded-[16px] border border-white/15">
              <div className="flex justify-between items-center px-2 text-[8px] font-mono text-slate-400">
                <span>SYMBIAN S60</span>
                <div className="w-8 h-1 rounded-full bg-black" />
                <span>3G</span>
              </div>

              {/* 65K Color TFT Screen */}
              <div className="w-full h-52 rounded-md bg-gradient-to-b from-[#0c2d57] via-[#1d4ed8] to-[#09152b] border-2 border-slate-400/50 p-2 flex flex-col justify-between text-white">
                <div className="flex justify-between text-[8px] font-mono border-b border-white/20 pb-1">
                  <span className="text-sky-300 font-bold">3G UMTS</span>
                  <span>09:41</span>
                  <span className="text-emerald-300">100%</span>
                </div>
                <div className="text-center my-1">
                  <div className="text-xs font-bold truncate">
                    {osDesign.name} v{osDesign.version}
                  </div>
                  <div className="text-[8px] font-mono text-sky-200">
                    S60 Kernel • Sec {osDesign.security}/10
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-1.5 my-auto">
                  {[Smartphone, Music, Globe, Shield, Zap, Settings].map((Icon, idx) => (
                    <div
                      key={idx}
                      className="bg-white/15 border border-white/25 rounded p-1.5 flex items-center justify-center"
                    >
                      <Icon size={13} className="text-white" />
                    </div>
                  ))}
                </div>
                <div className="flex justify-between text-[8px] font-bold border-t border-white/20 pt-1">
                  <span>Options</span>
                  <span>Exit</span>
                </div>
              </div>

              {/* 5-Way Chrome D-Pad + Softkeys */}
              <div className="flex items-center justify-around py-1.5 bg-black/40 rounded-lg border border-white/10">
                <div className="w-9 h-5 rounded bg-emerald-950 border border-emerald-500/40 text-[7px] font-mono text-emerald-300 flex items-center justify-center">
                  CALL
                </div>
                <div className="w-11 h-11 rounded-xl bg-gradient-to-b from-slate-200 to-slate-500 p-1 flex items-center justify-center border border-white">
                  <div className="w-6 h-6 rounded bg-slate-900 border border-white/40" />
                </div>
                <div className="w-9 h-5 rounded bg-rose-950 border border-rose-500/40 text-[7px] font-mono text-rose-300 flex items-center justify-center">
                  END
                </div>
              </div>

              {/* Compact Keypad */}
              <div className="grid grid-cols-3 gap-1 flex-1 pt-1">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((k) => (
                  <div
                    key={k}
                    className="rounded bg-slate-950 border border-white/15 text-[8px] font-mono font-bold text-slate-200 flex items-center justify-center"
                  >
                    {k}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* ================================================================ */
            /* ERA III–VI: CAPACITIVE TOUCH SMARTPHONE OS EVOLUTION             */
            /* ================================================================ */
            <div className="relative flex-1 rounded-[26px] bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 overflow-hidden flex flex-col border border-white/10">
              {/* Era III & IV Top Earpiece Bezel */}
              {(osEra === 3 || osEra === 4 || osDesign.notchStyle === 'classic_bezel') && (
                <div className="h-6 bg-black border-b border-white/10 flex items-center justify-center gap-2 shrink-0">
                  <div className="w-8 h-1 rounded-full bg-slate-700" />
                  <div className="w-1.5 h-1.5 rounded-full bg-sky-500/50" />
                </div>
              )}

              <div className="relative z-20 flex justify-between items-center px-4 pt-2 text-[10px] text-white font-mono">
                <span>09:41</span>

                {osEra >= 5 && osDesign.notchStyle === 'notch_wide' && (
                  <div className="absolute left-1/2 -translate-x-1/2 top-0 w-24 h-5 bg-black rounded-b-xl flex items-center justify-center gap-2 border-b border-x border-white/10">
                    <div className="w-7 h-1 rounded-full bg-slate-800" />
                    <div className="w-2 h-2 rounded-full bg-sky-900/60" />
                  </div>
                )}

                {osEra >= 5 && osDesign.notchStyle === 'hole_punch' && (
                  <div className="absolute left-1/2 -translate-x-1/2 top-2 w-3.5 h-3.5 bg-black rounded-full border border-white/15 flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-sky-400/40" />
                  </div>
                )}

                {osEra >= 5 && osDesign.notchStyle === 'dynamic_island' && (
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      setIslandExpanded(!islandExpanded);
                    }}
                    className={`absolute left-1/2 -translate-x-1/2 top-1.5 bg-black rounded-full flex items-center justify-between px-2.5 transition-all duration-300 cursor-pointer border border-white/15 ${
                      islandExpanded ? 'w-40 h-11' : 'w-20 h-5'
                    }`}
                    title="Click to toggle Dynamic Island"
                  >
                    {islandExpanded ? (
                      <>
                        <div className="flex items-center gap-2">
                          <div className="w-5 h-5 rounded-full bg-sky-500/20 flex items-center justify-center">
                            <Music size={10} className="text-sky-400" />
                          </div>
                          <div className="leading-tight">
                            <div className="text-[8px] font-sans font-bold text-white">
                              Lossless Audio
                            </div>
                            <div className="text-[7px] text-sky-400">{osDesign.name}</div>
                          </div>
                        </div>
                        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      </>
                    ) : (
                      <>
                        <div className="w-2 h-2 rounded-full bg-slate-800" />
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      </>
                    )}
                  </div>
                )}

                {osEra >= 6 && osDesign.notchStyle === 'under_display' && (
                  <div className="absolute left-1/2 -translate-x-1/2 top-2 w-4 h-4 rounded-full border border-dashed border-white/20" />
                )}

                <div className="flex gap-1.5 items-center">
                  <Wifi size={10} />
                  <BatteryCharging size={11} />
                </div>
              </div>

              <div className="relative z-10 flex-1 p-3 flex flex-col justify-between mt-2">
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-white/[0.08] backdrop-blur-md rounded-xl border border-white/15 p-2">
                    <div className="text-[7px] font-mono text-sky-400 uppercase font-bold">
                      {osEra === 3
                        ? 'AQUA TOUCH 1.0'
                        : osEra === 4
                        ? '64-BIT FLAT UI'
                        : osEra === 5
                        ? 'GESTURE OLED'
                        : 'NEURAL SPATIAL OS'}
                    </div>
                    <div className="text-xs font-bold text-white mt-0.5 truncate">
                      {osDesign.name} v{osDesign.version}
                    </div>
                    <div className="text-[8px] text-slate-400 font-mono mt-0.5">
                      Sec {osDesign.security}/10 • UI {osDesign.uiSmooth}/10
                    </div>
                  </div>
                  <div className="bg-white/[0.08] backdrop-blur-md rounded-xl border border-white/15 p-2 flex flex-col justify-between">
                    <div className="text-[7px] font-mono text-emerald-400 uppercase font-bold">
                      ERA {osEra} STACK
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1">
                      <span className="text-[8px] px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 font-mono">
                        D{osDesign.features}
                      </span>
                      {osDesign.hasAOD && (
                        <span className="text-[8px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono">
                          AOD
                        </span>
                      )}
                      {osDesign.hasAI && (
                        <span className="text-[8px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono">
                          AI
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 my-auto">
                  {[
                    { icon: Smartphone, bg: 'bg-sky-500' },
                    { icon: Music, bg: 'bg-rose-500' },
                    { icon: Globe, bg: 'bg-emerald-500' },
                    { icon: Shield, bg: 'bg-indigo-500' },
                    { icon: Zap, bg: 'bg-amber-500' },
                    { icon: Bot, bg: 'bg-violet-500' },
                    { icon: Activity, bg: 'bg-teal-500' },
                    { icon: Settings, bg: 'bg-slate-600' },
                  ].map((app, i) => (
                    <div key={i} className="flex flex-col items-center gap-1">
                      <div
                        className={`w-9 h-9 rounded-xl ${app.bg} border border-white/25 flex items-center justify-center shadow relative overflow-hidden`}
                      >
                        {osEra === 3 && (
                          <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/50 to-transparent" />
                        )}
                        <app.icon size={15} className="text-white relative z-10" />
                      </div>
                      <div className="w-6 h-1 bg-white/15 rounded-full" />
                    </div>
                  ))}
                </div>

                <div className="h-11 bg-white/10 backdrop-blur-md rounded-2xl border border-white/15 px-3 flex justify-between items-center">
                  {[Smartphone, Music, Globe, Settings].map((Icon, i) => (
                    <div
                      key={i}
                      className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center border border-white/10"
                    >
                      <Icon size={14} className="text-white" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Era III & IV Physical Home / Touch-ID Chin */}
              {(osEra === 3 || osEra === 4 || osDesign.notchStyle === 'classic_bezel') && (
                <div className="h-9 bg-black border-t border-white/10 flex items-center justify-center shrink-0">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center ${
                      osEra === 4
                        ? 'border-2 border-amber-300/80 bg-slate-950'
                        : 'border border-white/30 bg-zinc-900'
                    }`}
                  >
                    {osEra === 3 && (
                      <div className="w-2 h-2 rounded-[2px] border border-white/40" />
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* BACK FACE WITH 3D REAR CAMERA ISLAND */}
        <div
          className={`absolute inset-0 bg-slate-900 ${chassisRadiusClass} border-2 border-slate-700 flex flex-col items-center justify-center`}
          style={{
            transform: `translateZ(-${dHalf}px) rotateY(180deg)`,
            transformStyle: 'preserve-3d',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
        >
          <div
            className="absolute top-5 left-5 w-16 h-16 rounded-2xl bg-slate-950 border border-white/25 p-2 grid grid-cols-2 gap-1.5 place-items-center shadow-2xl"
            style={{ transform: 'translateZ(4px)' }}
          >
            <div className="w-5 h-5 rounded-full bg-black border border-sky-400/50 flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-sky-500/40" />
            </div>
            <div className="w-5 h-5 rounded-full bg-black border border-sky-400/50 flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-sky-500/40" />
            </div>
            <div className="w-5 h-5 rounded-full bg-black border border-sky-400/50 flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-sky-500/40" />
            </div>
            <div className="w-3 h-3 rounded-full bg-amber-200 shadow-[0_0_6px_#fde047]" />
          </div>

          <Cpu size={36} className="text-slate-600 mb-2 mt-8" />
          <div className="text-xs font-bold tracking-[0.25em] text-slate-400 uppercase">
            {osDesign.name}
          </div>
          <div className="text-[8px] font-mono text-slate-500 mt-1">
            ERA {osEra} • {osDesign.supportYears}YR SUPPORT • {currentYear}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="h-full w-full flex flex-col md:flex-row bg-zinc-950 text-zinc-200 overflow-hidden">
      {/* LEFT: R&D-INTERCONNECTED ENGINEERING WORKSTATION */}
      <div className="w-full md:w-[400px] flex flex-col bg-zinc-925 border-r border-white/[0.08] z-20 h-1/2 md:h-full shrink-0">
        {/* Header & Era Badge */}
        <div className="p-3.5 border-b border-white/[0.08] shrink-0">
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-xs font-bold text-white flex items-center gap-2 uppercase tracking-wider">
              <CircuitBoard style={{ color: 'var(--brand-accent)' }} size={15} /> Component R&amp;D Lab
            </h2>
            <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md bg-white/[0.06] text-zinc-300 border border-white/[0.08]">
              {currentEraMeta.title.split('·')[0].trim()} · {currentYear}
            </span>
          </div>

          {/* Division Tabs */}
          <div className="grid grid-cols-4 gap-1 bg-zinc-950 p-1 rounded-lg border border-white/[0.08] mb-2.5">
            {(['CPU', 'OS', 'ACCESSORY', 'CHARGER'] as LabTab[]).map((t) => {
              const isActive = activeTab === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setActiveTab(t);
                    setSubView('DESIGN');
                    setRotation({ x: -18, y: 28 });
                  }}
                  className={`press-scale relative py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-md ${
                    isActive
                      ? 'text-white'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="lab-division-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 35 }}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-md shadow-sm"
                      style={{ backgroundColor: 'var(--brand-accent)' }}
                    />
                  )}
                  <span className="relative z-10">{t === 'ACCESSORY' ? 'AUDIO' : t}</span>
                </button>
              );
            })}
          </div>

          {/* Live R&D Foundation & Ceiling Sync Banner */}
          <div
            className="bg-zinc-950/90 border rounded-xl p-2.5 mb-2.5"
            style={{ borderColor: 'var(--brand-accent-border)' }}
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <Beaker size={12} style={{ color: 'var(--brand-accent)' }} className="shrink-0" />
                <span className="text-[10px] font-bold text-white truncate">
                  R&amp;D Base: {divisionRDStatus.activeNodeName}
                </span>
              </div>
              <button
                type="button"
                onClick={syncToRDCeiling}
                className="press-scale px-2 py-0.5 rounded text-white text-[9px] font-bold uppercase shrink-0 flex items-center gap-1 hover:brightness-110"
                style={{ backgroundColor: 'var(--brand-accent)' }}
                title="Set all specs to highest unlocked R&D limits"
              >
                <Sparkles size={10} /> Max R&amp;D
              </button>
            </div>
            <div className="text-[9px] font-mono text-zinc-400 truncate">
              {divisionRDStatus.summary}
            </div>
            {divisionRDStatus.nextNode ? (
              <div className="flex items-center justify-between gap-2 mt-1.5 pt-1.5 border-t border-white/[0.06]">
                <span className="text-[9px] text-amber-300/90 font-mono truncate">
                  Next: {divisionRDStatus.nextNode.name} (E{divisionRDStatus.nextNode.tier})
                </span>
                {onOpenResearch && (
                  <button
                    type="button"
                    onClick={onOpenResearch}
                    className="text-[9px] font-mono font-semibold text-zinc-200 hover:text-white flex items-center gap-1 shrink-0"
                  >
                    <GitBranch size={10} /> R&amp;D Tree
                  </button>
                )}
              </div>
            ) : (
              <div className="mt-1 pt-1 border-t border-white/[0.06] text-[9px] font-mono text-emerald-400 flex items-center gap-1">
                <CheckCircle2 size={10} /> All {divisionRDStatus.branch} R&amp;D Mastered
              </div>
            )}
          </div>

          <div className="flex gap-1 border-b border-white/[0.06]">
            {[
              { id: 'DESIGN', icon: PenTool, label: 'R&D Specs' },
              { id: 'MFG', icon: Factory, label: 'Yield & BOM' },
              { id: 'MARKET', icon: TrendingUp, label: 'Sales & Licensing' },
            ].map((v) => {
              const active = subView === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSubView(v.id as SubView)}
                  className={`relative flex-1 pb-2 text-[10px] font-bold uppercase flex justify-center items-center gap-1.5 transition-colors ${
                    active ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  <v.icon size={12} /> {v.label}
                  {active && (
                    <motion.span
                      layoutId="lab-subview-underline"
                      transition={{ type: 'spring', stiffness: 460, damping: 35 }}
                      aria-hidden="true"
                      className="absolute inset-x-1 bottom-0 h-[2px] rounded-full"
                      style={{ backgroundColor: 'var(--brand-accent)' }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Inspector Controls */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-3.5 min-h-0">
          {subView === 'DESIGN' && (
            <>
              <ConfigCard
                title="Designation"
                badge={`Era ${currentEra} • ${currentYear}`}
                icon={Layers}
              >
                <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block mb-1.5">
                  Model / Codename
                </label>
                <input
                  className="w-full bg-zinc-950 border border-white/[0.12] text-xs px-3 py-2 rounded-lg text-white font-semibold outline-none transition-colors"
                  value={currentCodename}
                  onChange={(e) => setCurrentCodename(e.target.value)}
                />
              </ConfigCard>

              {/* ============================================================ */}
              {/* TAB 1: SILICON FOUNDRY (CPU) — R&D GATED                     */}
              {/* ============================================================ */}
              {activeTab === 'CPU' && (
                <>
                  <ConfigCard
                    title="Wafer Lithography Node (R&D)"
                    badge={`${activeLithoSpec.nm}nm Active`}
                    icon={CircuitBoard}
                  >
                    <div className="grid grid-cols-3 gap-1.5 mb-3">
                      {CPU_LITHO_NODES.map((node) => {
                        const isUnlocked = unlockedTech.includes(node.reqTech);
                        const isSelected = cpuDesign.nm === node.nm;
                        return (
                          <button
                            key={node.nm}
                            disabled={!isUnlocked}
                            onClick={() => {
                              setCpuDesign((prev) => ({
                                ...prev,
                                nm: node.nm,
                                cores: Math.min(prev.cores, node.maxCores),
                                speed: Number(Math.min(prev.speed, node.maxSpeed).toFixed(1)),
                                gpuTier: Math.min(prev.gpuTier, node.maxGpu),
                                npuCores: Math.min(prev.npuCores, node.maxNpu),
                              }));
                            }}
                            className={`p-2 rounded-lg border text-left transition-all ${
                              isSelected
                                ? 'bg-sky-500/20 border-sky-400 text-white'
                                : isUnlocked
                                ? 'bg-slate-950 border-white/10 text-slate-300 hover:border-white/30'
                                : 'bg-slate-950/40 border-white/[0.04] text-slate-600 cursor-not-allowed'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-mono font-bold">{node.nm}nm</span>
                              {isUnlocked ? (
                                <span className="text-[8px] font-mono text-sky-400">
                                  E{node.era}
                                </span>
                              ) : (
                                <Lock size={10} className="text-slate-600" />
                              )}
                            </div>
                            <div className="text-[8px] font-mono truncate opacity-75 mt-0.5">
                              {isUnlocked ? `${node.maxCores}C • ${node.maxSpeed}GHz` : `Era ${node.era} R&D`}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                      Heat Spreader Finish
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {Object.values(CHIP_SKINS).map((s) => (
                        <button
                          key={s.id}
                          onClick={() => setCpuDesign({ ...cpuDesign, skin: s.id })}
                          className={`py-2 rounded-lg border flex flex-col items-center gap-1 transition-colors ${
                            cpuDesign.skin === s.id
                              ? 'border-sky-400 bg-sky-500/10'
                              : 'border-white/[0.06] bg-slate-950'
                          }`}
                        >
                          <div className={`w-4 h-4 rounded ${s.bg}`} />
                          <span className="text-[9px] font-semibold text-slate-300">{s.name}</span>
                        </button>
                      ))}
                    </div>
                  </ConfigCard>

                  <ConfigCard
                    title="Core & Clock Architecture"
                    badge={`Ceiling: ${activeLithoSpec.label}`}
                    icon={Cpu}
                  >
                    <GlassSlider
                      label="CPU Cores"
                      value={cpuDesign.cores}
                      min={1}
                      max={activeLithoSpec.maxCores}
                      step={1}
                      onChange={(v: number) => setCpuDesign({ ...cpuDesign, cores: v })}
                      unit="C"
                      color="cyan"
                      ceilingHint={`${activeLithoSpec.nm}nm R&D`}
                    />
                    <GlassSlider
                      label="Peak Clock"
                      value={cpuDesign.speed}
                      min={0.2}
                      max={activeLithoSpec.maxSpeed}
                      step={0.1}
                      onChange={(v: number) => setCpuDesign({ ...cpuDesign, speed: v })}
                      unit="GHz"
                      color="cyan"
                      ceilingHint={`${activeLithoSpec.nm}nm R&D`}
                    />
                    <GlassSlider
                      label="GPU Cluster Tier"
                      value={cpuDesign.gpuTier}
                      min={1}
                      max={activeLithoSpec.maxGpu}
                      step={1}
                      onChange={(v: number) => setCpuDesign({ ...cpuDesign, gpuTier: v })}
                      unit="G"
                      color="emerald"
                      ceilingHint={`${activeLithoSpec.nm}nm R&D`}
                    />
                    {activeLithoSpec.maxNpu > 0 ? (
                      <GlassSlider
                        label="Neural Engine (NPU)"
                        value={cpuDesign.npuCores}
                        min={0}
                        max={activeLithoSpec.maxNpu}
                        step={4}
                        onChange={(v: number) => setCpuDesign({ ...cpuDesign, npuCores: v })}
                        unit=" TOPS"
                        color="amber"
                        ceilingHint={`${activeLithoSpec.nm}nm R&D`}
                      />
                    ) : (
                      <div className="p-2.5 rounded-lg bg-slate-950/80 border border-white/[0.06] flex items-center justify-between text-[10px]">
                        <div className="flex items-center gap-2 text-slate-500">
                          <Lock size={12} />
                          <span>Neural Engine (NPU)</span>
                        </div>
                        <span className="font-mono text-[9px] text-amber-400/80">
                          Requires 7nm DUV (Era IV R&D)
                        </span>
                      </div>
                    )}
                  </ConfigCard>

                  <ConfigCard title="Thermal R&D Synergy" icon={Thermometer}>
                    <div className="grid grid-cols-2 gap-2">
                      <div
                        className={`p-2 rounded-lg border text-[10px] ${
                          caps.cpu.hasVaporChamber
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                            : 'bg-slate-950 border-white/5 text-slate-500'
                        }`}
                      >
                        <div className="font-bold flex items-center justify-between">
                          <span>Vapor Chamber</span>
                          {caps.cpu.hasVaporChamber ? <CheckCircle2 size={11} /> : <Lock size={11} />}
                        </div>
                        <div className="text-[8px] font-mono mt-0.5 opacity-80">
                          {caps.cpu.hasVaporChamber ? '+12 PTS • -8% Cost' : 'Era V R&D'}
                        </div>
                      </div>
                      <div
                        className={`p-2 rounded-lg border text-[10px] ${
                          caps.cpu.hasCryoMatrix
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                            : 'bg-slate-950 border-white/5 text-slate-500'
                        }`}
                      >
                        <div className="font-bold flex items-center justify-between">
                          <span>Cryo-Matrix</span>
                          {caps.cpu.hasCryoMatrix ? <CheckCircle2 size={11} /> : <Lock size={11} />}
                        </div>
                        <div className="text-[8px] font-mono mt-0.5 opacity-80">
                          {caps.cpu.hasCryoMatrix ? '+28 PTS • -12% Cost' : 'Era VI R&D'}
                        </div>
                      </div>
                    </div>
                  </ConfigCard>
                </>
              )}

              {/* ============================================================ */}
              {/* TAB 2: OPERATING SYSTEM LAB (OS) — R&D GATED                 */}
              {/* ============================================================ */}
              {activeTab === 'OS' && (
                <>
                  <ConfigCard
                    title="Kernel & UX Depth (R&D Gated)"
                    badge={`Max ${caps.os.maxFeat}/10`}
                    icon={Smartphone}
                  >
                    <GlassSlider
                      label="Feature Depth"
                      value={osDesign.features}
                      min={1}
                      max={caps.os.maxFeat}
                      step={1}
                      onChange={(v: number) => setOsDesign({ ...osDesign, features: v })}
                      unit="/10"
                      color="cyan"
                      ceilingHint="Software R&D"
                    />
                    <GlassSlider
                      label="Sandboxed Security"
                      value={osDesign.security}
                      min={1}
                      max={caps.os.maxSec}
                      step={1}
                      onChange={(v: number) => setOsDesign({ ...osDesign, security: v })}
                      unit="/10"
                      color="emerald"
                      ceilingHint="Software R&D"
                    />
                    <GlassSlider
                      label="Frame Pacing"
                      value={osDesign.uiSmooth}
                      min={1}
                      max={caps.os.maxSmooth}
                      step={1}
                      onChange={(v: number) => setOsDesign({ ...osDesign, uiSmooth: v })}
                      unit="/10"
                      color="purple"
                      ceilingHint="Software R&D"
                    />
                  </ConfigCard>

                  <ConfigCard title="System Capabilities (R&D Unlocks)" icon={Zap}>
                    <div className="flex gap-2 mb-2">
                      <Toggle
                        label="AOD"
                        value={osDesign.hasAOD}
                        onChange={(v: boolean) => setOsDesign({ ...osDesign, hasAOD: v })}
                        icon={Clock}
                        locked={!caps.os.canAOD}
                        lockReason="64-Bit OS / Curved OLED (Era IV)"
                      />
                      <Toggle
                        label="Neural AI"
                        value={osDesign.hasAI}
                        onChange={(v: boolean) => setOsDesign({ ...osDesign, hasAI: v })}
                        icon={Bot}
                        locked={!caps.os.canAI}
                        lockReason="7nm NPU / Neural OS (Era IV+)"
                      />
                    </div>
                    <div className="flex mb-3">
                      <Toggle
                        label="Preloaded Partner Suite (+Rev / -Appeal)"
                        value={osDesign.hasBloatware}
                        onChange={(v: boolean) => setOsDesign({ ...osDesign, hasBloatware: v })}
                        icon={Briefcase}
                        locked={!caps.os.canBloatware}
                        lockReason="Symbian S60 Runtime (Era II)"
                      />
                    </div>

                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                      Display Cutout Architecture (Camera & Display R&D)
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {caps.os.notchOptions.map((opt) => {
                        const isSelected = osDesign.notchStyle === opt.id;
                        return (
                          <button
                            key={opt.id}
                            disabled={!opt.unlocked}
                            onClick={() => setOsDesign({ ...osDesign, notchStyle: opt.id })}
                            className={`p-2 rounded-lg border text-left transition-colors ${
                              isSelected
                                ? 'bg-sky-500/20 border-sky-400 text-white'
                                : opt.unlocked
                                ? 'bg-slate-950 border-white/10 text-slate-300 hover:border-white/25'
                                : 'bg-slate-950/40 border-white/[0.04] text-slate-600 cursor-not-allowed'
                            }`}
                          >
                            <div className="flex items-center justify-between text-[10px] font-bold">
                              <span>{opt.label}</span>
                              {!opt.unlocked && <Lock size={10} />}
                            </div>
                            <div className="text-[8px] font-mono opacity-75 truncate mt-0.5">
                              {opt.reqLabel}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </ConfigCard>
                </>
              )}

              {/* ============================================================ */}
              {/* TAB 3: WIRED & WIRELESS AUDIO ECOSYSTEM — ERA & R&D GATED     */}
              {/* ============================================================ */}
              {activeTab === 'ACCESSORY' && (
                <>
                  <ConfigCard
                    title="Era Audio Ecosystem Architecture"
                    badge={activeAudioCatMeta.shortLabel}
                    icon={Headphones}
                  >
                    <div className="grid grid-cols-2 gap-1.5 mb-3">
                      {caps.accessory.audioCategories.map((cat) => {
                        const isSelected = accDesign.audioCategory === cat.id;
                        return (
                          <button
                            key={cat.id}
                            disabled={!cat.unlocked}
                            onClick={() => {
                              const nextIsCans = cat.id === 'wired_headphones';
                              const defaultModelForCat =
                                cat.id === 'wired_earphones'
                                  ? 'we_1_mono_handsfree'
                                  : cat.id === 'usb_c_wired'
                                  ? 'we_8_usbc_active_anc'
                                  : cat.id === 'bt_neckband'
                                  ? 'wb_2_retractable_collar'
                                  : cat.id === 'tws_dot'
                                  ? 'wb_5_isolation_touch_dots'
                                  : 'wb_4_classic_long_stem';
                              setAccDesign((prev) => ({
                                ...prev,
                                audioCategory: cat.id,
                                audioModelId: defaultModelForCat,
                                driverSize: nextIsCans
                                  ? Math.max(32, caps.accessory.maxCanDriver)
                                  : caps.accessory.maxDriver,
                                price: nextIsCans ? 149 : cat.isWireless ? 129 : 39,
                              }));
                            }}
                            className={`p-2 rounded-lg border text-left transition-colors ${
                              isSelected
                                ? 'bg-sky-500/20 border-sky-400 text-white'
                                : cat.unlocked
                                ? 'bg-slate-950 border-white/10 text-slate-300 hover:border-white/25'
                                : 'bg-slate-950/40 border-white/[0.04] text-slate-600 cursor-not-allowed'
                            }`}
                          >
                            <div className="flex items-center justify-between text-[10px] font-bold">
                              <span className="truncate">{cat.label}</span>
                              {cat.unlocked ? (
                                <span className="text-[8px] font-mono text-sky-400 shrink-0 ml-1">
                                  E{cat.era}
                                </span>
                              ) : (
                                <Lock size={10} className="shrink-0 ml-1" />
                              )}
                            </div>
                            <div className="text-[8px] font-mono opacity-75 truncate mt-0.5">
                              {cat.unlocked
                                ? `${cat.connector.toUpperCase()} • ${
                                    cat.isWireless ? 'Wireless' : 'Lossless Wired'
                                  }`
                                : cat.reqLabel}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                        Anodized / Shell Finish ({ACC_COLORS.length} Colors)
                      </label>
                      <span className="text-[9px] font-mono font-bold text-sky-300">
                        {ACC_COLORS.find((c) => c.hex === accDesign.color)?.name || 'Custom'}
                      </span>
                    </div>
                    <div className="grid grid-cols-8 gap-2">
                      {ACC_COLORS.map((c) => (
                        <button
                          key={c.hex}
                          onClick={() => setAccDesign({ ...accDesign, color: c.hex })}
                          className={`w-7 h-7 rounded-full border-2 transition-transform ${
                            accDesign.color === c.hex
                              ? 'border-white scale-110 ring-2 ring-sky-400/50 shadow-md'
                              : 'border-white/20 opacity-80 hover:opacity-100 hover:scale-105'
                          }`}
                          style={{ backgroundColor: c.hex }}
                          title={c.name}
                        />
                      ))}
                    </div>
                  </ConfigCard>

                  {/* 12 WIRED EARPHONE TYPES / 12 WIRELESS AIRBUD TYPES SELECTOR */}
                  {!isOverEarCans && (() => {
                    const isWiredMode =
                      accDesign.audioCategory === 'wired_earphones' ||
                      accDesign.audioCategory === 'usb_c_wired';
                    const catalog = isWiredMode ? WIRED_EARPHONE_MODELS : WIRELESS_AIRBUD_MODELS;
                    return (
                      <ConfigCard
                        title={
                          isWiredMode
                            ? 'Wired Earphone Blueprint (12 Types)'
                            : 'Wireless Airbud Blueprint (12 Types)'
                        }
                        badge={`${
                          catalog.filter((m) => m.era <= Math.max(currentEra, divisionRDStatus.activeEraTier)).length
                        }/${catalog.length} Unlocked`}
                        icon={Headphones}
                      >
                        <div className="grid grid-cols-2 gap-1.5 max-h-60 overflow-y-auto pr-1 custom-scrollbar">
                          {catalog.map((model) => {
                            const unlocked =
                              model.era <= Math.max(currentEra, divisionRDStatus.activeEraTier);
                            const isSelected = accDesign.audioModelId === model.id;
                            return (
                              <button
                                key={model.id}
                                type="button"
                                disabled={!unlocked}
                                onClick={() => {
                                  if ('connector' in model) {
                                    const nextCat: AudioCategory =
                                      model.connector === 'usb_c'
                                        ? 'usb_c_wired'
                                        : 'wired_earphones';
                                    const nextCable =
                                      model.style === 'tribrid_est' || model.style === 'planar_ti'
                                        ? caps.accessory.canSilverCable
                                          ? 'silver_litz'
                                          : caps.accessory.canOfcCable
                                          ? 'ofc_braided'
                                          : 'tpe'
                                        : model.style === 'kevlar_dual' ||
                                          model.style === 'resin_stage'
                                        ? caps.accessory.canOfcCable
                                          ? 'ofc_braided'
                                          : 'tpe'
                                        : 'tpe';
                                    setAccDesign({
                                      ...accDesign,
                                      audioModelId: model.id,
                                      name: model.name,
                                      color: model.defaultColor,
                                      audioCategory: nextCat,
                                      driverSize: Math.min(
                                        model.driverMm,
                                        caps.accessory.maxDriver
                                      ),
                                      impedance: Math.min(
                                        model.impedance,
                                        caps.accessory.maxImpedance
                                      ),
                                      cableMaterial: nextCable,
                                      hasInlineMic: model.style !== 'planar_ti',
                                      ancDb:
                                        model.style === 'usbc_anc'
                                          ? Math.min(25, caps.accessory.maxAnc)
                                          : 0,
                                      price: Math.max(19, model.cost * 3),
                                    });
                                  } else {
                                    const nextWirelessCat: AudioCategory =
                                      model.style === 'bt_earhook' ||
                                      model.style === 'neck_collar' ||
                                      model.style === 'sport_wing'
                                        ? 'bt_neckband'
                                        : model.style === 'touch_dots' ||
                                          model.style === 'kidney_bean' ||
                                          model.style === 'coaxial_ldac' ||
                                          model.style === 'open_cuff'
                                        ? 'tws_dot'
                                        : 'tws_stem';
                                    setAccDesign({
                                      ...accDesign,
                                      audioModelId: model.id,
                                      name: model.name,
                                      color: model.defaultColor,
                                      audioCategory: nextWirelessCat,
                                      driverSize: Math.min(
                                        model.driverMm,
                                        caps.accessory.maxDriver
                                      ),
                                      ancDb: Math.min(model.ancDb, caps.accessory.maxAnc),
                                      batteryBuds: Math.min(
                                        model.batteryHrs,
                                        caps.accessory.maxBudsHours
                                      ),
                                      batteryCase: Math.min(
                                        model.caseHrs,
                                        caps.accessory.maxCaseHours
                                      ),
                                      codecs: caps.accessory.codecs.includes(model.codec)
                                        ? model.codec
                                        : (caps.accessory.codecs[
                                            caps.accessory.codecs.length - 1
                                          ] as any),
                                      transparency:
                                        model.ancDb >= 20 && caps.accessory.canTransparency,
                                      spatialAudio:
                                        model.era >= 5 && caps.accessory.canSpatial,
                                      wirelessCharging:
                                        model.era >= 4 && caps.accessory.canWirelessCharge,
                                      price: Math.max(39, model.cost * 3),
                                    });
                                  }
                                }}
                                className={`p-2 rounded-lg border text-left transition-all ${
                                  isSelected
                                    ? 'bg-sky-500/20 border-sky-400 text-white shadow-sm'
                                    : unlocked
                                    ? 'bg-slate-950/80 border-white/10 text-slate-300 hover:border-white/25'
                                    : 'bg-slate-950/30 border-white/5 text-slate-600 cursor-not-allowed opacity-60'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-[10px] font-bold truncate flex items-center gap-1.5">
                                    <span
                                      className="w-2 h-2 rounded-full border border-white/30 shrink-0"
                                      style={{ backgroundColor: model.defaultColor }}
                                    />
                                    <span className="truncate">{model.name}</span>
                                  </span>
                                  {!unlocked ? (
                                    <Lock size={9} className="shrink-0 text-slate-500" />
                                  ) : (
                                    <span className="text-[8px] font-mono text-sky-400 shrink-0">
                                      Era {model.era}
                                    </span>
                                  )}
                                </div>
                                <div className="text-[8px] font-mono text-slate-400 truncate mt-0.5">
                                  {model.description}
                                </div>
                                <div className="flex items-center justify-between text-[8px] font-mono mt-1 pt-1 border-t border-white/5">
                                  <span className="text-emerald-400">BOM ${model.cost}</span>
                                  <span className="text-amber-300">
                                    {model.driverMm}mm
                                    {'ancDb' in model && model.ancDb > 0
                                      ? ` • ${model.ancDb}dB`
                                      : 'impedance' in model
                                      ? ` • ${model.impedance}Ω`
                                      : ''}
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </ConfigCard>
                    );
                  })()}

                  <ConfigCard
                    title={
                      isOverEarCans
                        ? 'Studio Headphone Transducer & ANC'
                        : 'Acoustic Transducer & Isolation'
                    }
                    badge={`Max ${caps.accessory.maxAnc}dB ANC`}
                    icon={Music}
                  >
                    <GlassSlider
                      label={isOverEarCans ? 'Over-Ear Driver Diameter' : 'Dynamic / Planar Driver'}
                      value={accDesign.driverSize}
                      min={isOverEarCans ? 30 : 6}
                      max={isOverEarCans ? caps.accessory.maxCanDriver : caps.accessory.maxDriver}
                      step={1}
                      onChange={(v: number) => setAccDesign({ ...accDesign, driverSize: v })}
                      unit="mm"
                      color="cyan"
                      ceilingHint="Audio R&D"
                    />
                    {caps.accessory.maxAnc > 0 && (
                      <GlassSlider
                        label="Active Noise Cancellation"
                        value={accDesign.ancDb}
                        min={0}
                        max={caps.accessory.maxAnc}
                        step={5}
                        onChange={(v: number) => setAccDesign({ ...accDesign, ancDb: v })}
                        unit="dB"
                        color="purple"
                        ceilingHint="Audio R&D"
                      />
                    )}
                  </ConfigCard>

                  {/* WIRED HEADPHONES / WIRED EARPHONES SPECIFIC ENGINEERING */}
                  {!isWirelessAudio ? (
                    <ConfigCard
                      title="Wired Cable Metallurgy & Impedance"
                      badge={activeAudioCatMeta.connector.toUpperCase()}
                      icon={Cable}
                    >
                      <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                        Conductor & Jacket Weave
                      </label>
                      <div className="grid grid-cols-3 gap-1.5 mb-3">
                        {[
                          { id: 'tpe', label: 'TPE Shielded', unlocked: true, req: 'Era I' },
                          {
                            id: 'ofc_braided',
                            label: 'OFC Copper',
                            unlocked: caps.accessory.canOfcCable,
                            req: 'Era II DAC',
                          },
                          {
                            id: 'silver_litz',
                            label: 'Silver Litz',
                            unlocked: caps.accessory.canSilverCable,
                            req: 'Era V Spatial',
                          },
                        ].map((c) => (
                          <button
                            key={c.id}
                            disabled={!c.unlocked}
                            onClick={() =>
                              setAccDesign({ ...accDesign, cableMaterial: c.id as any })
                            }
                            className={`p-2 rounded-lg border text-left transition-colors ${
                              accDesign.cableMaterial === c.id
                                ? 'bg-sky-500/20 border-sky-400 text-white'
                                : c.unlocked
                                ? 'bg-slate-950 border-white/10 text-slate-300'
                                : 'bg-slate-950/40 border-white/5 text-slate-600 cursor-not-allowed'
                            }`}
                          >
                            <div className="text-[9px] font-bold flex items-center justify-between">
                              <span>{c.label}</span>
                              {!c.unlocked && <Lock size={9} />}
                            </div>
                            <div className="text-[8px] font-mono opacity-70 mt-0.5">{c.req}</div>
                          </button>
                        ))}
                      </div>

                      <GlassSlider
                        label="Voice Coil Impedance"
                        value={accDesign.impedance}
                        min={16}
                        max={caps.accessory.maxImpedance}
                        step={16}
                        onChange={(v: number) => setAccDesign({ ...accDesign, impedance: v })}
                        unit="Ω"
                        color="amber"
                        ceilingHint="DAC R&D"
                      />

                      <div className="flex mt-2">
                        <Toggle
                          label="Inline 3-Button Mic & Remote Pod"
                          value={accDesign.hasInlineMic}
                          onChange={(v: boolean) =>
                            setAccDesign({ ...accDesign, hasInlineMic: v })
                          }
                          icon={Mic}
                        />
                      </div>
                    </ConfigCard>
                  ) : (
                    /* WIRELESS BLUETOOTH BUDS / NECKBAND ENGINEERING */
                    <ConfigCard
                      title="Wireless Bluetooth & Case Reserve"
                      badge={`BT ${caps.accessory.btVer} (${caps.accessory.latency}ms)`}
                      icon={BatteryCharging}
                    >
                      <div className="flex gap-2 mb-2">
                        <Toggle
                          label="Transparency"
                          value={accDesign.transparency}
                          onChange={(v: boolean) =>
                            setAccDesign({ ...accDesign, transparency: v })
                          }
                          icon={Mic}
                          locked={!caps.accessory.canTransparency}
                          lockReason="BoomSound (Era III)"
                        />
                        <Toggle
                          label="Spatial 3D"
                          value={accDesign.spatialAudio}
                          onChange={(v: boolean) =>
                            setAccDesign({ ...accDesign, spatialAudio: v })
                          }
                          icon={Move}
                          locked={!caps.accessory.canSpatial}
                          lockReason="Dolby Spatial (Era V)"
                        />
                      </div>

                      <div className="flex gap-2 mb-3">
                        <Toggle
                          label="Multipoint"
                          value={accDesign.multipoint}
                          onChange={(v: boolean) =>
                            setAccDesign({ ...accDesign, multipoint: v })
                          }
                          icon={Users}
                          locked={!caps.accessory.canMultipoint}
                          lockReason="BT 5.0 (Era IV)"
                        />
                        {accDesign.audioCategory !== 'bt_neckband' && (
                          <Toggle
                            label="Qi Case"
                            value={accDesign.wirelessCharging}
                            onChange={(v: boolean) =>
                              setAccDesign({ ...accDesign, wirelessCharging: v })
                            }
                            icon={BatteryCharging}
                            locked={!caps.accessory.canWirelessCharge}
                            lockReason="Qi Power (Era IV)"
                          />
                        )}
                      </div>

                      <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                        Bluetooth Audio Codec
                      </label>
                      <div className="grid grid-cols-4 gap-1 bg-slate-950 p-1 rounded-lg border border-white/[0.06] mb-3">
                        {(['SBC', 'AAC', 'APTX', 'LDAC'] as const).map((codec) => {
                          const unlocked = caps.accessory.codecs.includes(codec);
                          const active = accDesign.codecs === codec;
                          return (
                            <button
                              key={codec}
                              disabled={!unlocked}
                              onClick={() => setAccDesign({ ...accDesign, codecs: codec })}
                              className={`py-1.5 text-[10px] font-bold uppercase rounded-md flex items-center justify-center gap-1 transition-colors ${
                                active
                                  ? 'bg-sky-500 text-slate-950'
                                  : unlocked
                                  ? 'text-slate-400 hover:text-slate-200'
                                  : 'text-slate-600 cursor-not-allowed'
                              }`}
                            >
                              {!unlocked && <Lock size={9} />}
                              <span>{codec}</span>
                            </button>
                          );
                        })}
                      </div>

                      <GlassSlider
                        label="Continuous Playback Runtime"
                        value={accDesign.batteryBuds}
                        min={4}
                        max={caps.accessory.maxBudsHours}
                        step={1}
                        onChange={(v: number) => setAccDesign({ ...accDesign, batteryBuds: v })}
                        unit="h"
                        color="emerald"
                        ceilingHint="Battery R&D"
                      />
                      {accDesign.audioCategory !== 'bt_neckband' && (
                        <GlassSlider
                          label="Charging Case Reserve"
                          value={accDesign.batteryCase}
                          min={12}
                          max={caps.accessory.maxCaseHours}
                          step={2}
                          onChange={(v: number) =>
                            setAccDesign({ ...accDesign, batteryCase: v })
                          }
                          unit="h"
                          color="emerald"
                          ceilingHint="Battery R&D"
                        />
                      )}
                    </ConfigCard>
                  )}
                </>
              )}

              {/* ============================================================ */}
              {/* TAB 4: POWER ELECTRONICS (CHARGER) — R&D GATED               */}
              {/* ============================================================ */}
              {activeTab === 'CHARGER' && (
                <>
                  <ConfigCard
                    title="Enclosure & Finish"
                    badge={`${caps.charger.forms.length} Geometries`}
                    icon={Layers}
                  >
                    <div className="grid grid-cols-8 gap-2 mb-3">
                      {ACC_COLORS.map((c) => (
                        <button
                          key={c.hex}
                          onClick={() => setChargerDesign({ ...chargerDesign, color: c.hex })}
                          className={`w-7 h-7 rounded-full border-2 transition-transform ${
                            chargerDesign.color === c.hex
                              ? 'border-white scale-110 ring-2 ring-sky-400/50 shadow-md'
                              : 'border-white/20 opacity-80 hover:opacity-100 hover:scale-105'
                          }`}
                          style={{ backgroundColor: c.hex }}
                          title={c.name}
                        />
                      ))}
                    </div>

                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                      Housing Geometry (Battery R&D)
                    </label>
                    <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-lg border border-white/[0.06]">
                      {(['brick', 'cube', 'slim'] as const).map((form) => {
                        const unlocked = caps.charger.forms.includes(form);
                        const active = chargerDesign.formFactor === form;
                        return (
                          <button
                            key={form}
                            disabled={!unlocked}
                            onClick={() => setChargerDesign({ ...chargerDesign, formFactor: form })}
                            className={`py-1.5 text-[10px] font-bold uppercase rounded-md flex items-center justify-center gap-1 transition-colors ${
                              active
                                ? 'bg-sky-500 text-slate-950'
                                : unlocked
                                ? 'text-slate-400 hover:text-slate-200'
                                : 'text-slate-600 cursor-not-allowed'
                            }`}
                          >
                            {!unlocked && <Lock size={9} />}
                            <span>{form}</span>
                          </button>
                        );
                      })}
                    </div>
                  </ConfigCard>

                  <ConfigCard
                    title="Power Delivery (Battery R&D)"
                    badge={`Max ${caps.charger.maxWattage}W`}
                    icon={Zap}
                  >
                    <GlassSlider
                      label="Peak Output"
                      value={chargerDesign.wattage}
                      min={5}
                      max={caps.charger.maxWattage}
                      step={5}
                      onChange={(v: number) => setChargerDesign({ ...chargerDesign, wattage: v })}
                      unit="W"
                      color="amber"
                      ceilingHint="Battery R&D"
                    />
                    <GlassSlider
                      label="USB Output Ports"
                      value={chargerDesign.ports}
                      min={1}
                      max={caps.charger.maxPorts}
                      step={1}
                      onChange={(v: number) => setChargerDesign({ ...chargerDesign, ports: v })}
                      unit=""
                      color="cyan"
                      ceilingHint="Battery R&D"
                    />
                    <div className="mt-3 flex">
                      <Toggle
                        label="Gallium Nitride (GaN) Semiconductor"
                        value={chargerDesign.gan}
                        onChange={(v: boolean) => setChargerDesign({ ...chargerDesign, gan: v })}
                        icon={BatteryCharging}
                        locked={!caps.charger.canGan}
                        lockReason="5000mAh + 120W GaN Pump (Era V R&D)"
                      />
                    </div>
                  </ConfigCard>
                </>
              )}
            </>
          )}

          {subView === 'MFG' && (
            <ConfigCard title="Fabrication & Yield Telemetry" icon={Factory}>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-slate-950 p-3 rounded-lg border border-white/[0.06]">
                  <div className="text-[9px] text-slate-400 uppercase font-semibold">
                    Unit BOM Cost
                  </div>
                  <div className="text-xl font-mono font-bold text-white tabular-nums mt-1">
                    ${currentUnitCost}
                  </div>
                </div>
                <div className="bg-slate-950 p-3 rounded-lg border border-white/[0.06]">
                  <div className="text-[9px] text-slate-400 uppercase font-semibold">
                    R&D Tape-Out Cost
                  </div>
                  <div className="text-xl font-mono font-bold text-sky-400 tabular-nums mt-1">
                    ${(currentDevCost / 1000).toFixed(0)}k
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-slate-950 p-3 rounded-lg border border-white/[0.06] mb-3">
                <div>
                  <div className="text-[9px] text-slate-400 uppercase font-semibold">
                    Wafer / Line Yield
                  </div>
                  <div className="text-sm font-mono font-bold text-emerald-400 mt-0.5">
                    {activeTab === 'CPU' ? `${waferYield.toFixed(1)}%` : '96.8%'}
                  </div>
                </div>
                <div>
                  <div className="text-[9px] text-slate-400 uppercase font-semibold">
                    R&D Breakthrough
                  </div>
                  <div className="text-sm font-mono font-bold text-indigo-400 mt-0.5">
                    +{rpReward} RP
                  </div>
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-indigo-950/30 border border-indigo-500/30 text-[10px] text-indigo-200">
                Fabricating this Era {currentEra} component generates{' '}
                <span className="font-mono font-bold text-cyan-300">+{rpReward} RP</span> directly
                for your Historical R&D Tree.
              </div>
            </ConfigCard>
          )}

          {subView === 'MARKET' && (
            <div className="space-y-3">
              {activeTab === 'ACCESSORY' && (
                <ConfigCard
                  title={`Commercial Pricing (${activeAudioCatMeta.shortLabel})`}
                  icon={DollarSign}
                >
                  <GlassSlider
                    label="Standalone MSRP Retail Price"
                    value={accDesign.price}
                    min={15}
                    max={isOverEarCans ? 549 : isWirelessAudio ? 349 : 199}
                    step={5}
                    onChange={(v: number) => setAccDesign({ ...accDesign, price: v })}
                    unit="$"
                    color="emerald"
                  />
                  <div className="bg-slate-950 p-3 rounded-lg border border-white/[0.06] mt-3 flex justify-between items-center">
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">
                      Gross Profit / Unit
                    </span>
                    <span
                      className={`text-sm font-mono font-bold ${
                        accProfit > 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      ${accProfit} ({Math.round((accProfit / Math.max(1, accDesign.price)) * 100)}%)
                    </span>
                  </div>
                </ConfigCard>
              )}

              {activeTab === 'CHARGER' && (
                <ConfigCard title="Commercial Pricing (Charger)" icon={DollarSign}>
                  <GlassSlider
                    label="MSRP Retail Price"
                    value={chargerDesign.price}
                    min={15}
                    max={caps.charger.maxPrice}
                    step={5}
                    onChange={(v: number) => setChargerDesign({ ...chargerDesign, price: v })}
                    unit="$"
                    color="emerald"
                    ceilingHint="Battery R&D"
                  />
                  <div className="bg-slate-950 p-3 rounded-lg border border-white/[0.06] mt-3 flex justify-between items-center">
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">
                      Gross Profit / Unit
                    </span>
                    <span
                      className={`text-sm font-mono font-bold ${
                        chargerProfit > 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      ${chargerProfit} ({Math.round((chargerProfit / chargerDesign.price) * 100)}%)
                    </span>
                  </div>
                </ConfigCard>
              )}

              {activeTab === 'CPU' && (
                <ConfigCard title="OEM Silicon Licensing & Sales" icon={DollarSign}>
                  <div className="flex mb-3">
                    <Toggle
                      label="License Silicon to Third-Party OEMs"
                      value={cpuDesign.sellToRivals}
                      onChange={(v: boolean) => setCpuDesign({ ...cpuDesign, sellToRivals: v })}
                      icon={Globe}
                    />
                  </div>
                  <GlassSlider
                    label="OEM Royalty / Chip"
                    value={cpuDesign.licensingPrice}
                    min={10}
                    max={activeLithoSpec.maxRoyalty}
                    step={5}
                    onChange={(v: number) =>
                      setCpuDesign({ ...cpuDesign, licensingPrice: v })
                    }
                    unit="$"
                    color="emerald"
                    ceilingHint={`${activeLithoSpec.nm}nm R&D`}
                  />
                  <div className="bg-slate-950 p-3 rounded-lg border border-white/[0.06] mt-3 flex justify-between items-center">
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">
                      Projected Licensing / Week
                    </span>
                    <span className="text-sm font-mono font-bold text-emerald-400">
                      {cpuDesign.sellToRivals ? `$${(cpuRevenue / 1000).toFixed(0)}k/wk` : 'In-House Exclusive (+8 Appeal)'}
                    </span>
                  </div>
                </ConfigCard>
              )}

              {activeTab === 'OS' && (
                <ConfigCard title="Software Monetization (R&D Gated)" icon={DollarSign}>
                  <GlassSlider
                    label="System Ad Slots"
                    value={osDesign.adDensity}
                    min={0}
                    max={caps.os.maxAds}
                    step={1}
                    onChange={(v: number) => setOsDesign({ ...osDesign, adDensity: v })}
                    unit=""
                    color="red"
                    ceilingHint="Software R&D"
                  />
                  <GlassSlider
                    label="Support Lifecycle"
                    value={osDesign.supportYears}
                    min={1}
                    max={caps.os.maxSupport}
                    step={1}
                    onChange={(v: number) => setOsDesign({ ...osDesign, supportYears: v })}
                    unit="Yrs"
                    color="amber"
                    ceilingHint="Software R&D"
                  />
                  <GlassSlider
                    label="Cloud Services Fee"
                    value={osDesign.monthlyUserFee}
                    min={0}
                    max={caps.os.maxFee}
                    step={0.5}
                    onChange={(v: number) => setOsDesign({ ...osDesign, monthlyUserFee: v })}
                    unit="$"
                    color="emerald"
                    ceilingHint="App Store R&D"
                  />
                </ConfigCard>
              )}
            </div>
          )}

          {/* COMPONENT COMMERCIAL SALES & INTEGRATION LEDGER */}
          {((activeTab === 'CPU' && customCPUs.length > 0) ||
            (activeTab === 'OS' && customOSs.length > 0) ||
            (activeTab === 'ACCESSORY' &&
              accessories.filter((a) => a.type !== 'Charger').length > 0) ||
            (activeTab === 'CHARGER' &&
              accessories.filter((a) => a.type === 'Charger').length > 0)) && (
            <ConfigCard title="Component Sales & Integration Catalog" icon={TrendingUp}>
              <div className="space-y-2">
                {activeTab === 'CPU' &&
                  customCPUs.map((cpu) => (
                    <div
                      key={cpu.id}
                      className="p-2.5 rounded-lg bg-slate-950 border border-white/[0.06] space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-xs font-bold text-white flex items-center gap-1.5">
                            <span>{cpu.name}</span>
                            <span className="text-[8px] font-mono px-1 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                              E{cpu.era || 1} • {cpu.nm}nm
                            </span>
                          </div>
                          <div className="text-[10px] font-mono text-slate-400">
                            {cpu.cores}C • {cpu.score} PTS • BOM ${cpu.productionCost}
                          </div>
                        </div>
                        {onEquipExisting && (
                          <button
                            onClick={() => onEquipExisting('CPU', cpu)}
                            className="px-2.5 py-1 rounded bg-sky-500/20 hover:bg-sky-500 text-sky-300 hover:text-slate-950 text-[10px] font-bold uppercase transition-colors"
                          >
                            Equip
                          </button>
                        )}
                      </div>
                      <div className="flex items-center justify-between pt-1.5 border-t border-white/[0.05] text-[10px] font-mono">
                        <span className="text-emerald-400">
                          {cpu.sellToRivals !== false
                            ? `OEM Sales: ${(cpu.weeklyUnits || 0).toLocaleString()}/wk (+$${Math.round((cpu.revenue || 0) / 1000)}K)`
                            : 'Exclusive In-House SoC (+8 Appeal)'}
                        </span>
                        {onToggleCpuLicensing && (
                          <button
                            onClick={() => onToggleCpuLicensing(cpu.id)}
                            className="text-[9px] text-indigo-300 hover:text-white underline"
                          >
                            {cpu.sellToRivals !== false ? 'Make Exclusive' : 'License to OEMs'}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}

                {activeTab === 'OS' &&
                  customOSs.map((os) => (
                    <div
                      key={os.id}
                      className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950 border border-white/[0.06]"
                    >
                      <div>
                        <div className="text-xs font-bold text-white flex items-center gap-1.5">
                          <span>
                            {os.name} v{os.version}
                          </span>
                          <span className="text-[8px] font-mono px-1 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                            E{os.era || 1}
                          </span>
                        </div>
                        <div className="text-[10px] font-mono text-slate-400">
                          Appeal +{os.appeal} • Perf +{os.performance} • +$
                          {Math.round((os.revenue || 0) / 1000)}K/wk
                        </div>
                      </div>
                      {onEquipExisting && (
                        <button
                          onClick={() => onEquipExisting('OS', os)}
                          className="px-2.5 py-1 rounded bg-sky-500/20 hover:bg-sky-500 text-sky-300 hover:text-slate-950 text-[10px] font-bold uppercase transition-colors"
                        >
                          Equip
                        </button>
                      )}
                    </div>
                  ))}

                {activeTab === 'ACCESSORY' &&
                  accessories
                    .filter((a) => a.type !== 'Charger')
                    .map((acc) => (
                      <div
                        key={acc.id}
                        className="p-2.5 rounded-lg bg-slate-950 border border-white/[0.06] space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-xs font-bold text-white flex items-center gap-1.5">
                              <span>{acc.name}</span>
                              <span className="text-[8px] font-mono px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300 uppercase">
                                {acc.connector === 'wireless'
                                  ? 'Wireless'
                                  : acc.connector || '3.5mm'}
                              </span>
                            </div>
                            <div className="text-[10px] font-mono text-slate-400">
                              MSRP ${acc.price} • BOM ${acc.cost} • +{acc.appeal} Appeal
                            </div>
                          </div>
                          {onEquipExisting && (
                            <button
                              onClick={() => onEquipExisting('ACCESSORY', acc)}
                              className="px-2.5 py-1 rounded bg-sky-500/20 hover:bg-sky-500 text-sky-300 hover:text-slate-950 text-[10px] font-bold uppercase transition-colors"
                            >
                              Bundle
                            </button>
                          )}
                        </div>
                        <div className="flex justify-between text-[9px] font-mono text-emerald-400 pt-1 border-t border-white/[0.05]">
                          <span>Sold: {(acc.totalSold || 0).toLocaleString()} units</span>
                          <span>+${((acc.totalProfit || 0) / 1000).toFixed(1)}K Profit</span>
                        </div>
                      </div>
                    ))}

                {activeTab === 'CHARGER' &&
                  accessories
                    .filter((a) => a.type === 'Charger')
                    .map((chg) => (
                      <div
                        key={chg.id}
                        className="p-2.5 rounded-lg bg-slate-950 border border-white/[0.06] space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-xs font-bold text-white flex items-center gap-1.5">
                              <span>{chg.name}</span>
                              <span className="text-[8px] font-mono px-1 py-0.5 rounded bg-amber-500/20 text-amber-300">
                                {chg.wattage || 10}W {chg.gan ? 'GaN' : ''}
                              </span>
                            </div>
                            <div className="text-[10px] font-mono text-slate-400">
                              MSRP ${chg.price} • BOM ${chg.cost}
                            </div>
                          </div>
                          {onEquipExisting && (
                            <button
                              onClick={() => onEquipExisting('CHARGER', chg)}
                              className="px-2.5 py-1 rounded bg-sky-500/20 hover:bg-sky-500 text-sky-300 hover:text-slate-950 text-[10px] font-bold uppercase transition-colors"
                            >
                              Integrate
                            </button>
                          )}
                        </div>
                        <div className="flex justify-between text-[9px] font-mono text-emerald-400 pt-1 border-t border-white/[0.05]">
                          <span>Sold: {(chg.totalSold || 0).toLocaleString()} units</span>
                          <span>+${((chg.totalProfit || 0) / 1000).toFixed(1)}K Profit</span>
                        </div>
                      </div>
                    ))}
              </div>
            </ConfigCard>
          )}
        </div>

        {/* Action Footer with R&D RP Feedback */}
        <div className="p-3.5 border-t border-white/[0.07] bg-slate-950/90 shrink-0 space-y-2">
          <div className="flex items-center justify-between text-[10px] font-mono px-1">
            <span className="text-slate-400">
              Tape-Out: <strong className="text-white">${(currentDevCost / 1000).toFixed(0)}k</strong>
            </span>
            <span className="text-cyan-400 font-bold">
              R&D Synergy: +{rpReward} RP Earned
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleLaunch(false)}
              disabled={money < currentDevCost}
              className="press-scale py-2.5 px-3 bg-zinc-900 hover:bg-zinc-850 border border-white/[0.12] disabled:bg-zinc-925 disabled:text-zinc-600 transition-colors text-white font-bold rounded-xl text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5"
            >
              <Zap size={13} style={{ color: 'var(--brand-accent)' }} />
              <span>Develop (+{rpReward} RP)</span>
            </button>
            <button
              onClick={() => handleLaunch(true)}
              disabled={money < currentDevCost}
              className="press-scale py-2.5 px-3 disabled:bg-zinc-850 disabled:text-zinc-500 transition-all text-white font-bold rounded-xl text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 hover:brightness-110 shadow-sm"
              style={
                money >= currentDevCost
                  ? { backgroundColor: 'var(--brand-accent)' }
                  : undefined
              }
            >
              <Smartphone size={13} />
              <span>Develop &amp; Equip</span>
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT: INTERACTIVE 3D HARDWARE STAGE */}
      <div
        className="flex-1 relative overflow-hidden flex flex-col items-center justify-center bg-zinc-950 cursor-grab active:cursor-grabbing"
        style={{ perspective: '1200px' }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleMouseDown}
        onTouchMove={handleMouseMove}
        onTouchEnd={handleMouseUp}
      >
        <div
          className="absolute inset-0 pointer-events-none studio-grid opacity-90"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          aria-hidden="true"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 45%, var(--brand-accent-soft), transparent 60%)',
          }}
        />

        {/* Stage Overlay Controls */}
        <div
          onMouseDown={(e) => e.stopPropagation()}
          className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 z-30 pointer-events-none"
        >
          <div className="flex items-center gap-1 pointer-events-auto bg-zinc-925/95 backdrop-blur-md p-1 rounded-xl border border-white/[0.1] shadow-lg">
            {[
              { label: 'Iso 3D', x: -18, y: 28 },
              { label: 'Front', x: 0, y: 0 },
              { label: 'Side 3D', x: -8, y: 74 },
              { label: 'Back', x: 0, y: 180 },
            ].map((preset) => {
              const active =
                Math.abs(rotation.x - preset.x) < 8 &&
                Math.abs(((rotation.y % 360) + 360) % 360 - ((preset.y + 360) % 360)) < 12;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setRotation({ x: preset.x, y: preset.y })}
                  className={`press-scale relative px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold ${
                    active
                      ? 'text-white'
                      : 'text-zinc-300 hover:bg-zinc-850 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="lab-camera-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 35 }}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-lg shadow-sm"
                      style={{ backgroundColor: 'var(--brand-accent)' }}
                    />
                  )}
                  <span className="relative z-10">{preset.label}</span>
                </button>
              );
            })}
            <span className="hidden lg:inline-flex items-center gap-1 px-2 text-[10px] font-mono text-zinc-400 border-l border-white/[0.08] tabular-nums">
              <Move size={11} style={{ color: 'var(--brand-accent)' }} /> {Math.round(rotation.x)}° /{' '}
              {Math.round(rotation.y)}°
            </span>
          </div>
        </div>

        {activeTab === 'ACCESSORY' &&
          (accDesign.audioCategory === 'tws_stem' || accDesign.audioCategory === 'tws_dot') && (
            <div
              onMouseDown={(e) => e.stopPropagation()}
              className="absolute top-16 right-4 sm:top-4 sm:right-4 flex gap-2 z-30"
            >
              <button
                type="button"
                onClick={() => {
                  const nextOpen = !accDesign.lidOpen;
                  setAccDesign({
                    ...accDesign,
                    lidOpen: nextOpen,
                    budsEjected: nextOpen ? accDesign.budsEjected : false,
                  });
                }}
                className="press-scale px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 backdrop-blur-md"
                style={
                  accDesign.lidOpen
                    ? {
                        backgroundColor: 'var(--brand-accent-soft)',
                        borderColor: 'var(--brand-accent)',
                        color: '#ffffff',
                      }
                    : {
                        backgroundColor: 'rgba(14,14,18,0.92)',
                        borderColor: 'rgba(255,255,255,0.1)',
                        color: '#d4d4d8',
                      }
                }
              >
                {accDesign.lidOpen ? <Unlock size={13} /> : <Lock size={13} />}
                <span>{accDesign.lidOpen ? 'Close Lid' : 'Open Lid'}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setAccDesign({
                    ...accDesign,
                    lidOpen: true,
                    budsEjected: !accDesign.budsEjected,
                  })
                }
                className="press-scale px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 backdrop-blur-md"
                style={
                  accDesign.budsEjected
                    ? {
                        backgroundColor: 'var(--brand-accent)',
                        borderColor: 'var(--brand-accent)',
                        color: '#ffffff',
                      }
                    : {
                        backgroundColor: 'rgba(14,14,18,0.92)',
                        borderColor: 'rgba(255,255,255,0.1)',
                        color: '#d4d4d8',
                      }
                }
              >
                <Headphones size={13} />
                <span>{accDesign.budsEjected ? 'Dock Buds' : 'Eject Buds'}</span>
              </button>
            </div>
          )}

        {/* 3D MODEL VIEWPORT */}
        <div
          className="relative z-10 flex items-center justify-center w-full h-full"
          style={
            activeTab === 'ACCESSORY'
              ? undefined
              : { transform: `scale(${scale})`, transformStyle: 'preserve-3d' }
          }
        >
          {activeTab === 'CPU' && renderChip3D()}
          {activeTab === 'ACCESSORY' && renderAccessory3D()}
          {activeTab === 'OS' && renderSoftware3D()}
          {activeTab === 'CHARGER' && renderCharger3D()}
        </div>

        {/* Bottom Telemetry Readout */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2.5 pointer-events-none px-4 z-30">
          <div className="bg-zinc-925/95 backdrop-blur-md border border-white/[0.1] px-4 py-2.5 rounded-xl min-w-[105px] shadow-xl">
            <div className="text-[9px] text-zinc-400 uppercase font-semibold tracking-wider">Unit BOM</div>
            <div className="text-sm font-mono font-bold text-white tabular-nums mt-0.5">
              ${currentUnitCost}
            </div>
          </div>

          {activeTab === 'ACCESSORY' && (
            <>
              <div className="bg-zinc-925/95 backdrop-blur-md border border-white/[0.1] px-4 py-2.5 rounded-xl min-w-[105px] shadow-xl">
                <div className="text-[9px] text-zinc-400 uppercase font-semibold tracking-wider">
                  Architecture
                </div>
                <div
                  className="text-sm font-mono font-bold mt-0.5"
                  style={{ color: 'var(--brand-accent)' }}
                >
                  {activeAudioCatMeta.shortLabel}
                </div>
              </div>
              <div className="bg-zinc-925/95 backdrop-blur-md border border-white/[0.1] px-4 py-2.5 rounded-xl min-w-[105px] shadow-xl">
                <div className="text-[9px] text-zinc-400 uppercase font-semibold tracking-wider">Unit Margin</div>
                <div
                  className={`text-sm font-mono font-bold tabular-nums mt-0.5 ${
                    accProfit > 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  ${accProfit}
                </div>
              </div>
              <div className="bg-zinc-925/95 backdrop-blur-md border border-white/[0.1] px-4 py-2.5 rounded-xl min-w-[105px] shadow-xl">
                <div className="text-[9px] text-zinc-400 uppercase font-semibold tracking-wider">
                  Acoustic Score
                </div>
                <div className="text-sm font-mono font-bold text-white tabular-nums mt-0.5">
                  {accAppeal}/100
                </div>
              </div>
            </>
          )}

          {activeTab === 'CHARGER' && (
            <>
              <div className="bg-zinc-925/95 backdrop-blur-md border border-white/[0.1] px-4 py-2.5 rounded-xl min-w-[105px] shadow-xl">
                <div className="text-[9px] text-zinc-400 uppercase font-semibold tracking-wider">Unit Margin</div>
                <div
                  className={`text-sm font-mono font-bold tabular-nums mt-0.5 ${
                    chargerProfit > 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  ${chargerProfit}
                </div>
              </div>
              <div className="bg-zinc-925/95 backdrop-blur-md border border-white/[0.1] px-4 py-2.5 rounded-xl min-w-[105px] shadow-xl">
                <div className="text-[9px] text-zinc-400 uppercase font-semibold tracking-wider">Efficiency</div>
                <div className="text-sm font-mono font-bold text-amber-400 tabular-nums mt-0.5">
                  {chargerDesign.gan ? '94% GaN' : '86% Si'}
                </div>
              </div>
            </>
          )}

          {activeTab === 'CPU' && (
            <>
              <div className="bg-zinc-925/95 backdrop-blur-md border border-white/[0.1] px-4 py-2.5 rounded-xl min-w-[105px] shadow-xl">
                <div className="text-[9px] text-zinc-400 uppercase font-semibold tracking-wider">
                  Compute Index
                </div>
                <div
                  className="text-sm font-mono font-bold tabular-nums mt-0.5"
                  style={{ color: 'var(--brand-accent)' }}
                >
                  {cpuScore} PTS
                </div>
              </div>
              <div className="bg-zinc-925/95 backdrop-blur-md border border-white/[0.1] px-4 py-2.5 rounded-xl min-w-[105px] shadow-xl">
                <div className="text-[9px] text-zinc-400 uppercase font-semibold tracking-wider">
                  OEM Licensing
                </div>
                <div className="text-sm font-mono font-bold text-emerald-400 tabular-nums mt-0.5">
                  {cpuDesign.sellToRivals ? `$${(cpuRevenue / 1000).toFixed(0)}k/wk` : 'Exclusive'}
                </div>
              </div>
            </>
          )}

          {activeTab === 'OS' && (
            <>
              <div className="bg-zinc-925/95 backdrop-blur-md border border-white/[0.1] px-4 py-2.5 rounded-xl min-w-[105px] shadow-xl">
                <div className="text-[9px] text-zinc-400 uppercase font-semibold tracking-wider">UX Appeal</div>
                <div
                  className="text-sm font-mono font-bold tabular-nums mt-0.5"
                  style={{ color: 'var(--brand-accent)' }}
                >
                  {osAppeal}/100
                </div>
              </div>
              <div className="bg-zinc-925/95 backdrop-blur-md border border-white/[0.1] px-4 py-2.5 rounded-xl min-w-[105px] shadow-xl">
                <div className="text-[9px] text-zinc-400 uppercase font-semibold tracking-wider">
                  Service Rev / Wk
                </div>
                <div className="text-sm font-mono font-bold text-emerald-400 tabular-nums mt-0.5">
                  ${(osRevenue / 1000).toFixed(0)}k
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}