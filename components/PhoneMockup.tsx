import React, { useRef, useState, useEffect } from 'react';
import PhoneOS from './PhoneOS';
import {
  Fingerprint,
  Phone,
  PhoneOff,
  Play,
  SkipForward,
  SkipBack,
  Fan,
  Search,
  ArrowLeft,
  Grid,
  Home,
} from 'lucide-react';
import { CompanyLogo } from './CompanyLogo';
import { CompanyProfile } from '../types';
import {
  ERA_PHONE_MODELS,
  EraPhoneModelSpec,
  getDefaultPhoneModelForEra,
} from '../constants';

export type ChassisArchetypeId = string;

export const ERA_CHASSIS_ARCHETYPES = ERA_PHONE_MODELS.map((m) => ({
  id: m.id,
  era: m.era,
  year: m.year,
  name: m.name,
  category: m.category,
  subtitle: m.subtitle,
  years: `${m.year}`,
  cost: m.cost,
  bonus: m.bonus,
  defaultButton: m.defaultButton,
}));

export function getDefaultArchetypeForEra(era: number): string {
  return getDefaultPhoneModelForEra(era).id;
}

export function resolvePhoneModel(design: any, currentEra: number = 1): EraPhoneModelSpec {
  const id = design?.phoneModelId || design?.chassisArchetype;
  if (id) {
    const exact = ERA_PHONE_MODELS.find((m) => m.id === id);
    if (exact) return exact;
    const legacyMap: Record<string, string> = {
      candybar_keypad: 'e1_monolith_3310',
      symbian_multimedia: 'e2_symbian_n70',
      early_touch_3g: 'e3_retina_steel',
      unibody_touchid: 'e4_unibody_touchid',
      edge_bezelless: 'e5_pro_ceramic_max',
      ultra_slab: 'e6_titanium_capture',
      foldable_duo: 'e6_magic_v3_slimfold',
    };
    if (legacyMap[id]) {
      const mapped = ERA_PHONE_MODELS.find((m) => m.id === legacyMap[id]);
      if (mapped) return mapped;
    }
  }
  return getDefaultPhoneModelForEra(design?.era || currentEra || 1);
}

