import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { Cpu, RotateCw, Play, Zap } from 'lucide-react';

import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Dashboard from './components/Dashboard';
import ResearchTree from './components/ResearchTree';
import Reviews from './components/Reviews';
import DeviceDesigner from './components/DeviceDesigner';
import ComponentLab from './components/ComponentLab';
import MarketView from './components/MarketView';
import { evaluateHardwareRelease } from './services/geminiService';

import {
  MARKETS,
  TECH_TREE,
  COLORS,
  MATERIALS,
  SUPPLIERS,
  MARKET_EVENTS,
  ERAS,
  BUTTON_TYPES,
  ERA_BENCHMARKS,
  ERA_PHONE_MODELS,
  COMPANY_LOGOS,
  COMPANY_COLORS,
  computeRealisticMarketShare,
} from './constants';
import {
  ViewState,
  ReleasedProduct,
  ResearchNode,
  CustomCPU,
  CustomOS,
  Accessory,
  CompanyProfile,
} from './types';
import { CompanyLogo } from './components/CompanyLogo';

const STARTING_FUNDS = 2500000;
const STARTING_TECH_POINTS = 80;
const SAVE_STORAGE_KEY = 'silicon_dreams_save_v1';

export const calculatePhoneStats = (design: any, unlockedTech: string[] = []) => {
  if (!design.cpu) return null;

  const lensCount = design.rearCamera?.lenses || 2;
  const ramGb = design.ram || 8;
  const tuning = design.tuning || {};

  const modelSpec =
    ERA_PHONE_MODELS.find(
      (m) => m.id === (design.phoneModelId || design.chassisArchetype)
    ) || ERA_PHONE_MODELS[0];

  let perf =
    (design.cpu.bonus?.perf || design.cpu.performance || design.cpu.score || 15) +
    (design.os?.bonus?.perf || design.os?.performance || 0) +
    (modelSpec.bonus.perf || 0) +
    Math.round(ramGb * 2.2);

  let cam =
    (design.rearCamera?.bonus?.camera || 10) +
    (design.frontCamera?.bonus?.camera || 5) +
    (modelSpec.bonus.camera || 0) +
    (lensCount - 1) * 4;

  let bat = (design.battery?.bonus?.battery || 20) + (modelSpec.bonus.battery || 0);

  let appeal =
    (design.display?.bonus?.appeal || 0) +
    (design.os?.bonus?.appeal || design.os?.appeal || 0) +
    (design.manufacturing?.bonus?.appeal || 0) +
    (design.rearCamera?.bonus?.appeal || 0) +
    (design.frontCamera?.bonus?.appeal || 0) +
    (design.battery?.bonus?.appeal || 0) +
    (design.cpu?.bonus?.appeal || 0) +
    (modelSpec.bonus.appeal || 0);

  // Button Architecture bonuses
  const btnSpec =
    BUTTON_TYPES.find((b) => b.id === (design.buttonStyle || modelSpec.defaultButton || 'standard')) ||
    BUTTON_TYPES[0];
  appeal += btnSpec.bonus.appeal || 0;
  perf += btnSpec.bonus.perf || 0;
  cam += btnSpec.bonus.camera || 0;

  // Passive R&D bonuses from unlocked Connectivity, Audio, Buttons, and Thermal Cooling nodes
  const passiveBranches = [
    ...(TECH_TREE.connectivity || []),
    ...(TECH_TREE.audio || []),
    ...(TECH_TREE.buttons || []),
  ];
  passiveBranches.forEach((node: any) => {
    if (unlockedTech.includes(node.id)) {
      perf += Math.round((node.bonus?.perf || 0) * 0.35);
      appeal += Math.round((node.bonus?.appeal || 0) * 0.35);
      cam += Math.round((node.bonus?.camera || 0) * 0.35);
    }
  });
  if (unlockedTech.includes('cpu_cooling')) perf += 8;
  if (unlockedTech.includes('cpu_cryo')) perf += 15;

  const matCost = MATERIALS.find((m) => m.id === design.material)?.cost ?? 15;
  const matAppeal = MATERIALS.find((m) => m.id === design.material)?.appeal ?? 10;
  appeal += matAppeal;

  const supplierMult = design.supplier?.costMultiplier ?? 1.0;
  const supplierQualityBonus = Math.round(((design.supplier?.quality ?? 85) - 75) * 0.4);
  appeal += supplierQualityBonus;

  const opticsCost =
    (design.rearCamera?.bonus?.cost ?? 15) +
    (design.frontCamera?.bonus?.cost ?? 8) +
    (lensCount - 1) * 6 +
    (tuning.videoBitrate === 'prores_log' ? 6 : 0);

  const ramCost = Math.max(4, Math.round(ramGb * 2.2));
  const rigidityCost =
    tuning.structuralRigidity === 'reinforced'
      ? 8
      : tuning.structuralRigidity === 'lightweight'
      ? 4
      : 0;

  let cost =
    (design.cpu?.bonus?.cost ?? (design.cpu?.isCustom ? design.cpu.productionCost : 25)) +
    ramCost +
    (design.display?.bonus?.cost ?? 20) +
    opticsCost +
    (design.battery?.bonus?.cost ?? 15) +
    (design.os?.bonus?.cost ?? (design.os?.isCustom ? design.os.productionCost : 0)) +
    (design.manufacturing?.bonus?.cost ?? 10) +
    (modelSpec.cost || 0) +
    matCost +
    btnSpec.cost +
    rigidityCost +
    Math.round(25 * supplierMult);

  if (design.display?.bonus?.battery) bat += design.display.bonus.battery;
  if (design.cpu?.bonus?.battery) bat += design.cpu.bonus.battery;
  perf += design.display?.bonus?.perf || 0;

  if (design.os?.bonus?.battery) bat += design.os.bonus.battery;
  if (design.os?.bonus?.camera) cam += design.os.bonus.camera;

  // OS Feature toggles
  if (design.osFeatures?.includes('120hz')) {
    appeal += 10;
    bat -= 8;
  }
  if (design.osFeatures?.includes('aod')) {
    appeal += 5;
    bat -= 5;
  }
  if (design.osFeatures?.includes('ai')) {
    appeal += 12;
    perf += 6;
    bat -= 4;
  }
  if (design.osFeatures?.includes('bloat')) {
    appeal -= 5;
    cost = Math.max(25, cost - 10);
  }
  if (design.osFeatures?.includes('fingerprint')) {
    appeal += 5;
  }
  if (design.osFeatures?.includes('face_id')) {
    appeal += 7;
  }

  // Comprehensive Overall Hardware Tuning
  const clockMult = tuning.clockMultiplier ?? 1.0;
  perf *= clockMult;
  if (clockMult > 1.0) {
    bat *= Math.max(0.75, 1 - (clockMult - 1.0) * 0.7);
  } else if (clockMult < 1.0) {
    bat *= 1 + (1.0 - clockMult) * 0.65;
  }

  if (tuning.mode === 'turbo') {
    perf *= 1.14;
    bat *= 0.9;
  } else if (tuning.mode === 'extreme') {
    perf *= 1.24;
    bat *= 0.8;
    appeal += 6;
  } else if (tuning.mode === 'eco') {
    perf *= 0.88;
    bat *= 1.16;
  }

  // Display Tuning
  const refreshTarget = tuning.refreshTarget || 90;
  if (refreshTarget === 144) {
    perf += 10;
    appeal += 12;
    bat -= 10;
  } else if (refreshTarget === 120) {
    perf += 6;
    appeal += 8;
    bat -= 5;
  } else if (refreshTarget === 60) {
    bat += 8;
    appeal -= 3;
  }
  if (tuning.pwmDimming === 'high_freq') appeal += 5;
  else if (tuning.pwmDimming === 'dc_dimming') {
    appeal += 4;
    bat += 3;
  }
  if (tuning.colorProfile === 'master_hdr') {
    appeal += 8;
    cam += 4;
    bat -= 3;
  } else if (tuning.colorProfile === 'vivid_p3') {
    appeal += 4;
  }

  // Camera ISP & Optics Tuning
  if (tuning.ispMode === 'night_fusion') {
    cam += 10;
    appeal += 5;
  } else if (tuning.ispMode === 'raw_pro') {
    cam += 14;
    appeal += 7;
    perf -= 2;
  } else if (tuning.ispMode === 'vibrant_hdr') {
    cam += 6;
    appeal += 4;
  }
  const oisGain = tuning.oisStrength ?? 6;
  cam += Math.round((oisGain - 5) * 1.8);
  if (tuning.videoBitrate === 'prores_log') {
    cam += 9;
    appeal += 6;
  }

  // Battery & Thermal Controller Tuning
  if (tuning.chargeCurve === 'hypercharge') {
    appeal += 9;
    bat += 6;
  } else if (tuning.chargeCurve === 'longevity') {
    bat += 12;
    appeal += 3;
  }
  const thermalLimit = tuning.thermalLimit ?? 42;
  if (thermalLimit > 42) {
    perf += (thermalLimit - 42) * 2.5;
    bat -= (thermalLimit - 42) * 1.2;
  } else if (thermalLimit < 42) {
    bat += (42 - thermalLimit) * 2;
    perf -= (42 - thermalLimit) * 1.5;
  }

  // Haptics, Button Actuation & Chassis Rigidity Tuning
  const hapticIntensity = tuning.hapticIntensity ?? 6;
  appeal += Math.round((hapticIntensity - 5) * 1.2);
  if (tuning.buttonActuation === 'crisp_65g') appeal += 4;
  else if (tuning.buttonActuation === 'light_45g') perf += 3;
  else if (tuning.buttonActuation === 'heavy_80g') appeal += 2;

  if (tuning.structuralRigidity === 'reinforced') {
    appeal += 8;
    bat += 4;
  } else if (tuning.structuralRigidity === 'lightweight') {
    appeal += 5;
  }

  // Audio Port Architecture bonuses (3.5mm Analog, 3.5mm Hi-Fi Quad-DAC, or Jackless USB-C)
  if (design.audioPort === 'hifi_dac_35mm') {
    appeal += 10;
    cost += 10;
  } else if (design.audioPort === 'jackless') {
    bat += 8;
    cost -= 4;
  } else {
    appeal += 4;
    cost += 2;
  }

  // In-House Custom GaN Charger Integration
  if (design.customCharger) {
    const chgWattage = design.customCharger.wattage || 100;
    bat += Math.round(chgWattage * 0.12) + (design.customCharger.gan ? 8 : 3);
    appeal += Math.round((design.customCharger.appeal || 40) * 0.35);
    cost += design.customCharger.cost || 15;
  }

  // In-House Custom Bundled Audio Gear (Wired Earphones, Studio Headphones, Neckband, TWS Buds)
  if (design.accessory) {
    appeal += design.accessory.appeal;
    cost += design.accessory.cost;
    // Extra synergy if bundling wired studio headphones with Hi-Fi Quad-DAC port
    if (
      design.audioPort === 'hifi_dac_35mm' &&
      (design.accessory.audioCategory === 'wired_headphones' ||
        design.accessory.audioCategory === 'wired_earphones')
    ) {
      appeal += 8;
    }
  }

  return {
    performance: Math.max(10, Math.round(perf)),
    camera: Math.max(10, Math.round(cam)),
    batteryLife: Math.max(10, Math.round(bat)),
    appeal: Math.max(10, Math.round(appeal)),
    productionCost: Math.max(30, Math.round(cost)),
  };
};