export const PhoneMockup = React.memo(
  ({
    design,
    isFlipped,
    scale = 1,
    showOS = false,
    setShowOS,
    updateDesign,
    companyProfile,
    currentEra = 1,
    autoRotate = false,
  }: {
    design: any;
    isFlipped: boolean;
    scale?: number;
    showOS?: boolean;
    setShowOS?: (v: boolean) => void;
    updateDesign?: (design: any) => void;
    companyProfile?: CompanyProfile;
    currentEra?: number;
    autoRotate?: boolean;
  }) => {
    const phoneRef = useRef<HTMLDivElement>(null);
    const [rotation, setRotation] = useState({ x: 6, y: -14 });
    const [isOrbitDragging, setIsOrbitDragging] = useState(false);
    const orbitStartRef = useRef({ x: 0, y: 0, rotX: 6, rotY: -14 });
    const [glare, setGlare] = useState({ x: 35, y: 30, opacity: 0.65 });
    const [isDraggingPunchHole, setIsDraggingPunchHole] = useState(false);
    const [isDraggingBackDisplay, setIsDraggingBackDisplay] = useState(false);
    const [isDraggingBrandName, setIsDraggingBrandName] = useState(false);
    const [mechActive, setMechActive] = useState(false);
    const [hingeAngle, setHingeAngle] = useState(0);
    const [localAutoRotate, setLocalAutoRotate] = useState(false);

    const effectiveAutoRotate = autoRotate || localAutoRotate;
    const effectiveEra = design?.era || currentEra || 1;
    const modelSpec = resolvePhoneModel(design, effectiveEra);
    const mid = modelSpec.id;
    const formFactor = modelSpec.formFactor;
    const v = modelSpec.visual;

    useEffect(() => {
      setMechActive(false);
      setHingeAngle(0);
    }, [mid]);

    useEffect(() => {
      setRotation((prev) => ({
        x: prev.x,
        y: isFlipped ? 172 : -14,
      }));
    }, [isFlipped]);

    const toggleMechanism = (targetAngle?: number) => {
      if (typeof targetAngle === 'number') {
        setHingeAngle(targetAngle);
        setMechActive(targetAngle > 5);
        return;
      }
      const isFlipOrFold =
        formFactor === 'clamshell_flip' ||
        formFactor === 'pocket_flip_oled' ||
        formFactor === 'book_foldable' ||
        formFactor === 'trifold_cinema';
      if (isFlipOrFold && mid !== 'e1_v70_rotator') {
        if (hingeAngle < 30) {
          setHingeAngle(68);
          setMechActive(true);
        } else if (hingeAngle < 120) {
          setHingeAngle(162);
          setMechActive(true);
        } else {
          setHingeAngle(0);
          setMechActive(false);
        }
      } else {
        const next = !mechActive;
        setMechActive(next);
        setHingeAngle(next ? 100 : 0);
      }
    };

    // Auto-turntable 3D orbit when enabled
    useEffect(() => {
      if (!effectiveAutoRotate || isOrbitDragging) return;
      let frame: number;
      const tick = () => {
        setRotation((prev) => ({
          x: prev.x,
          y: (prev.y + 0.55) % 360,
        }));
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(frame);
    }, [effectiveAutoRotate, isOrbitDragging]);

    // Interactive 3D Orbit Dragging + Element Dragging
    useEffect(() => {
      if (
        !isOrbitDragging &&
        !isDraggingPunchHole &&
        !isDraggingBackDisplay &&
        !isDraggingBrandName
      )
        return;

      const handleWindowMouseMove = (e: MouseEvent) => {
        if (isOrbitDragging) {
          const dx = e.clientX - orbitStartRef.current.x;
          const dy = e.clientY - orbitStartRef.current.y;
          const nextY = orbitStartRef.current.rotY + dx * 0.55;
          const nextX = Math.max(-42, Math.min(42, orbitStartRef.current.rotX - dy * 0.4));
          setRotation({ x: nextX, y: nextY });
          setGlare({
            x: Math.max(0, Math.min(100, 50 + (nextY % 90) * 0.5)),
            y: Math.max(0, Math.min(100, 50 - nextX)),
            opacity: 0.85,
          });
          return;
        }

        if (!updateDesign || !phoneRef.current) return;
        const phoneRect = phoneRef.current.getBoundingClientRect();
        const rawX = ((e.clientX - phoneRect.left) / phoneRect.width) * 100;
        const rawY = ((e.clientY - phoneRect.top) / phoneRect.height) * 100;
        const x = Math.max(8, Math.min(92, rawX));
        const y = Math.max(4, Math.min(92, rawY));

        if (isDraggingPunchHole) {
          updateDesign({
            ...design,
            frontCamera: {
              ...design.frontCamera,
              posX: Math.round(Math.max(14, Math.min(86, x))),
              posY: Math.round(Math.max(6, Math.min(22, y))),
            },
          });
        } else if (isDraggingBackDisplay) {
          updateDesign({
            ...design,
            backDisplayX: Math.round(x),
            backDisplayY: Math.round(y),
          });
        } else if (isDraggingBrandName) {
          updateDesign({
            ...design,
            brandPosition: 'custom',
            brandX: Math.round(Math.max(14, Math.min(86, 100 - rawX))),
            brandY: Math.round(Math.max(12, Math.min(90, rawY))),
          });
        }
      };

      const handleWindowMouseUp = () => {
        setIsOrbitDragging(false);
        setIsDraggingPunchHole(false);
        setIsDraggingBackDisplay(false);
        setIsDraggingBrandName(false);
      };

      window.addEventListener('mousemove', handleWindowMouseMove);
      window.addEventListener('mouseup', handleWindowMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleWindowMouseMove);
        window.removeEventListener('mouseup', handleWindowMouseUp);
      };
    }, [
      isOrbitDragging,
      isDraggingPunchHole,
      isDraggingBackDisplay,
      isDraggingBrandName,
      design,
      updateDesign,
    ]);

    const handleStageMouseDown = (e: React.MouseEvent) => {
      if (e.button !== 0) return;
      orbitStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        rotX: rotation.x,
        rotY: rotation.y,
      };
      setIsOrbitDragging(true);
    };

    const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
      if (isOrbitDragging || autoRotate || !phoneRef.current) return;
      const rect = phoneRef.current.getBoundingClientRect();
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

      const x = clientX - rect.left;
      const y = clientY - rect.top;

      setGlare({ x: (x / rect.width) * 100, y: (y / rect.height) * 100, opacity: 0.9 });
    };

    const { color = '#1a1a1a', bezelWidth = 5, material = 'glass' } = design;

    // Exact model-specific dimensions & chassis thickness (Z-depth in px)
    const getModelDimensions = () => {
      const sizeMod =
        design.size === 'compact' ? 0.94 : design.size === 'max' ? 1.06 : 1.0;

      // Realistic thickness (Z-extrusion depth) per model era & form factor
      let depth = 22;
      if (mid === 'e4_moto_modular') depth = 12; // 5.2mm razor-thin
      else if (mid === 'e6_magic_v3_slimfold' || mid === 'e6_mate_xt_trifold') depth = 13; // 9.2mm thin fold
      else if (mid === 'e2_razr_v3') depth = 15; // 13.9mm RAZR
      else if (modelSpec.era === 1) depth = 28; // chunky 22mm 2000s body
      else if (modelSpec.era === 2) depth = 24;
      else if (formFactor === 'slider_phone' || formFactor === 'swivel_cam') depth = 26;
      else if (modelSpec.era >= 4) depth = 18;

      if (
        formFactor === 'trifold_cinema' ||
        formFactor === 'book_foldable' ||
        formFactor === 'gaming_deck' ||
        formFactor === 'candybar_t9' ||
        formFactor === 'clamshell_flip' ||
        formFactor === 'rotary_fashion' ||
        mid === 'e4_passport_square'
      ) {
        return { w: v.width, h: v.height, depth };
      }
      return {
        w: Math.round(v.width * sizeMod),
        h: Math.round(v.height * sizeMod),
        depth,
      };
    };

    const { w, h, depth } = getModelDimensions();
    const halfDepth = depth / 2;

    const frontType = design.frontCamera?.type || design.os?.notchStyle || 'hole_punch';
    const rearLenses = design.rearCamera?.lenses || (modelSpec.era <= 2 ? 1 : modelSpec.era === 3 ? 1 : 3);
    const { shape = 'squircle', layout = 'matrix', position = 'top-left' } = design.camDesign || {};
    const hasAOD = design.osFeatures?.includes('aod') || design.os?.hasAOD;

    // Model-accurate corner radius
    const effectiveRoundness = v.roundness ?? design.roundness ?? 32;
    const getRadius = () => {
      if (mid === 'e1_fashion_rotary') return '48px 48px 96px 96px'; // Nokia 3650 teardrop bottom
      if (mid === 'e1_monolith_3310') return '46px 46px 56px 56px'; // 3310 tapered bottom
      if (mid === 'e1_taco_ngage') return '68px'; // N-Gage oval taco
      return `${effectiveRoundness}px`;
    };
    const getInnerRadius = () => `${Math.max(4, effectiveRoundness - bezelWidth)}px`;

    const glareStyle: React.CSSProperties = {
      background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.24) 0%, transparent 55%)`,
      opacity: glare.opacity,
    };

    const getMaterialFinish = (): React.CSSProperties => {
      switch (material) {
        case 'polycarbonate':
          return {
            backgroundImage:
              'linear-gradient(160deg, rgba(255,255,255,0.16) 0%, rgba(0,0,0,0.26) 100%)',
          };
        case 'rubber_grip':
          return {
            backgroundImage:
              'radial-gradient(rgba(255,255,255,0.06) 1px, transparent 0), linear-gradient(180deg, rgba(0,0,0,0.15), rgba(0,0,0,0.4))',
            backgroundSize: '4px 4px, 100% 100%',
          };
        case 'matte':
          return {
            backgroundImage:
              'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(0,0,0,0.3) 100%)',
          };
        case 'metal':
        case 'titanium':
        case 'steel':
        case 'liquid_metal':
          return {
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 1px, transparent 1px, transparent 3px), linear-gradient(145deg, rgba(255,255,255,0.22), rgba(0,0,0,0.35))',
          };
        case 'ceramic':
          return {
            backgroundImage:
              'linear-gradient(125deg, rgba(255,255,255,0.32) 0%, transparent 38%, rgba(255,255,255,0.08) 70%, rgba(0,0,0,0.22) 100%)',
          };
        case 'leather':
          return {
            backgroundImage:
              'radial-gradient(rgba(0,0,0,0.25) 1px, transparent 0), radial-gradient(rgba(255,255,255,0.05) 1px, transparent 0)',
            backgroundSize: '6px 6px',
            backgroundPosition: '0 0, 3px 3px',
          };
        case 'carbon':
          return {
            backgroundImage:
              'radial-gradient(rgba(255,255,255,0.09) 1px, transparent 1px), radial-gradient(rgba(255,255,255,0.06) 1px, rgba(0,0,0,0.45) 1px)',
            backgroundSize: '8px 8px',
            backgroundPosition: '0 0, 4px 4px',
          };
        case 'transparent':
          return {
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
            backgroundSize: '16px 16px',
          };
        default:
          return {
            backgroundImage:
              'linear-gradient(145deg, rgba(255,255,255,0.2) 0%, transparent 45%, rgba(0,0,0,0.28) 100%)',
          };
      }
    };

    // ============================================================================
    // WATERTIGHT VOLUMETRIC 3D CHASSIS EXTRUSION STACK (SUPPORTS SPLIT FLIP/FOLD HALVES)
    // ============================================================================
    const getRailBaseColor = () => {
      const isSteelFrame =
        mid === 'e3_retina_steel' ||
        mid === 'e4_notch_stainless' ||
        mid === 'e5_pro_ceramic_max' ||
        mid === 'e2_8800_sirocco' ||
        mid === 'e3_bold_9900';
      const isTitaniumFrame =
        mid === 'e6_titanium_capture' ||
        mid === 'e6_s25_armor_stylus' ||
        mid === 'e1_exec_8850' ||
        material === 'titanium';
      const isChromeBezel = mid === 'e2_first_touch_2g' || mid === 'e2_pearl_qwerty';

      return isChromeBezel
        ? '#cbd5e1'
        : isSteelFrame
        ? '#94a3b8'
        : isTitaniumFrame
        ? '#78716c'
        : color;
    };

    const renderVolumetric3DChassisStack = (customRadius?: string, sliceCount = 11) => {
      const railBaseColor = getRailBaseColor();
      const targetRadius = customRadius || getRadius();

      return (
        <>
          {Array.from({ length: sliceCount }).map((_, i) => {
            const t = i / (sliceCount - 1);
            const z = -halfDepth + t * depth;
            const isCurvedBody =
              mid === 'e3_galaxy_pebble' ||
              mid === 'e4_s7_dual_edge' ||
              mid === 'e5_mate_halo_ring' ||
              mid === 'e1_monolith_3310';
            const edgeScale = isCurvedBody
              ? 1 - Math.pow(Math.abs(t - 0.5) * 2, 2) * 0.016
              : 1;

            return (
              <div
                key={`vol-slice-${i}`}
                className="absolute inset-0 pointer-events-none"
                style={{
                  borderRadius: targetRadius,
                  backgroundColor: railBaseColor,
                  transform: `translateZ(${z.toFixed(1)}px) scale(${edgeScale.toFixed(4)})`,
                  boxShadow:
                    i === Math.floor(sliceCount / 2)
                      ? 'inset 0 0 0 1.5px rgba(255,255,255,0.32)'
                      : 'inset 0 0 0 1px rgba(0,0,0,0.4)',
                  filter: `brightness(${(0.68 + Math.sin(t * Math.PI) * 0.34).toFixed(2)})`,
                }}
              />
            );
          })}
        </>
      );
    };

    const renderLenses = (overrideCount?: number) => {
      const count = overrideCount ?? rearLenses;
      const renderSingleLens = (key: number, extraClass = '', style?: React.CSSProperties) => {
        const isPeriscope =
          (modelSpec.era >= 5 && count >= 3 && key === count - 1) ||
          mid === 'e5_s21_contour_cut';

        return (
          <div
            key={key}
            style={{
              transformStyle: 'preserve-3d',
              transform: 'translateZ(3px)',
              ...style,
            }}
            className={`${extraClass} relative w-8 h-8 rounded-full bg-[#07090e] border-2 border-slate-300/65 shadow-[0_4px_10px_rgba(0,0,0,0.95),inset_0_0_4px_rgba(255,255,255,0.25)] flex items-center justify-center`}
          >
            <div
              className="absolute inset-0 rounded-full border border-white/30 pointer-events-none"
              style={{ transform: 'translateZ(2px)' }}
            />
            {isPeriscope ? (
              <div
                className="w-5 h-5 rounded-sm bg-[#0d1322] border border-slate-500/80 relative flex items-center justify-center overflow-hidden"
                style={{ transform: 'translateZ(1.5px)' }}
              >
                <div className="w-3.5 h-2.5 rounded-[2px] bg-[#030508] border border-sky-400/50 shadow-inner" />
                <div className="absolute inset-0 bg-gradient-to-tr from-sky-500/40 via-transparent to-indigo-400/35" />
              </div>
            ) : (
              <div
                className="w-5 h-5 rounded-full bg-[#0d1322] border border-slate-600/80 relative flex items-center justify-center overflow-hidden"
                style={{ transform: 'translateZ(1.5px)' }}
              >
                <div className="w-2.5 h-2.5 rounded-full bg-[#04060a] shadow-inner" />
                <div className="absolute inset-0 bg-gradient-to-tr from-sky-500/35 via-transparent to-indigo-400/40" />
                <div className="absolute top-1 right-1 w-1.5 h-1 bg-white/80 blur-[0.3px] rounded-full -rotate-45" />
              </div>
            )}
          </div>
        );
      };

      if (layout === 'scattered') {
        const positions = [
          { top: '8%', left: '10%' },
          { top: '38%', left: '58%' },
          { top: '68%', left: '16%' },
          { top: '10%', left: '62%' },
          { top: '72%', left: '62%' },
          { top: '40%', left: '10%' },
          { top: '48%', left: '36%' },
          { top: '76%', left: '38%' },
        ];
        return (
          <div className="relative w-24 h-32">
            {[...Array(count)].map((_, i) =>
              renderSingleLens(i, 'absolute', {
                top: positions[i % 8].top,
                left: positions[i % 8].left,
              })
            )}
          </div>
        );
      }

      let gridClass = 'grid grid-cols-2';
      if (layout === 'vertical' || count === 1) gridClass = 'flex flex-col';
      if (layout === 'horizontal') gridClass = 'flex flex-row';
      if (layout === 'matrix') gridClass = `grid ${count > 4 ? 'grid-cols-3' : 'grid-cols-2'}`;
      if (layout === 'triangle') gridClass = 'flex flex-wrap justify-center w-[4.5rem]';

      return (
        <div className={`${gridClass} gap-2 place-items-center`}>
          {[...Array(count)].map((_, i) => renderSingleLens(i))}
        </div>
      );
    };

    const renderFlash = () => {
      const flashType = design.camDesign?.flash || 'single';
      if (flashType === 'none') return null;

      switch (flashType) {
        case 'dual':
          return (
            <div className="flex flex-col gap-0.5 w-4 h-7 bg-black/50 rounded-full p-0.5 border border-white/15 items-center justify-center">
              <div className="w-2.5 h-2.5 rounded-full bg-amber-100 shadow-[0_0_5px_rgba(253,224,71,0.7)]" />
              <div className="w-2.5 h-2.5 rounded-full bg-orange-300 shadow-[0_0_5px_rgba(251,146,60,0.7)]" />
            </div>
          );
        case 'quad':
        case 'dual_tone_quad':
          return (
            <div className="grid grid-cols-2 gap-0.5 p-1 bg-black/50 rounded-md border border-white/15">
              <div className="w-2 h-2 rounded-full bg-amber-100" />
              <div className="w-2 h-2 rounded-full bg-orange-200" />
              <div className="w-2 h-2 rounded-full bg-orange-300" />
              <div className="w-2 h-2 rounded-full bg-yellow-100" />
            </div>
          );
        case 'ring':
        case 'halo':
          return (
            <div className="w-8 h-8 rounded-full border-[3px] border-amber-100/75 shadow-[0_0_10px_rgba(254,243,199,0.5)] flex items-center justify-center">
              <div className="w-3 h-3 rounded-full bg-black/60 border border-white/10" />
            </div>
          );
        case 'xenon':
          return (
            <div className="w-10 h-3 bg-gradient-to-r from-slate-300 via-white to-slate-300 rounded-sm border border-white/40 shadow-[0_0_10px_rgba(255,255,255,0.6)]" />
          );
        default:
          return (
            <div className="w-4 h-4 rounded-full bg-amber-100/25 border border-amber-300/50 flex items-center justify-center">
              <div className="w-2.5 h-2.5 rounded-full bg-amber-200 shadow-[0_0_6px_rgba(253,224,71,0.9)]" />
            </div>
          );
      }
    };

    // ============================================================================
    // EXACT MODEL-SPECIFIC REAR CAMERA ISLANDS & 3D BUMPS
    // ============================================================================
    const renderModelExactRearCamera = () => {
      // Era I phones without cameras (3310, StarTAC, 8110, 8850, 5210, 9210, 5810, N-Gage)
      const noCameraModels = [
        'e1_monolith_3310',
        'e1_micro_clamshell',
        'e1_matrix_slider',
        'e1_exec_8850',
        'e1_rugged_5210',
        'e1_communicator_9210',
        'e1_pager_qwerty',
        'e1_taco_ngage',
      ];
      if (noCameraModels.includes(mid)) {
        return (
          <div className="px-4 py-1.5 rounded-full bg-black/35 border border-white/15 flex items-center gap-2 shadow-inner">
            <CompanyLogo logoId={companyProfile?.logo || 'cpu'} size={11} className="text-white/75" />
            <span className="text-[8px] font-mono font-bold tracking-[0.25em] text-white/75 uppercase">
              {companyProfile?.name || modelSpec.name.split(' ')[0]}
            </span>
          </div>
        );
      }

      // Era I P800 / 3650 VGA Pinhole + Convex Selfie Mirror
      if (modelSpec.era === 1) {
        return (
          <div
            className="w-20 h-20 rounded-full bg-slate-900/90 border-2 border-slate-400/50 shadow-xl flex flex-col items-center justify-center gap-1.5"
            style={{ transform: 'translateZ(4px)' }}
          >
            <div className="w-7 h-7 rounded-full bg-black border-2 border-slate-500 flex items-center justify-center">
              <div className="w-3 h-3 rounded-full bg-sky-900 border border-sky-400/50" />
            </div>
            <div className="w-4 h-4 rounded-full bg-gradient-to-tr from-slate-400 via-white to-slate-200 border border-white" title="Convex Mirror" />
          </div>
        );
      }

      // Sony Ericsson K800i Cyber-Shot Sliding Metal Cover + Xenon Strobe
      if (mid === 'e2_cybershot_k800') {
        return (
          <div
            onClick={(e) => {
              e.stopPropagation();
              setMechActive(!mechActive);
            }}
            className="w-44 h-28 rounded-xl bg-gradient-to-b from-zinc-300 via-zinc-400 to-zinc-600 border-2 border-white/60 shadow-2xl p-3 flex items-center justify-between cursor-pointer"
            style={{ transform: 'translateZ(6px)' }}
            title="Click to slide Cyber-Shot lens cover"
          >
            <div className="flex flex-col justify-between h-full">
              <div className="w-8 h-2.5 bg-white rounded-sm border border-sky-300 shadow-[0_0_8px_#fff]" />
              <span className="text-[8px] font-mono font-black text-zinc-900 uppercase tracking-widest">
                CYBER-SHOT
              </span>
              <span className="text-[7px] font-mono text-zinc-800">3.2MP AF • XENON</span>
            </div>
            <div className="relative w-16 h-20 rounded-lg bg-zinc-900 border border-white/30 flex items-center justify-center overflow-hidden">
              {renderLenses(1)}
              <div
                className="absolute inset-0 bg-gradient-to-r from-zinc-500 via-zinc-300 to-zinc-500 border border-white/50 flex items-center justify-center transition-transform duration-300"
                style={{ transform: mechActive ? 'translateY(85%)' : 'translateY(0%)' }}
              >
                <div className="w-8 h-1 bg-zinc-800 rounded-full" />
              </div>
            </div>
          </div>
        );
      }

      // Sony Ericsson W810i Walkman Orange Optic Ring + 3 Bass Vents
      if (mid === 'e2_walkman_w810') {
        return (
          <div
            className="flex items-center gap-3 bg-zinc-950/90 px-4 py-3 rounded-full border-2 border-orange-500/80 shadow-xl"
            style={{ transform: 'translateZ(5px)' }}
          >
            <div className="p-1 rounded-full border-2 border-orange-500">
              {renderLenses(1)}
            </div>
            <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-slate-300 via-white to-slate-400 border border-white" />
            <div className="flex gap-1">
              {[1, 2, 3].map((i) => (
                <div key={i} className="w-2.5 h-5 rounded-full bg-black border border-orange-400/50" />
              ))}
            </div>
          </div>
        );
      }

      // Nokia 808 PureView 41MP Giant Xenon Hump
      if (mid === 'e3_pureview_41mp') {
        return (
          <div
            className="w-44 h-28 rounded-[32px] bg-gradient-to-b from-zinc-800 to-zinc-950 border-2 border-white/30 shadow-[0_14px_28px_rgba(0,0,0,0.9)] p-3 flex items-center justify-around"
            style={{ transform: 'translateZ(9px)' }}
          >
            <div className="flex flex-col items-center gap-1">
              <div className="w-12 h-3 bg-white rounded-sm shadow-[0_0_10px_#fff]" />
              <span className="text-[7px] font-mono text-slate-300 uppercase tracking-widest">
                CARL ZEISS 41MP
              </span>
            </div>
            <div className="p-2 rounded-full bg-black border-2 border-zinc-400">
              {renderLenses(1)}
            </div>
          </div>
        );
      }

      // Lumia 920 Vertical Centered Chrome Strip
      if (mid === 'e3_lumia_poly') {
        return (
          <div
            className="w-12 h-28 rounded-full bg-gradient-to-b from-zinc-300 via-zinc-400 to-zinc-500 border border-white/60 shadow-xl flex flex-col items-center justify-between py-3"
            style={{ transform: 'translateZ(4px)' }}
          >
            <div className="w-4 h-4 rounded-full bg-amber-100 border border-amber-300 shadow" />
            {renderLenses(1)}
            <span className="text-[6px] font-mono font-black text-zinc-900 tracking-widest">
              ZEISS
            </span>
          </div>
        );
      }

      // Galaxy S25 Ultra Floating Individual Titanium Lens Rings (No Box Island!)
      if (mid === 'e6_s25_armor_stylus') {
        return (
          <div
            className="flex gap-3 p-1"
            style={{ transform: 'translateZ(6px)' }}
          >
            <div className="flex flex-col gap-2.5">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="w-11 h-11 rounded-full bg-slate-950 border-[3px] border-amber-200/70 shadow-[0_6px_14px_rgba(0,0,0,0.85)] flex items-center justify-center"
                >
                  <div className="w-6 h-6 rounded-full bg-[#090d16] border border-sky-400/30 flex items-center justify-center">
                    <div className="w-2.5 h-2.5 rounded-full bg-sky-400/40" />
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-col justify-center gap-2.5 pt-2">
              <div className="w-7 h-7 rounded-full bg-rose-950 border-2 border-amber-200/60 flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_6px_#f43f5e]" />
              </div>
              {renderFlash()}
              <div className="w-8 h-8 rounded-full bg-slate-950 border-2 border-amber-200/70 flex items-center justify-center">
                <div className="w-4 h-3 rounded-[2px] bg-[#0b1324] border border-sky-400/40" />
              </div>
            </div>
          </div>
        );
      }

      // Mate 40 Pro / Mate XT Concentric Space-Ring / Octagonal Dome
      if (mid === 'e5_mate_halo_ring' || mid === 'e6_magic_v3_slimfold' || mid === 'e6_mate_xt_trifold') {
        const isOctagon = mid !== 'e5_mate_halo_ring';
        return (
          <div
            className="w-36 h-36 bg-slate-950 border-[3px] border-amber-400/70 shadow-[0_12px_28px_rgba(0,0,0,0.9)] flex items-center justify-center relative"
            style={{
              transform: 'translateZ(7px)',
              borderRadius: isOctagon ? '0px' : '9999px',
              clipPath: isOctagon
                ? 'polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)'
                : undefined,
            }}
          >
            <div className="w-28 h-28 rounded-full bg-zinc-900 border border-white/20 flex flex-col items-center justify-center gap-1.5">
              <span className="text-[6px] font-mono text-amber-300 font-bold tracking-widest">
                XMAGE • LEICA
              </span>
              {renderLenses(4)}
            </div>
          </div>
        );
      }

      // 1-Inch Master Camera Grip (Knurled Gold Ring + Telescopic Barrel)
      if (v.hasCameraGrip) {
        return (
          <div
            onClick={(e) => {
              e.stopPropagation();
              setMechActive(!mechActive);
            }}
            className="w-44 h-44 rounded-full bg-slate-950 border-[4px] border-amber-400/80 shadow-[0_16px_35px_rgba(0,0,0,0.95)] flex flex-col items-center justify-center gap-2 cursor-pointer transition-transform duration-300"
            style={{
              transform: `translateZ(${mechActive ? 16 : 7}px)`,
            }}
            title="Click to extend 1-Inch Telescopic Master Barrel"
          >
            <div className="text-[7px] font-mono font-bold text-amber-300 tracking-[0.22em] uppercase">
              1-INCH VARIO-SUMMILUX
            </div>
            {renderLenses(4)}
            {renderFlash()}
          </div>
        );
      }

      // Full-Width Pixel Visor Bar
      if (v.hasVisorBar) {
        return (
          <div
            className="w-[260px] py-3 px-5 rounded-2xl bg-zinc-950 border-y-2 border-white/30 shadow-[0_10px_24px_rgba(0,0,0,0.9)] flex items-center justify-between z-20"
            style={{ transform: 'translateZ(7px)' }}
          >
            <div className="flex items-center gap-3">{renderLenses()}</div>
            <div className="flex items-center gap-2">
              {renderFlash()}
              <div className="w-3 h-3 rounded-full bg-slate-800 border border-white/25" />
            </div>
          </div>
        );
      }

      // Pura Retractable Triangular Island
      if (mid === 'e6_pura_triangular') {
        return (
          <div
            onClick={(e) => {
              e.stopPropagation();
              setMechActive(!mechActive);
            }}
            className="w-28 h-32 bg-slate-950 border-2 border-amber-200/60 shadow-2xl flex flex-col items-center justify-center p-2 cursor-pointer transition-transform"
            style={{
              transform: `translateZ(${mechActive ? 14 : 6}px)`,
              borderRadius: '24px 48px 24px 24px',
            }}
            title="Click to pop out retractable 1-inch lens"
          >
            {renderLenses(3)}
            <span className="text-[6px] font-mono text-amber-300 mt-1">ULTRA LIGHTING</span>
          </div>
        );
      }

      // S21 Ultra Contour-Cut Fused Corner Island
      if (mid === 'e5_s21_contour_cut') {
        return (
          <div
            className="rounded-tl-[22px] rounded-br-3xl rounded-tr-lg rounded-bl-lg bg-gradient-to-br from-zinc-700 via-zinc-800 to-zinc-950 border-r-2 border-b-2 border-white/30 p-3.5 shadow-2xl flex items-center gap-2.5"
            style={{ transform: 'translateZ(6px)' }}
          >
            {renderLenses(4)}
            <div className="flex flex-col items-center gap-2">
              {renderFlash()}
              <div className="w-4 h-4 rounded-full bg-rose-950 border border-rose-500/60" />
            </div>
          </div>
        );
      }

      // Default customizable island
      let rounded = 'rounded-2xl';
      let extraStyle: React.CSSProperties = {
        transform: 'translateZ(6px)',
        transformStyle: 'preserve-3d',
      };
      let bgClass =
        'bg-black/55 backdrop-blur-md border border-white/30 shadow-[0_10px_24px_rgba(0,0,0,0.85),inset_0_1px_1px_rgba(255,255,255,0.25)]';
      let shapeClasses = '';

      if (shape === 'circle') {
        rounded = 'rounded-full';
        shapeClasses = 'aspect-square p-4';
      } else if (shape === 'squircle') {
        rounded = 'rounded-[22px]';
      } else if (shape === 'pill') {
        rounded = 'rounded-full';
      } else if (shape === 'square') {
        rounded = 'rounded-lg';
      }

      return (
        <div
          className={`relative ${bgClass} ${rounded} ${shapeClasses} flex items-center justify-center p-3 z-20 transition-all`}
          style={extraStyle}
        >
          {[-4.5, -3, -1.5].map((iz) => (
            <div
              key={iz}
              className={`absolute inset-0 ${rounded} bg-zinc-950/90 border border-white/20 pointer-events-none`}
              style={{ transform: `translateZ(${iz}px)` }}
            />
          ))}
          <div
            className="flex flex-col items-center gap-2.5"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {renderLenses()}
            {renderFlash()}
          </div>
        </div>
      );
    };

    const renderFrontCamera = () => {
      if (modelSpec.era <= 2 && formFactor !== 'early_touch') return null;

      // Mi MIX Tri-Bezel-Less has its front camera in the BOTTOM-RIGHT chin
      if (mid === 'e4_mimix_ceramic' && !design.frontCamera?.type) {
        return null;
      }

      const lenses = design.frontCamera?.lenses || 1;
      const posX =
        design.frontCamera?.posX !== undefined
          ? Math.max(14, Math.min(86, design.frontCamera.posX))
          : 50;
      const posY =
        design.frontCamera?.posY !== undefined
          ? Math.max(6, Math.min(22, design.frontCamera.posY))
          : 6.5;

      if (
        (formFactor === 'early_touch' || formFactor === 'unibody_touchid') &&
        !design.frontCamera?.type
      ) {
        return (
          <div className="absolute top-0 inset-x-0 h-11 bg-black z-30 flex items-center justify-center gap-4 border-b border-white/10">
            <div className="w-2 h-2 rounded-full bg-zinc-900 border border-white/15" />
            <div className="w-14 h-1.5 bg-zinc-800 rounded-full border border-white/15 shadow-inner" />
            <div className="w-3 h-3 rounded-full bg-zinc-950 border border-cyan-400/40 flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-400/50" />
            </div>
          </div>
        );
      }

      const modelDefaultFront =
        mid === 'e6_redmagic_fan_udc'
          ? 'under_display'
          : mid === 'e4_notch_stainless' ||
            mid === 'e5_pro_ceramic_max' ||
            mid === 'e5_mini_compact_5g'
          ? 'notch_wide'
          : mid === 'e6_titanium_capture'
          ? 'dynamic_island'
          : mid === 'e5_find_motor_popup'
          ? 'pop_up'
          : 'hole_punch';

      const effectiveFrontType =
        design.frontCamera?.type || design.os?.notchStyle || modelDefaultFront;

      const render3DSelfieLens = (sizePx = 11, keyIdx = 0) => (
        <div
          key={keyIdx}
          className="relative rounded-full flex items-center justify-center"
          style={{
            width: `${sizePx}px`,
            height: `${sizePx}px`,
            transformStyle: 'preserve-3d',
            backgroundColor: '#05070b',
            boxShadow:
              'inset 0 1px 2px rgba(0,0,0,0.95), 0 0 0 1px rgba(255,255,255,0.14)',
          }}
        >
          {/* Recessed Anodized Lens Barrel Ring */}
          <div
            className="w-[78%] h-[78%] rounded-full flex items-center justify-center"
            style={{
              transform: 'translateZ(0.8px)',
              background:
                'radial-gradient(circle at 32% 30%, rgba(34,211,238,0.55) 0%, rgba(14,116,144,0.35) 38%, #04070d 75%)',
              border: '1px solid rgba(34,211,238,0.35)',
            }}
          >
            {/* Inner Optical Aperture & Specular Glint */}
            <div className="w-[42%] h-[42%] rounded-full bg-black relative">
              <div className=" -top-0.5 -left-0.5 absolute w-1 h-1 rounded-full bg-white/85" />
            </div>
          </div>
        </div>
      );

      switch (effectiveFrontType) {
        case 'hole_punch':
          return (
            <div
              onMouseDown={(e) => {
                e.stopPropagation();
                setIsDraggingPunchHole(true);
              }}
              className="absolute z-30 -translate-x-1/2 -translate-y-1/2 cursor-move pointer-events-auto group/punch"
              style={{
                left: `${posX}%`,
                top: `${posY}%`,
                transformStyle: 'preserve-3d',
              }}
              title="3D Laser-Cut Punch-Hole Camera (Drag to reposition)"
            >
              {/* Back Recessed OLED Cutout Cavity */}
              <div
                className="absolute inset-0 rounded-full bg-black"
                style={{
                  transform: 'translateZ(-1px) scale(1.08)',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.9)',
                }}
              />
              {/* Main 3D Laser-Chamfered OLED Cutout Ring */}
              <div
                className={`relative bg-[#030508] rounded-full flex items-center justify-center gap-1.5 ${
                  lenses > 1 ? 'px-2 py-1' : 'p-1'
                } border border-white/20 group-hover/punch:border-cyan-400 transition-colors`}
                style={{
                  transform: 'translateZ(1.2px)',
                  transformStyle: 'preserve-3d',
                  boxShadow:
                    '0 0 0 1.5px rgba(0,0,0,0.95), inset 0 1px 3px rgba(0,0,0,0.95)',
                }}
              >
                {Array.from({ length: lenses }).map((_, i) => render3DSelfieLens(11, i))}
                {lenses > 1 && (
                  <div
                    className="w-1.5 h-1.5 rounded-full bg-cyan-400/35 border border-cyan-300/40"
                    style={{ transform: 'translateZ(0.6px)' }}
                  />
                )}
              </div>
            </div>
          );

        case 'dynamic_island':
          return (
            <div
              className="absolute top-[10px] left-1/2 -translate-x-1/2 z-30 flex items-center justify-between px-2.5 w-[104px] h-[25px] bg-[#030508] rounded-full border border-white/20"
              style={{
                transform: 'translateX(-50%) translateZ(1.4px)',
                transformStyle: 'preserve-3d',
                boxShadow:
                  '0 3px 10px rgba(0,0,0,0.85), inset 0 1px 2px rgba(255,255,255,0.08)',
              }}
            >
              {/* TrueDepth IR Flood + Dot Projector Pill */}
              <div
                className="w-6 h-3 rounded-full bg-[#090d14] border border-white/10 flex items-center justify-around px-1"
                style={{ transform: 'translateZ(0.6px)' }}
              >
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-400/30" />
                <div className="w-1 h-1 rounded-full bg-white/25" />
              </div>
              {/* Privacy Mic / Active Dot */}
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_5px_#22d3ee]" />
              {/* 3D Recessed Selfie Lens */}
              {render3DSelfieLens(12, 0)}
            </div>
          );

        case 'notch_drop':
          return (
            <div
              className="absolute top-0 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center"
              style={{
                transform: 'translateX(-50%) translateZ(1.2px)',
                transformStyle: 'preserve-3d',
              }}
            >
              {/* Top Micro-Slit Earpiece */}
              <div className="w-10 h-1 bg-zinc-900 border-x border-b border-white/15 rounded-b-full" />
              {/* Sculpted 3D Waterdrop Curve */}
              <div
                className="w-7 h-5 bg-[#030508] rounded-b-full border-b border-x border-white/20 flex items-center justify-center pb-0.5 shadow-lg -mt-0.5"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {render3DSelfieLens(11, 0)}
              </div>
            </div>
          );

        case 'notch_wide':
          return (
            <div
              className="absolute top-0 left-1/2 -translate-x-1/2 w-36 h-6 bg-[#030508] rounded-b-2xl z-30 flex items-center justify-center gap-2.5 shadow-lg border-b border-x border-white/15"
              style={{
                transform: 'translateX(-50%) translateZ(1.2px)',
                transformStyle: 'preserve-3d',
              }}
            >
              <div className="w-2 h-2 rounded-full bg-zinc-900 border border-white/15" />
              <div className="w-11 h-1.5 bg-zinc-900 rounded-full border border-white/15 shadow-inner" />
              {render3DSelfieLens(10, 0)}
            </div>
          );

        case 'bezel':
          return (
            <div
              className="absolute top-0 inset-x-0 h-8 bg-[#05070b] z-30 flex items-center justify-center gap-3.5 border-b border-white/15 shadow-md"
              style={{ transform: 'translateZ(1px)', transformStyle: 'preserve-3d' }}
            >
              <div className="w-2 h-2 rounded-full bg-zinc-900 border border-white/15" />
              <div className="w-12 h-1.5 bg-zinc-900 rounded-full border border-white/20" />
              {render3DSelfieLens(10, 0)}
            </div>
          );

        case 'under_display':
          return (
            <div
              className="absolute top-3.5 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full border border-dashed border-cyan-400/35 flex items-center justify-center z-30 pointer-events-none"
              style={{
                transform: 'translateX(-50%) translateZ(0.8px)',
                backgroundImage:
                  'radial-gradient(rgba(34,211,238,0.28) 1px, transparent 1px)',
                backgroundSize: '3px 3px',
              }}
              title="Under-Display Sub-Pixel Stealth Camera (UDC)"
            >
              <div className="w-2.5 h-2.5 rounded-full bg-cyan-400/20 border border-cyan-300/30" />
            </div>
          );

        case 'pop_up':
          return (
            <div
              onClick={(e) => {
                e.stopPropagation();
                setMechActive(!mechActive);
                updateDesign?.({ ...design, isPopUpActive: !design.isPopUpActive });
              }}
              className="absolute left-1/2 -translate-x-1/2 w-14 h-11 cursor-pointer pointer-events-auto transition-all duration-300"
              style={{
                top: design.isPopUpActive || mechActive ? '-36px' : '2px',
                transform: 'translateX(-50%) translateZ(0px)',
                transformStyle: 'preserve-3d',
              }}
              title="Click to toggle 3D Motorized Pop-Up Camera"
            >
              {[-4, -2, 0, 2, 4].map((z, idx) => (
                <div
                  key={z}
                  className="absolute inset-0 rounded-t-xl border-t-2 border-x-2 border-white/35 shadow-xl flex flex-col items-center justify-center"
                  style={{
                    backgroundColor: color,
                    filter: `brightness(${0.8 + idx * 0.06})`,
                    transform: `translateZ(${z}px)`,
                    transformStyle: 'preserve-3d',
                  }}
                >
                  {idx === 4 && (
                    <>
                      {render3DSelfieLens(14, 0)}
                      <div className="w-6 h-0.5 bg-cyan-400/60 rounded-full mt-1" />
                    </>
                  )}
                </div>
              ))}
            </div>
          );

        default:
          return null;
      }
    };

    // ============================================================================
    // TACTILE SIDE-BODY BUTTON GEOMETRY (All 18 Button Architectures in 3D)
    // ============================================================================
    const buttonStyle = design.buttonStyle || modelSpec.defaultButton || 'standard';

    const getButtonConfig = () => {
      const left: {
        top: number;
        height: number;
        outset: number;
        width: number;
        style: React.CSSProperties;
        label: string;
      }[] = [];
      const right: {
        top: number;
        height: number;
        outset: number;
        width: number;
        style: React.CSSProperties;
        label: string;
      }[] = [];

      const baseMetallic: React.CSSProperties = {
        backgroundColor: color,
        backgroundImage:
          'linear-gradient(180deg, rgba(255,255,255,0.48) 0%, rgba(255,255,255,0.14) 50%, rgba(0,0,0,0.48) 100%)',
      };

      const knurledOrange: React.CSSProperties = {
        backgroundImage:
          'repeating-linear-gradient(0deg, #f97316 0px, #f97316 2px, #ea580c 2px, #c2410c 4px)',
        boxShadow: '0 0 8px rgba(249,115,22,0.6)',
      };

      const sapphireSensor: React.CSSProperties = {
        background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
        borderColor: '#38bdf8',
        boxShadow: '0 0 10px rgba(56,189,248,0.6), inset 0 0 4px rgba(56,189,248,0.5)',
      };

      const crownStyle: React.CSSProperties = {
        backgroundImage:
          'repeating-linear-gradient(0deg, rgba(255,255,255,0.55) 0px, rgba(255,255,255,0.55) 2px, rgba(15,23,42,0.7) 2px, rgba(15,23,42,0.7) 4px)',
        backgroundColor: color,
        boxShadow: '0 2px 8px rgba(0,0,0,0.8)',
      };

      const triggerStyle: React.CSSProperties = {
        background: 'linear-gradient(180deg, #1e293b, #0f172a)',
        borderColor: '#22d3ee',
        boxShadow: '0 0 12px rgba(34,211,238,0.75)',
      };

      switch (buttonStyle) {
        case 'flush':
          left.push(
            { top: 96, height: 20, outset: 2.5, width: 4, style: baseMetallic, label: 'Flush Mute' },
            { top: 134, height: 42, outset: 2.5, width: 4, style: baseMetallic, label: 'Flush Vol+' },
            { top: 186, height: 42, outset: 2.5, width: 4, style: baseMetallic, label: 'Flush Vol-' }
          );
          right.push({
            top: 148,
            height: 54,
            outset: 2.5,
            width: 4,
            style: baseMetallic,
            label: 'Flush Power',
          });
          break;

        case 'jog_dial':
          left.push({
            top: 108,
            height: 64,
            outset: 9,
            width: 10,
            style: crownStyle,
            label: '3-Way Ratcheting Thumb Jog-Dial Wheel',
          });
          right.push({
            top: 146,
            height: 48,
            outset: 5,
            width: 5.5,
            style: baseMetallic,
            label: 'Back / Power Key',
          });
          break;

        case 'shutter_2stage':
          left.push(
            { top: 124, height: 44, outset: 5.5, width: 6, style: baseMetallic, label: 'Volume Up' },
            { top: 178, height: 44, outset: 5.5, width: 6, style: baseMetallic, label: 'Volume Down' }
          );
          right.push(
            { top: 146, height: 54, outset: 5.5, width: 6, style: baseMetallic, label: 'Power Key' },
            {
              top: 410,
              height: 50,
              outset: 7,
              width: 7.5,
              style: {
                backgroundImage:
                  'repeating-linear-gradient(0deg, #fbbf24 0px, #fbbf24 2px, #b45309 2px, #b45309 4px)',
                boxShadow: '0 0 10px rgba(251,191,36,0.55)',
              },
              label: '2-Stage Mechanical Camera Shutter',
            }
          );
          break;

        case 'music_express':
          left.push(
            { top: 100, height: 30, outset: 6.5, width: 7, style: knurledOrange, label: 'Play / Pause Media Key' },
            { top: 138, height: 30, outset: 6.5, width: 7, style: knurledOrange, label: 'Track Forward Key' },
            { top: 176, height: 30, outset: 6.5, width: 7, style: knurledOrange, label: 'Track Rewind Key' }
          );
          right.push(
            { top: 130, height: 44, outset: 5.5, width: 6, style: baseMetallic, label: 'Volume Rocker' },
            { top: 192, height: 48, outset: 5.5, width: 6, style: baseMetallic, label: 'Power Key' }
          );
          break;

        case 'joystick_5way':
          left.push(
            { top: 124, height: 40, outset: 5.5, width: 6, style: baseMetallic, label: 'Volume Up' },
            { top: 174, height: 40, outset: 5.5, width: 6, style: baseMetallic, label: 'Volume Down' }
          );
          right.push({
            top: 144,
            height: 54,
            outset: 6,
            width: 6.5,
            style: knurledOrange,
            label: 'Key-Lock Slide Switch',
          });
          break;

        case 'alert_slider':
          left.push(
            {
              top: 86,
              height: 28,
              outset: 6.5,
              width: 7,
              style: knurledOrange,
              label: 'Knurled 3-Pos Alert Slider',
            },
            { top: 132, height: 38, outset: 5.5, width: 6, style: baseMetallic, label: 'Volume Up' },
            { top: 180, height: 38, outset: 5.5, width: 6, style: baseMetallic, label: 'Volume Down' }
          );
          right.push({
            top: 146,
            height: 56,
            outset: 5.5,
            width: 6,
            style: baseMetallic,
            label: 'Power Key',
          });
          break;

        case 'accent':
          left.push(
            {
              top: 92,
              height: 22,
              outset: 6,
              width: 6.5,
              style: {
                background: 'linear-gradient(180deg, #fbbf24, #d97706)',
                boxShadow: '0 0 8px rgba(245,158,11,0.55)',
              },
              label: 'Accent Action Key',
            },
            {
              top: 132,
              height: 44,
              outset: 5.5,
              width: 6,
              style: {
                background: 'linear-gradient(180deg, #fb7185, #e11d48)',
                boxShadow: '0 0 8px rgba(244,63,94,0.55)',
              },
              label: 'Volume Up',
            },
            {
              top: 186,
              height: 44,
              outset: 5.5,
              width: 6,
              style: {
                background: 'linear-gradient(180deg, #fb7185, #e11d48)',
                boxShadow: '0 0 8px rgba(244,63,94,0.55)',
              },
              label: 'Volume Down',
            }
          );
          right.push({
            top: 146,
            height: 58,
            outset: 6,
            width: 6.5,
            style: {
              background: 'linear-gradient(180deg, #fbbf24, #d97706)',
              boxShadow: '0 0 8px rgba(245,158,11,0.55)',
            },
            label: 'Accent Power Key',
          });
          break;

        case 'optical_trackpad':
          left.push(
            { top: 124, height: 42, outset: 5.5, width: 6, style: baseMetallic, label: 'Volume Up' },
            { top: 176, height: 42, outset: 5.5, width: 6, style: baseMetallic, label: 'Volume Down' }
          );
          right.push({
            top: 144,
            height: 64,
            outset: 5.5,
            width: 6,
            style: sapphireSensor,
            label: 'Optical Laser Finger Trackpad',
          });
          break;

        case 'biometric_power':
          left.push(
            { top: 122, height: 44, outset: 5.5, width: 6, style: baseMetallic, label: 'Volume Up' },
            { top: 176, height: 44, outset: 5.5, width: 6, style: baseMetallic, label: 'Volume Down' }
          );
          right.push({
            top: 136,
            height: 72,
            outset: 4,
            width: 5.5,
            style: sapphireSensor,
            label: 'Sapphire Touch-ID Biometric Power Key',
          });
          break;

        case 'rear_ergo_key':
          break;

        case 'squeeze_edge':
          left.push({
            top: 320,
            height: 140,
            outset: 3.5,
            width: 4.5,
            style: {
              background: 'linear-gradient(180deg, #22d3ee, #6366f1)',
              boxShadow: '0 0 12px rgba(34,211,238,0.7)',
            },
            label: 'Active-Edge Piezo Squeeze Zone (Left)',
          });
          right.push(
            { top: 136, height: 52, outset: 5.5, width: 6, style: baseMetallic, label: 'Power Key' },
            {
              top: 320,
              height: 140,
              outset: 3.5,
              width: 4.5,
              style: {
                background: 'linear-gradient(180deg, #22d3ee, #6366f1)',
                boxShadow: '0 0 12px rgba(34,211,238,0.7)',
              },
              label: 'Active-Edge Piezo Squeeze Zone (Right)',
            }
          );
          break;

        case 'rotary_crown':
          left.push(
            { top: 126, height: 42, outset: 5.5, width: 6, style: baseMetallic, label: 'Volume Up' },
            { top: 178, height: 42, outset: 5.5, width: 6, style: baseMetallic, label: 'Volume Down' }
          );
          right.push(
            {
              top: 118,
              height: 36,
              outset: 9,
              width: 9.5,
              style: crownStyle,
              label: 'Digital Haptic Rotary Crown',
            },
            {
              top: 172,
              height: 46,
              outset: 5.5,
              width: 6,
              style: baseMetallic,
              label: 'Side Action Key',
            }
          );
          break;

        case 'gaming_triggers':
        case 'ultrasonic_air':
          left.push(
            { top: 132, height: 42, outset: 5.5, width: 6, style: baseMetallic, label: 'Volume Up' },
            { top: 184, height: 42, outset: 5.5, width: 6, style: baseMetallic, label: 'Volume Down' }
          );
          right.push(
            {
              top: 66,
              height: 52,
              outset: buttonStyle === 'ultrasonic_air' ? 3.5 : 8,
              width: 8,
              style: triggerStyle,
              label: 'L1 Shoulder Trigger',
            },
            { top: 162, height: 48, outset: 5, width: 5.5, style: baseMetallic, label: 'Power Key' },
            {
              top: 430,
              height: 52,
              outset: buttonStyle === 'ultrasonic_air' ? 3.5 : 8,
              width: 8,
              style: triggerStyle,
              label: 'R1 Shoulder Trigger',
            }
          );
          break;

        case 'capacitive':
          left.push(
            {
              top: 94,
              height: 24,
              outset: 2,
              width: 3.5,
              style: {
                backgroundColor: '#38bdf8',
                boxShadow: '0 0 10px rgba(56,189,248,0.85)',
              },
              label: 'Piezo Force Action Zone',
            },
            {
              top: 134,
              height: 92,
              outset: 2,
              width: 3.5,
              style: {
                backgroundColor: '#38bdf8',
                boxShadow: '0 0 10px rgba(56,189,248,0.85)',
              },
              label: 'Solid-State Volume Force Strip',
            }
          );
          right.push({
            top: 144,
            height: 64,
            outset: 2,
            width: 3.5,
            style: {
              backgroundColor: '#38bdf8',
              boxShadow: '0 0 10px rgba(56,189,248,0.85)',
            },
            label: 'Solid-State Power Force Strip',
          });
          break;

        case 'camera_control':
        case 'neural_voice_key':
          left.push(
            {
              top: 90,
              height: 24,
              outset: 6,
              width: 6.5,
              style: knurledOrange,
              label:
                buttonStyle === 'neural_voice_key'
                  ? 'Multimodal Neural AI Push-Key'
                  : 'Programmable Action Button',
            },
            { top: 130, height: 44, outset: 5.5, width: 6, style: baseMetallic, label: 'Volume Up' },
            { top: 184, height: 44, outset: 5.5, width: 6, style: baseMetallic, label: 'Volume Down' }
          );
          right.push(
            { top: 144, height: 58, outset: 5.5, width: 6, style: baseMetallic, label: 'Power Key' },
            {
              top: 410,
              height: 58,
              outset: 3,
              width: 5,
              style: sapphireSensor,
              label: 'Sapphire Capacitive Camera Control Bar',
            }
          );
          break;

        default:
          left.push(
            { top: 92, height: 22, outset: 5.5, width: 6, style: baseMetallic, label: 'Action / Mute' },
            { top: 132, height: 44, outset: 5.5, width: 6, style: baseMetallic, label: 'Volume Up' },
            { top: 186, height: 44, outset: 5.5, width: 6, style: baseMetallic, label: 'Volume Down' }
          );
          right.push({
            top: 146,
            height: 58,
            outset: 5.5,
            width: 6,
            style: baseMetallic,
            label: 'Power / Lock Key',
          });
          break;
      }

      return { left, right };
    };

    const { left: leftButtons, right: rightButtons } = getButtonConfig();

    const renderProtrudingSideButtons = (filterHalf?: 'upper' | 'lower' | 'left' | 'right') => {
      const filterFn = (btnTop: number) => {
        if (filterHalf === 'upper') return btnTop < h / 2 - 12;
        if (filterHalf === 'lower') return btnTop >= h / 2 - 12;
        return true;
      };
      const showLeft = filterHalf !== 'right';
      const showRight = filterHalf !== 'left';

      return (
        <>
          {showLeft &&
            leftButtons
              .filter((btn) => filterFn(btn.top))
              .map((btn, idx) => {
                const adjTop = filterHalf === 'lower' ? btn.top - h / 2 : btn.top;
                return (
                  <div
                    key={`left-btn-${idx}`}
                    className="absolute pointer-events-none"
                    style={{
                      top: `${adjTop}px`,
                      left: `-${btn.outset}px`,
                      width: `${btn.width}px`,
                      height: `${btn.height}px`,
                      transformStyle: 'preserve-3d',
                    }}
                    title={btn.label}
                  >
                    {[-4, -2, 0, 2, 4].map((z) => (
                      <div
                        key={z}
                        className="absolute inset-0 rounded-l-full border-y border-l border-white/40 shadow-md"
                        style={{
                          ...btn.style,
                          transform: `translateZ(${z}px)`,
                        }}
                      />
                    ))}
                  </div>
                );
              })}

          {showRight &&
            rightButtons
              .filter((btn) => filterFn(btn.top))
              .map((btn, idx) => {
                const adjTop = filterHalf === 'lower' ? btn.top - h / 2 : btn.top;
                return (
                  <div
                    key={`right-btn-${idx}`}
                    className="absolute pointer-events-none"
                    style={{
                      top: `${adjTop}px`,
                      right: `-${btn.outset}px`,
                      width: `${btn.width}px`,
                      height: `${btn.height}px`,
                      transformStyle: 'preserve-3d',
                    }}
                    title={btn.label}
                  >
                    {[-4, -2, 0, 2, 4].map((z) => (
                      <div
                        key={z}
                        className="absolute inset-0 rounded-r-full border-y border-r border-white/40 shadow-md"
                        style={{
                          ...btn.style,
                          transform: `translateZ(${z}px)`,
                        }}
                      />
                    ))}
                  </div>
                );
              })}
        </>
      );
    };

    const renderBrandWordmark = () => {
      const brandPos = design.brandPosition || 'vertical-left';
      if (brandPos === 'hidden') return null;

      const isLightChassis =
        color === '#f0f0f0' || color === '#eab308' || color === '#fb7185';
      const brandTextColor = isLightChassis ? 'text-slate-900' : 'text-white';

      let posStyle: React.CSSProperties = {};
      let isVertical = false;

      if (brandPos === 'vertical-left') {
        isVertical = true;
        posStyle = { bottom: '44px', left: '26px' };
      } else if (brandPos === 'center') {
        posStyle = { top: '58%', left: '50%', transform: 'translate(-50%, -50%)' };
      } else if (brandPos === 'top-right') {
        isVertical = true;
        posStyle = { top: '36px', right: '26px' };
      } else if (brandPos === 'bottom-center') {
        posStyle = { bottom: '34px', left: '50%', transform: 'translateX(-50%)' };
      } else if (brandPos === 'custom') {
        posStyle = {
          left: `${design.brandX ?? 50}%`,
          top: `${design.brandY ?? 78}%`,
          transform: 'translate(-50%, -50%)',
        };
      }

      return (
        <div
          onMouseDown={(e) => {
            if (!updateDesign) return;
            e.stopPropagation();
            setIsDraggingBrandName(true);
          }}
          className={`absolute z-20 cursor-move select-none group/brand ${brandTextColor}`}
          style={{
            ...posStyle,
            writingMode: isVertical ? 'vertical-rl' : 'horizontal-tb',
            transform: isVertical
              ? `${posStyle.transform || ''} rotate(180deg)`.trim()
              : posStyle.transform,
          }}
          title="Drag to reposition product name on phone body"
        >
          <div className="px-2 py-1 rounded border border-transparent group-hover/brand:border-white/20 group-hover/brand:bg-black/20 transition-colors flex items-center gap-2">
            <CompanyLogo
              logoId={companyProfile?.logo || design.companyLogo || 'cpu'}
              size={13}
              className="opacity-85 shrink-0"
            />
            <span className="text-[11px] font-black tracking-[0.28em] uppercase opacity-85 drop-shadow-sm">
              {companyProfile?.name ? `${companyProfile.name} · ` : ''}
              {design.name || 'NEXUS'}
            </span>
          </div>
        </div>
      );
    };

    const T9_KEYS = [
      { num: '1', sub: 'oo' },
      { num: '2', sub: 'abc' },
      { num: '3', sub: 'def' },
      { num: '4', sub: 'ghi' },
      { num: '5', sub: 'jkl' },
      { num: '6', sub: 'mno' },
      { num: '7', sub: 'pqrs' },
      { num: '8', sub: 'tuv' },
      { num: '9', sub: 'wxyz' },
      { num: '*', sub: '+' },
      { num: '0', sub: '_' },
      { num: '#', sub: '⇧' },
    ];

    const QWERTY_ROWS = [
      ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
      ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', '↵'],
      ['⇧', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'SPACE', '⌫'],
    ];

    const renderEmbeddedScreen = (screenHeightClass = 'h-36', forceColor = false) => {
      const useMono = modelSpec.era === 1 && !forceColor && mid !== 'e1_exec_8850' && mid !== 'e1_stylus_p800' && mid !== 'e1_communicator_9210';
      const isWhiteMono = mid === 'e1_exec_8850';

      if (useMono || isWhiteMono) {
        return (
          <div
            className={`w-full ${screenHeightClass} rounded-xl ${
              isWhiteMono
                ? 'bg-[#cbd5e1] border-[#334155]'
                : 'bg-[#84a93c] border-[#26330e]'
            } border-[3px] shadow-[inset_0_3px_8px_rgba(0,0,0,0.45)] overflow-hidden relative`}
          >
            {!showOS ? (
              <div
                onClick={() => setShowOS && setShowOS(true)}
                className="w-full h-full flex flex-col justify-between p-2.5 text-[#111c06] font-mono cursor-pointer hover:brightness-105 transition"
              >
                <div
                  className="absolute inset-0 pointer-events-none opacity-15"
                  style={{
                    backgroundImage:
                      'linear-gradient(#111c06 1px, transparent 1px), linear-gradient(90deg, #111c06 1px, transparent 1px)',
                    backgroundSize: '3px 3px',
                  }}
                />
                <div className="relative z-10 flex justify-between items-center text-[8px] font-black">
                  <span>[||||] 2G</span>
                  <span>12:45</span>
                  <span>[####]</span>
                </div>
                <div className="relative z-10 text-center my-auto">
                  <div className="text-xs font-black tracking-wider uppercase truncate">
                    {design.name || modelSpec.name.split(' ')[0]}
                  </div>
                  <div className="text-[7px] font-bold uppercase opacity-80 mt-0.5">
                    {modelSpec.name} • Tap LCD
                  </div>
                </div>
                <div className="relative z-10 text-center text-[8px] font-black uppercase border-t border-[#111c06]/30 pt-0.5">
                  — Menu —
                </div>
              </div>
            ) : (
              <PhoneOS
                phone={design}
                exit={() => setShowOS && setShowOS(false)}
                frontType={frontType}
                era={1}
              />
            )}
          </div>
        );
      }

      return (
        <div
          className={`w-full ${screenHeightClass} rounded-lg bg-slate-950 border-2 border-slate-400/50 shadow-inner overflow-hidden relative`}
        >
          {!showOS ? (
            <div
              onClick={() => setShowOS && setShowOS(true)}
              className="w-full h-full bg-gradient-to-b from-[#0c2d57] via-[#1d4ed8] to-[#09152b] text-white flex flex-col justify-between p-2.5 cursor-pointer"
            >
              <div className="flex justify-between items-center text-[8px] font-mono border-b border-white/20 pb-1">
                <span className="text-sky-300 font-bold">
                  {modelSpec.era >= 3 ? '4G LTE' : '3G HSDPA'}
                </span>
                <span>12:45</span>
                <span className="text-emerald-300 font-bold">100%</span>
              </div>
              <div className="my-auto text-center">
                <div className="text-xl font-bold font-mono tracking-tight drop-shadow">
                  12:45
                </div>
                <div className="text-[8px] uppercase tracking-widest text-sky-200 mt-0.5 truncate px-2">
                  {modelSpec.name}
                </div>
                <div className="mt-2 inline-block px-2 py-0.5 rounded bg-black/40 border border-white/25 text-[7px] font-mono uppercase">
                  Tap Screen to Boot OS
                </div>
              </div>
              <div className="flex justify-between items-center text-[8px] font-bold border-t border-white/20 pt-1">
                <span>Menu</span>
                <span>Apps</span>
              </div>
            </div>
          ) : (
            <PhoneOS
              phone={design}
              exit={() => setShowOS && setShowOS(false)}
              frontType={frontType}
              era={Math.max(2, modelSpec.era)}
            />
          )}
        </div>
      );
    };

    // ============================================================================
    // EXACT MODEL-BY-MODEL FRONT RENDERERS
    // ============================================================================

    // 1. NOKIA 3310 / 5210 RUGGED
    const renderCandybarOrRuggedFront = () => {
      const isRugged = formFactor === 'rugged_armor';
      return (
        <div
          className="absolute inset-0 flex flex-col justify-between p-4 select-none"
          style={{
            backgroundColor: color,
            ...getMaterialFinish(),
          }}
        >
          {isRugged && (
            <>
              <div className="absolute inset-y-8 left-0 w-3 bg-zinc-900 border-r-2 border-amber-500/60 rounded-r-lg" />
              <div className="absolute inset-y-8 right-0 w-3 bg-zinc-900 border-l-2 border-amber-500/60 rounded-l-lg" />
            </>
          )}

          {/* Exact 3310 Curved Silver-Bordered Upper Visor */}
          <div className="w-full bg-slate-900/90 rounded-t-[34px] rounded-b-[48px] p-3.5 border-[3px] border-slate-300/75 shadow-[inset_0_2px_10px_rgba(0,0,0,0.8)] flex flex-col items-center">
            <div className="flex gap-1.5 mb-1.5">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="w-1.5 h-1.5 rounded-full bg-black border border-white/20" />
              ))}
            </div>
            <div className="flex items-center gap-1.5 mb-2 text-white/90">
              <CompanyLogo logoId={companyProfile?.logo || 'cpu'} size={10} />
              <span className="text-[9px] font-black tracking-[0.25em] uppercase">
                {companyProfile?.name || design.name || 'NOKIA'}
              </span>
            </div>

            {renderEmbeddedScreen('h-36')}

            {/* Exact 3310 Navi-Key Cluster: Diagonal C, Blue Oblong Bar, Up/Down Rocker */}
            <div className="w-full flex items-center justify-between px-2 mt-3">
              <div className="w-11 h-7 rounded-bl-2xl rounded-tr-lg bg-gradient-to-b from-slate-100 to-slate-400 border border-slate-700 flex items-center justify-center shadow text-[10px] font-black text-slate-900 -rotate-12">
                C
              </div>
              <div
                onClick={() => setShowOS && setShowOS(!showOS)}
                className="w-24 h-8 rounded-full bg-gradient-to-b from-slate-100 to-slate-300 border-2 border-slate-500 flex items-center justify-center shadow-md cursor-pointer active:scale-95 transition"
              >
                <div className="w-14 h-2.5 rounded-full bg-sky-700" />
              </div>
              <div className="w-11 h-7 rounded-br-2xl rounded-tl-lg bg-gradient-to-b from-slate-100 to-slate-400 border border-slate-700 flex items-center justify-center shadow text-[9px] font-black text-slate-900 rotate-12">
                ▲/▼
              </div>
            </div>
          </div>

          {/* 3x4 T9 Silver Oval Keys with Subtle Smile Curve */}
          <div className="grid grid-cols-3 gap-2.5 px-3 pt-3 pb-1 flex-1 place-items-center">
            {T9_KEYS.map((k, idx) => {
              const col = idx % 3;
              const rot = col === 0 ? 'rotate-3' : col === 2 ? '-rotate-3' : '';
              return (
                <div
                  key={k.num}
                  className={`w-full h-9 rounded-full bg-gradient-to-b from-slate-100 via-slate-300 to-slate-400 border border-black/50 shadow-[0_3px_5px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.9)] flex items-baseline justify-center gap-1 pt-1.5 select-none ${rot}`}
                >
                  <span className="text-xs font-black text-slate-950 font-mono">{k.num}</span>
                  <span className="text-[8px] font-bold text-slate-700 uppercase">{k.sub}</span>
                </div>
              );
            })}
          </div>
          <div className="w-2 h-1 rounded-full bg-black/70 mx-auto" />
        </div>
      );
    };

    // 2. CLAMSHELL FLIP PHONE (StarTAC / V70 360° Rotator / RAZR V3 Laser-Etched Flip)
    const renderClamshellFlipFront = () => {
      const isV70Rotator = mid === 'e1_v70_rotator';

      // Motorola V70 360-Degree Circular Swivel Blade + Inverse Monochrome Ring LCD (Unclipped 3D Rotor!)
      if (isV70Rotator) {
        const swivelDeg = hingeAngle > 0 ? hingeAngle : mechActive ? 145 : 0;
        return (
          <div
            className="absolute inset-0 flex flex-col justify-between p-4 select-none"
            style={{
              borderRadius: getRadius(),
              backgroundColor: color,
              ...getMaterialFinish(),
              transformStyle: 'preserve-3d',
            }}
          >
            <div
              onClick={() => toggleMechanism()}
              className="w-full h-[40%] rounded-full bg-gradient-to-b from-slate-100 via-slate-300 to-slate-600 border-2 border-white/75 shadow-[0_14px_30px_rgba(0,0,0,0.85)] flex flex-col items-center justify-between py-2.5 cursor-pointer transition-transform duration-500 z-30"
              style={{
                transformOrigin: '50% 88%',
                transform: `translateZ(6px) rotateZ(-${swivelDeg}deg)`,
              }}
              title="Click to swivel V70 360° upper rotor blade"
            >
              <div className="w-8 h-1.5 rounded-full bg-zinc-900 border border-white/30" />
              <span className="text-[7px] font-mono font-black tracking-[0.25em] text-slate-900 uppercase">
                {swivelDeg > 5 ? `ROTOR ${swivelDeg}° ↻` : 'CLICK TO SWIVEL ↻'}
              </span>
              <div className="w-3.5 h-3.5 rounded-full bg-slate-800 border border-white/60 shadow-inner" />
            </div>

            <div
              onClick={() => setShowOS && setShowOS(!showOS)}
              className="w-36 h-36 -my-6 mx-auto rounded-full bg-gradient-to-br from-slate-100 via-slate-300 to-slate-600 p-3 border-2 border-white shadow-[0_10px_25px_rgba(0,0,0,0.85)] flex items-center justify-center z-20 cursor-pointer"
              style={{ transform: 'translateZ(3px)' }}
            >
              <div className="w-full h-full rounded-full bg-zinc-950 border-2 border-cyan-400/50 flex flex-col items-center justify-center text-cyan-200 font-mono p-2 text-center shadow-inner">
                <span className="text-[7px] text-cyan-400 font-bold">2G GPRS</span>
                <span className="text-base font-black tracking-tight text-white mt-0.5">12:45</span>
                <span className="text-[7px] uppercase tracking-widest text-cyan-300 mt-0.5 truncate max-w-[85px]">
                  {design.name || 'V70 ROTOR'}
                </span>
              </div>
            </div>

            <div className="w-full h-[44%] rounded-b-[32px] rounded-t-xl bg-slate-950/90 border border-cyan-400/30 p-3 flex flex-col justify-between pt-5">
              <div className="grid grid-cols-3 gap-1.5 flex-1">
                {T9_KEYS.map((k) => (
                  <div
                    key={k.num}
                    className="rounded-full bg-slate-900 border border-cyan-400/40 flex items-center justify-center gap-0.5 text-cyan-200 font-mono text-[10px] font-bold shadow-[inset_0_0_6px_rgba(34,211,238,0.2)]"
                  >
                    <span>{k.num}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      }

      return null;
    };

    // 3. INTERACTIVE 3D SLIDER PHONE (Matrix 8110 / 8850 / N95 Dual-Slide / Chocolate / Sirocco / Droid)
    const renderSliderFront = () => {
      const isMatrixZip =
        mid === 'e1_matrix_slider' || mid === 'e1_exec_8850' || mid === 'e2_8800_sirocco';
      const isN95 = mid === 'e2_n95_dualslide';
      const isQwertySlide = v.keypadStyle === 'qwerty';
      const isChocolate = mid === 'e2_chocolate_touch';
      const slideProgress = hingeAngle > 0 ? hingeAngle / 160 : mechActive ? 1 : 0;

      if (isMatrixZip) {
        const slidePx = Math.round(slideProgress * 128);
        return (
          <div
            className="absolute inset-0 flex flex-col justify-between p-3.5 select-none"
            style={{
              borderRadius: getRadius(),
              backgroundColor: color,
              ...getMaterialFinish(),
              transformStyle: 'preserve-3d',
            }}
          >
            <div className="w-full bg-slate-950/90 rounded-2xl p-3 border border-white/25">
              <div className="flex justify-between items-center text-[8px] font-mono text-slate-300 mb-1.5">
                <span>{mid === 'e1_matrix_slider' ? '8110 BANANA' : 'ZIP-SLIDE'}</span>
                <button
                  onClick={() => toggleMechanism()}
                  className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-bold cursor-pointer"
                >
                  {slideProgress > 0.1 ? 'CLOSE COVER ▲' : 'SLIDE COVER ▼'}
                </button>
              </div>
              {renderEmbeddedScreen('h-36', mid === 'e2_8800_sirocco')}
            </div>

            <div
              className="relative flex-1 mt-2 rounded-2xl bg-black/80 p-3 border border-white/15 flex flex-col justify-between"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <div className="grid grid-cols-3 gap-1.5 flex-1">
                {T9_KEYS.map((k) => (
                  <div
                    key={k.num}
                    className="rounded bg-slate-200 border border-slate-500 flex items-center justify-center gap-1 text-slate-950 font-mono font-bold text-xs shadow"
                  >
                    {k.num}
                  </div>
                ))}
              </div>

              <div
                onClick={() => toggleMechanism()}
                className="absolute inset-x-0 top-0 bottom-0 rounded-2xl border-t-2 border-x border-b border-white/40 shadow-[0_12px_28px_rgba(0,0,0,0.9)] p-4 flex flex-col justify-between items-center cursor-pointer transition-transform duration-300"
                style={{
                  backgroundColor: mid === 'e2_8800_sirocco' ? '#334155' : color,
                  ...getMaterialFinish(),
                  transform: `translateZ(6px) translateY(${slidePx}px)`,
                }}
                title="Click to slide spring-loaded keypad cover in 3D"
              >
                <div className="w-16 h-2 rounded-full bg-white/35 border border-black/30" />
                <div className="text-[9px] font-mono font-bold text-white/90 uppercase tracking-widest text-center">
                  {slideProgress > 0.1 ? 'ZIP COVER EXTENDED ▲' : 'CLICK TO SLIDE COVER ▼'}
                </div>
                <div className="flex gap-2">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="w-1.5 h-1.5 rounded-full bg-black/70" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      }

      const upperSlideY = -Math.round(slideProgress * 56);
      return (
        <div
          className="absolute inset-0 flex flex-col justify-between p-3 select-none"
          style={{
            borderRadius: getRadius(),
            backgroundColor: color,
            ...getMaterialFinish(),
            transformStyle: 'preserve-3d',
          }}
        >
          {isN95 && (
            <div className="w-full h-7 rounded-t-xl bg-zinc-950 border border-orange-500/40 flex items-center justify-around px-4 mb-1">
              <SkipBack size={10} className="text-orange-400" />
              <Play size={10} className="text-orange-400" />
              <div className="w-2.5 h-2.5 bg-orange-400 rounded-xs" />
              <SkipForward size={10} className="text-orange-400" />
            </div>
          )}

          <div
            onClick={() => toggleMechanism()}
            className="w-full h-[62%] rounded-2xl bg-slate-950 p-3 border-2 border-white/35 shadow-[0_16px_32px_rgba(0,0,0,0.95)] flex flex-col justify-between z-20 transition-transform duration-300 cursor-pointer"
            style={{
              transform: `translateZ(8px) translateY(${upperSlideY}px)`,
            }}
            title="Click to slide upper 3D display deck"
          >
            <div className="flex items-center justify-between text-[8px] font-mono text-slate-300">
              <span>{companyProfile?.name || modelSpec.name.split(' ')[0]}</span>
              <div className="w-12 h-1 bg-slate-700 rounded-full" />
              <span className="text-sky-400 font-bold">
                {slideProgress > 0.1 ? 'SLID OPEN ▲' : 'SLIDE DECK ▼'}
              </span>
            </div>

            {renderEmbeddedScreen('h-40', true)}

            <div className="flex items-center justify-around py-1">
              <div className="w-10 h-6 rounded bg-slate-900 border border-white/15 flex items-center justify-center">
                <Phone size={10} className="text-emerald-400" />
              </div>
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  setShowOS && setShowOS(!showOS);
                }}
                className={`w-12 h-12 rounded-xl flex items-center justify-center cursor-pointer border-2 relative ${
                  isChocolate
                    ? 'bg-black border-rose-500 shadow-[0_0_14px_rgba(244,63,94,0.85)]'
                    : 'bg-slate-800 border-white/40'
                }`}
              >
                {isChocolate && (
                  <>
                    <span className="absolute top-0.5 text-[6px] text-rose-500 font-bold">▲</span>
                    <span className="absolute bottom-0.5 text-[6px] text-rose-500 font-bold">▼</span>
                    <span className="absolute left-1 text-[6px] text-rose-500 font-bold">◄</span>
                    <span className="absolute right-1 text-[6px] text-rose-500 font-bold">►</span>
                  </>
                )}
                <div
                  className={`w-4 h-4 rounded-sm ${
                    isChocolate ? 'border border-rose-400' : 'bg-sky-400/60'
                  }`}
                />
              </div>
              <div className="w-10 h-6 rounded bg-slate-900 border border-white/15 flex items-center justify-center">
                <PhoneOff size={10} className="text-rose-400" />
              </div>
            </div>
          </div>

          <div className="w-full flex-1 mt-1.5 rounded-b-2xl bg-black/80 p-2.5 border border-white/15 shadow-inner flex flex-col justify-between">
            {isQwertySlide ? (
              <div className="space-y-1 flex-1 flex flex-col justify-center">
                {QWERTY_ROWS.map((row, rIdx) => (
                  <div key={rIdx} className="grid grid-cols-10 gap-0.5">
                    {row.map((k) => (
                      <div
                        key={k}
                        className="h-6 rounded-sm bg-slate-900 border border-amber-500/40 flex items-center justify-center text-[7px] font-mono font-bold text-amber-200"
                      >
                        {k === 'SPACE' ? '␣' : k}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-1 flex-1">
                {T9_KEYS.map((k) => (
                  <div
                    key={k.num}
                    className="rounded bg-slate-900/90 border border-white/15 flex items-center justify-center gap-1"
                  >
                    <span className="text-[10px] font-mono font-bold text-white">{k.num}</span>
                    <span className="text-[7px] text-slate-400 uppercase">{k.sub}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    };

    // 4. COMMUNICATOR / STYLUS PDA / NOTE PHABLET (9210 / P800 / Galaxy Note)
    const renderCommunicatorOrPdaFront = () => {
      const tiltDeg = hingeAngle > 0 ? Math.min(75, Math.round(hingeAngle * 0.5)) : mechActive ? 50 : 0;
      if (mid === 'e1_communicator_9210') {
        return (
          <div
            className="absolute inset-0 flex flex-col justify-between p-3 select-none"
            style={{
              borderRadius: getRadius(),
              backgroundColor: color,
              ...getMaterialFinish(),
              transformStyle: 'preserve-3d',
            }}
          >
            <div
              onClick={() => toggleMechanism()}
              className="w-full h-[46%] rounded-xl bg-slate-950 p-2.5 border-2 border-slate-400 flex gap-2 cursor-pointer transition-transform duration-300 shadow-2xl"
              style={{
                transformOrigin: 'bottom center',
                transform: `translateZ(4px) rotateX(${tiltDeg}deg)`,
              }}
              title="Click to tilt 9210 Communicator upper screen lid in 3D"
            >
              <div className="flex-1 h-full">{renderEmbeddedScreen('h-full', true)}</div>
              <div className="w-10 flex flex-col justify-between">
                {['DESK', 'TEL', 'WEB', 'DOCS'].map((lbl) => (
                  <div
                    key={lbl}
                    className="h-6 rounded bg-slate-800 border border-white/20 flex items-center justify-center text-[6px] font-mono font-bold text-sky-300"
                  >
                    {lbl}
                  </div>
                ))}
              </div>
            </div>

            <div
              onClick={() => toggleMechanism()}
              className="w-full h-4 flex items-center justify-between px-8 cursor-pointer"
            >
              <div className="w-12 h-full rounded bg-gradient-to-b from-slate-200 to-slate-600 border border-white/40 shadow" />
              <span className="text-[7px] font-mono text-sky-300 font-bold uppercase tracking-widest">
                {tiltDeg > 0 ? `HINGE ${tiltDeg}° LAPTOP MODE` : 'CLICK HINGE TO TILT LID'}
              </span>
              <div className="w-12 h-full rounded bg-gradient-to-b from-slate-200 to-slate-600 border border-white/40 shadow" />
            </div>

            <div className="w-full flex-1 rounded-xl bg-zinc-900 p-2 border border-white/25 flex flex-col justify-between">
              <div className="grid grid-cols-10 gap-1">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((n) => (
                  <div
                    key={n}
                    className="h-5 rounded bg-slate-300 text-slate-900 text-[8px] font-mono font-black flex items-center justify-center"
                  >
                    {n}
                  </div>
                ))}
              </div>
              {QWERTY_ROWS.map((row, rIdx) => (
                <div key={rIdx} className="grid grid-cols-10 gap-1">
                  {row.map((k) => (
                    <div
                      key={k}
                      className="h-7 rounded bg-gradient-to-b from-slate-200 to-slate-400 border border-slate-700 flex items-center justify-center text-[8px] font-mono font-black text-slate-950 shadow"
                    >
                      {k === 'SPACE' ? '␣' : k}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        );
      }

      const p800FlipDeg = hingeAngle > 0 ? Math.min(155, hingeAngle) : mechActive ? 145 : 0;
      return (
        <div
          className="absolute inset-0 flex flex-col justify-between p-3.5 select-none"
          style={{
            borderRadius: getRadius(),
            backgroundColor: color,
            ...getMaterialFinish(),
            transformStyle: 'preserve-3d',
          }}
        >
          <div className="flex justify-between items-center px-2">
            <span className="text-[9px] font-mono font-bold text-sky-300">P800 STYLUS PDA</span>
            <button
              onClick={() => toggleMechanism()}
              className="text-[8px] font-mono px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400/40 text-sky-200 cursor-pointer"
            >
              {p800FlipDeg > 10 ? 'CLOSE FLIP ▲' : 'FLIP KEYPAD ▼'}
            </button>
          </div>

          <div
            className="relative flex-1 my-2 rounded-2xl border-2 border-slate-300/60"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {renderEmbeddedScreen('h-full', true)}

            <div
              onClick={() => toggleMechanism()}
              className="absolute inset-x-0 bottom-0 h-[52%] rounded-b-2xl bg-slate-900/85 backdrop-blur-sm border-t-2 border-x border-b border-sky-300/60 p-3 grid grid-cols-3 gap-1.5 cursor-pointer transition-transform duration-500 shadow-2xl"
              style={{
                transformOrigin: 'bottom center',
                transform: `translateZ(6px) rotateX(-${p800FlipDeg}deg)`,
              }}
              title="Click to flip down translucent keypad in 3D"
            >
              {T9_KEYS.map((k) => (
                <div
                  key={k.num}
                  className="rounded bg-slate-800/90 border border-sky-400/30 flex items-center justify-center gap-1 text-white font-mono text-xs font-bold"
                >
                  {k.num}
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    };

    // 5. QWERTY BERRY / PASSPORT SQUARE
    const renderQwertyBerryFront = () => {
      const isPassport = mid === 'e4_passport_square';
      return (
        <div
          className="absolute inset-0 flex flex-col justify-between p-3.5 select-none"
          style={{
            backgroundColor: color,
            ...getMaterialFinish(),
          }}
        >
          <div className="flex items-center justify-between px-2">
            <span className="text-[9px] font-mono font-black tracking-widest text-white/80 uppercase">
              {companyProfile?.name || 'BLACKBERRY'}
            </span>
            <div className="w-12 h-1.5 rounded-full bg-black border border-white/20" />
            <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
          </div>

          {renderEmbeddedScreen(isPassport ? 'h-60' : 'h-44', modelSpec.era >= 2)}

          {!isPassport && (
            <div className="w-full py-1.5 px-3 rounded-xl bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-900 border border-white/25 flex items-center justify-between my-1">
              <Phone size={12} className="text-emerald-400" />
              <span className="text-[9px] font-bold text-white/80">MENU</span>
              <div
                onClick={() => setShowOS && setShowOS(!showOS)}
                className={`w-9 h-9 ${
                  v.hasTrackball
                    ? 'rounded-full bg-white/95 shadow-[0_0_12px_#fff]'
                    : 'rounded-lg bg-slate-950'
                } border-2 border-slate-300 flex items-center justify-center cursor-pointer`}
              >
                <div className="w-3 h-3 rounded-full bg-sky-500/50" />
              </div>
              <span className="text-[9px] font-bold text-white/80">ESC</span>
              <PhoneOff size={12} className="text-rose-400" />
            </div>
          )}

          {/* Sculpted Physical QWERTY (3-row touch-capacitive on Passport, 35-key with metal frets on Bold/Curve) */}
          <div className="flex-1 flex flex-col justify-between bg-slate-950/90 rounded-2xl p-2 border border-white/20 mt-1">
            {QWERTY_ROWS.map((row, rIdx) => (
              <div
                key={rIdx}
                className="grid grid-cols-10 gap-1 pb-1 border-b border-slate-400/50 last:border-none"
              >
                {row.map((keyLabel) => (
                  <div
                    key={keyLabel}
                    className="h-8 rounded-md bg-gradient-to-b from-zinc-800 to-zinc-950 border border-white/20 flex items-center justify-center text-[9px] font-mono font-bold text-white shadow"
                  >
                    {keyLabel === 'SPACE' ? '␣' : keyLabel}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      );
    };

    // 6. GAMING DECK (N-Gage Taco Landscape vs Xperia Play Slide-Out PSP)
    const renderGamingDeckFront = () => {
      // Exact Nokia N-Gage Landscape Taco: Center Portrait Screen Flanked by Left D-Pad & RightKeypad!
      if (mid === 'e1_taco_ngage') {
        return (
          <div
            className="absolute inset-0 flex flex-col justify-between p-4 select-none"
            style={{ backgroundColor: color, ...getMaterialFinish() }}
          >
            <div className="flex justify-between items-center px-6 text-[9px] font-mono font-black text-white/80">
              <span>N-GAGE QD</span>
              <span>SIDE-TALKING GSM</span>
              <span>MMC SLOT</span>
            </div>

            <div className="flex-1 flex items-center justify-between gap-2 my-2">
              {/* Left 8-Way Arcade Rocker */}
              <div className="w-20 flex flex-col items-center gap-3">
                <div className="w-18 h-18 rounded-full bg-slate-900 border-2 border-cyan-400/60 flex items-center justify-center relative shadow-lg">
                  <div className="w-5 h-12 bg-slate-300 rounded-sm absolute" />
                  <div className="w-12 h-5 bg-slate-300 rounded-sm absolute" />
                  <div className="w-4 h-4 rounded-full bg-cyan-500 z-10" />
                </div>
                <div className="flex gap-1.5">
                  <div className="w-7 h-5 rounded bg-emerald-900 border border-emerald-400 flex items-center justify-center">
                    <Phone size={9} className="text-emerald-300" />
                  </div>
                  <div className="w-7 h-5 rounded bg-rose-900 border border-rose-400 flex items-center justify-center">
                    <PhoneOff size={9} className="text-rose-300" />
                  </div>
                </div>
              </div>

              {/* Center Portrait 176x208 Screen */}
              <div className="w-36 h-48">{renderEmbeddedScreen('h-full', true)}</div>

              {/* Right Action Keypad with Highlighted 5 & 7 Arcade Buttons */}
              <div className="w-20 grid grid-cols-3 gap-1">
                {T9_KEYS.map((k) => {
                  const isAction = k.num === '5' || k.num === '7';
                  return (
                    <div
                      key={k.num}
                      className={`h-8 rounded-full border flex items-center justify-center text-[10px] font-mono font-black ${
                        isAction
                          ? 'bg-orange-500 border-white text-slate-950 shadow-[0_0_8px_#f97316]'
                          : 'bg-slate-900 border-white/20 text-white'
                      }`}
                    >
                      {k.num}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      }

      // Xperia Play Slide-Out PlayStation Gamepad
      return (
        <div
          className="absolute inset-0 flex flex-col justify-between p-3.5 select-none"
          style={{
            backgroundColor: color,
            ...getMaterialFinish(),
          }}
        >
          <div className="flex justify-between items-center px-3 py-1 bg-black/50 rounded-full border border-cyan-400/30 text-[8px] font-mono text-cyan-300 font-bold">
            <span>[L1]</span>
            <span>XPERIA PLAY PSP DECK</span>
            <span>[R1]</span>
          </div>

          <div className="my-1.5">{renderEmbeddedScreen('h-44', true)}</div>

          <div className="flex-1 rounded-2xl bg-gradient-to-b from-slate-200 to-slate-400 border-2 border-white p-3 flex items-center justify-between gap-2 shadow-inner">
            <div className="w-18 h-18 rounded-full bg-slate-800 border border-slate-600 relative flex items-center justify-center">
              <div className="w-5 h-14 bg-slate-200 rounded-sm absolute" />
              <div className="w-14 h-5 bg-slate-200 rounded-sm absolute" />
            </div>

            <div className="flex flex-col items-center gap-2">
              <div className="flex gap-2">
                <div className="w-9 h-9 rounded-full bg-slate-800 border-2 border-slate-600 flex items-center justify-center">
                  <div className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                </div>
                <div className="w-9 h-9 rounded-full bg-slate-800 border-2 border-slate-600 flex items-center justify-center">
                  <div className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                </div>
              </div>
              <span className="text-[7px] font-mono font-black text-slate-800 uppercase">
                ANALOG TOUCH
              </span>
            </div>

            <div className="w-18 h-18 rounded-full bg-slate-800 border border-slate-600 grid grid-cols-2 gap-1 p-2 place-items-center">
              <div className="w-6 h-6 rounded-full bg-slate-950 border border-emerald-400 text-[9px] font-bold text-emerald-300 flex items-center justify-center">
                △
              </div>
              <div className="w-6 h-6 rounded-full bg-slate-950 border border-rose-400 text-[9px] font-bold text-rose-300 flex items-center justify-center">
                ○
              </div>
              <div className="w-6 h-6 rounded-full bg-slate-950 border border-fuchsia-400 text-[9px] font-bold text-fuchsia-300 flex items-center justify-center">
                □
              </div>
              <div className="w-6 h-6 rounded-full bg-slate-950 border border-sky-400 text-[9px] font-bold text-sky-300 flex items-center justify-center">
                ×
              </div>
            </div>
          </div>
        </div>
      );
    };

    // 7. NOKIA 3650 ROTARY TEARDROP
    const renderRotaryFashionFront = () => {
      return (
        <div
          className="absolute inset-0 flex flex-col justify-between p-4 select-none"
          style={{
            backgroundColor: color,
            ...getMaterialFinish(),
          }}
        >
          <div className="w-full bg-slate-950/85 rounded-3xl p-3 border border-white/25">
            {renderEmbeddedScreen('h-40', true)}
          </div>

          <div className="relative w-52 h-52 mx-auto my-auto rounded-full bg-black/35 border-2 border-white/25 flex items-center justify-center shadow-inner">
            <div
              onClick={() => setShowOS && setShowOS(!showOS)}
              className="w-16 h-16 rounded-full bg-gradient-to-b from-slate-100 to-slate-400 border-2 border-slate-700 flex items-center justify-center cursor-pointer shadow-lg z-10"
            >
              <span className="text-[9px] font-black text-slate-900">MENU</span>
            </div>

            {T9_KEYS.map((k, idx) => {
              const angle = (idx * 30 - 90) * (Math.PI / 180);
              const r = 78;
              const x = Math.cos(angle) * r;
              const y = Math.sin(angle) * r;
              return (
                <div
                  key={k.num}
                  className="absolute w-8 h-8 rounded-full bg-slate-200 border border-slate-600 flex items-center justify-center text-[10px] font-mono font-black text-slate-900 shadow"
                  style={{
                    transform: `translate(${x}px, ${y}px)`,
                  }}
                >
                  {k.num}
                </div>
              );
            })}
          </div>
        </div>
      );
    };

    // 8. SYMBIAN S60 / CYBER-SHOT / WALKMAN BAR (Era II)
    const renderSymbianFront = () => {
      const isWalkman = v.keypadStyle === 'walkman';
      return (
        <div
          className="absolute inset-0 flex flex-col justify-between p-3.5 select-none"
          style={{
            backgroundColor: color,
            ...getMaterialFinish(),
          }}
        >
          <div className="flex items-center justify-between px-3 pt-1">
            <span className="text-[8px] font-mono font-bold text-white/80 uppercase tracking-widest">
              {isWalkman ? 'WALKMAN W810' : mid === 'e2_cybershot_k800' ? 'CYBER-SHOT' : 'N-SERIES'}
            </span>
            <div className="w-12 h-1.5 rounded-full bg-black/80 border border-white/15" />
            <div className="w-3 h-3 rounded-full bg-slate-950 border border-sky-400/40 flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-sky-500/50" />
            </div>
          </div>

          <div className="my-1.5">{renderEmbeddedScreen('h-52', true)}</div>

          <div
            className={`w-full flex items-center justify-between px-2 py-1.5 rounded-xl border ${
              isWalkman
                ? 'bg-orange-950/60 border-orange-500/40'
                : 'bg-black/35 border-white/15'
            }`}
          >
            <div className="flex flex-col gap-1.5">
              <div className="w-12 h-6 rounded bg-slate-800 border border-white/20 flex items-center justify-center">
                {isWalkman ? (
                  <SkipBack size={10} className="text-orange-400" />
                ) : (
                  <div className="w-4 h-0.5 bg-sky-300 rounded-full" />
                )}
              </div>
              <div className="w-12 h-6 rounded bg-emerald-950/90 border border-emerald-500/40 flex items-center justify-center">
                <Phone size={11} className="text-emerald-400" />
              </div>
            </div>

            <div
              onClick={() => setShowOS && setShowOS(!showOS)}
              className={`w-14 h-14 rounded-2xl p-1 border-2 shadow-lg flex items-center justify-center cursor-pointer active:scale-95 transition ${
                isWalkman
                  ? 'bg-gradient-to-b from-orange-400 to-orange-600 border-orange-200'
                  : 'bg-gradient-to-b from-slate-200 via-slate-400 to-slate-600 border-white/60'
              }`}
            >
              <div className="w-8 h-8 rounded-lg bg-slate-900 border border-white/40 shadow-inner flex items-center justify-center">
                {isWalkman ? (
                  <Play size={12} className="text-orange-400" />
                ) : (
                  <div className="w-2.5 h-2.5 rounded-sm bg-sky-400/80" />
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="w-12 h-6 rounded bg-slate-800 border border-white/20 flex items-center justify-center">
                {isWalkman ? (
                  <SkipForward size={10} className="text-orange-400" />
                ) : (
                  <div className="w-4 h-0.5 bg-sky-300 rounded-full" />
                )}
              </div>
              <div className="w-12 h-6 rounded bg-rose-950/90 border border-rose-500/40 flex items-center justify-center">
                <PhoneOff size={11} className="text-rose-400" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5 pt-1.5 flex-1">
            {T9_KEYS.map((k) => (
              <div
                key={k.num}
                className="rounded-md bg-slate-900/90 border border-white/15 flex items-center justify-center gap-1 shadow-inner"
              >
                <span className="text-[11px] font-bold text-white font-mono">{k.num}</span>
                <span className="text-[7px] text-sky-300/80 uppercase font-semibold">{k.sub}</span>
              </div>
            ))}
          </div>
        </div>
      );
    };

    // 9. INTERACTIVE 3D SWIVEL DECK (Sidekick 360° / LG Wing 90° T-Screen!)
    const renderSwivelFront = () => {
      const isWing = modelSpec.era >= 5;
      const swivelProgress = hingeAngle > 0 ? Math.min(1, hingeAngle / 90) : mechActive ? 1 : 0;
      const wingDeg = Math.round(swivelProgress * 90);
      return (
        <div
          className="absolute inset-0 flex flex-col justify-between p-3 select-none"
          style={{
            borderRadius: getRadius(),
            backgroundColor: color,
            ...getMaterialFinish(),
            transformStyle: 'preserve-3d',
          }}
        >
          <div
            onClick={() => toggleMechanism()}
            className="w-full h-[58%] rounded-2xl bg-slate-950 border-2 border-sky-400/60 p-2.5 shadow-[0_18px_36px_rgba(0,0,0,0.95)] flex flex-col justify-between relative z-30 cursor-pointer transition-transform duration-500"
            style={{
              transformOrigin: '50% 62%',
              transform: isWing
                ? `translateZ(8px) rotateZ(-${wingDeg}deg)`
                : `translateZ(8px) translateY(-${Math.round(swivelProgress * 22)}px) rotateZ(-${Math.round(swivelProgress * 12)}deg)`,
            }}
            title="Click to swivel upper screen in 3D"
          >
            <div className="flex justify-between items-center text-[8px] font-mono text-sky-300">
              <span>{isWing ? 'LG WING T-SWIVEL' : 'SIDEKICK KICK-SWIVEL'}</span>
              <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-200 font-bold">
                {swivelProgress > 0.1 ? `SWIVELED ${wingDeg}° ↻` : 'CLICK TO SWIVEL ↻'}
              </span>
            </div>
            {renderEmbeddedScreen('h-48', true)}
          </div>

          <div
            onClick={() => toggleMechanism()}
            className="w-8 h-8 -my-2 mx-auto rounded-full bg-gradient-to-tr from-sky-500 to-indigo-500 border-2 border-white shadow-lg z-30 flex items-center justify-center text-[10px] font-black text-white cursor-pointer"
            style={{ transform: 'translateZ(10px)' }}
          >
            ↻
          </div>

          <div className="w-full flex-1 rounded-2xl bg-slate-950/95 border border-white/20 p-3 flex flex-col justify-between">
            {isWing ? (
              <div className="h-full flex flex-col justify-between items-center py-1">
                <span className="text-[8px] font-mono text-amber-300 uppercase tracking-widest">
                  3.9" GIMBAL CONTROLLER SUB-SCREEN
                </span>
                <div className="w-20 h-20 rounded-full border-2 border-sky-400/50 bg-slate-900 flex items-center justify-center shadow-inner">
                  <div className="w-8 h-8 rounded-full bg-sky-500/30 border border-sky-300 flex items-center justify-center text-[8px] font-mono text-white">
                    GIMBAL
                  </div>
                </div>
                <div className="flex gap-3 text-[8px] font-mono text-slate-400">
                  <span>LOCK PF</span>
                  <span>•</span>
                  <span>FPV MODE</span>
                  <span>•</span>
                  <span>REC 4K60</span>
                </div>
              </div>
            ) : (
              <div className="space-y-1.5 my-auto">
                <div className="text-[7px] font-mono text-center text-sky-300 uppercase">
                  Sidekick Thumb Messenger Keyboard
                </div>
                {QWERTY_ROWS.map((row, rIdx) => (
                  <div key={rIdx} className="grid grid-cols-10 gap-0.5">
                    {row.map((k) => (
                      <div
                        key={k}
                        className="h-6 rounded bg-slate-800 border border-white/15 flex items-center justify-center text-[7px] font-mono font-bold text-white"
                      >
                        {k === 'SPACE' ? '␣' : k}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    };

    // ============================================================================
    // TRUE 3D SPLIT-BODY CLAMSHELL & POCKET FLIP RENDERER (2-PIECE HINGED 3D CHASSIS!)
    // ============================================================================
    const isHorizontalFlip =
      (formFactor === 'clamshell_flip' && mid !== 'e1_v70_rotator') ||
      formFactor === 'pocket_flip_oled';
    const isBookFoldable = formFactor === 'book_foldable';
    const isTriFold = formFactor === 'trifold_cinema';

    const hasInteractiveMechanism =
      isHorizontalFlip ||
      isBookFoldable ||
      isTriFold ||
      mid === 'e1_v70_rotator' ||
      formFactor === 'slider_phone' ||
      formFactor === 'swivel_cam' ||
      mid === 'e1_communicator_9210' ||
      mid === 'e1_stylus_p800' ||
      mid === 'e2_cybershot_k800' ||
      frontType === 'pop_up' ||
      mid === 'e5_find_motor_popup' ||
      v.hasStylusSilo ||
      v.hasCameraGrip ||
      mid === 'e6_pura_triangular';

    const renderHorizontalFlip3DBody = () => {
      const isRazr = v.keypadStyle === 'razr_etched';
      const isClamshell = formFactor === 'clamshell_flip';
      const topR = `${effectiveRoundness}px ${effectiveRoundness}px 8px 8px`;
      const botR = `8px 8px ${effectiveRoundness}px ${effectiveRoundness}px`;
      const activeFoldDeg = Math.max(0, Math.min(168, hingeAngle));

      return (
        <div className="w-full h-full relative" style={{ transformStyle: 'preserve-3d' }}>
          {/* 1. UPPER ARTICULATED 3D LID ASSEMBLY (Folds forward around bottom center hinge!) */}
          <div
            className={`absolute top-0 inset-x-0 h-1/2 ${
              isOrbitDragging ? '' : 'transition-transform duration-300 ease-out'
            }`}
            style={{
              transformStyle: 'preserve-3d',
              transformOrigin: '50% 100% 0px',
              transform: `rotateX(-${activeFoldDeg}deg)`,
            }}
          >
            {renderVolumetric3DChassisStack(topR, 9)}
            {renderProtrudingSideButtons('upper')}

            {v.hasExternalAntenna && (
              <div
                className="absolute -top-8 right-6 w-5 h-10 rounded-t-full bg-zinc-900 border-2 border-white/25 shadow-lg pointer-events-none"
                style={{ transform: 'translateZ(0px)' }}
              />
            )}

            {/* UPPER INNER FRONT FACE */}
            <div
              className="absolute inset-0 bg-slate-950 border-[2px] border-white/30 shadow-2xl pointer-events-auto"
              style={{
                borderRadius: topR,
                transform: `translateZ(${halfDepth + 0.6}px)`,
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                backgroundColor: isClamshell ? color : '#020617',
                ...(isClamshell ? getMaterialFinish() : {}),
              }}
            >
              {isClamshell ? (
                <div className="w-full h-full p-2.5 flex flex-col justify-between">
                  <div className="flex items-center justify-between px-1.5 shrink-0">
                    <div className="flex items-center gap-1">
                      <CompanyLogo
                        logoId={companyProfile?.logo || 'cpu'}
                        size={10}
                        className="text-white/85"
                      />
                      <span className="text-[7px] font-mono font-bold text-slate-200 uppercase tracking-wider">
                        {isRazr ? 'RAZR V3' : 'STARTAC'}
                      </span>
                    </div>
                    <div className="w-10 h-1.5 rounded-full bg-zinc-900 border border-white/25" />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMechanism();
                      }}
                      className="text-[7px] font-mono font-bold text-cyan-300 bg-cyan-500/20 hover:bg-cyan-500/35 px-1.5 py-0.5 rounded border border-cyan-400/40 cursor-pointer"
                    >
                      {activeFoldDeg > 10 ? `${activeFoldDeg}°` : 'FOLD ▼'}
                    </button>
                  </div>
                  <div className="flex-1 min-h-0 pt-1 flex flex-col justify-center">
                    {renderEmbeddedScreen('h-full', isRazr)}
                  </div>
                </div>
              ) : (
                <div
                  className="absolute bg-black overflow-hidden shadow-inner"
                  style={{
                    top: bezelWidth,
                    left: bezelWidth,
                    right: bezelWidth,
                    bottom: 0,
                    borderRadius: `${Math.max(6, effectiveRoundness - bezelWidth)}px ${Math.max(
                      6,
                      effectiveRoundness - bezelWidth
                    )}px 0px 0px`,
                  }}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-sky-900 via-slate-950 to-indigo-950">
                    <div
                      className="absolute inset-0 opacity-35"
                      style={{
                        backgroundImage:
                          'radial-gradient(circle at 25% 35%, rgba(56,189,248,0.5), transparent 60%)',
                      }}
                    />
                  </div>
                  <div
                    className="absolute inset-0 pointer-events-none z-30"
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    {renderFrontCamera()}
                  </div>
                  <div
                    onClick={() => setShowOS && setShowOS(!showOS)}
                    className="relative z-10 w-full h-full flex flex-col items-center justify-center pt-5 text-white cursor-pointer"
                  >
                    <div className="text-5xl font-light font-mono tracking-tight drop-shadow">
                      12:45
                    </div>
                    <div className="text-[9px] font-mono uppercase tracking-[0.22em] text-sky-300 mt-1.5">
                      {modelSpec.name}
                    </div>
                    <div className="mt-2 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[8px] font-mono text-cyan-200">
                      {activeFoldDeg > 20
                        ? `FLEX CAMCORDER • ${activeFoldDeg}°`
                        : 'FOLDABLE LTPO UTG'}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* UPPER OUTER BACK COVER FACE (External Cover Screen + Rear Cameras!) */}
            <div
              className="absolute inset-0 border border-white/25 shadow-2xl pointer-events-auto"
              style={{
                borderRadius: topR,
                backgroundColor: color,
                ...getMaterialFinish(),
                transform: `translateZ(-${halfDepth + 0.6}px) rotateY(180deg)`,
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transformStyle: 'preserve-3d',
              }}
            >
              {isClamshell ? (
                <div
                  className="w-full h-full p-3 flex flex-col items-center justify-between"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  <div
                    className="w-36 flex-1 rounded-2xl bg-gradient-to-b from-zinc-800 via-zinc-900 to-zinc-950 border-2 border-white/25 shadow-2xl p-2.5 flex flex-col items-center justify-between"
                    style={{ transform: 'translateZ(3px)', transformStyle: 'preserve-3d' }}
                  >
                    <div className="flex items-center gap-2.5" style={{ transformStyle: 'preserve-3d' }}>
                      {renderLenses(1)}
                      {modelSpec.era >= 2 && renderFlash()}
                    </div>
                    <div className="w-full py-2 px-2 rounded-lg bg-[#09192e] border border-sky-400/50 text-center shadow-inner">
                      <div className="text-xs font-mono font-bold text-sky-200 leading-none">
                        12:45
                      </div>
                      <div className="text-[6px] font-mono text-sky-400 uppercase tracking-widest mt-1">
                        {mid === 'e2_razr_v3' ? 'RAZR V3 CALLER ID' : 'STARTAC EXT LED'}
                      </div>
                    </div>
                    <span className="text-[7px] font-mono font-bold text-white/60 uppercase tracking-widest">
                      {companyProfile?.name || 'MOTOROLA'}
                    </span>
                  </div>
                </div>
              ) : mid === 'e6_razr_ultra_cover' ? (
                <div
                  className="absolute inset-2.5 rounded-t-[24px] rounded-b-xl bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 border-2 border-sky-400/50 shadow-2xl p-3.5 flex flex-col justify-between"
                  style={{ transformStyle: 'preserve-3d', transform: 'translateZ(2px)' }}
                >
                  <div className="flex items-start justify-between" style={{ transformStyle: 'preserve-3d' }}>
                    <div
                      className="flex items-center gap-2 bg-black/75 p-1.5 rounded-2xl border border-white/20"
                      style={{ transform: 'translateZ(4px)', transformStyle: 'preserve-3d' }}
                    >
                      {renderLenses(2)}
                      {renderFlash()}
                    </div>
                    <div className="text-right font-mono">
                      <div className="text-[8px] text-emerald-400 font-bold">5G • 98%</div>
                      <div className="text-[7px] text-sky-300">165Hz COVER</div>
                    </div>
                  </div>

                  <div className="flex items-end justify-between border-t border-white/15 pt-2">
                    <div>
                      <div className="text-2xl font-mono font-black text-white leading-none">
                        12:45
                      </div>
                      <div className="text-[7px] font-mono text-sky-300 uppercase tracking-wider mt-1">
                        4.0" FULL-COVER pOLED
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMechanism();
                      }}
                      className="px-2 py-1 rounded-lg bg-sky-500/20 border border-sky-400/40 text-[7px] font-mono text-sky-200 font-bold cursor-pointer"
                    >
                      {activeFoldDeg > 100 ? 'UNFOLD ▲' : 'FOLD ▼'}
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  className="absolute inset-2.5 rounded-t-[24px] rounded-b-xl bg-zinc-950 border border-white/25 shadow-2xl p-3 flex items-center justify-between gap-2.5"
                  style={{ transformStyle: 'preserve-3d', transform: 'translateZ(2px)' }}
                >
                  <div
                    className="flex flex-col items-center justify-between h-full py-1 px-1.5 rounded-2xl bg-black/75 border border-white/15"
                    style={{ transform: 'translateZ(4px)', transformStyle: 'preserve-3d' }}
                  >
                    {renderLenses(2)}
                    {renderFlash()}
                  </div>
                  <div className="flex-1 h-full rounded-xl bg-gradient-to-br from-sky-950 via-slate-950 to-indigo-950 border border-sky-400/45 p-2.5 flex flex-col justify-between shadow-inner">
                    <div className="flex justify-between items-center text-[7px] font-mono text-sky-300">
                      <span>FLEX WINDOW</span>
                      <span className="text-emerald-400">100%</span>
                    </div>
                    <div className="my-auto">
                      <div className="text-xl font-mono font-bold text-white leading-none">
                        12:45
                      </div>
                      <div className="text-[7px] font-mono text-slate-400 mt-1">
                        TUE, OCT 19 • 72°F
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="px-1.5 py-0.5 rounded bg-sky-500/20 border border-sky-400/30 text-[6px] font-mono text-sky-200">
                        CAM
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMechanism();
                        }}
                        className="px-1.5 py-0.5 rounded bg-cyan-500/25 border border-cyan-400/40 text-[6px] font-mono text-cyan-200 font-bold cursor-pointer"
                      >
                        {activeFoldDeg > 100 ? 'OPEN ▲' : 'FOLD ▼'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 2. CENTER VOLUMETRIC 3D CYLINDRICAL BARREL HINGE SPINE */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              toggleMechanism();
            }}
            className="absolute inset-x-1 top-1/2 -translate-y-1/2 h-5 z-40 cursor-pointer"
            style={{ transformStyle: 'preserve-3d' }}
            title="Click hinge to cycle Open (0°) -> Flex (68°) -> Folded Closed (162°)"
          >
            {[-halfDepth, -halfDepth / 2, 0, halfDepth / 2, halfDepth].map((z, idx) => (
              <div
                key={idx}
                className="absolute inset-0 rounded-full bg-gradient-to-b from-zinc-200 via-zinc-500 to-zinc-900 border-y border-white/50 shadow-lg flex items-center justify-between px-3"
                style={{ transform: `translateZ(${z.toFixed(1)}px)` }}
              >
                <div className="w-4 h-3 rounded-xs bg-zinc-800 border border-white/30" />
                <span className="text-[6px] font-mono font-black tracking-[0.24em] text-white uppercase">
                  {companyProfile?.name || 'ZERO-GAP HINGE'} • {activeFoldDeg}°
                </span>
                <div className="w-4 h-3 rounded-xs bg-zinc-800 border border-white/30" />
              </div>
            ))}
          </div>

          {/* 3. LOWER 3D BASE DECK ASSEMBLY */}
          <div
            className="absolute bottom-0 inset-x-0 h-1/2"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {renderVolumetric3DChassisStack(botR, 9)}
            {renderProtrudingSideButtons('lower')}

            <div
              className="absolute inset-0 bg-slate-950 border-[2px] border-white/30 shadow-2xl pointer-events-auto"
              style={{
                borderRadius: botR,
                transform: `translateZ(${halfDepth + 0.6}px)`,
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                backgroundColor: isClamshell ? color : '#020617',
                ...(isClamshell ? getMaterialFinish() : {}),
              }}
            >
              {isClamshell ? (
                <div
                  className={`w-full h-full p-2.5 flex flex-col justify-between ${
                    isRazr
                      ? 'bg-gradient-to-b from-slate-900 via-slate-950 to-black'
                      : 'bg-zinc-950/85'
                  }`}
                  style={{ borderRadius: botR }}
                >
                  <div className="flex items-center justify-between px-3 pt-1 shrink-0">
                    <div className="w-9 h-5 rounded bg-emerald-950/80 border border-emerald-400/50 flex items-center justify-center">
                      <Phone size={9} className="text-emerald-400" />
                    </div>
                    <div
                      onClick={() => setShowOS && setShowOS(!showOS)}
                      className={`w-9 h-9 rounded-full border-2 flex items-center justify-center cursor-pointer ${
                        isRazr
                          ? 'border-cyan-400/80 bg-slate-900 shadow-[0_0_10px_rgba(34,211,238,0.35)]'
                          : 'border-slate-400 bg-slate-800'
                      }`}
                    >
                      <div className="w-3.5 h-3.5 rounded-full bg-cyan-400/30 border border-cyan-300" />
                    </div>
                    <div className="w-9 h-5 rounded bg-rose-950/80 border border-rose-400/50 flex items-center justify-center">
                      <PhoneOff size={9} className="text-rose-400" />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1 pt-1 flex-1 min-h-0">
                    {T9_KEYS.map((k) => (
                      <div
                        key={k.num}
                        className={`flex items-center justify-center gap-1 rounded border ${
                          isRazr
                            ? 'bg-slate-950/90 border-cyan-400/35 text-cyan-300 shadow-[inset_0_0_6px_rgba(34,211,238,0.2)]'
                            : 'bg-slate-800/85 border-white/15 text-white'
                        }`}
                      >
                        <span className="text-[10px] font-mono font-bold">{k.num}</span>
                        <span className="text-[6px] uppercase opacity-75">{k.sub}</span>
                      </div>
                    ))}
                  </div>

                  {isRazr && (
                    <div className="mt-1 h-3 w-full rounded-b-xl bg-gradient-to-b from-zinc-600 to-zinc-800 border-t border-white/40 flex items-center justify-center shrink-0">
                      <div className="w-14 h-1 rounded-full bg-black/70" />
                    </div>
                  )}
                </div>
              ) : (
                <div
                  className="absolute bg-black overflow-hidden shadow-inner"
                  style={{
                    top: 0,
                    left: bezelWidth,
                    right: bezelWidth,
                    bottom: bezelWidth,
                    borderRadius: `0px 0px ${Math.max(
                      6,
                      effectiveRoundness - bezelWidth
                    )}px ${Math.max(6, effectiveRoundness - bezelWidth)}px`,
                  }}
                >
                  <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-indigo-950 to-sky-950" />
                  {activeFoldDeg >= 25 && !showOS ? (
                    <div className="relative z-10 w-full h-full bg-slate-950/90 border-t border-cyan-400/40 p-4 flex flex-col justify-between items-center">
                      <span className="text-[8px] font-mono font-bold text-cyan-300 uppercase tracking-widest">
                        FLEX {activeFoldDeg}° TRIPOD CONTROL DECK
                      </span>
                      <div className="flex items-center gap-4">
                        <div className="w-9 h-9 rounded-full bg-slate-900 border border-white/20 flex items-center justify-center">
                          <SkipBack size={12} className="text-slate-300" />
                        </div>
                        <div
                          onClick={() => setShowOS && setShowOS(true)}
                          className="w-12 h-12 rounded-full bg-cyan-500/20 border-2 border-cyan-400 flex items-center justify-center shadow-[0_0_14px_rgba(34,211,238,0.4)] cursor-pointer"
                        >
                          <div className="w-5 h-5 rounded-full bg-white" />
                        </div>
                        <div className="w-9 h-9 rounded-full bg-slate-900 border border-white/20 flex items-center justify-center">
                          <SkipForward size={12} className="text-slate-300" />
                        </div>
                      </div>
                      <span className="text-[7px] font-mono text-slate-400">
                        TOUCHPAD & FLEX SHUTTER ACTIVE
                      </span>
                    </div>
                  ) : (
                    <div
                      onClick={() => setShowOS && setShowOS(!showOS)}
                      className="relative z-10 w-full h-full flex flex-col items-center justify-between p-4 cursor-pointer"
                    >
                      <div className="mt-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[8px] font-mono uppercase tracking-widest text-slate-200">
                        Tap to Boot {design.os?.name || 'OS'}
                      </div>
                      {design.osFeatures?.includes('fingerprint') && (
                        <div className="w-10 h-10 rounded-full border border-sky-400/50 bg-sky-500/10 flex items-center justify-center">
                          <Fingerprint size={20} className="text-sky-300" />
                        </div>
                      )}
                      <div className="w-24 h-1 rounded-full bg-white/45" />
                    </div>
                  )}
                </div>
              )}
            </div>

            <div
              className="absolute inset-0 border border-white/20 shadow-2xl pointer-events-auto"
              style={{
                borderRadius: botR,
                backgroundColor: color,
                ...getMaterialFinish(),
                transform: `translateZ(-${halfDepth + 0.6}px) rotateY(180deg)`,
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
            >
              {renderBrandWordmark()}
            </div>
          </div>
        </div>
      );
    };

    // ============================================================================
    // TRUE 3D SPLIT-WING BOOK FOLDABLE & TRI-FOLD CINEMA RENDERER
    // ============================================================================
    const renderBookOrTriFold3DBody = () => {
      const activeFoldDeg = Math.max(0, Math.min(158, hingeAngle));
      const leftR = `${effectiveRoundness}px 6px 6px ${effectiveRoundness}px`;
      const rightR = `6px ${effectiveRoundness}px ${effectiveRoundness}px 6px`;

      if (isBookFoldable) {
        return (
          <div className="w-full h-full relative" style={{ transformStyle: 'preserve-3d' }}>
            <div
              className={`absolute inset-y-0 left-0 w-1/2 ${
                isOrbitDragging ? '' : 'transition-transform duration-300 ease-out'
              }`}
              style={{
                transformStyle: 'preserve-3d',
                transformOrigin: '100% 50% 0px',
                transform: `rotateY(${activeFoldDeg}deg)`,
              }}
            >
              {renderVolumetric3DChassisStack(leftR, 9)}
              {renderProtrudingSideButtons('left')}

              <div
                className="absolute inset-0 bg-slate-950 border-y-2 border-l-2 border-white/30 pointer-events-auto"
                style={{
                  borderRadius: leftR,
                  transform: `translateZ(${halfDepth + 0.6}px)`,
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
              >
                <div
                  className="absolute bg-gradient-to-br from-sky-900 via-slate-950 to-indigo-950 overflow-hidden flex flex-col justify-between p-4"
                  style={{
                    top: bezelWidth,
                    bottom: bezelWidth,
                    left: bezelWidth,
                    right: 0,
                    borderRadius: `${Math.max(6, effectiveRoundness - bezelWidth)}px 0 0 ${Math.max(
                      6,
                      effectiveRoundness - bezelWidth
                    )}px`,
                  }}
                >
                  <div className="text-[8px] font-mono text-sky-300 font-bold">
                    7.9" LTPO BOOK-FOLD
                  </div>
                  <div className="my-auto">
                    <div className="text-4xl font-mono font-light text-white">12:45</div>
                    <div className="text-[8px] font-mono text-slate-300 mt-1 uppercase">
                      {modelSpec.name}
                    </div>
                  </div>
                  <div className="text-[7px] font-mono text-cyan-300">
                    MULTITASK SPLIT LEFT
                  </div>
                </div>
              </div>

              <div
                className="absolute inset-0 border border-white/25 pointer-events-auto"
                style={{
                  borderRadius: leftR,
                  backgroundColor: color,
                  ...getMaterialFinish(),
                  transform: `translateZ(-${halfDepth + 0.6}px) rotateY(180deg)`,
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transformStyle: 'preserve-3d',
                }}
              >
                <div
                  className="absolute top-6 left-1/2 -translate-x-1/2 scale-90"
                  style={{ transformStyle: 'preserve-3d', transform: 'translateX(-50%) translateZ(4px) scale(0.86)' }}
                >
                  {renderModelExactRearCamera()}
                </div>
                {renderBrandWordmark()}
              </div>
            </div>

            <div
              onClick={(e) => {
                e.stopPropagation();
                toggleMechanism();
              }}
              className="absolute inset-y-1 left-1/2 -translate-x-1/2 w-4 z-40 cursor-pointer"
              style={{ transformStyle: 'preserve-3d' }}
              title="Click spine hinge to fold or unfold Book Foldable in 3D"
            >
              {[-halfDepth, 0, halfDepth].map((z, idx) => (
                <div
                  key={idx}
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-zinc-900 via-zinc-300 to-zinc-900 border-x border-white/40 flex items-center justify-center"
                  style={{ transform: `translateZ(${z.toFixed(1)}px)` }}
                >
                  <span className="text-[6px] font-mono font-black tracking-[0.28em] text-zinc-950 rotate-90 whitespace-nowrap uppercase">
                    BOOK HINGE • {activeFoldDeg}°
                  </span>
                </div>
              ))}
            </div>

            <div
              className="absolute inset-y-0 right-0 w-1/2"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {renderVolumetric3DChassisStack(rightR, 9)}
              {renderProtrudingSideButtons('right')}

              <div
                className="absolute inset-0 bg-slate-950 border-y-2 border-r-2 border-white/30 pointer-events-auto"
                style={{
                  borderRadius: rightR,
                  transform: `translateZ(${halfDepth + 0.6}px)`,
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
              >
                <div
                  onClick={() => setShowOS && setShowOS(!showOS)}
                  className="absolute bg-gradient-to-bl from-indigo-950 via-slate-950 to-sky-950 overflow-hidden flex flex-col justify-between p-4 cursor-pointer"
                  style={{
                    top: bezelWidth,
                    bottom: bezelWidth,
                    right: bezelWidth,
                    left: 0,
                    borderRadius: `0 ${Math.max(6, effectiveRoundness - bezelWidth)}px ${Math.max(
                      6,
                      effectiveRoundness - bezelWidth
                    )}px 0`,
                  }}
                >
                  <div
                    className="absolute inset-0 pointer-events-none z-30"
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    {renderFrontCamera()}
                  </div>
                  <div className="my-auto text-center">
                    <div className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[8px] font-mono text-sky-200 inline-block">
                      {activeFoldDeg > 10 ? `FOLDED ${activeFoldDeg}°` : 'TAP TO BOOT OS'}
                    </div>
                  </div>
                  <div className="w-16 h-1 rounded-full bg-white/40 mx-auto" />
                </div>
              </div>

              <div
                className="absolute inset-0 border border-white/25 pointer-events-auto p-3"
                style={{
                  borderRadius: rightR,
                  backgroundColor: color,
                  ...getMaterialFinish(),
                  transform: `translateZ(-${halfDepth + 0.6}px) rotateY(180deg)`,
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
              >
                <div className="w-full h-full rounded-2xl bg-slate-950 border border-sky-400/40 p-3 flex flex-col justify-between shadow-inner">
                  <div className="flex justify-between text-[7px] font-mono text-sky-300">
                    <span>6.3" COVER LTPO</span>
                    <span className="text-emerald-400">98%</span>
                  </div>
                  <div className="my-auto text-center">
                    <div className="text-2xl font-mono font-bold text-white">12:45</div>
                    <div className="text-[7px] font-mono text-slate-400 uppercase mt-1">
                      EXTERNAL COVER DISPLAY
                    </div>
                  </div>
                  <div className="w-10 h-1 rounded-full bg-white/35 mx-auto" />
                </div>
              </div>
            </div>
          </div>
        );
      }

      const zFoldDeg = Math.max(0, Math.min(150, hingeAngle));
      return (
        <div className="w-full h-full relative" style={{ transformStyle: 'preserve-3d' }}>
          <div
            className={`absolute inset-y-0 left-0 w-1/3 ${
              isOrbitDragging ? '' : 'transition-transform duration-300 ease-out'
            }`}
            style={{
              transformStyle: 'preserve-3d',
              transformOrigin: '100% 50% 0px',
              transform: `rotateY(${zFoldDeg}deg)`,
            }}
          >
            {renderVolumetric3DChassisStack(leftR, 7)}
            <div
              className="absolute inset-0 bg-gradient-to-br from-sky-950 to-slate-950 border-y-2 border-l-2 border-amber-300/40 p-3 flex flex-col justify-between"
              style={{
                borderRadius: leftR,
                transform: `translateZ(${halfDepth + 0.6}px)`,
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
            >
              <span className="text-[7px] font-mono text-amber-300">WING A • 10.2"</span>
              <div className="text-2xl font-mono font-bold text-white">12:45</div>
              <span className="text-[7px] font-mono text-slate-400">TRI-FOLD LEFT</span>
            </div>
            <div
              className="absolute inset-0 border border-amber-300/30"
              style={{
                borderRadius: leftR,
                backgroundColor: color,
                ...getMaterialFinish(),
                transform: `translateZ(-${halfDepth + 0.6}px) rotateY(180deg)`,
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transformStyle: 'preserve-3d',
              }}
            >
              <div
                className="absolute top-6 left-1/2 -translate-x-1/2"
                style={{ transform: 'translateX(-50%) translateZ(4px) scale(0.75)' }}
              >
                {renderModelExactRearCamera()}
              </div>
            </div>
          </div>

          <div
            className="absolute inset-y-0 left-1/3 w-1/3"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {renderVolumetric3DChassisStack('4px', 7)}
            <div
              onClick={() => toggleMechanism()}
              className="absolute inset-0 bg-slate-950 border-y-2 border-x border-amber-300/40 p-3 flex flex-col items-center justify-between cursor-pointer"
              style={{
                transform: `translateZ(${halfDepth + 0.6}px)`,
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
            >
              <span className="text-[7px] font-mono text-amber-300 font-bold">
                DUAL-HINGE Z-FOLD ({zFoldDeg}°)
              </span>
              <div className="text-center">
                <div className="text-xs font-bold text-white">{modelSpec.name}</div>
                <div className="text-[7px] font-mono text-sky-300 mt-1">
                  CLICK TO FOLD / UNFOLD 3 PANELS
                </div>
              </div>
              <div className="w-16 h-1 rounded-full bg-amber-300/50" />
            </div>
            <div
              className="absolute inset-0 border border-amber-300/25"
              style={{
                backgroundColor: color,
                ...getMaterialFinish(),
                transform: `translateZ(-${halfDepth + 0.6}px) rotateY(180deg)`,
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
            />
          </div>

          <div
            className={`absolute inset-y-0 right-0 w-1/3 ${
              isOrbitDragging ? '' : 'transition-transform duration-300 ease-out'
            }`}
            style={{
              transformStyle: 'preserve-3d',
              transformOrigin: '0% 50% 0px',
              transform: `rotateY(-${Math.round(zFoldDeg * 0.92)}deg)`,
            }}
          >
            {renderVolumetric3DChassisStack(rightR, 7)}
            <div
              className="absolute inset-0 bg-gradient-to-bl from-indigo-950 to-slate-950 border-y-2 border-r-2 border-amber-300/40 p-3 flex flex-col justify-between items-end"
              style={{
                borderRadius: rightR,
                transform: `translateZ(${halfDepth + 0.6}px)`,
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
            >
              <span className="text-[7px] font-mono text-amber-300">WING C</span>
              <span className="text-[8px] font-mono text-emerald-400">3K OLED</span>
              <span className="text-[7px] font-mono text-slate-400">TRI-FOLD RIGHT</span>
            </div>
            <div
              className="absolute inset-0 border border-amber-300/30 p-2.5"
              style={{
                borderRadius: rightR,
                backgroundColor: color,
                ...getMaterialFinish(),
                transform: `translateZ(-${halfDepth + 0.6}px) rotateY(180deg)`,
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
            >
              <div className="w-full h-full rounded-xl bg-slate-950 border border-amber-300/40 p-2 flex flex-col justify-between text-center">
                <span className="text-[6px] font-mono text-amber-300">COVER OLED</span>
                <span className="text-lg font-mono font-bold text-white">12:45</span>
                <span className="text-[6px] font-mono text-emerald-400">100%</span>
              </div>
            </div>
          </div>
        </div>
      );
    };

    const usesSpecialFront =
      formFactor === 'candybar_t9' ||
      formFactor === 'rugged_armor' ||
      formFactor === 'clamshell_flip' ||
      formFactor === 'slider_phone' ||
      formFactor === 'qwerty_berry' ||
      formFactor === 'gaming_deck' ||
      formFactor === 'rotary_fashion' ||
      formFactor === 'symbian_dpad' ||
      formFactor === 'swivel_cam' ||
      mid === 'e1_communicator_9210' ||
      mid === 'e1_stylus_p800';

    const baseRotY = rotation.y;

    return (
      <div className="relative w-full h-full flex flex-col items-center justify-center select-none">
        {/* FLOATING 3D VIEWPORT & ARTICULATED HINGE / MECHANISM CONTROL BAR */}
        <div
          onMouseDown={(e) => e.stopPropagation()}
          className="mb-2 z-40 flex flex-wrap items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl bg-zinc-925/95 border border-white/[0.1] shadow-2xl backdrop-blur-md shrink-0"
        >
          {[
            { label: 'Front', x: 0, y: 0 },
            { label: '3D Iso', x: 10, y: -24 },
            { label: 'Side 3D', x: 6, y: -74 },
            { label: 'Back', x: 6, y: 174 },
          ].map((preset) => {
            const isCurr =
              !effectiveAutoRotate &&
              Math.abs(((rotation.y % 360) + 360) % 360 - ((preset.y + 360) % 360)) < 12;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setLocalAutoRotate(false);
                  setRotation({ x: preset.x, y: preset.y });
                }}
                className={`press-scale px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition-colors cursor-pointer ${
                  isCurr
                    ? 'text-white shadow-sm'
                    : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
                }`}
                style={isCurr ? { backgroundColor: 'var(--brand-accent)' } : undefined}
              >
                {preset.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setLocalAutoRotate(!localAutoRotate)}
            aria-pressed={effectiveAutoRotate}
            className={`press-scale px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition-colors cursor-pointer border ${
              effectiveAutoRotate
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                : 'border-transparent text-zinc-300 hover:bg-white/[0.06] hover:text-white'
            }`}
          >
            360° Orbit
          </button>

          {hasInteractiveMechanism && (
            <div className="flex items-center gap-1 pl-2 ml-1 border-l border-white/[0.1]">
              {isHorizontalFlip || isBookFoldable || isTriFold ? (
                <>
                  {[
                    { lbl: 'Open 0°', deg: 0 },
                    { lbl: 'Flex 68°', deg: 68 },
                    { lbl: 'Fold 162°', deg: 162 },
                  ].map((st) => {
                    const isStage = Math.abs(hingeAngle - st.deg) < 12;
                    return (
                      <button
                        key={st.lbl}
                        type="button"
                        onClick={() => {
                          toggleMechanism(st.deg);
                          if (st.deg > 30 && Math.abs(rotation.y % 180) < 15) {
                            setRotation({ x: 12, y: -32 });
                          }
                        }}
                        className={`press-scale px-2 py-1 rounded-lg text-[10px] font-mono font-bold transition-colors cursor-pointer border ${
                          isStage
                            ? 'text-white shadow-sm'
                            : 'bg-white/[0.04] text-zinc-200 border-white/[0.1] hover:bg-white/[0.09]'
                        }`}
                        style={
                          isStage
                            ? {
                                backgroundColor: 'var(--brand-accent)',
                                borderColor: 'var(--brand-accent)',
                              }
                            : undefined
                        }
                      >
                        {st.lbl}
                      </button>
                    );
                  })}
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => toggleMechanism()}
                  className={`press-scale px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition-colors cursor-pointer border ${
                    mechActive || hingeAngle > 10
                      ? 'text-white shadow-sm'
                      : 'bg-white/[0.04] text-zinc-200 border-white/[0.1] hover:bg-white/[0.09]'
                  }`}
                  style={
                    mechActive || hingeAngle > 10
                      ? {
                          backgroundColor: 'var(--brand-accent)',
                          borderColor: 'var(--brand-accent)',
                        }
                      : undefined
                  }
                >
                  {formFactor === 'slider_phone'
                    ? mechActive
                      ? 'Close Slider ▲'
                      : 'Slide Deck ▼'
                    : formFactor === 'swivel_cam' || mid === 'e1_v70_rotator'
                    ? mechActive
                      ? 'Reset Swivel ↺'
                      : 'Swivel 3D ↻'
                    : 'Toggle 3D Mechanism'}
                </button>
              )}
            </div>
          )}
        </div>

        {/* 3D INTERACTIVE PERSPECTIVE STAGE (Explicit scaled bounding box prevents layout overflow) */}
        <div
          className="relative flex items-center justify-center"
          style={{
            width: `${Math.round(w * scale)}px`,
            height: `${Math.round(h * scale)}px`,
          }}
        >
          {/* Reactive Studio Pedestal Contact Shadow */}
          <div
            aria-hidden="true"
            className={`absolute -bottom-5 left-1/2 -translate-x-1/2 rounded-full pointer-events-none ${
              !isOrbitDragging && !effectiveAutoRotate ? 'animate-shadow-pulse' : ''
            }`}
            style={{
              width: `${Math.round(
                w * scale * (0.72 + Math.abs(Math.sin((rotation.y * Math.PI) / 180)) * 0.24)
              )}px`,
              height: `${Math.round(22 * scale + Math.abs(rotation.x) * 0.14)}px`,
              transform: `translate(-50%, 0) translateX(${Math.round(
                Math.sin((rotation.y * Math.PI) / 180) * 14
              )}px)`,
              background:
                'radial-gradient(ellipse at center, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.3) 48%, transparent 76%)',
              filter: 'blur(9px)',
            }}
          />

          <div
            className={`relative group select-none shrink-0 ${
              isOrbitDragging ? 'cursor-grabbing' : 'cursor-grab'
            } ${!isOrbitDragging && !effectiveAutoRotate ? 'animate-model-float' : ''}`}
            style={{
              width: `${w}px`,
              height: `${h}px`,
              perspective: '1800px',
              transform: `scale(${scale})`,
              transformOrigin: 'center center',
            }}
            onMouseDown={handleStageMouseDown}
            onMouseMove={handleMouseMove}
            ref={phoneRef}
          >
          <div
            className={`w-full h-full relative ${
              isOrbitDragging || effectiveAutoRotate
                ? ''
                : 'transition-transform duration-300 ease-out'
            }`}
            style={{
              transform: `rotateY(${baseRotY}deg) rotateX(${rotation.x}deg)`,
              transformStyle: 'preserve-3d',
            }}
          >
            {isHorizontalFlip ? (
              renderHorizontalFlip3DBody()
            ) : isBookFoldable || isTriFold ? (
              renderBookOrTriFold3DBody()
            ) : (
              <>
                {renderVolumetric3DChassisStack()}
                {renderProtrudingSideButtons()}

                {v.hasExternalAntenna && (
                  <div
                    className="absolute -top-8 right-7 w-5 h-10 rounded-t-full bg-zinc-900 border-2 border-white/25 shadow-lg pointer-events-none"
                    style={{ transform: 'translateZ(0px)' }}
                  />
                )}

                {v.hasStylusSilo && (
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMechanism();
                    }}
                    className="absolute right-6 w-3.5 h-28 rounded-b-full bg-gradient-to-b from-amber-300 via-amber-500 to-slate-900 border border-white/50 shadow-xl cursor-pointer transition-all duration-300 z-30 pointer-events-auto"
                    style={{
                      bottom: mechActive ? '-56px' : '-6px',
                      transform: 'translateZ(0px)',
                    }}
                    title="Click to eject/stow Pressure Stylus Pen"
                  />
                )}

                {(frontType === 'pop_up' || mid === 'e5_find_motor_popup') && !usesSpecialFront && (
                  <div
                    className="absolute top-0 w-full flex justify-center z-10"
                    style={{ transform: 'translateZ(0px)', transformStyle: 'preserve-3d' }}
                  >
                    {renderFrontCamera()}
                  </div>
                )}

                {/* FRONT FACE */}
                <div
                  className="absolute inset-0 bg-slate-950 shadow-2xl border-[2px] pointer-events-auto"
                  style={{
                    borderRadius: getRadius(),
                    borderColor:
                      mid === 'e2_first_touch_2g'
                        ? '#e2e8f0'
                        : formFactor === 'early_touch'
                        ? '#cbd5e1'
                        : color === '#1a1a1a'
                        ? '#334155'
                        : 'rgba(255,255,255,0.35)',
                    transform: `translateZ(${halfDepth + 0.6}px)`,
                    transformStyle: 'preserve-3d',
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                  }}
                >
                  {mid === 'e1_communicator_9210' || mid === 'e1_stylus_p800' ? (
                    renderCommunicatorOrPdaFront()
                  ) : formFactor === 'candybar_t9' || formFactor === 'rugged_armor' ? (
                    renderCandybarOrRuggedFront()
                  ) : formFactor === 'clamshell_flip' ? (
                    renderClamshellFlipFront()
                  ) : formFactor === 'slider_phone' ? (
                    renderSliderFront()
                  ) : formFactor === 'qwerty_berry' ? (
                    renderQwertyBerryFront()
                  ) : formFactor === 'gaming_deck' ? (
                    renderGamingDeckFront()
                  ) : formFactor === 'rotary_fashion' ? (
                    renderRotaryFashionFront()
                  ) : formFactor === 'symbian_dpad' ? (
                    renderSymbianFront()
                  ) : formFactor === 'swivel_cam' ? (
                    renderSwivelFront()
                  ) : (
                    <div
                      className="absolute inset-0 overflow-hidden"
                      style={{ borderRadius: getRadius() }}
                    >
                      {mid === 'e3_lumia_poly' && (
                        <div
                          className="absolute inset-0 pointer-events-none z-20 rounded-[inherit] border-[7px]"
                          style={{ borderColor: color }}
                        />
                      )}

                      {v.hasBoomSpeakers && (
                        <>
                          <div
                            className="absolute top-0 inset-x-0 h-10 z-30 flex items-center justify-center gap-1.5 border-b border-white/15"
                            style={{ backgroundColor: color, ...getMaterialFinish() }}
                          >
                            {Array.from({ length: 16 }).map((_, i) => (
                              <div key={i} className="w-1 h-1 rounded-full bg-black/85" />
                            ))}
                          </div>
                          <div
                            className="absolute bottom-0 inset-x-0 h-10 z-30 flex items-center justify-center gap-1.5 border-t border-white/15"
                            style={{ backgroundColor: color, ...getMaterialFinish() }}
                          >
                            {Array.from({ length: 16 }).map((_, i) => (
                              <div key={i} className="w-1 h-1 rounded-full bg-black/85" />
                            ))}
                          </div>
                        </>
                      )}

                      <div
                        className="absolute bg-black overflow-hidden z-10 shadow-inner"
                        style={{
                          top: v.hasBoomSpeakers
                            ? 40
                            : mid === 'e4_mimix_ceramic'
                            ? 4
                            : formFactor === 'early_touch'
                            ? 44
                            : formFactor === 'unibody_touchid'
                            ? 40
                            : bezelWidth,
                          left: mid === 'e3_lumia_poly' ? 10 : bezelWidth,
                          right: mid === 'e3_lumia_poly' ? 10 : bezelWidth,
                          bottom: v.hasBoomSpeakers
                            ? 40
                            : mid === 'e4_mimix_ceramic'
                            ? 36
                            : formFactor === 'early_touch'
                            ? 58
                            : formFactor === 'unibody_touchid'
                            ? 54
                            : bezelWidth,
                          borderRadius:
                            formFactor === 'early_touch' || formFactor === 'unibody_touchid'
                              ? '4px'
                              : getInnerRadius(),
                        }}
                      >
                        <div
                          className={`absolute inset-0 transition-all duration-500 ${
                            formFactor === 'early_touch'
                              ? 'bg-gradient-to-b from-slate-800 via-sky-950 to-black'
                              : 'bg-gradient-to-br from-sky-900 via-slate-950 to-indigo-950'
                          } ${!showOS ? 'opacity-90' : 'opacity-100'}`}
                        >
                          <div
                            className="absolute inset-0 opacity-30"
                            style={{
                              backgroundImage:
                                'radial-gradient(circle at 20% 25%, rgba(56,189,248,0.45), transparent 50%), radial-gradient(circle at 80% 75%, rgba(99,102,241,0.4), transparent 55%)',
                            }}
                          />
                          {/* Studio Softbox Diagonal Glass Reflection Sheen */}
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 pointer-events-none"
                            style={{
                              background:
                                'linear-gradient(125deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.03) 26%, transparent 27%, transparent 100%)',
                            }}
                          />
                          <div
                            aria-hidden="true"
                            className="animate-specular-sweep absolute inset-y-0 left-0 w-1/3 pointer-events-none"
                            style={{
                              background:
                                'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.14) 50%, transparent 100%)',
                            }}
                          />
                        </div>

                        {(mid === 'e4_s7_dual_edge' || mid === 'e5_mate_halo_ring') && (
                          <>
                            <div className="absolute inset-y-0 left-0 w-3.5 bg-gradient-to-r from-white/35 via-sky-300/15 to-transparent z-30 pointer-events-none" />
                            <div className="absolute inset-y-0 right-0 w-3.5 bg-gradient-to-l from-white/35 via-sky-300/15 to-transparent z-30 pointer-events-none" />
                          </>
                        )}

                        {!showOS && (
                          <div
                            className="absolute inset-0 flex flex-col items-center pt-16 text-white cursor-pointer hover:bg-white/[0.02] transition-colors z-10"
                            onClick={() => setShowOS && setShowOS(true)}
                          >
                            <div
                              className={`text-6xl font-light tracking-tight font-mono drop-shadow-md ${
                                hasAOD ? 'opacity-85' : 'opacity-100'
                              }`}
                            >
                              12:45
                            </div>
                            <div className="text-[10px] uppercase tracking-[0.22em] mt-2 text-sky-300 font-semibold px-3 text-center">
                              {modelSpec.name}
                            </div>
                            <div className="text-[9px] font-mono text-slate-400 mt-0.5">
                              {modelSpec.category} · {modelSpec.year}
                            </div>

                            {formFactor === 'early_touch' ? (
                              <div className="mt-auto mb-4 w-4/5 h-10 rounded-xl bg-gradient-to-b from-zinc-800 to-black border border-white/25 p-1 flex items-center shadow-lg">
                                <div className="w-10 h-full rounded-lg bg-gradient-to-b from-slate-100 to-slate-400 flex items-center justify-center text-slate-900 font-black text-xs shadow">
                                  →
                                </div>
                                <span className="flex-1 text-center text-[11px] font-sans text-white/70 tracking-wide">
                                  slide to unlock
                                </span>
                              </div>
                            ) : (
                              <div className="mt-8 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[9px] font-mono uppercase tracking-widest text-slate-300">
                                Tap Screen to Boot {design.os?.name || 'OS'}
                              </div>
                            )}
                          </div>
                        )}

                        {showOS && setShowOS && (
                          <PhoneOS
                            phone={design}
                            exit={() => setShowOS(false)}
                            frontType={frontType}
                            era={effectiveEra}
                          />
                        )}

                        {design.osFeatures?.includes('fingerprint') &&
                          !showOS &&
                          frontType !== 'bezel' &&
                          formFactor !== 'early_touch' &&
                          formFactor !== 'unibody_touchid' && (
                            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 z-20 pointer-events-none">
                              <div className="w-11 h-11 rounded-full border border-sky-400/50 bg-sky-500/10 shadow-[0_0_15px_rgba(56,189,248,0.3)] flex items-center justify-center">
                                <Fingerprint size={24} className="text-sky-300/90" />
                              </div>
                              <span className="text-[7px] font-mono uppercase tracking-widest text-sky-300/70">
                                Ultrasonic ID
                              </span>
                            </div>
                          )}

                        {frontType !== 'bezel' &&
                          formFactor !== 'early_touch' &&
                          formFactor !== 'unibody_touchid' &&
                          !showOS && (
                            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-28 h-1 rounded-full bg-white/45 z-20 pointer-events-none" />
                          )}
                      </div>

                      {mid === 'e4_mimix_ceramic' && (
                        <div className="absolute bottom-0 inset-x-0 h-9 bg-black flex items-center justify-end px-6 z-30 border-t border-white/10">
                          <span className="text-[7px] font-mono text-slate-500 mr-auto">
                            91.3% FULL CERAMIC
                          </span>
                          <div className="w-3.5 h-3.5 rounded-full bg-slate-900 border border-sky-400/50 flex items-center justify-center">
                            <div className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                          </div>
                        </div>
                      )}

                      {(formFactor === 'early_touch' || formFactor === 'unibody_touchid') &&
                        !v.hasBoomSpeakers && (
                          <div className="absolute bottom-0 inset-x-0 h-14 bg-black flex items-center justify-center z-30 border-t border-white/10 px-6">
                            {mid === 'e3_lumia_poly' ? (
                              <div className="w-full flex items-center justify-around text-white/75">
                                <ArrowLeft size={14} />
                                <Grid
                                  size={15}
                                  onClick={() => setShowOS && setShowOS(!showOS)}
                                  className="cursor-pointer text-white"
                                />
                                <Search size={14} />
                              </div>
                            ) : mid === 'e3_galaxy_pebble' || mid === 'e3_note_phablet' ? (
                              <div className="w-full flex items-center justify-around">
                                <div className="w-4 h-3 border border-white/40 rounded-xs" />
                                <div
                                  onClick={() => setShowOS && setShowOS(!showOS)}
                                  className="w-16 h-6 rounded-full bg-slate-900 border-2 border-slate-300 shadow-inner cursor-pointer"
                                  title="Galaxy Oval Physical Home Key"
                                />
                                <ArrowLeft size={13} className="text-white/50" />
                              </div>
                            ) : mid === 'e3_nexus_trackball' ? (
                              <div className="w-full flex items-center justify-between">
                                <ArrowLeft size={12} className="text-white/60" />
                                <Home size={12} className="text-white/60" />
                                <div
                                  onClick={() => setShowOS && setShowOS(!showOS)}
                                  className="w-9 h-9 rounded-full bg-white border-2 border-sky-400 shadow-[0_0_16px_#38bdf8] cursor-pointer"
                                  title="Nexus Multicolor Notification Trackball"
                                />
                                <Grid size={12} className="text-white/60" />
                                <Search size={12} className="text-white/60" />
                              </div>
                            ) : (
                              <div
                                onClick={() => setShowOS && setShowOS(!showOS)}
                                className={`w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition active:scale-95 ${
                                  formFactor === 'unibody_touchid'
                                    ? 'bg-slate-950 border-2 border-amber-300/80 shadow-[0_0_10px_rgba(252,211,77,0.25)]'
                                    : 'bg-gradient-to-b from-zinc-900 to-zinc-800 border border-white/25 shadow-inner'
                                }`}
                              >
                                {formFactor === 'early_touch' && (
                                  <div className="w-3.5 h-3.5 rounded-[3px] border border-white/45" />
                                )}
                              </div>
                            )}
                          </div>
                        )}
                    </div>
                  )}

                  {!usesSpecialFront && frontType !== 'pop_up' && (
                    <div
                      className="absolute inset-0 pointer-events-none z-30"
                      style={{
                        transform: 'translateZ(1.5px)',
                        transformStyle: 'preserve-3d',
                      }}
                    >
                      {renderFrontCamera()}
                    </div>
                  )}

                  <div
                    className="absolute inset-0 pointer-events-none z-20"
                    style={{
                      borderRadius: getRadius(),
                      boxShadow: 'inset 0 0 12px rgba(255,255,255,0.12)',
                    }}
                  />
                  <div
                    className="absolute inset-0 pointer-events-none z-30 mix-blend-overlay transition-opacity duration-200"
                    style={{ ...glareStyle, borderRadius: getRadius() }}
                  />
                </div>

                {/* BACK FACE */}
                <div
                  className="absolute inset-0 bg-slate-900 shadow-2xl pointer-events-auto border border-white/20"
                  style={{
                    borderRadius: getRadius(),
                    backgroundColor:
                      mid === 'e2_first_touch_2g'
                        ? '#94a3b8'
                        : material === 'transparent'
                        ? '#0f172a'
                        : color,
                    transform: `translateZ(-${halfDepth + 0.6}px) rotateY(180deg)`,
                    transformStyle: 'preserve-3d',
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    ...getMaterialFinish(),
                  }}
                >
                  <div
                    className="absolute inset-0 overflow-hidden pointer-events-none"
                    style={{ borderRadius: getRadius() }}
                  >
                    {modelSpec.era === 1 && (
                      <div className="absolute inset-x-5 bottom-6 top-28 rounded-b-[28px] rounded-t-lg border-2 border-black/35 bg-black/10 flex flex-col justify-between p-4">
                        <div className="space-y-1.5 w-16 mx-auto opacity-45">
                          <div className="h-1 bg-black rounded-full" />
                          <div className="h-1 bg-black rounded-full" />
                          <div className="h-1 bg-black rounded-full" />
                        </div>
                        <div className="w-12 h-3 rounded-full bg-black/45 border border-white/15 mx-auto" />
                      </div>
                    )}

                    {mid === 'e2_first_touch_2g' && (
                      <div className="absolute inset-x-0 bottom-0 h-28 bg-zinc-950 border-t-2 border-black/60" />
                    )}

                    {mid === 'e4_pixel_twotone' && (
                      <div className="absolute inset-x-3 top-3 h-48 rounded-t-[28px] rounded-b-xl bg-black/55 border border-white/20 flex items-end justify-center pb-5">
                        <div className="w-11 h-11 rounded-full bg-slate-900 border-2 border-white/30 shadow-inner" />
                      </div>
                    )}

                    {mid === 'e4_moto_modular' && (
                      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-lg bg-black/50 border border-amber-400/40 grid grid-cols-8 gap-1 z-20">
                        {Array.from({ length: 16 }).map((_, i) => (
                          <div
                            key={i}
                            className="w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_4px_#fbbf24]"
                          />
                        ))}
                      </div>
                    )}

                    {(formFactor === 'unibody_touchid' || mid === 'e3_htc_m7_boomsound') && (
                      <>
                        <div className="absolute inset-x-0 top-12 h-2 bg-white/30 border-y border-black/20" />
                        <div className="absolute inset-x-0 bottom-12 h-2 bg-white/30 border-y border-black/20" />
                      </>
                    )}

                    {v.hasCoolingFan && (
                      <div className="absolute top-[52%] right-6 w-12 h-12 rounded-full bg-slate-950 border-2 border-cyan-400/80 shadow-[0_0_16px_rgba(34,211,238,0.65)] flex items-center justify-center z-20">
                        <Fan size={22} className="text-cyan-400 animate-spin" />
                      </div>
                    )}

                    {(v.hasGlyphLeds || material === 'transparent') && (
                      <div className="absolute inset-5 z-10 flex flex-col justify-between items-center">
                        <div className="w-20 h-28 rounded-full border-[4px] border-white/90 shadow-[0_0_15px_#fff] self-start ml-2" />
                        <div className="w-36 h-36 rounded-full border-[4px] border-dashed border-white/85 shadow-[0_0_18px_rgba(255,255,255,0.8)] flex items-center justify-center">
                          <div className="w-16 h-16 rounded-full border border-white/30" />
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <div className="w-2 h-12 rounded-full bg-white/95 shadow-[0_0_12px_#fff]" />
                          <div className="w-2.5 h-2.5 rounded-full bg-white shadow-[0_0_10px_#fff]" />
                        </div>
                      </div>
                    )}

                    {mid === 'e6_modular_sovereign' && (
                      <>
                        {[
                          'top-4 left-4',
                          'top-4 right-4',
                          'bottom-4 left-4',
                          'bottom-4 right-4',
                          'top-1/2 left-4',
                          'top-1/2 right-4',
                        ].map((posCls) => (
                          <div
                            key={posCls}
                            className={`absolute ${posCls} w-3 h-3 rounded-full bg-zinc-300 border border-zinc-700 flex items-center justify-center text-[6px] text-zinc-900 font-black`}
                          >
                            ✦
                          </div>
                        ))}
                      </>
                    )}

                    {formFactor === 'ultra_slab' &&
                      !v.hasGlyphLeds &&
                      material !== 'transparent' && (
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 rounded-full border-[3px] border-white/15 flex items-center justify-center">
                          <div className="absolute -bottom-5 w-1 h-4 rounded-full bg-white/15" />
                        </div>
                      )}

                    <div
                      className="absolute inset-0 z-30 mix-blend-overlay transition-opacity duration-200"
                      style={glareStyle}
                    />
                  </div>

                  {(buttonStyle === 'rear_ergo_key' || mid === 'e4_gflex_rear_key') && (
                    <div
                      className="absolute top-36 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 bg-black/65 p-1.5 rounded-full border border-white/30 z-30 shadow-lg"
                      style={{ transform: 'translateX(-50%) translateZ(4px)' }}
                    >
                      <div className="w-5 h-3 rounded-t-full bg-slate-700 border border-white/20 text-[6px] text-center text-white">
                        +
                      </div>
                      <div className="w-6 h-6 rounded-full bg-gradient-to-b from-slate-200 to-slate-500 border border-white flex items-center justify-center shadow">
                        <div className="w-2 h-2 rounded-full bg-sky-500" />
                      </div>
                      <div className="w-5 h-3 rounded-b-full bg-slate-700 border border-white/20 text-[6px] text-center text-white">
                        -
                      </div>
                    </div>
                  )}

                  {/* TRUE 3D PROTRUDING REAR CAMERA ISLAND */}
                  <div
                    className="absolute z-20"
                    style={{
                      transformStyle: 'preserve-3d',
                      top:
                        modelSpec.era === 1 ||
                        v.hasVisorBar ||
                        mid === 'e3_lumia_poly' ||
                        mid === 'e3_pureview_41mp'
                          ? '24px'
                          : v.hasCameraGrip || mid === 'e5_mate_halo_ring'
                          ? '22%'
                          : mid === 'e5_s21_contour_cut'
                          ? '0px'
                          : position.includes('top')
                          ? '22px'
                          : '50%',
                      left:
                        modelSpec.era === 1 ||
                        v.hasVisorBar ||
                        v.hasCameraGrip ||
                        mid === 'e3_lumia_poly' ||
                        mid === 'e3_pureview_41mp' ||
                        mid === 'e2_cybershot_k800' ||
                        mid === 'e5_mate_halo_ring'
                          ? '50%'
                          : mid === 'e5_s21_contour_cut'
                          ? '0px'
                          : position.includes('left')
                          ? '22px'
                          : position.includes('right')
                          ? 'auto'
                          : '50%',
                      right:
                        modelSpec.era !== 1 &&
                        !v.hasVisorBar &&
                        !v.hasCameraGrip &&
                        position.includes('right')
                          ? '22px'
                          : 'auto',
                      transform:
                        modelSpec.era === 1 ||
                        v.hasVisorBar ||
                        v.hasCameraGrip ||
                        mid === 'e3_lumia_poly' ||
                        mid === 'e3_pureview_41mp' ||
                        mid === 'e2_cybershot_k800' ||
                        mid === 'e5_mate_halo_ring'
                          ? 'translateX(-50%) translateZ(2px)'
                          : mid === 'e5_s21_contour_cut'
                          ? 'translateZ(2px)'
                          : position === 'center'
                          ? 'translate(-50%, -50%) translateZ(2px)'
                          : position === 'top-center'
                          ? 'translateX(-50%) translateZ(2px)'
                          : 'translateZ(2px)',
                    }}
                  >
                    {renderModelExactRearCamera()}
                  </div>

                  {renderBrandWordmark()}
                </div>
              </>
            )}
          </div>
          </div>
        </div>
      </div>
    );
  },
  (prev, next) => {
    if (prev.isFlipped !== next.isFlipped) return false;
    if (prev.scale !== next.scale) return false;
    if (prev.showOS !== next.showOS) return false;
    if (prev.currentEra !== next.currentEra) return false;
    if (prev.autoRotate !== next.autoRotate) return false;
    if (JSON.stringify(prev.companyProfile) !== JSON.stringify(next.companyProfile)) return false;
    return JSON.stringify(prev.design) === JSON.stringify(next.design);
  }
);