export function rollMarketEvent() {
  if (Math.random() < 0.08) {
    return MARKET_EVENTS[Math.floor(Math.random() * MARKET_EVENTS.length)];
  }
  return null;
}

const MainMenu = ({
  onStart,
  onLoad,
  hasSavedGame,
  savedCompany,
}: {
  onStart: (profile: CompanyProfile) => void;
  onLoad: () => void;
  hasSavedGame: boolean;
  savedCompany?: CompanyProfile | null;
}) => {
  const [companyName, setCompanyName] = useState('Silicon Dreams');
  const [selectedLogo, setSelectedLogo] = useState(COMPANY_LOGOS[0].id);
  const [selectedColor, setSelectedColor] = useState(COMPANY_COLORS[0].hex);

  const handleLaunchFounder = (e: React.FormEvent) => {
    e.preventDefault();
    onStart({
      name: companyName.trim() || 'Silicon Dreams',
      logo: selectedLogo,
      color: selectedColor,
    });
  };

  return (
    <div
      className="h-dvh w-full bg-zinc-950 relative overflow-y-auto custom-scrollbar flex items-center justify-center font-sans p-5 md:p-10"
      style={
        {
          '--brand-accent': selectedColor,
        } as React.CSSProperties
      }
    >
      {/* Subtle architectural grid & ambient brand glow */}
      <div className="fixed inset-0 studio-grid pointer-events-none opacity-80" aria-hidden="true" />
      <div
        className="fixed inset-0 pointer-events-none transition-all duration-500"
        aria-hidden="true"
        style={{
          backgroundImage: `radial-gradient(ellipse 60% 50% at 25% 15%, ${selectedColor}24, transparent 70%), radial-gradient(ellipse 45% 40% at 80% 85%, ${selectedColor}14, transparent 70%)`,
        }}
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center max-w-5xl w-full gap-10 lg:gap-14 animate-view">
        {/* Left Brand Showcase */}
        <div className="lg:col-span-6 text-center lg:text-left space-y-6">
          <div className="inline-flex items-center gap-3 px-3.5 py-2 rounded-2xl bg-zinc-900/90 border border-white/[0.1] shadow-xl">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center text-white shadow-md ring-1 ring-white/20 transition-colors"
              style={{ backgroundColor: selectedColor }}
            >
              <CompanyLogo logoId={selectedLogo} size={23} />
            </div>
            <div className="text-left pr-2">
              <div className="text-sm font-bold text-white tracking-tight">
                {companyName.trim() || 'Silicon Dreams'}
              </div>
              <div className="text-[11px] font-mono text-zinc-400 tabular-nums">
                Est. 2000 · OEM Hardware Division
              </div>
            </div>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight leading-[1.08] text-balance">
            Engineer the next iconic device.
          </h1>
          <p className="text-zinc-400 text-sm md:text-[15px] max-w-md mx-auto lg:mx-0 leading-relaxed text-pretty">
            Found your consumer electronics studio in 2000. Tape out custom silicon, craft wired and wireless audio gear, and capture global smartphone share through 2026.
          </p>

          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 pt-1 text-[11px] font-mono text-zinc-400">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: selectedColor }} />
              <span>6 Historical Eras</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: selectedColor }} />
              <span>60 Phone Blueprints</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: selectedColor }} />
              <span>3D Audio &amp; Silicon Lab</span>
            </div>
          </div>

          {hasSavedGame && (
            <div className="pt-2 max-w-sm mx-auto lg:mx-0">
              <button
                type="button"
                onClick={onLoad}
                className="press-scale w-full py-3.5 px-4 bg-zinc-900/90 hover:bg-zinc-850 border border-white/[0.12] rounded-xl text-sm font-semibold text-white flex items-center justify-between group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {savedCompany ? (
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0 ring-1 ring-white/15"
                      style={{ backgroundColor: savedCompany.color }}
                    >
                      <CompanyLogo logoId={savedCompany.logo} size={15} />
                    </div>
                  ) : (
                    <RotateCw size={16} className="text-zinc-300 shrink-0" />
                  )}
                  <div className="text-left min-w-0">
                    <div className="text-xs font-bold text-white truncate">
                      Continue {savedCompany?.name || 'Saved Company'}
                    </div>
                    <div className="text-[11px] text-zinc-400">Resume existing save file</div>
                  </div>
                </div>
                <span
                  className="text-xs font-mono font-semibold group-hover:translate-x-0.5 transition-transform shrink-0 pl-3"
                  style={{ color: selectedColor }}
                >
                  Load →
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Right Founder Identity Configuration Card */}
        <form
          onSubmit={handleLaunchFounder}
          className="lg:col-span-6 bg-zinc-925/95 border border-white/[0.1] rounded-2xl p-6 md:p-7 shadow-2xl space-y-5"
        >
          <div className="border-b border-white/[0.08] pb-4 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">Incorporate Studio</h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Set your name, hardware emblem, and signature accent
              </p>
            </div>
            <span className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-md bg-emerald-500/12 text-emerald-400 border border-emerald-500/25 shrink-0 tabular-nums">
              $2.5M Seed
            </span>
          </div>

          {/* Company Name Input */}
          <div>
            <label
              htmlFor="company-name-input"
              className="text-xs font-medium text-zinc-300 block mb-1.5"
            >
              Company name
            </label>
            <input
              id="company-name-input"
              type="text"
              maxLength={24}
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Enter company name..."
              className="w-full bg-zinc-950 border border-white/[0.12] rounded-xl px-3.5 py-2.5 text-sm font-semibold text-white outline-none transition-colors"
              style={{
                borderColor: undefined,
              }}
            />
          </div>

          {/* Corporate Emblem Picker */}
          <div>
            <div className="text-xs font-medium text-zinc-300 mb-2">Hardware emblem</div>
            <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Hardware emblem">
              {COMPANY_LOGOS.map((item) => {
                const active = selectedLogo === item.id;
                return (
                  <button
                    type="button"
                    role="radio"
                    aria-checked={active}
                    key={item.id}
                    onClick={() => setSelectedLogo(item.id)}
                    className={`press-scale p-2.5 rounded-xl border flex flex-col items-center gap-1.5 ${
                      active
                        ? 'bg-white/[0.08] text-white'
                        : 'bg-zinc-950/80 border-white/[0.08] text-zinc-400 hover:text-zinc-200 hover:border-white/[0.18]'
                    }`}
                    style={active ? { borderColor: selectedColor } : undefined}
                  >
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-white transition-colors"
                      style={{
                        backgroundColor: active ? selectedColor : 'rgba(255,255,255,0.06)',
                      }}
                    >
                      <CompanyLogo logoId={item.id} size={18} />
                    </div>
                    <span className="text-[10px] font-medium truncate w-full text-center">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Brand Accent Color Picker */}
          <div>
            <div className="text-xs font-medium text-zinc-300 mb-2">Signature accent color</div>
            <div className="grid grid-cols-6 gap-2" role="radiogroup" aria-label="Signature accent color">
              {COMPANY_COLORS.map((c) => {
                const active = selectedColor === c.hex;
                return (
                  <button
                    type="button"
                    role="radio"
                    aria-checked={active}
                    key={c.id}
                    onClick={() => setSelectedColor(c.hex)}
                    className={`press-scale py-2 px-1 rounded-xl border flex flex-col items-center gap-1.5 ${
                      active
                        ? 'bg-white/[0.08] text-white'
                        : 'bg-zinc-950/80 border-white/[0.08] text-zinc-400 hover:border-white/[0.18]'
                    }`}
                    style={active ? { borderColor: c.hex } : undefined}
                  >
                    <span
                      className="w-5 h-5 rounded-full ring-1 ring-white/25 shadow-sm"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span className="text-[10px] font-medium truncate w-full text-center">
                      {c.name.split(' ')[1] || c.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="press-scale w-full py-3.5 px-5 rounded-xl text-sm font-bold text-white shadow-lg flex items-center justify-center gap-2 hover:brightness-110 transition-all"
            style={{ backgroundColor: selectedColor }}
          >
            <Play size={16} fill="currentColor" /> Launch {companyName.trim() || 'Silicon Dreams'}
          </button>
        </form>
      </div>
    </div>
  );
};

const App = () => {
  const [phase, setPhase] = useState<string>(ViewState.DASHBOARD);
  const [companyProfile, setCompanyProfile] = useState<CompanyProfile>({
    name: 'Silicon Dreams',
    logo: 'cpu',
    color: '#4f46e5',
  });
  const [savedCompanyPreview, setSavedCompanyPreview] = useState<CompanyProfile | null>(null);
  const [resources, setResources] = useState({
    cash: STARTING_FUNDS,
    reputation: 15,
    techPoints: STARTING_TECH_POINTS,
    year: 2000,
    month: 0,
    week: 1,
    era: 1,
    weeklyNet: 0,
    weeklyOpex: ERA_BENCHMARKS[1].baseOpex,
  });
  const [speed, setSpeed] = useState(0);
  const [products, setProducts] = useState<ReleasedProduct[]>([]);
  const [salesHistory, setSalesHistory] = useState<{ week: number; revenue: number }[]>([]);

  const [unlockedTech, setUnlockedTech] = useState<string[]>([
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
  ]);
  const [researchQueue, setResearchQueue] = useState<string[]>([]);

  const [unlockedMarkets, setUnlockedMarkets] = useState<string[]>(['global']);
  const [activeNotification, setActiveNotification] = useState<string | null>(null);

  const [customCPUs, setCustomCPUs] = useState<CustomCPU[]>([]);
  const [customOSs, setCustomOSs] = useState<CustomOS[]>([]);
  const [accessories, setAccessories] = useState<Accessory[]>([]);

  const defaultRearCam =
    TECH_TREE.camera?.find((c: any) => c.id === 'rc_1') || TECH_TREE.camera?.[0];
  const defaultFrontCam =
    TECH_TREE.camera?.find((c: any) => c.id === 'fc_1') || TECH_TREE.camera?.[0];
  const defaultOS = TECH_TREE.software?.[0];

  const [currentDesign, setCurrentDesign] = useState<any>({
    name: 'Model 2000',
    color: COLORS[0].hex,
    size: 'compact',
    cpu: TECH_TREE.cpu[0],
    ram: 0.25,
    display: TECH_TREE.display[0],
    frontCamera: { ...defaultFrontCam, type: 'bezel', lenses: 1, posX: 50, posY: 4 },
    rearCamera: { ...defaultRearCam, lenses: 1 },
    battery: TECH_TREE.battery[0],
    os: defaultOS,
    manufacturing: TECH_TREE.manufacturing[0],
    camDesign: { layout: 'vertical', shape: 'squircle', position: 'top-center', flash: 'single' },
    roundness: 24,
    bezelWidth: 8,
    material: 'glass',
    buttonStyle: 'standard',
    brandPosition: 'bottom-center',
    supplier: SUPPLIERS[0],
    accessory: null,
    customCharger: null,
    tuning: {
      preset: 'balanced',
      mode: 'balanced',
      clockMultiplier: 1.0,
      refreshTarget: 60,
      pwmDimming: 'standard',
      colorProfile: 'srgb',
      ispMode: 'natural',
      oisStrength: 4,
      videoBitrate: 'standard',
      chargeCurve: 'balanced',
      thermalLimit: 41,
      hapticIntensity: 5,
      buttonActuation: 'crisp_65g',
      structuralRigidity: 'balanced',
    },
    osFeatures: [],
    audioPort: '35mm',
    retailPrice: 199,
  });

  const [isFlipped, setIsFlipped] = useState(false);
  const [isLaunching, setIsLaunching] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [hasSavedGame, setHasSavedGame] = useState(false);
  const [tickCount, setTickCount] = useState(0);
  const [activeLabTab, setActiveLabTab] = useState<'CPU' | 'OS' | 'ACCESSORY' | 'CHARGER'>('CPU');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(SAVE_STORAGE_KEY);
      if (saved) {
        setHasSavedGame(true);
        const parsed = JSON.parse(saved);
        if (parsed.companyProfile) {
          setSavedCompanyPreview(parsed.companyProfile);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const allResearchNodes: ResearchNode[] = useMemo(() => {
    let nodes: ResearchNode[] = [];
    Object.keys(TECH_TREE).forEach((key) => {
      const catNodes = TECH_TREE[key];
      if (Array.isArray(catNodes)) {
        nodes = [
          ...nodes,
          ...catNodes.map((n) => ({ ...n, unlocked: unlockedTech.includes(n.id) })),
        ];
      }
    });
    return nodes;
  }, [unlockedTech]);

  // Strict Active Era calculation: the lowest tier (1..6) that still has locked nodes
  const currentEra = useMemo(() => {
    for (let t = 1; t <= 6; t++) {
      const tierNodes = allResearchNodes.filter((n) => n.tier === t);
      if (tierNodes.some((n) => !n.unlocked)) {
        return t;
      }
    }
    return 6;
  }, [allResearchNodes]);

  // Sync resources.era and timeline year bounds whenever currentEra advances
  useEffect(() => {
    const eraMeta = ERAS.find((e) => e.tier === currentEra) || ERAS[0];
    setResources((prev) => {
      const nextYear = Math.max(prev.year, eraMeta.startYear);
      if (prev.era === currentEra && prev.year === nextYear) return prev;
      if (prev.era && currentEra > prev.era) {
        setActiveNotification(`Era Advanced: ${eraMeta.title} (${eraMeta.subtitle})`);
        setTimeout(() => setActiveNotification(null), 4000);
      }
      return {
        ...prev,
        era: currentEra,
        year: nextYear,
      };
    });
  }, [currentEra]);

  const liveDesignStats = useMemo(
    () => calculatePhoneStats(currentDesign, unlockedTech),
    [currentDesign, unlockedTech]
  );

  useEffect(() => {
    if (researchQueue.length === 0) return;

    const timer = setInterval(() => {
      const nextId = researchQueue[0];
      setUnlockedTech((prev) => (prev.includes(nextId) ? prev : [...prev, nextId]));
      setResearchQueue((prev) => prev.slice(1));

      const node = allResearchNodes.find((n) => n.id === nextId);
      if (node) {
        setActiveNotification(`Research Complete: ${node.name} (${node.year})`);
        setTimeout(() => setActiveNotification(null), 3000);
      }
    }, 1500);

    return () => clearInterval(timer);
  }, [researchQueue, allResearchNodes]);

  // Pure interval timer that increments tickCount
  useEffect(() => {
    if (speed === 0 || !gameStarted) return;
    const tickRate = speed === 1 ? 2000 : 500;
    const interval = setInterval(() => {
      setTickCount((c) => c + 1);
    }, tickRate);
    return () => clearInterval(interval);
  }, [speed, gameStarted]);

  // Execute simulation step cleanly on each tick
  useEffect(() => {
    if (tickCount === 0 || !gameStarted) return;

    const eraMeta = ERAS.find((e) => e.tier === currentEra) || ERAS[0];
    const eraBench = ERA_BENCHMARKS[currentEra] || ERA_BENCHMARKS[1];
    let newWeek = resources.week + 1;
    let newMonth = resources.month;
    let newYear = resources.year;

    if (newWeek > 4) {
      newWeek = 1;
      newMonth += 1;
      if (newMonth > 11) {
        newMonth = 0;
        newYear = Math.min(eraMeta.endYear, newYear + 1);
      }
    }

    const event = rollMarketEvent();
    if (event) {
      setActiveNotification(event.text);
      setTimeout(() => setActiveNotification(null), 4000);
    }

    const eventMultiplier = event && event.sales ? 1 + event.sales / 100 : 1;

    let productProfitSum = 0;
    let productRevenueSum = 0;

    const updatedProducts = products.map((p) => {
      if (p.discontinued) {
        return { ...p, revenue: 0, weeklyUnits: 0, weeklyProfit: 0 };
      }

      const ageWeeks = Math.max(
        0,
        ((newYear - p.launchYear) * 12 + (newMonth - p.launchMonth)) * 4 + (newWeek - 1)
      );

      // Realistic product lifecycle curve (launch ramp -> peak -> gradual decay -> obsolescence)
      let trajectoryMultiplier = 1;
      if (ageWeeks < 4) trajectoryMultiplier = 1.0 + ageWeeks * 0.18;
      else if (ageWeeks < 16) trajectoryMultiplier = 1.65 - (ageWeeks - 4) * 0.065;
      else trajectoryMultiplier = Math.max(0.05, 0.87 / (1 + (ageWeeks - 16) * 0.08));

      // Era obsolescence penalty if selling an older Era device in a newer Era
      const eraGap = Math.max(0, currentEra - (p.era || 1));
      const eraObsolescence = eraGap === 0 ? 1.0 : Math.pow(0.42, eraGap);

      // Review rating impact: bad reviews crush consumer demand, great reviews boost velocity
      const ratingFactor =
        p.rating >= 8.2
          ? 1.35
          : p.rating >= 7.0
          ? 1.05
          : p.rating >= 5.5
          ? 0.65
          : 0.22;

      const retailPrice = p.marketPrices?.global || eraBench.fairPrice;
      let totalWeeklyUnits = 0;

      unlockedMarkets.forEach((mId) => {
        const m = MARKETS[mId.toUpperCase()];
        if (!m) return;

        const specRatio =
          (p.stats.performance / eraBench.targetPerf) * 0.32 +
          (p.stats.camera / eraBench.targetCamera) * 0.26 +
          (p.stats.batteryLife / eraBench.targetBattery) * 0.22 +
          (p.stats.appeal / eraBench.targetAppeal) * 0.2;

        const regionalFairPrice =
          eraBench.fairPrice * (mId === 'indian' ? 0.72 : mId === 'chinese' ? 0.92 : 1.15);
        const effectivePrice = retailPrice * (1 + (m.tariffs || 0) * 0.35);
        const priceRatio = effectivePrice / Math.max(60, regionalFairPrice);

        const priceElasticity =
          priceRatio > 1.0
            ? Math.max(0.04, 1 / Math.pow(priceRatio, 2.4 * (m.priceSensitivity || 1)))
            : Math.min(1.45, 1 + (1 - priceRatio) * 0.45);

        const regionUnits = Math.round(
          (m.baseDemand / 4) *
            eraBench.demandMult *
            Math.max(0.1, specRatio) *
            priceElasticity *
            trajectoryMultiplier *
            eraObsolescence *
            ratingFactor *
            (0.65 + resources.reputation / 140) *
            eventMultiplier
        );
        totalWeeklyUnits += Math.max(0, regionUnits);
      });

      const unitProfit = retailPrice - p.stats.productionCost;
      const weeklyRevenue = totalWeeklyUnits * retailPrice;
      const weeklyProfit = totalWeeklyUnits * unitProfit;

      productProfitSum += weeklyProfit;
      productRevenueSum += weeklyRevenue;

      return {
        ...p,
        weeklyUnits: totalWeeklyUnits,
        weeklyProfit,
        totalSold: p.totalSold + totalWeeklyUnits,
        totalSales: p.totalSales + weeklyRevenue,
        revenue: weeklyRevenue,
        totalProfit: p.totalProfit + weeklyProfit,
      };
    });

    // Component Lab OEM Silicon Licensing & Audio Gear Standalone Sales
    let accDirectProfitSum = 0;
    let accDirectRevSum = 0;
    const updatedAccessories = accessories.map((curr) => {
      const decay = Math.pow(0.58, Math.max(0, currentEra - (curr.era || currentEra)));
      const unitMargin = curr.price - curr.cost;
      // Price elasticity based on product type & era
      const fairAccPrice =
        curr.type === 'Charger'
          ? 35 + (curr.era || 1) * 12
          : curr.audioCategory === 'wired_headphones'
          ? 75 + (curr.era || 1) * 35
          : curr.audioCategory === 'tws_stem' || curr.audioCategory === 'tws_dot'
          ? 119 + (curr.era || 1) * 20
          : 25 + (curr.era || 1) * 14;
      const priceRatio = Math.max(0.4, curr.price / fairAccPrice);
      const elasticity =
        priceRatio > 1.0
          ? Math.max(0.08, 1 / Math.pow(priceRatio, 2.1))
          : Math.min(1.5, 1 + (1 - priceRatio) * 0.5);

      // Jackless phone adoption boosts wireless & USB-C audio demand in Era IV+
      const ecosystemBoost =
        currentEra >= 4 &&
        (curr.audioCategory === 'tws_stem' ||
          curr.audioCategory === 'tws_dot' ||
          curr.audioCategory === 'usb_c_wired')
          ? 1.35
          : 1.0;

      const weeklyUnitsSold = Math.max(
        0,
        Math.round(
          (28 + (curr.appeal || 25) * 1.6) *
            decay *
            elasticity *
            ecosystemBoost *
            (0.7 + resources.reputation / 120) *
            eventMultiplier
        )
      );
      const weeklyRev = weeklyUnitsSold * curr.price;
      const weeklyProfit = weeklyUnitsSold * unitMargin;

      accDirectRevSum += weeklyRev;
      accDirectProfitSum += weeklyProfit;

      return {
        ...curr,
        weeklyUnits: weeklyUnitsSold,
        weeklyUnitsSold,
        totalSold: (curr.totalSold || curr.totalUnitsSold || 0) + weeklyUnitsSold,
        totalUnitsSold: (curr.totalUnitsSold || curr.totalSold || 0) + weeklyUnitsSold,
        weeklyRevenue: weeklyRev,
        weeklyProfit,
        totalRevenue: (curr.totalRevenue || 0) + weeklyRev,
        totalProfit: (curr.totalProfit || 0) + weeklyProfit,
      };
    });

    let cpuIncome = 0;
    const updatedCPUs = customCPUs.map((curr) => {
      if (curr.sellToRivals === false || curr.isLicensedToOems === false) {
        return {
          ...curr,
          revenue: 0,
          weeklyUnits: 0,
          weeklyUnitsSold: 0,
        };
      }
      const decay = Math.pow(0.52, Math.max(0, currentEra - (curr.era || currentEra)));
      const licenseMargin = curr.licensingPrice || Math.max(8, Math.round(curr.productionCost * 0.42));
      const weeklyUnitsSold = Math.max(
        0,
        Math.round(
          ((curr.score || 40) * 1.8) *
            decay *
            (0.75 + resources.reputation / 150) *
            eventMultiplier
        )
      );
      const weeklyRoyalty = weeklyUnitsSold * licenseMargin;
      cpuIncome += weeklyRoyalty;

      return {
        ...curr,
        revenue: weeklyRoyalty,
        weeklyUnits: weeklyUnitsSold,
        weeklyUnitsSold,
        totalSold: (curr.totalSold || curr.totalUnitsSold || 0) + weeklyUnitsSold,
        totalUnitsSold: (curr.totalUnitsSold || curr.totalSold || 0) + weeklyUnitsSold,
        totalRevenue: (curr.totalRevenue || 0) + weeklyRoyalty,
      };
    });

    const osIncome = customOSs.reduce((acc, curr) => {
      const decay = Math.pow(0.55, Math.max(0, currentEra - (curr.era || currentEra)));
      return acc + Math.round(curr.revenue * decay);
    }, 0);

    const activeSkuCount = updatedProducts.filter((p) => !p.discontinued).length;
    const weeklyOpex =
      eraBench.baseOpex +
      activeSkuCount * Math.round(eraBench.baseOpex * 0.2) +
      (unlockedMarkets.length - 1) * Math.round(eraBench.baseOpex * 0.15);

    const totalWeeklyGrossRev = Math.round(
      productRevenueSum + cpuIncome + osIncome + accDirectRevSum
    );
    const weeklyNet = Math.round(
      productProfitSum + cpuIncome + osIncome + accDirectProfitSum - weeklyOpex
    );

    setProducts(updatedProducts);
    setAccessories(updatedAccessories);
    setCustomCPUs(updatedCPUs);
    setSalesHistory((prevHist) => {
      const nextHist = [
        ...prevHist,
        { week: prevHist.length + 1, revenue: Math.max(0, totalWeeklyGrossRev) },
      ];
      return nextHist.length > 30 ? nextHist.slice(nextHist.length - 30) : nextHist;
    });

    setResources((prev) => ({
      ...prev,
      week: newWeek,
      month: newMonth,
      year: newYear,
      era: currentEra,
      cash: prev.cash + weeklyNet,
      weeklyNet,
      weeklyOpex,
      techPoints: prev.techPoints + 6,
    }));
  }, [tickCount]);

  // Strict Era-gated R&D Queueing: Only nodes in the active Era can be unlocked (never before or after)
  const handleQueueResearch = (id: string) => {
    const node = allResearchNodes.find((n) => n.id === id);
    if (!node || node.unlocked || researchQueue.includes(id)) return;
    if (node.tier !== currentEra) return;

    const reqsMet =
      !node.requires ||
      node.requires.every((reqId) => unlockedTech.includes(reqId));
    if (!reqsMet) return;

    if (resources.techPoints >= node.cost) {
      setResources((prev) => ({ ...prev, techPoints: prev.techPoints - node.cost }));
      setResearchQueue((prev) => [...prev, id]);
    }
  };

  const handleUnlockMarket = (id: string, cost: number) => {
    if (resources.cash >= cost && !unlockedMarkets.includes(id)) {
      setResources((prev) => ({ ...prev, cash: prev.cash - cost }));
      setUnlockedMarkets((prev) => [...prev, id]);
    }
  };

  // Helper to equip any in-house developed component directly into the active phone prototype
  const equipComponentInPhone = (
    type: 'CPU' | 'OS' | 'ACCESSORY' | 'CHARGER',
    item: any
  ) => {
    if (type === 'CPU') {
      const mappedCpu = {
        ...item,
        cost: item.productionCost,
        name: `${item.name} (In-House)`,
        bonus: {
          perf: item.score,
          cost: item.productionCost,
          appeal: 15 + (item.gpuTier || 2) * 3,
          battery: item.nm <= 4 ? 12 : item.nm <= 7 ? 6 : 0,
        },
        description: `${item.cores}C @ ${item.speed}GHz (${item.nm}nm) • ${item.npuCores || 8} TOPS NPU`,
        rarity: 'Legendary',
        isCustom: true,
      };
      setCurrentDesign((prev: any) => ({ ...prev, cpu: mappedCpu }));
      setActiveNotification(`Equipped In-House SoC in Phone: ${item.name}`);
    } else if (type === 'OS') {
      const mappedOs = {
        ...item,
        cost: item.productionCost || 0,
        name: `${item.name} v${item.version} (In-House)`,
        bonus: {
          perf: item.performance,
          appeal: item.appeal,
          battery: item.batteryImpact || 0,
          camera: item.hasAI ? 14 : 6,
        },
        description: `Security ${item.security}/10 • Smoothness ${item.uiSmooth}/10 • Features ${item.features}/10`,
        rarity: 'Epic',
        isCustom: true,
      };
      setCurrentDesign((prev: any) => {
        const nextFeats = new Set<string>(prev.osFeatures || []);
        if (item.hasAOD) nextFeats.add('aod');
        if (item.hasAI) nextFeats.add('ai');
        if (item.hasBloatware) nextFeats.add('bloat');
        return {
          ...prev,
          os: mappedOs,
          osFeatures: Array.from(nextFeats),
          frontCamera: item.notchStyle
            ? { ...prev.frontCamera, type: item.notchStyle }
            : prev.frontCamera,
        };
      });
      setActiveNotification(`Equipped In-House OS in Phone: ${item.name}`);
    } else if (type === 'ACCESSORY') {
      setCurrentDesign((prev: any) => ({ ...prev, accessory: item }));
      setActiveNotification(`Bundled In-House Earbuds in Phone: ${item.name}`);
    } else if (type === 'CHARGER') {
      setCurrentDesign((prev: any) => ({ ...prev, customCharger: item }));
      setActiveNotification(`Integrated In-House Charger in Phone: ${item.name}`);
    }
    setTimeout(() => setActiveNotification(null), 3000);
  };

  const handleDiscontinueProduct = (id: string | number) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, discontinued: true, revenue: 0, weeklyUnits: 0, weeklyProfit: 0 } : p
      )
    );
  };

  const launchProduct = async () => {
    if (isLaunching) return;
    const stats = calculatePhoneStats(currentDesign, unlockedTech);
    if (!stats) return;

    const eraBench = ERA_BENCHMARKS[currentEra] || ERA_BENCHMARKS[1];
    const totalLaunchCost = eraBench.toolingCost + stats.productionCost * 1000;
    if (resources.cash < totalLaunchCost) {
      setActiveNotification(
        `Insufficient Capital: Need $${(totalLaunchCost / 1000).toFixed(0)}K for tooling & initial batch`
      );
      setTimeout(() => setActiveNotification(null), 3500);
      return;
    }

    setIsLaunching(true);

    const reviewBreakdown = await evaluateHardwareRelease(
      currentDesign,
      stats,
      currentEra,
      resources.year,
      unlockedTech
    );

    const rating = reviewBreakdown.score;
    const retailPrice = currentDesign.retailPrice || eraBench.fairPrice;

    const newProduct: ReleasedProduct = {
      id: Date.now(),
      name: currentDesign.name || 'Model One',
      type: 'Smartphone',
      design: { ...currentDesign },
      releaseDate: resources.week + resources.month * 4 + (resources.year - 2000) * 48,
      launchYear: resources.year,
      launchMonth: resources.month,
      era: currentEra,
      totalSold: 0,
      totalSales: 0,
      revenue: 0,
      weeklyUnits: 0,
      weeklyProfit: 0,
      totalProfit: -eraBench.toolingCost,
      rating,
      aiReview: reviewBreakdown.verdict,
      reviewBreakdown,
      stats,
      targetMarkets: [...unlockedMarkets],
      marketPrices: { global: retailPrice },
      supplier: currentDesign.supplier,
    };

    const repDelta = rating >= 8.2 ? 4 : rating >= 7.0 ? 2 : rating >= 5.5 ? 0 : -3;

    setProducts((prev) => [newProduct, ...prev]);
    setResources((prev) => ({
      ...prev,
      cash: prev.cash - totalLaunchCost,
      reputation: Math.min(100, Math.max(5, prev.reputation + repDelta)),
    }));

    setActiveNotification(
      `Launched ${newProduct.name}: ${rating.toFixed(1)}/10 (${reviewBreakdown.publication})`
    );
    setTimeout(() => setActiveNotification(null), 4000);

    setIsLaunching(false);
    setSpeed((prev) => (prev === 0 ? 1 : prev));
    setPhase(ViewState.REVIEWS);
  };

  const handleToggleCpuLicensing = (cpuId: string) => {
    setCustomCPUs((prev) =>
      prev.map((c) => {
        if (c.id !== cpuId) return c;
        const nextLicensed = c.sellToRivals === false ? true : false;
        return {
          ...c,
          sellToRivals: nextLicensed,
          isLicensedToOems: nextLicensed,
          revenue: nextLicensed ? c.revenue : 0,
          weeklyUnits: nextLicensed ? c.weeklyUnits : 0,
          weeklyUnitsSold: nextLicensed ? c.weeklyUnitsSold : 0,
        };
      })
    );
  };

  const saveGame = () => {
    setIsSaving(true);
    try {
      const payload = {
        companyProfile,
        resources,
        products,
        salesHistory,
        unlockedTech,
        unlockedMarkets,
        customCPUs,
        customOSs,
        accessories,
        currentDesign,
      };
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
      setHasSavedGame(true);
      setSavedCompanyPreview(companyProfile);
    } catch {
      // Ignore storage quota errors
    }
    setTimeout(() => setIsSaving(false), 600);
  };

  const loadGame = () => {
    try {
      const raw = localStorage.getItem(SAVE_STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (data.companyProfile) setCompanyProfile(data.companyProfile);
      if (data.resources) setResources(data.resources);
      if (data.products) setProducts(data.products);
      if (data.salesHistory) setSalesHistory(data.salesHistory);
      if (data.unlockedTech) setUnlockedTech(data.unlockedTech);
      if (data.unlockedMarkets) setUnlockedMarkets(data.unlockedMarkets);
      if (data.customCPUs) setCustomCPUs(data.customCPUs);
      if (data.customOSs) setCustomOSs(data.customOSs);
      if (data.accessories) setAccessories(data.accessories);
      if (data.currentDesign) setCurrentDesign(data.currentDesign);
      setGameStarted(true);
    } catch {
      setGameStarted(true);
    }
  };

  const globalShare = useMemo(
    () =>
      computeRealisticMarketShare(
        currentEra,
        'global',
        products,
        resources.reputation,
        true,
        companyProfile.name,
        companyProfile.color
      ).playerShare,
    [currentEra, products, resources.reputation, companyProfile]
  );

  const brandCssVars = useMemo(() => {
    const hex = (companyProfile.color || '#6366f1').replace('#', '');
    const r = parseInt(hex.slice(0, 2), 16) || 99;
    const g = parseInt(hex.slice(2, 4), 16) || 102;
    const b = parseInt(hex.slice(4, 6), 16) || 241;
    return {
      '--brand-accent': companyProfile.color || '#6366f1',
      '--brand-accent-soft': `rgba(${r}, ${g}, ${b}, 0.14)`,
      '--brand-accent-border': `rgba(${r}, ${g}, ${b}, 0.42)`,
    } as React.CSSProperties;
  }, [companyProfile.color]);

  const unlockedCount = useMemo(
    () => allResearchNodes.filter((n) => n.unlocked).length,
    [allResearchNodes]
  );

  if (!gameStarted) {
    return (
      <MotionConfig reducedMotion="user">
        <MainMenu
          onStart={(profile) => {
            setCompanyProfile(profile);
            setCurrentDesign((prev: any) => ({
              ...prev,
              name: `${profile.name.split(' ')[0]} 2000`,
            }));
            setGameStarted(true);
          }}
          onLoad={loadGame}
          hasSavedGame={hasSavedGame}
          savedCompany={savedCompanyPreview}
        />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        style={brandCssVars}
        className="flex flex-col md:flex-row landscape:flex-row h-dvh w-full bg-zinc-950 text-zinc-100 overflow-hidden font-sans"
      >
        <Sidebar
          currentView={phase}
          setView={setPhase}
          companyProfile={companyProfile}
          currentEra={currentEra}
          unlockedCount={unlockedCount}
          totalResearchCount={allResearchNodes.length}
          reviewCount={products.length}
        />

        <div className="flex-1 flex flex-col h-full overflow-hidden relative min-w-0">
          <TopBar
            resources={{ ...resources, era: currentEra, globalShare }}
            speed={speed}
            setSpeed={setSpeed}
            saveGame={saveGame}
            isSaving={isSaving}
            brandColor={companyProfile.color}
          />

          <AnimatePresence>
            {activeNotification && (
              <motion.div
                key={activeNotification}
                role="status"
                aria-live="polite"
                initial={{ opacity: 0, y: -12, x: '-50%', scale: 0.96 }}
                animate={{ opacity: 1, y: 0, x: '-50%', scale: 1 }}
                exit={{ opacity: 0, y: -8, x: '-50%', scale: 0.96 }}
                transition={{ duration: 0.22, ease: [0.25, 1, 0.5, 1] }}
                className="absolute top-16 left-1/2 z-50 bg-zinc-900/95 backdrop-blur-md text-white px-4 py-2 rounded-xl shadow-2xl flex items-center gap-2.5 text-xs font-semibold pointer-events-none border"
                style={{ borderColor: 'var(--brand-accent-border)' }}
              >
                <Zap size={14} style={{ color: 'var(--brand-accent)' }} className="shrink-0" />
                <span>{activeNotification}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <main className="flex-1 overflow-hidden bg-zinc-950 relative min-h-0">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={phase}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: [0.25, 1, 0.5, 1] }}
                className="h-full w-full"
              >
          {phase === ViewState.DASHBOARD && (
            <Dashboard
              products={products}
              salesHistory={salesHistory}
              unlockedMarkets={unlockedMarkets}
              customCPUs={customCPUs}
              customOSs={customOSs}
              accessories={accessories}
              currentEra={currentEra}
              reputation={resources.reputation}
              weeklyNet={resources.weeklyNet}
              weeklyOpex={resources.weeklyOpex}
              onDiscontinueProduct={handleDiscontinueProduct}
              onToggleCpuLicensing={handleToggleCpuLicensing}
              onNavigate={setPhase}
              companyProfile={companyProfile}
            />
          )}
          {phase === ViewState.MARKETS && (
            <MarketView
              resources={{ ...resources, era: currentEra }}
              unlockedMarkets={unlockedMarkets}
              onUnlock={handleUnlockMarket}
              products={products}
              companyProfile={companyProfile}
            />
          )}
          {phase === ViewState.DESIGN && (
            <DeviceDesigner
              currentDesign={currentDesign}
              setCurrentDesign={setCurrentDesign}
              unlockedTech={unlockedTech}
              launchProduct={launchProduct}
              isLaunching={isLaunching}
              isFlipped={isFlipped}
              setIsFlipped={setIsFlipped}
              customCPUs={customCPUs}
              customOSs={customOSs}
              accessories={accessories}
              liveStats={liveDesignStats}
              currentEra={currentEra}
              cash={resources.cash}
              onOpenLab={() => setPhase(ViewState.LAB)}
              companyProfile={companyProfile}
            />
          )}
          {phase === ViewState.LAB && (
            <ComponentLab
              money={resources.cash}
              onSpend={(amt) => setResources((p) => ({ ...p, cash: p.cash - amt }))}
              unlockedTech={unlockedTech}
              currentEra={currentEra}
              currentYear={resources.year}
              initialTab={activeLabTab}
              onEarnRP={(rp) =>
                setResources((p) => ({ ...p, techPoints: p.techPoints + rp }))
              }
              onOpenResearch={() => setPhase(ViewState.RESEARCH)}
              customCPUs={customCPUs}
              customOSs={customOSs}
              accessories={accessories}
              onToggleCpuLicensing={handleToggleCpuLicensing}
              onEquipExisting={equipComponentInPhone}
              onAddCPU={(cpu, equipInPhone) => {
                setCustomCPUs((p) => [...p, cpu]);
                if (equipInPhone) {
                  equipComponentInPhone('CPU', cpu);
                } else {
                  setActiveNotification(
                    `Registered Silicon: ${cpu.name} (+${cpu.rpEarned || 0} RP)`
                  );
                  setTimeout(() => setActiveNotification(null), 3000);
                }
              }}
              onAddOS={(os, equipInPhone) => {
                setCustomOSs((p) => [...p, os]);
                if (equipInPhone) {
                  equipComponentInPhone('OS', os);
                } else {
                  setActiveNotification(
                    `Released OS: ${os.name} v${os.version} (+${os.rpEarned || 0} RP)`
                  );
                  setTimeout(() => setActiveNotification(null), 3000);
                }
              }}
              onAddAccessory={(acc, equipInPhone) => {
                setAccessories((p) => [...p, acc]);
                if (equipInPhone) {
                  equipComponentInPhone(acc.type === 'Charger' ? 'CHARGER' : 'ACCESSORY', acc);
                } else {
                  setActiveNotification(
                    `Launched Hardware: ${acc.name} (+${acc.rpEarned || 0} RP)`
                  );
                  setTimeout(() => setActiveNotification(null), 3000);
                }
              }}
            />
          )}
          {phase === ViewState.RESEARCH && (
            <div className="h-full">
              <ResearchTree
                nodes={allResearchNodes}
                onUnlock={handleQueueResearch}
                researchPoints={resources.techPoints}
                researchQueue={researchQueue}
                currentEra={currentEra}
                onOpenLab={(tab) => {
                  setActiveLabTab(tab);
                  setPhase(ViewState.LAB);
                }}
              />
            </div>
          )}
          {phase === ViewState.REVIEWS && (
            <div className="h-full overflow-y-auto custom-scrollbar">
              <Reviews products={products} onNavigate={setPhase} />
            </div>
          )}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </MotionConfig>
  );
};

export default App;