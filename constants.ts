export const DEVICE_TYPES = ['Smartphone', 'Tablet', 'Smartwatch', 'Console'];

export const SUPPLIERS = [
  { id: 'fox', name: 'FoxTech Assembly', quality: 90, reliability: 95, costMultiplier: 1.3, description: 'Industry leader. High precision, low defect rate.' },
  { id: 'cheap', name: 'BudgetCorp Mfg', quality: 60, reliability: 70, costMultiplier: 0.85, description: 'Cost-effective, but prone to quality control issues.' },
  { id: 'lux', name: 'Titan Premium', quality: 99, reliability: 99, costMultiplier: 1.8, description: 'Boutique hand-assembly for ultra-luxury devices.' },
  { id: 'rapid', name: 'SpeedWorks', quality: 75, reliability: 85, costMultiplier: 1.1, description: 'Fast turnaround times with acceptable quality.' },
  { id: 'precision', name: 'Pegatron Automated', quality: 94, reliability: 92, costMultiplier: 1.45, description: 'Robotic CNC unibody and foldable hinge specialist.' },
  { id: 'odm_value', name: 'Wingtech ODM', quality: 80, reliability: 88, costMultiplier: 0.95, description: 'High-volume turnkey ODM with optimized supply chain.' },
];

export const MARKETS: any = {
  INDIAN: {
    id: 'indian',
    name: 'Indian Market',
    color: 'text-orange-400',
    bgColor: 'bg-orange-900/20',
    borderColor: 'border-orange-700/50',
    baseDemand: 2500,
    priceSensitivity: 0.8,
    featureWeight: { battery: 1.4, camera: 0.9, performance: 1.1, price: 1.8 },
    maxPriceTier: 600,
    growthRate: 1.15,
    unlockCost: 500000,
    tariffs: 0.25,
    description: 'Price-sensitive, volume-driven market with huge growth potential.',
    iconName: 'flag-in',
  },
  CHINESE: {
    id: 'chinese',
    name: 'Chinese Market',
    color: 'text-red-400',
    bgColor: 'bg-red-900/20',
    borderColor: 'border-red-700/50',
    baseDemand: 3000,
    priceSensitivity: 0.9,
    featureWeight: { camera: 1.5, performance: 1.3, battery: 1.0, price: 1.2 },
    maxPriceTier: 800,
    growthRate: 1.08,
    unlockCost: 1000000,
    tariffs: 0.35,
    description: 'Competitive market with premium expectations. Camera quality is critical.',
    iconName: 'flag-cn',
  },
  GLOBAL: {
    id: 'global',
    name: 'Global Market',
    color: 'text-cyan-400',
    bgColor: 'bg-cyan-900/20',
    borderColor: 'border-cyan-700/50',
    baseDemand: 2000,
    priceSensitivity: 1.0,
    featureWeight: { performance: 1.4, camera: 1.2, battery: 1.1, price: 1.0 },
    maxPriceTier: 1500,
    growthRate: 1.05,
    unlockCost: 0,
    tariffs: 0.1,
    description: 'Balanced global market with diverse preferences.',
    iconName: 'globe',
  },
};

export const COLORS = [
  { id: 'phantom_black', hex: '#18181b', name: 'Phantom Black' },
  { id: 'glacier_white', hex: '#f8fafc', name: 'Glacier White' },
  { id: 'starlight_silver', hex: '#cbd5e1', name: 'Starlight Silver' },
  { id: 'natural_ti', hex: '#a8a29e', name: 'Natural Titanium' },
  { id: 'desert_ti', hex: '#d6b899', name: 'Desert Titanium' },
  { id: 'slate_grey', hex: '#475569', name: 'Space Slate' },
  { id: 'nokia_navy', hex: '#1e293b', name: 'Nordic Navy' },
  { id: 'midnight_blue', hex: '#1e3a8a', name: 'Midnight Blue' },
  { id: 'cobalt_sapphire', hex: '#2563eb', name: 'Cobalt Sapphire' },
  { id: 'lumia_cyan', hex: '#0284c7', name: 'Polycarbonate Cyan' },
  { id: 'cyan_neon', hex: '#06b6d4', name: 'Electric Cyan' },
  { id: 'aurora_teal', hex: '#0d9488', name: 'Aurora Teal' },
  { id: 'forest_green', hex: '#064e3b', name: 'Alpine Green' },
  { id: 'emerald_jade', hex: '#10b981', name: 'Emerald Jade' },
  { id: 'matcha_mint', hex: '#84cc16', name: 'Matcha Lime' },
  { id: 'gold', hex: '#eab308', name: 'Champagne Gold' },
  { id: 'solar_amber', hex: '#f59e0b', name: 'Solar Amber' },
  { id: 'sunset_orange', hex: '#ea580c', name: 'Cyber-Shot Orange' },
  { id: 'coral_pink', hex: '#fb7185', name: 'Coral Flamingo' },
  { id: 'rose_gold', hex: '#f472b6', name: 'Rose Gold' },
  { id: 'crimson_red', hex: '#e11d48', name: 'Product Crimson' },
  { id: 'burgundy_wine', hex: '#881337', name: 'Burgundy Wine' },
  { id: 'royal_purple', hex: '#7c3aed', name: 'Ultraviolet Purple' },
  { id: 'neon_magenta', hex: '#c026d3', name: 'Neon Magenta' },
];

export const MATERIALS = [
  { id: 'polycarbonate', name: 'ABS Polycarbonate', era: 1, cost: 6, appeal: 6 },
  { id: 'rubber_grip', name: 'Soft-Touch Elastomer', era: 1, cost: 9, appeal: 9 },
  { id: 'metal', name: 'Anodized Alloy', era: 2, cost: 20, appeal: 15 },
  { id: 'steel', name: 'Surgical Stainless', era: 2, cost: 24, appeal: 19 },
  { id: 'glass', name: 'Gorilla Glass', era: 3, cost: 15, appeal: 12 },
  { id: 'leather', name: 'Eco Vegan Leather', era: 3, cost: 25, appeal: 20 },
  { id: 'matte', name: 'Frosted AG Matte', era: 4, cost: 18, appeal: 16 },
  { id: 'carbon', name: 'Forged Kevlar Carbon', era: 4, cost: 35, appeal: 24 },
  { id: 'ceramic', name: 'Nanocrystal Ceramic', era: 5, cost: 40, appeal: 27 },
  { id: 'transparent', name: 'Glyph Clear Glass', era: 5, cost: 30, appeal: 23 },
  { id: 'titanium', name: 'Grade-5 Titanium', era: 6, cost: 45, appeal: 32 },
  { id: 'liquid_metal', name: 'Amorphous Zirconium', era: 6, cost: 52, appeal: 36 },
];

export const RARITY_COLORS: Record<string, string> = {
  Common: 'text-slate-300 bg-slate-800/60 border-slate-600/40',
  Advanced: 'text-sky-300 bg-sky-950/40 border-sky-500/40',
  Rare: 'text-indigo-300 bg-indigo-950/40 border-indigo-500/40',
  Epic: 'text-fuchsia-300 bg-fuchsia-950/40 border-fuchsia-500/40',
  Legendary: 'text-amber-300 bg-amber-950/40 border-amber-500/40',
};

export const ERAS = [
  { tier: 1, startYear: 2000, endYear: 2003, title: 'Era I · 2000–2003', subtitle: 'Feature & Monochrome Era' },
  { tier: 2, startYear: 2004, endYear: 2008, title: 'Era II · 2004–2008', subtitle: '3G & Multi-Touch Dawn' },
  { tier: 3, startYear: 2009, endYear: 2013, title: 'Era III · 2009–2013', subtitle: 'Retina & Quad-Core Era' },
  { tier: 4, startYear: 2014, endYear: 2018, title: 'Era IV · 2014–2018', subtitle: 'FinFET, OIS & OLED Edge' },
  { tier: 5, startYear: 2019, endYear: 2022, title: 'Era V · 2019–2022', subtitle: 'EUV 5nm, LTPO & Periscope' },
  { tier: 6, startYear: 2023, endYear: 2026, title: 'Era VI · 2023–2026', subtitle: '2nm GAA, Solid-State & AI' },
];

// ============================================================================
// 18 HISTORICAL BUTTON & PHYSICAL INPUT ARCHITECTURES (ERAS I–VI)
// ============================================================================
export const BUTTON_TYPES = [
  // ERA I
  {
    id: 'standard',
    name: 'Standard Tactile Rocker',
    era: 1,
    reqTech: 'btn_membrane',
    cost: 2,
    bonus: { appeal: 4, perf: 0, camera: 0 },
    description: 'Classic dual-volume elastomer rocker and top/side mechanical power switch.',
  },
  {
    id: 'flush',
    name: 'Flush Chamfered Micro-Key',
    era: 1,
    reqTech: 'btn_membrane',
    cost: 4,
    bonus: { appeal: 7, perf: 0, camera: 0 },
    description: 'Low-profile recessed rail keys flush with the chassis contour.',
  },
  {
    id: 'jog_dial',
    name: '3-Way Thumb Jog-Dial Wheel',
    era: 1,
    reqTech: 'btn_nav_joy',
    cost: 6,
    bonus: { appeal: 9, perf: 3, camera: 0 },
    description: 'Notched ratcheting thumb wheel on the left spine for rapid one-handed menu scrolling.',
  },
  // ERA II
  {
    id: 'shutter_2stage',
    name: '2-Stage Mechanical Shutter',
    era: 2,
    reqTech: 'btn_tactile_dome',
    cost: 7,
    bonus: { appeal: 10, perf: 2, camera: 10 },
    description: 'Dedicated half-press autofocus lock & full-press ribbed camera shutter key.',
  },
  {
    id: 'music_express',
    name: 'Dedicated Play/Skip Media Keys',
    era: 2,
    reqTech: 'btn_tactile_dome',
    cost: 8,
    bonus: { appeal: 13, perf: 3, camera: 0 },
    description: 'Illuminated Orange/Cyan Play, Pause, and Track-Skip side buttons for music phones.',
  },
  {
    id: 'joystick_5way',
    name: 'Precision 5-Way Micro-Joystick',
    era: 2,
    reqTech: 'btn_nav_joy',
    cost: 7,
    bonus: { appeal: 11, perf: 4, camera: 4 },
    description: 'Anodized center-click directional joystick paired with dedicated lock switch.',
  },
  // ERA III
  {
    id: 'alert_slider',
    name: 'Knurled 3-Pos Alert Slider',
    era: 3,
    reqTech: 'btn_alert_slider',
    cost: 9,
    bonus: { appeal: 15, perf: 4, camera: 0 },
    description: 'Textured physical mute/vibrate/ring slider with separate CNC volume keys.',
  },
  {
    id: 'accent',
    name: 'Anodized Contrast Accent',
    era: 3,
    reqTech: 'btn_alert_slider',
    cost: 8,
    bonus: { appeal: 16, perf: 2, camera: 0 },
    description: 'Color-matched crimson & amber CNC anodized tactile switches.',
  },
  {
    id: 'optical_trackpad',
    name: 'Optical Laser Trackpad Key',
    era: 3,
    reqTech: 'btn_alert_slider',
    cost: 11,
    bonus: { appeal: 18, perf: 6, camera: 2 },
    description: 'Infrared optical finger sensor for cursor precision and gesture shortcuts.',
  },
  // ERA IV
  {
    id: 'biometric_power',
    name: 'Sapphire Touch-ID Power Key',
    era: 4,
    reqTech: 'btn_side_fp',
    cost: 14,
    bonus: { appeal: 22, perf: 8, camera: 0 },
    description: 'Capacitive fingerprint reader fused into a wide recessed power button.',
  },
  {
    id: 'rear_ergo_key',
    name: 'Rear-Mounted Index Key Cluster',
    era: 4,
    reqTech: 'btn_side_fp',
    cost: 13,
    bonus: { appeal: 20, perf: 6, camera: 6 },
    description: 'Zero-side-button clean rails with power & volume keys placed beneath the rear camera.',
  },
  {
    id: 'squeeze_edge',
    name: 'Active-Edge Piezo Frame Squeeze',
    era: 4,
    reqTech: 'btn_squeeze_frame',
    cost: 16,
    bonus: { appeal: 25, perf: 9, camera: 5 },
    description: 'Pressure-sensitive lower chassis rails launch camera or assistant with a firm grip.',
  },
  // ERA V
  {
    id: 'rotary_crown',
    name: 'Digital Haptic Rotary Crown',
    era: 5,
    reqTech: 'btn_triggers',
    cost: 18,
    bonus: { appeal: 28, perf: 10, camera: 8 },
    description: 'Precision optical-encoded rotating crown for UI scroll and lossless zoom.',
  },
  {
    id: 'gaming_triggers',
    name: 'Maglev Pop-Up Shoulder Triggers',
    era: 5,
    reqTech: 'btn_triggers',
    cost: 22,
    bonus: { appeal: 30, perf: 20, camera: 0 },
    description: 'Retractable L1/R1 magnetic-levitation mechanical gaming shoulder keys.',
  },
  {
    id: 'ultrasonic_air',
    name: 'Ultrasonic Dual-Zone AirTriggers',
    era: 5,
    reqTech: 'btn_triggers',
    cost: 20,
    bonus: { appeal: 29, perf: 18, camera: 4 },
    description: 'Flush ultrasonic corner sensors supporting tap, slide, and dual-partition macros.',
  },
  // ERA VI
  {
    id: 'capacitive',
    name: 'Solid-State Piezo Force Strips',
    era: 6,
    reqTech: 'btn_solid_capture',
    cost: 25,
    bonus: { appeal: 38, perf: 14, camera: 6 },
    description: 'Zero-moving-part pressure zones with localized Taptic engine feedback.',
  },
  {
    id: 'camera_control',
    name: 'Action Key + Sapphire Capture Bar',
    era: 6,
    reqTech: 'btn_solid_capture',
    cost: 28,
    bonus: { appeal: 44, perf: 15, camera: 20 },
    description: 'Programmable Action key paired with a capacitive slide-to-zoom camera bar.',
  },
  {
    id: 'neural_voice_key',
    name: 'Multimodal Neural AI Push-Key',
    era: 6,
    reqTech: 'btn_solid_capture',
    cost: 27,
    bonus: { appeal: 42, perf: 22, camera: 10 },
    description: 'Dedicated knurled AI context button with hardware mic kill-switch & force bar.',
  },
];

// ============================================================================
// 60 HISTORICAL PHONE MODELS (10 DISTINCT MODELS PER ERA × 6 ERAS)
// ============================================================================
export type PhoneFormFactor =
  | 'candybar_t9'
  | 'clamshell_flip'
  | 'slider_phone'
  | 'qwerty_berry'
  | 'gaming_deck'
  | 'communicator_pda'
  | 'rotary_fashion'
  | 'rugged_armor'
  | 'symbian_dpad'
  | 'swivel_cam'
  | 'early_touch'
  | 'unibody_touchid'
  | 'edge_bezelless'
  | 'pocket_flip_oled'
  | 'book_foldable'
  | 'trifold_cinema'
  | 'ultra_slab';

export interface EraPhoneModelSpec {
  id: string;
  era: number;
  year: number;
  name: string;
  category: string;
  subtitle: string;
  cost: number;
  bonus: { perf: number; camera: number; battery: number; appeal: number };
  defaultButton: string;
  formFactor: PhoneFormFactor;
  visual: {
    width: number;
    height: number;
    roundness: number;
    hasExternalAntenna?: boolean;
    hasStylusSilo?: boolean;
    hasBoomSpeakers?: boolean;
    hasGlyphLeds?: boolean;
    hasCoolingFan?: boolean;
    hasCameraGrip?: boolean;
    hasTrackball?: boolean;
    hasVisorBar?: boolean;
    keypadStyle?: 'pill' | 'matrix_cover' | 'razr_etched' | 'qwerty' | 'rotary' | 's60' | 'walkman';
  };
}

export const ERA_PHONE_MODELS: EraPhoneModelSpec[] = [
  // ==========================================================================
  // ERA I (2000–2003): 10 MODELS
  // ==========================================================================
  {
    id: 'e1_monolith_3310',
    era: 1,
    year: 2000,
    name: 'Monolith 3310 Candybar',
    category: 'Candybar',
    subtitle: 'Internal PIFA antenna + 84×48 LCD + Navi-Key Bar + T9 Pill Keys',
    cost: 6,
    bonus: { perf: 2, camera: 0, battery: 12, appeal: 8 },
    defaultButton: 'standard',
    formFactor: 'candybar_t9',
    visual: { width: 254, height: 546, roundness: 40, keypadStyle: 'pill' },
  },
  {
    id: 'e1_micro_clamshell',
    era: 1,
    year: 2000,
    name: 'StarFlip Micro Clamshell',
    category: 'Clamshell Flip',
    subtitle: 'Folding cylindrical hinge + Stubby antenna + Dual-zone flip body',
    cost: 10,
    bonus: { perf: 2, camera: 0, battery: 6, appeal: 14 },
    defaultButton: 'flush',
    formFactor: 'clamshell_flip',
    visual: { width: 250, height: 560, roundness: 34, hasExternalAntenna: true, keypadStyle: 'pill' },
  },
  {
    id: 'e1_matrix_slider',
    era: 1,
    year: 2000,
    name: 'Matrix 8110 Spring-Slider',
    category: 'Slider',
    subtitle: 'Spring-loaded sliding keypad cover + Iconic curved acoustic chin',
    cost: 12,
    bonus: { perf: 3, camera: 0, battery: 8, appeal: 16 },
    defaultButton: 'flush',
    formFactor: 'slider_phone',
    visual: { width: 248, height: 558, roundness: 38, hasExternalAntenna: true, keypadStyle: 'matrix_cover' },
  },
  {
    id: 'e1_exec_8850',
    era: 1,
    year: 2001,
    name: 'Titanium 8850 Zip-Slide',
    category: 'Executive',
    subtitle: 'Anodized magnesium-alloy shell + Chrome slide cover + White LCD',
    cost: 18,
    bonus: { perf: 3, camera: 0, battery: 5, appeal: 22 },
    defaultButton: 'flush',
    formFactor: 'slider_phone',
    visual: { width: 244, height: 540, roundness: 26, keypadStyle: 'matrix_cover' },
  },
  {
    id: 'e1_rugged_5210',
    era: 1,
    year: 2001,
    name: 'Armor 5210 Shock-Shell',
    category: 'Rugged',
    subtitle: 'Thermoplastic bumper ribs + Splash gaskets + Compass thermometer',
    cost: 11,
    bonus: { perf: 2, camera: 0, battery: 15, appeal: 11 },
    defaultButton: 'standard',
    formFactor: 'rugged_armor',
    visual: { width: 264, height: 552, roundness: 32, hasExternalAntenna: true, keypadStyle: 'pill' },
  },
  {
    id: 'e1_communicator_9210',
    era: 1,
    year: 2001,
    name: '9210 Enterprise Communicator',
    category: 'Executive',
    subtitle: 'Dual-screen enterprise workstation + Full mechanical keyboard deck',
    cost: 22,
    bonus: { perf: 10, camera: 0, battery: 8, appeal: 18 },
    defaultButton: 'jog_dial',
    formFactor: 'communicator_pda',
    visual: { width: 292, height: 575, roundness: 18 },
  },
  {
    id: 'e1_pager_qwerty',
    era: 1,
    year: 2002,
    name: 'Berry 5810 QWERTY Pager',
    category: 'QWERTY',
    subtitle: '32-key tactile thumb keyboard + Side ratcheting Jog-Dial wheel',
    cost: 14,
    bonus: { perf: 8, camera: 0, battery: 10, appeal: 14 },
    defaultButton: 'jog_dial',
    formFactor: 'qwerty_berry',
    visual: { width: 286, height: 530, roundness: 24, keypadStyle: 'qwerty' },
  },
  {
    id: 'e1_stylus_p800',
    era: 1,
    year: 2002,
    name: 'P800 Stylus Touchscreen PDA',
    category: 'Phablet',
    subtitle: 'Resistive stylus screen + Removable flip keypad + Integrated pen silo',
    cost: 19,
    bonus: { perf: 9, camera: 6, battery: 6, appeal: 19 },
    defaultButton: 'jog_dial',
    formFactor: 'communicator_pda',
    visual: { width: 276, height: 556, roundness: 28, hasStylusSilo: true },
  },
  {
    id: 'e1_taco_ngage',
    era: 1,
    year: 2003,
    name: 'N-Deck Side-Talk Gaming',
    category: 'Gaming Deck',
    subtitle: 'Landscape 8-way arcade D-Pad + Dedicated action keys + MMC slot',
    cost: 16,
    bonus: { perf: 12, camera: 0, battery: 5, appeal: 17 },
    defaultButton: 'standard',
    formFactor: 'gaming_deck',
    visual: { width: 320, height: 500, roundness: 44 },
  },
  {
    id: 'e1_fashion_rotary',
    era: 1,
    year: 2003,
    name: 'Avant-Garde 3650 Rotary',
    category: 'Camera Phone',
    subtitle: 'Circular rotary dial keypad + Bulbous curves + Integrated VGA cam',
    cost: 13,
    bonus: { perf: 4, camera: 8, battery: 7, appeal: 16 },
    defaultButton: 'flush',
    formFactor: 'rotary_fashion',
    visual: { width: 268, height: 562, roundness: 48, keypadStyle: 'rotary' },
  },

  // ==========================================================================
  // ERA II (2004–2008): 10 MODELS
  // ==========================================================================
  {
    id: 'e2_razr_v3',
    era: 2,
    year: 2004,
    name: 'RAZR V3 Laser-Etched Flip',
    category: 'Clamshell Flip',
    subtitle: '13.9mm aircraft aluminum clamshell + Electroluminescent metal keypad',
    cost: 22,
    bonus: { perf: 6, camera: 6, battery: 4, appeal: 28 },
    defaultButton: 'flush',
    formFactor: 'clamshell_flip',
    visual: { width: 268, height: 568, roundness: 22, keypadStyle: 'razr_etched' },
  },
  {
    id: 'e2_symbian_n70',
    era: 2,
    year: 2005,
    name: 'S60 N-Series Multimedia',
    category: 'Candybar',
    subtitle: 'Color TFT + 5-Way Chrome D-Pad + 3G video call cam + Sliding lens shield',
    cost: 18,
    bonus: { perf: 12, camera: 12, battery: 10, appeal: 20 },
    defaultButton: 'joystick_5way',
    formFactor: 'symbian_dpad',
    visual: { width: 270, height: 562, roundness: 20, keypadStyle: 's60' },
  },
  {
    id: 'e2_cybershot_k800',
    era: 2,
    year: 2006,
    name: 'Cyber-Shot Xenon Camera Bar',
    category: 'Camera Phone',
    subtitle: '5-Way precision joystick + Xenon capacitor flash + 2-Stage shutter key',
    cost: 21,
    bonus: { perf: 8, camera: 20, battery: 8, appeal: 22 },
    defaultButton: 'shutter_2stage',
    formFactor: 'symbian_dpad',
    visual: { width: 264, height: 558, roundness: 18, keypadStyle: 's60' },
  },
  {
    id: 'e2_walkman_w810',
    era: 2,
    year: 2006,
    name: 'Walkman Hi-Fi Music Bar',
    category: 'Candybar',
    subtitle: 'Dedicated Orange Play/Skip media buttons + MegaBass acoustic chamber',
    cost: 19,
    bonus: { perf: 8, camera: 8, battery: 14, appeal: 24 },
    defaultButton: 'music_express',
    formFactor: 'symbian_dpad',
    visual: { width: 262, height: 554, roundness: 24, keypadStyle: 'walkman' },
  },
  {
    id: 'e2_n95_dualslide',
    era: 2,
    year: 2007,
    name: 'N95 2-Way Multimedia Slider',
    category: 'Slider',
    subtitle: 'Dual-direction slider (T9 down / Media keys up) + 5MP Carl Zeiss optics',
    cost: 28,
    bonus: { perf: 16, camera: 18, battery: 8, appeal: 26 },
    defaultButton: 'music_express',
    formFactor: 'slider_phone',
    visual: { width: 280, height: 564, roundness: 20, keypadStyle: 's60' },
  },
  {
    id: 'e2_pearl_qwerty',
    era: 2,
    year: 2006,
    name: 'Curve 8300 Trackball Berry',
    category: 'QWERTY',
    subtitle: '35-key contoured QWERTY thumbboard + Glowing 360° Pearl Trackball',
    cost: 20,
    bonus: { perf: 14, camera: 6, battery: 14, appeal: 22 },
    defaultButton: 'jog_dial',
    formFactor: 'qwerty_berry',
    visual: { width: 294, height: 542, roundness: 28, hasTrackball: true, keypadStyle: 'qwerty' },
  },
  {
    id: 'e2_sidekick_swivel',
    era: 2,
    year: 2006,
    name: 'Sidekick 360° Swivel Deck',
    category: 'Slider',
    subtitle: 'Spring-assisted 180° swivel screen + Full landscape messaging deck',
    cost: 23,
    bonus: { perf: 10, camera: 8, battery: 10, appeal: 25 },
    defaultButton: 'joystick_5way',
    formFactor: 'swivel_cam',
    visual: { width: 290, height: 560, roundness: 30 },
  },
  {
    id: 'e2_chocolate_touch',
    era: 2,
    year: 2006,
    name: 'Chocolate Glow-Touch Slider',
    category: 'Slider',
    subtitle: 'Piano-black fiberglass body + Red LED capacitive touch navigation pad',
    cost: 20,
    bonus: { perf: 6, camera: 8, battery: 8, appeal: 26 },
    defaultButton: 'flush',
    formFactor: 'slider_phone',
    visual: { width: 262, height: 556, roundness: 22, keypadStyle: 'razr_etched' },
  },
  {
    id: 'e2_8800_sirocco',
    era: 2,
    year: 2007,
    name: 'Sirocco Stainless Ball-Bearing',
    category: 'Executive',
    subtitle: 'Watchmaker ball-bearing steel slide mechanism + Scratch-proof sapphire',
    cost: 36,
    bonus: { perf: 6, camera: 8, battery: 6, appeal: 34 },
    defaultButton: 'flush',
    formFactor: 'slider_phone',
    visual: { width: 254, height: 548, roundness: 26, keypadStyle: 'matrix_cover' },
  },
  {
    id: 'e2_first_touch_2g',
    era: 2,
    year: 2007,
    name: 'Original 3.5" Multi-Touch Slab',
    category: 'Touch Slab',
    subtitle: 'Chrome bezel + Glass capacitive touch + Concave Home key + Two-tone back',
    cost: 26,
    bonus: { perf: 14, camera: 8, battery: 10, appeal: 32 },
    defaultButton: 'standard',
    formFactor: 'early_touch',
    visual: { width: 296, height: 590, roundness: 38 },
  },

  // ==========================================================================
  // ERA III (2009–2013): 10 MODELS
  // ==========================================================================
  {
    id: 'e3_retina_steel',
    era: 3,
    year: 2010,
    name: '4S Glass & CNC Steel Band',
    category: 'Touch Slab',
    subtitle: 'Dual aluminosilicate glass sandwich + Structural stainless antenna frame',
    cost: 28,
    bonus: { perf: 16, camera: 16, battery: 10, appeal: 34 },
    defaultButton: 'alert_slider',
    formFactor: 'early_touch',
    visual: { width: 292, height: 584, roundness: 30 },
  },
  {
    id: 'e3_galaxy_pebble',
    era: 3,
    year: 2012,
    name: 'S-III Hyperglaze Pebble',
    category: 'Touch Slab',
    subtitle: '4.8" HD Super AMOLED + Organic pebble curves + Physical oval home key',
    cost: 24,
    bonus: { perf: 18, camera: 14, battery: 14, appeal: 30 },
    defaultButton: 'standard',
    formFactor: 'early_touch',
    visual: { width: 304, height: 604, roundness: 44 },
  },
  {
    id: 'e3_lumia_poly',
    era: 3,
    year: 2012,
    name: 'Lumia 920 Polycarbonate Pillow',
    category: 'Camera Phone',
    subtitle: 'CNC monoblock vivid polycarbonate + Curved 2.5D glass + PureView OIS',
    cost: 26,
    bonus: { perf: 12, camera: 22, battery: 12, appeal: 31 },
    defaultButton: 'shutter_2stage',
    formFactor: 'early_touch',
    visual: { width: 302, height: 596, roundness: 16 },
  },
  {
    id: 'e3_htc_m7_boomsound',
    era: 3,
    year: 2013,
    name: 'One M7 Dual-BoomSound Alloy',
    category: 'Touch Slab',
    subtitle: 'Zero-gap CNC aluminum unibody + Micro-drilled top & bottom stereo chambers',
    cost: 30,
    bonus: { perf: 16, camera: 12, battery: 10, appeal: 36 },
    defaultButton: 'flush',
    formFactor: 'unibody_touchid',
    visual: { width: 300, height: 604, roundness: 28, hasBoomSpeakers: true },
  },
  {
    id: 'e3_bold_9900',
    era: 3,
    year: 2011,
    name: 'Bold 9900 Touch-QWERTY Steel',
    category: 'QWERTY',
    subtitle: 'Brushed stainless frame + Sculpted 35-key QWERTY + Optical trackpad + Carbon back',
    cost: 27,
    bonus: { perf: 14, camera: 8, battery: 14, appeal: 29 },
    defaultButton: 'optical_trackpad',
    formFactor: 'qwerty_berry',
    visual: { width: 304, height: 556, roundness: 26, hasTrackball: true, keypadStyle: 'qwerty' },
  },
  {
    id: 'e3_droid_slider',
    era: 3,
    year: 2010,
    name: 'Droid Industrial QWERTY Slider',
    category: 'Slider',
    subtitle: 'Sharp industrial metal chassis + Slide-out 5-row keyboard + Golden shutter key',
    cost: 25,
    bonus: { perf: 15, camera: 12, battery: 12, appeal: 27 },
    defaultButton: 'shutter_2stage',
    formFactor: 'slider_phone',
    visual: { width: 296, height: 588, roundness: 14, keypadStyle: 'qwerty' },
  },
  {
    id: 'e3_xperia_play',
    era: 3,
    year: 2011,
    name: 'Xperia Play Slide-Out Gamepad',
    category: 'Gaming Deck',
    subtitle: 'Slide-out PlayStation D-Pad + Action buttons + Dual touch analog pads + L/R triggers',
    cost: 29,
    bonus: { perf: 22, camera: 8, battery: 8, appeal: 30 },
    defaultButton: 'accent',
    formFactor: 'gaming_deck',
    visual: { width: 312, height: 590, roundness: 32 },
  },
  {
    id: 'e3_note_phablet',
    era: 3,
    year: 2011,
    name: 'Galaxy Note 5.3" Stylus Phablet',
    category: 'Phablet',
    subtitle: 'Massive 16:10 HD AMOLED canvas + Integrated Wacom pressure S-Pen silo',
    cost: 32,
    bonus: { perf: 20, camera: 14, battery: 20, appeal: 32 },
    defaultButton: 'standard',
    formFactor: 'communicator_pda',
    visual: { width: 336, height: 636, roundness: 28, hasStylusSilo: true },
  },
  {
    id: 'e3_nexus_trackball',
    era: 3,
    year: 2010,
    name: 'Nexus One Trackball Flagship',
    category: 'Touch Slab',
    subtitle: 'Teflon-coated unibody + Multicolor RGB notification trackball + 4 capacitive keys',
    cost: 24,
    bonus: { perf: 18, camera: 12, battery: 10, appeal: 28 },
    defaultButton: 'optical_trackpad',
    formFactor: 'early_touch',
    visual: { width: 294, height: 590, roundness: 32, hasTrackball: true },
  },
  {
    id: 'e3_pureview_41mp',
    era: 3,
    year: 2012,
    name: 'PureView 41MP Xenon Camera Pro',
    category: 'Camera Phone',
    subtitle: 'Giant 1/1.2" sensor optical hump + Mechanical ND shutter + Xenon strobe',
    cost: 34,
    bonus: { perf: 12, camera: 32, battery: 10, appeal: 29 },
    defaultButton: 'shutter_2stage',
    formFactor: 'early_touch',
    visual: { width: 300, height: 594, roundness: 34, hasCameraGrip: true },
  },

  // ==========================================================================
  // ERA IV (2014–2018): 10 MODELS
  // ==========================================================================
  {
    id: 'e4_unibody_touchid',
    era: 4,
    year: 2015,
    name: '7000-Series Touch-ID Unibody',
    category: 'Touch Slab',
    subtitle: 'Bead-blasted aluminum + Sapphire Touch-ID home ring + Polycarbonate RF bands',
    cost: 32,
    bonus: { perf: 22, camera: 18, battery: 14, appeal: 38 },
    defaultButton: 'alert_slider',
    formFactor: 'unibody_touchid',
    visual: { width: 306, height: 616, roundness: 36 },
  },
  {
    id: 'e4_s7_dual_edge',
    era: 4,
    year: 2016,
    name: 'S7 Dual-Curved 3D Edge OLED',
    category: 'Curved OLED',
    subtitle: 'Symmetrical 3D curved front & back Gorilla Glass + IP68 water resistance',
    cost: 38,
    bonus: { perf: 20, camera: 22, battery: 18, appeal: 44 },
    defaultButton: 'standard',
    formFactor: 'edge_bezelless',
    visual: { width: 308, height: 624, roundness: 34 },
  },
  {
    id: 'e4_pixel_twotone',
    era: 4,
    year: 2016,
    name: 'Pixel Two-Tone Glass Visor',
    category: 'Camera Phone',
    subtitle: 'Anodized aluminum body with upper glass shade + Rear capacitive fingerprint sensor',
    cost: 34,
    bonus: { perf: 22, camera: 28, battery: 14, appeal: 38 },
    defaultButton: 'squeeze_edge',
    formFactor: 'unibody_touchid',
    visual: { width: 306, height: 618, roundness: 34, hasVisorBar: true },
  },
  {
    id: 'e4_notch_stainless',
    era: 4,
    year: 2017,
    name: 'X Surgical Steel Wide-Notch',
    category: 'Touch Slab',
    subtitle: 'Folded-controller bezel-less OLED + TrueDepth 3D Face ID Notch + Vertical dual cam',
    cost: 44,
    bonus: { perf: 26, camera: 24, battery: 16, appeal: 48 },
    defaultButton: 'alert_slider',
    formFactor: 'edge_bezelless',
    visual: { width: 308, height: 626, roundness: 40 },
  },
  {
    id: 'e4_mimix_ceramic',
    era: 4,
    year: 2016,
    name: 'MIX Tri-Bezel-Less Ceramic',
    category: 'Touch Slab',
    subtitle: '91.3% screen-to-body ratio + Full zirconia ceramic unibody + Piezoelectric speaker',
    cost: 42,
    bonus: { perf: 24, camera: 16, battery: 20, appeal: 46 },
    defaultButton: 'flush',
    formFactor: 'edge_bezelless',
    visual: { width: 326, height: 642, roundness: 24 },
  },
  {
    id: 'e4_passport_square',
    era: 4,
    year: 2014,
    name: 'Passport 1:1 Square QWERTY',
    category: 'QWERTY',
    subtitle: 'Ultra-wide 1440×1440 square LCD + Touch-sensitive 3-row physical keyboard',
    cost: 35,
    bonus: { perf: 18, camera: 14, battery: 22, appeal: 35 },
    defaultButton: 'optical_trackpad',
    formFactor: 'qwerty_berry',
    visual: { width: 342, height: 530, roundness: 16, keypadStyle: 'qwerty' },
  },
  {
    id: 'e4_gflex_rear_key',
    era: 4,
    year: 2015,
    name: 'G-Series Rear-Button Curved',
    category: 'Curved OLED',
    subtitle: 'Zero side buttons + Rear index-finger Power/Volume cluster + Laser AF',
    cost: 33,
    bonus: { perf: 20, camera: 22, battery: 16, appeal: 39 },
    defaultButton: 'rear_ergo_key',
    formFactor: 'unibody_touchid',
    visual: { width: 312, height: 624, roundness: 32 },
  },
  {
    id: 'e4_moto_modular',
    era: 4,
    year: 2016,
    name: 'Moto-Z 5.2mm Magnetic Mod',
    category: 'Touch Slab',
    subtitle: 'Razor-thin 5.2mm aircraft aluminum + 16-pin gold Pogo-connector accessory back',
    cost: 36,
    bonus: { perf: 20, camera: 20, battery: 14, appeal: 41 },
    defaultButton: 'biometric_power',
    formFactor: 'unibody_touchid',
    visual: { width: 310, height: 622, roundness: 36, hasCameraGrip: true },
  },
  {
    id: 'e4_xperia_omnibalance',
    era: 4,
    year: 2015,
    name: 'OmniBalance Loop 4K Monolith',
    category: 'Camera Phone',
    subtitle: 'Sharp architectural rectangle + Side biometric power button + 2-Stage shutter',
    cost: 37,
    bonus: { perf: 22, camera: 25, battery: 15, appeal: 40 },
    defaultButton: 'biometric_power',
    formFactor: 'unibody_touchid',
    visual: { width: 306, height: 620, roundness: 12 },
  },
  {
    id: 'e4_razer_120hz',
    era: 4,
    year: 2017,
    name: '120Hz UltraMotion Gaming Slab',
    category: 'Gaming Deck',
    subtitle: 'Squared CNC aluminum + Massive dual THX Dolby Atmos front speaker grills',
    cost: 40,
    bonus: { perf: 32, camera: 14, battery: 22, appeal: 42 },
    defaultButton: 'biometric_power',
    formFactor: 'unibody_touchid',
    visual: { width: 316, height: 628, roundness: 10, hasBoomSpeakers: true },
  },

  // ==========================================================================
  // ERA V (2019–2022): 10 MODELS
  // ==========================================================================
  {
    id: 'e5_pro_ceramic_max',
    era: 5,
    year: 2021,
    name: 'Pro Max Flat Surgical Steel',
    category: 'Touch Slab',
    subtitle: 'Flat surgical stainless rails + Frosted AG glass + Triple LiDAR camera plateau',
    cost: 52,
    bonus: { perf: 34, camera: 32, battery: 28, appeal: 56 },
    defaultButton: 'alert_slider',
    formFactor: 'edge_bezelless',
    visual: { width: 324, height: 650, roundness: 38 },
  },
  {
    id: 'e5_s21_contour_cut',
    era: 5,
    year: 2021,
    name: 'Ultra Contour-Cut 100x Periscope',
    category: 'Camera Phone',
    subtitle: 'Metal camera island fused into top-left frame + Dual telephoto periscope + S-Pen',
    cost: 56,
    bonus: { perf: 34, camera: 40, battery: 28, appeal: 58 },
    defaultButton: 'standard',
    formFactor: 'ultra_slab',
    visual: { width: 326, height: 654, roundness: 24, hasStylusSilo: true },
  },
  {
    id: 'e5_find_motor_popup',
    era: 5,
    year: 2019,
    name: 'Zero-Cutout Motorized Pop-Up',
    category: 'Touch Slab',
    subtitle: 'Unbroken 93.8% full-screen panoramic OLED + Motorized rising selfie periscope',
    cost: 48,
    bonus: { perf: 28, camera: 30, battery: 22, appeal: 54 },
    defaultButton: 'accent',
    formFactor: 'edge_bezelless',
    visual: { width: 314, height: 636, roundness: 34 },
  },
  {
    id: 'e5_fold_gen2',
    era: 5,
    year: 2020,
    name: 'Z-Fold 7.6" Book Workstation',
    category: 'Foldable',
    subtitle: 'Unfolding Ultra-Thin Glass tablet display + Hideaway gear hinge + Cover screen',
    cost: 74,
    bonus: { perf: 36, camera: 28, battery: 24, appeal: 66 },
    defaultButton: 'biometric_power',
    formFactor: 'book_foldable',
    visual: { width: 376, height: 610, roundness: 28 },
  },
  {
    id: 'e5_zflip_clamshell',
    era: 5,
    year: 2021,
    name: 'Z-Flip Pocket Glass Clamshell',
    category: 'Pocket Flip',
    subtitle: 'Folding 6.7" 120Hz AMOLED clamshell + Two-tone rear + 1.9" notification cover',
    cost: 58,
    bonus: { perf: 28, camera: 24, battery: 18, appeal: 62 },
    defaultButton: 'biometric_power',
    formFactor: 'pocket_flip_oled',
    visual: { width: 302, height: 638, roundness: 34 },
  },
  {
    id: 'e5_rog_airtrigger',
    era: 5,
    year: 2021,
    name: 'ROG Vapor-Chamber Gaming Rig',
    category: 'Gaming Deck',
    subtitle: '6000mAh dual-cell + Maglev Pop-Up Shoulder Triggers + Rear RGB matrix window',
    cost: 54,
    bonus: { perf: 45, camera: 20, battery: 34, appeal: 55 },
    defaultButton: 'gaming_triggers',
    formFactor: 'ultra_slab',
    visual: { width: 326, height: 656, roundness: 26, hasCoolingFan: true, hasBoomSpeakers: true },
  },
  {
    id: 'e5_mate_halo_ring',
    era: 5,
    year: 2020,
    name: 'Mate Space-Ring Octa-Optics',
    category: 'Camera Phone',
    subtitle: '88° Horizon waterfall OLED + Iconic concentric black Space-Ring camera halo',
    cost: 52,
    bonus: { perf: 32, camera: 38, battery: 28, appeal: 56 },
    defaultButton: 'rotary_crown',
    formFactor: 'ultra_slab',
    visual: { width: 318, height: 644, roundness: 32 },
  },
  {
    id: 'e5_wing_swivel',
    era: 5,
    year: 2020,
    name: 'Wing 90° Gimbal Swivel T-Screen',
    category: 'Slider',
    subtitle: 'Main 6.8" OLED swivels into T-shape revealing 3.9" gimbal joystick deck',
    cost: 60,
    bonus: { perf: 28, camera: 34, battery: 20, appeal: 60 },
    defaultButton: 'shutter_2stage',
    formFactor: 'swivel_cam',
    visual: { width: 316, height: 642, roundness: 30 },
  },
  {
    id: 'e5_pixel_visor_bar',
    era: 5,
    year: 2021,
    name: 'Pixel Full-Width Camera Visor',
    category: 'Camera Phone',
    subtitle: 'Edge-to-edge horizontal optical visor bar + Two-tone pastel glass back',
    cost: 48,
    bonus: { perf: 32, camera: 38, battery: 26, appeal: 54 },
    defaultButton: 'accent',
    formFactor: 'ultra_slab',
    visual: { width: 316, height: 640, roundness: 32, hasVisorBar: true },
  },
  {
    id: 'e5_mini_compact_5g',
    era: 5,
    year: 2021,
    name: '5.4" Pocket Flagship Mini',
    category: 'Touch Slab',
    subtitle: 'Featherweight 135g one-handed aluminum frame with flagship 5nm silicon',
    cost: 44,
    bonus: { perf: 34, camera: 26, battery: 18, appeal: 52 },
    defaultButton: 'alert_slider',
    formFactor: 'edge_bezelless',
    visual: { width: 278, height: 558, roundness: 34 },
  },

  // ==========================================================================
  // ERA VI (2023–2026): 10 MODELS
  // ==========================================================================
  {
    id: 'e6_titanium_capture',
    era: 6,
    year: 2024,
    name: 'Pro Grade-5 Titanium & Capture Bar',
    category: 'Touch Slab',
    subtitle: '1.15mm micro-bezels + Dynamic Island + Action Key + Sapphire Camera Control Bar',
    cost: 64,
    bonus: { perf: 44, camera: 44, battery: 36, appeal: 72 },
    defaultButton: 'camera_control',
    formFactor: 'ultra_slab',
    visual: { width: 322, height: 648, roundness: 38 },
  },
  {
    id: 'e6_s25_armor_stylus',
    era: 6,
    year: 2025,
    name: 'Ultra Titanium Note + S-Pen',
    category: 'Phablet',
    subtitle: 'Anti-reflective Gorilla Armor + Quad floating rings + Built-in low-latency Stylus',
    cost: 68,
    bonus: { perf: 46, camera: 48, battery: 38, appeal: 74 },
    defaultButton: 'neural_voice_key',
    formFactor: 'ultra_slab',
    visual: { width: 332, height: 662, roundness: 16, hasStylusSilo: true },
  },
  {
    id: 'e6_zeiss_1inch_oreo',
    era: 6,
    year: 2024,
    name: '1-Inch Master Lens Grip Ultra',
    category: 'Camera Phone',
    subtitle: 'Giant knurled Zeiss/Leica circular camera barrel + Stepless aperture + Leather grip',
    cost: 66,
    bonus: { perf: 40, camera: 56, battery: 34, appeal: 70 },
    defaultButton: 'shutter_2stage',
    formFactor: 'ultra_slab',
    visual: { width: 322, height: 650, roundness: 34, hasCameraGrip: true },
  },
  {
    id: 'e6_glyph_transparent',
    era: 6,
    year: 2024,
    name: 'Glyph LED Matrix Transparent',
    category: 'Touch Slab',
    subtitle: 'Semi-transparent glass + 900-LED programmable Glyph light strips + Exposed coils',
    cost: 56,
    bonus: { perf: 38, camera: 34, battery: 34, appeal: 72 },
    defaultButton: 'capacitive',
    formFactor: 'ultra_slab',
    visual: { width: 318, height: 644, roundness: 36, hasGlyphLeds: true },
  },
  {
    id: 'e6_magic_v3_slimfold',
    era: 6,
    year: 2024,
    name: '9.2mm Carbon-Fiber Book Fold',
    category: 'Foldable',
    subtitle: 'Ultra-thin 9.2mm folded profile + Silicon-Carbon battery + Octagonal dome optics',
    cost: 82,
    bonus: { perf: 44, camera: 42, battery: 38, appeal: 78 },
    defaultButton: 'biometric_power',
    formFactor: 'book_foldable',
    visual: { width: 382, height: 616, roundness: 30 },
  },
  {
    id: 'e6_mate_xt_trifold',
    era: 6,
    year: 2025,
    name: 'Mate XT Dual-Hinge 10.2" Tri-Fold',
    category: 'Tri-Fold',
    subtitle: 'Dual inward/outward precision titanium hinges unfolding into a 3-panel 10.2" cinema',
    cost: 95,
    bonus: { perf: 48, camera: 44, battery: 34, appeal: 88 },
    defaultButton: 'capacitive',
    formFactor: 'trifold_cinema',
    visual: { width: 420, height: 604, roundness: 24 },
  },
  {
    id: 'e6_razr_ultra_cover',
    era: 6,
    year: 2025,
    name: 'Full-Cover 4.0" Flip Ultra',
    category: 'Pocket Flip',
    subtitle: 'Edge-to-edge 165Hz external cover OLED wrapping directly around dual lenses',
    cost: 62,
    bonus: { perf: 38, camera: 36, battery: 30, appeal: 74 },
    defaultButton: 'biometric_power',
    formFactor: 'pocket_flip_oled',
    visual: { width: 304, height: 642, roundness: 36 },
  },
  {
    id: 'e6_redmagic_fan_udc',
    era: 6,
    year: 2025,
    name: '22,000 RPM Turbine UDC Gaming',
    category: 'Gaming Deck',
    subtitle: 'Invisible Under-Display Camera + Built-in RGB centrifugal fan + 520Hz shoulder triggers',
    cost: 64,
    bonus: { perf: 56, camera: 30, battery: 42, appeal: 68 },
    defaultButton: 'gaming_triggers',
    formFactor: 'ultra_slab',
    visual: { width: 326, height: 654, roundness: 12, hasCoolingFan: true },
  },
  {
    id: 'e6_pura_triangular',
    era: 6,
    year: 2024,
    name: 'Pura Retractable Triangle Pro',
    category: 'Camera Phone',
    subtitle: 'Avant-garde triangular camera island with motorized pop-out 1-inch telescopic lens',
    cost: 66,
    bonus: { perf: 42, camera: 52, battery: 36, appeal: 73 },
    defaultButton: 'camera_control',
    formFactor: 'ultra_slab',
    visual: { width: 318, height: 646, roundness: 36 },
  },
  {
    id: 'e6_modular_sovereign',
    era: 6,
    year: 2026,
    name: 'Solid-State Modular Sovereign',
    category: 'Executive',
    subtitle: 'Exposed titanium Torx architecture + Hot-swappable 7500mAh solid-state cell + Kill-switches',
    cost: 60,
    bonus: { perf: 42, camera: 38, battery: 48, appeal: 70 },
    defaultButton: 'neural_voice_key',
    formFactor: 'ultra_slab',
    visual: { width: 320, height: 648, roundness: 22, hasVisorBar: true },
  },
];

export function getPhoneModelsForEra(era: number): EraPhoneModelSpec[] {
  return ERA_PHONE_MODELS.filter((m) => m.era === era);
}

export function getDefaultPhoneModelForEra(era: number): EraPhoneModelSpec {
  const models = getPhoneModelsForEra(era);
  return models[0] || ERA_PHONE_MODELS[0];
}

// ============================================================================
// AUTHENTIC MOBILE HARDWARE R&D TREE (2000 - 2026) — STRICTLY ALIGNED BY ERA
// ============================================================================
export const TECH_TREE: Record<string, any[]> = {
  cpu: [
    { id: 'cpu_1', category: 'CPU', year: 2000, tier: 1, rarity: 'Common', cost: 0, name: '180nm ARM9 Baseband', description: '150MHz single-core processor for early 2000s feature phones.', unlocked: true, icon: 'cpu', bonus: { perf: 14, cost: 8 }, labUnlocks: 'CPU Lab: 180nm Wafer Node, 1-Core, 0.4GHz Peak, 1G GPU' },
    { id: 'cpu_omap1', category: 'CPU', year: 2002, tier: 1, rarity: 'Common', cost: 15, name: '130nm TI OMAP Dual-DSP', description: 'Dedicated C55x DSP co-processor for polyphonic audio and Java games.', unlocked: false, requires: ['cpu_1'], icon: 'cpu', bonus: { perf: 20, cost: 11 }, labUnlocks: 'CPU Lab: DSP Co-Processor & Java Midlet Acceleration' },
    { id: 'cpu_90nm', category: 'CPU', year: 2005, tier: 2, rarity: 'Common', cost: 25, name: '90nm ARM11 SoC', description: '412MHz application processor powering the first multimedia & touch phones.', unlocked: false, requires: ['cpu_omap1'], icon: 'cpu', bonus: { perf: 28, cost: 15 }, labUnlocks: 'CPU Lab: 90nm Node, Dual-Core (2C), 1.0GHz Clock' },
    { id: 'cpu_65nm_gpu', category: 'CPU', year: 2007, tier: 2, rarity: 'Advanced', cost: 35, name: '65nm ARM11 + PowerVR MBX', description: 'Hardware OpenGL ES 1.1 3D graphics accelerator for fluid touch UI.', unlocked: false, requires: ['cpu_90nm'], icon: 'cpu', bonus: { perf: 36, appeal: 4, cost: 19 }, labUnlocks: 'CPU Lab: Dedicated 3D Tile-Based Mobile GPU' },
    { id: 'cpu_45nm', category: 'CPU', year: 2010, tier: 3, rarity: 'Advanced', cost: 45, name: '45nm 1GHz Cortex-A8', description: 'Breaks the 1GHz barrier (Snapdragon S1 / A4 era) with integrated 3D GPU.', unlocked: false, requires: ['cpu_65nm_gpu'], icon: 'cpu', bonus: { perf: 46, cost: 24 }, labUnlocks: 'CPU Lab: 45nm Node, 1.5GHz Clock, 2G PowerVR/Adreno GPU' },
    { id: 'cpu_28nm', category: 'CPU', year: 2012, tier: 3, rarity: 'Advanced', cost: 65, name: '28nm Krait Quad-Core', description: 'High-efficiency asynchronous quad-core silicon for 1080p mobile gaming.', unlocked: false, requires: ['cpu_45nm'], icon: 'cpu', bonus: { perf: 68, cost: 34 }, labUnlocks: 'CPU Lab: 28nm HKMG Node, Quad-Core (4C), 2.3GHz Clock' },
    { id: 'cpu_14nm', category: 'CPU', year: 2015, tier: 4, rarity: 'Rare', cost: 95, name: '14nm FinFET 64-Bit Octa', description: '3D FinFET transistors with big.LITTLE heterogeneous multiprocessing.', unlocked: false, requires: ['cpu_28nm'], icon: 'cpu', bonus: { perf: 98, cost: 48 }, labUnlocks: 'CPU Lab: 14nm FinFET Node, Octa-Core (8C), 2.8GHz, 3G GPU' },
    { id: 'cpu_7nm', category: 'CPU', year: 2018, tier: 4, rarity: 'Rare', cost: 130, name: '7nm DUV + Neural Engine', description: 'First mobile SoC with dedicated multi-core NPU for real-time AI.', unlocked: false, requires: ['cpu_14nm'], icon: 'brain', bonus: { perf: 132, appeal: 10, cost: 64 }, labUnlocks: 'CPU & OS Lab: 7nm Node, 3.2GHz, 16-TOPS NPU & Neural AI Toggle' },
    { id: 'cpu_cooling', category: 'CPU', year: 2019, tier: 5, rarity: 'Advanced', cost: 85, name: 'Copper Vapor Chamber', description: 'Phase-change liquid heat spreader prevents thermal throttling under load.', unlocked: false, requires: ['cpu_7nm'], icon: 'thermometer', bonus: { perf: 22, heat: 25, cost: 12 }, labUnlocks: 'CPU Lab: +8% Wafer Yield, -15% Thermal TDP, +12 Compute PTS' },
    { id: 'cpu_5nm', category: 'CPU', year: 2020, tier: 5, rarity: 'Epic', cost: 175, name: '5nm EUV Flagship SoC', description: 'Extreme Ultraviolet lithography packing 15 billion transistors.', unlocked: false, requires: ['cpu_7nm'], icon: 'cpu', bonus: { perf: 175, battery: 10, cost: 82 }, labUnlocks: 'CPU Lab: 5nm EUV Node, 12-Core, 3.8GHz, 4G GPU, 32-TOPS NPU' },
    { id: 'cpu_3nm', category: 'CPU', year: 2023, tier: 6, rarity: 'Epic', cost: 240, name: '3nm Gate-All-Around Pro', description: 'Hardware-accelerated raytracing GPU and 35 TOPS generative AI core.', unlocked: false, requires: ['cpu_5nm'], icon: 'zap', bonus: { perf: 220, battery: 15, cost: 108 }, labUnlocks: 'CPU Lab: 3nm GAA Node, 16-Core, 4.4GHz, 5G Raytracing GPU, 48-TOPS NPU' },
    { id: 'cpu_cryo', category: 'CPU', year: 2024, tier: 6, rarity: 'Epic', cost: 165, name: 'Graphene Cryo-Matrix', description: 'Dual-loop 3D VC with aerospace graphene sheets for sustained peak clocks.', unlocked: false, requires: ['cpu_cooling', 'cpu_5nm'], icon: 'activity', bonus: { perf: 38, heat: 45, cost: 20 }, labUnlocks: 'CPU Lab: +15% Wafer Yield, -30% Thermal TDP, +28 Compute PTS' },
    { id: 'cpu_2nm', category: 'CPU', year: 2026, tier: 6, rarity: 'Legendary', cost: 320, name: '2nm RibbonFET Ultra', description: 'Backside power delivery & 3D chiplet packaging for desktop-grade compute.', unlocked: false, requires: ['cpu_3nm'], icon: 'zap', bonus: { perf: 275, battery: 25, appeal: 22, cost: 138 }, labUnlocks: 'CPU Lab: 2nm RibbonFET Node, 16-Core, 5.0GHz, 64-TOPS NPU' },
  ],
  display: [
    { id: 'disp_1', category: 'Display', year: 2000, tier: 1, rarity: 'Common', cost: 0, name: '84×48 Monochrome LCD', description: 'Reflective green-backlit STN matrix with multi-day standby efficiency.', unlocked: true, icon: 'monitor', bonus: { battery: 15, appeal: 4, cost: 5 }, labUnlocks: 'OS Lab: Classic Bezel Monochrome Display Target' },
    { id: 'disp_cstn', category: 'Display', year: 2002, tier: 1, rarity: 'Common', cost: 15, name: '4096-Color Passive CSTN', description: 'Early passive-matrix color LCD for MMS picture messaging and Java sprites.', unlocked: false, requires: ['disp_1'], icon: 'monitor', bonus: { battery: 8, appeal: 8, cost: 8 }, labUnlocks: 'Phone Studio: 128×128 Color CSTN Panel' },
    { id: 'disp_tft', category: 'Display', year: 2005, tier: 2, rarity: 'Common', cost: 25, name: '2.4" QVGA 256K Color TFT', description: '256K color active-matrix transmissive LCD for Symbian & Walkman phones.', unlocked: false, requires: ['disp_cstn'], icon: 'monitor', bonus: { appeal: 13, cost: 12 }, labUnlocks: 'OS Lab: 256K Color UI Compositor Support' },
    { id: 'disp_ips', category: 'Display', year: 2007, tier: 2, rarity: 'Advanced', cost: 40, name: '3.5" Capacitive Multi-Touch', description: 'Glass-front capacitive IPS panel enabling pinch-to-zoom finger gestures.', unlocked: false, requires: ['disp_tft'], icon: 'smartphone', bonus: { appeal: 22, cost: 22 }, labUnlocks: 'OS Lab: Multi-Touch Gesture Digitizer Integration' },
    { id: 'disp_retina', category: 'Display', year: 2010, tier: 3, rarity: 'Advanced', cost: 65, name: '326 PPI Retina IPS / AMOLED', description: 'Sub-pixel density beyond human retinal resolution with deep contrast.', unlocked: false, requires: ['disp_ips'], icon: 'monitor', bonus: { appeal: 32, cost: 34 }, labUnlocks: 'OS Lab: Wide Notch Cutout & High-DPI Rendering' },
    { id: 'disp_fhd_amoled', category: 'Display', year: 2013, tier: 3, rarity: 'Rare', cost: 80, name: '5.0" 1080p Super AMOLED', description: 'Self-emissive organic LED diamond pixel matrix with infinite contrast.', unlocked: false, requires: ['disp_retina'], icon: 'monitor', bonus: { appeal: 39, battery: 4, cost: 42 }, labUnlocks: 'Phone Studio: Full-HD 441 PPI Diamond Matrix' },
    { id: 'disp_qhd_edge', category: 'Display', year: 2015, tier: 4, rarity: 'Rare', cost: 95, name: '1440p Dual-Curved OLED', description: 'Flexible polyimide substrate curved seamlessly around left and right edges.', unlocked: false, requires: ['disp_fhd_amoled'], icon: 'monitor', bonus: { appeal: 48, battery: -5, cost: 50 }, labUnlocks: 'OS Lab: Always-On Display (AOD) & Hole-Punch Cutout' },
    { id: 'disp_90hz', category: 'Display', year: 2019, tier: 5, rarity: 'Rare', cost: 135, name: '90Hz Fluid HDR10+ AMOLED', description: 'High refresh rate bezel-less panel with 100% DCI-P3 wide color gamut.', unlocked: false, requires: ['disp_qhd_edge'], icon: 'activity', bonus: { appeal: 56, perf: 10, battery: -6, cost: 62 }, labUnlocks: 'OS Lab: High-Refresh Frame Pacing Engine (+UI Smoothness)' },
    { id: 'disp_ltpo', category: 'Display', year: 2021, tier: 5, rarity: 'Epic', cost: 175, name: '1–120Hz LTPO ProMotion OLED', description: 'Low-temperature polycrystalline oxide backplane scales refresh down to 1Hz.', unlocked: false, requires: ['disp_90hz'], icon: 'battery-charging', bonus: { appeal: 68, perf: 15, battery: 12, cost: 78 }, labUnlocks: 'OS Lab: Zero-Drain LTPO AOD (Halves AOD Battery Impact)' },
    { id: 'disp_foldable', category: 'Display', year: 2023, tier: 6, rarity: 'Legendary', cost: 245, name: 'Ultra-Thin Glass (UTG) Foldable', description: 'Crease-resistant dual/tri-hinge folding AMOLED with 2600-nit peak luminance.', unlocked: false, requires: ['disp_ltpo'], icon: 'layers', bonus: { appeal: 84, battery: -4, cost: 130 }, labUnlocks: 'OS Lab: Multi-Window Continuity & Split-Screen UX (+5 Appeal)' },
    { id: 'disp_microled', category: 'Display', year: 2026, tier: 6, rarity: 'Legendary', cost: 310, name: '4500-Nit Tandem MicroLED', description: 'Dual-stack inorganic emitters with zero burn-in and 40% lower power draw.', unlocked: false, requires: ['disp_ltpo'], icon: 'sun', bonus: { appeal: 95, battery: 25, cost: 148 }, labUnlocks: 'OS Lab: HDR4000 Luminance Pipeline (+8 OS Appeal)' },
  ],
  camera: [
    // Rear Camera Historical Branch
    { id: 'rc_1', category: 'Camera', year: 2001, tier: 1, rarity: 'Common', cost: 0, name: '0.3MP VGA CMOS Sensor', description: 'Fixed-focus 640×480 pinhole sensor (Sharp J-SH04 / Nokia 7650 era).', unlocked: true, icon: 'camera', bonus: { camera: 8, cost: 5 }, labUnlocks: 'Phone Studio: Baseline VGA Rear Sensor' },
    { id: 'rc_1mp_ccd', category: 'Camera', year: 2003, tier: 1, rarity: 'Common', cost: 15, name: '1.3MP CCD Sensor + Mirror', description: 'First megapixel-class CCD sensor with convex self-portrait mirror.', unlocked: false, requires: ['rc_1'], icon: 'camera', bonus: { camera: 13, appeal: 3, cost: 9 }, labUnlocks: 'Phone Studio: 1.3MP Megapixel Optics' },
    { id: 'rc_2mp', category: 'Camera', year: 2005, tier: 2, rarity: 'Common', cost: 25, name: '2MP Carl Zeiss Autofocus', description: 'Mechanical autofocus optics with Xenon/LED strobe (K750i / N90 era).', unlocked: false, requires: ['rc_1mp_ccd'], icon: 'camera', bonus: { camera: 18, cost: 14 }, labUnlocks: 'Phone Studio: 2MP Autofocus Optics & LED Strobe' },
    { id: 'rc_5mp_xenon', category: 'Camera', year: 2007, tier: 2, rarity: 'Advanced', cost: 40, name: '5MP N95 / K850 Xenon Optics', description: 'Tessar 2.8/5.6 mechanical shutter lens with high-voltage Xenon flash tube.', unlocked: false, requires: ['rc_2mp'], icon: 'camera', bonus: { camera: 25, appeal: 5, cost: 20 }, labUnlocks: 'Phone Studio: Xenon Flash & Sliding Lens Cover' },
    { id: 'rc_8mp_bsi', category: 'Camera', year: 2011, tier: 3, rarity: 'Advanced', cost: 55, name: '8MP BSI f/2.4 + 1080p Video', description: 'Back-side illuminated sensor drastically improves low-light quantum efficiency.', unlocked: false, requires: ['rc_5mp_xenon'], icon: 'camera', bonus: { camera: 32, cost: 25 }, labUnlocks: 'Phone Studio: 1080p HD Video & Dual-Lens Array' },
    { id: 'rc_41mp_pureview', category: 'Camera', year: 2012, tier: 3, rarity: 'Rare', cost: 75, name: '41MP PureView Pixel-Oversampling', description: 'Massive 1/1.2" sensor combining 7 pixels into 1 super-pixel with lossless zoom.', unlocked: false, requires: ['rc_8mp_bsi'], icon: 'zoom-in', bonus: { camera: 42, appeal: 7, cost: 34 }, labUnlocks: 'Phone Studio: Lossless Oversampled Zoom' },
    { id: 'rc_12mp_ois', category: 'Camera', year: 2015, tier: 4, rarity: 'Rare', cost: 85, name: '12MP Dual-Pixel OIS', description: '100% phase-detection autofocus pixels with 3-axis optical stabilization.', unlocked: false, requires: ['rc_8mp_bsi'], icon: 'camera', bonus: { camera: 48, appeal: 8, cost: 38 }, labUnlocks: 'Phone Studio: Optical Stabilization (OIS) Tuning' },
    { id: 'rc_dual_tele', category: 'Camera', year: 2017, tier: 4, rarity: 'Rare', cost: 115, name: 'Dual 12MP Wide + 2x Telephoto', description: 'Optical zoom pairing with depth-mapped portrait bokeh simulation.', unlocked: false, requires: ['rc_12mp_ois'], icon: 'camera', bonus: { camera: 66, appeal: 14, cost: 50 }, labUnlocks: 'Phone Studio: 2x Optical Telephoto & Portrait Depth' },
    { id: 'rc_48mp_quad', category: 'Camera', year: 2019, tier: 5, rarity: 'Epic', cost: 150, name: '48MP Quad-Bayer Triple Array', description: '4-in-1 pixel binning plus Ultra-Wide 120° lens and Night Sight HDR.', unlocked: false, requires: ['rc_dual_tele'], icon: 'camera', bonus: { camera: 85, appeal: 18, cost: 66 }, labUnlocks: 'Phone Studio: Triple-Lens Array & Night Fusion ISP' },
    { id: 'rc_periscope', category: 'Camera', year: 2021, tier: 5, rarity: 'Epic', cost: 195, name: '108MP + 5x Periscope Prism', description: 'Folded 90° prism optics delivering 5x optical and 50x hybrid zoom.', unlocked: false, requires: ['rc_48mp_quad'], icon: 'zoom-in', bonus: { camera: 108, appeal: 24, cost: 86 }, labUnlocks: 'Phone Studio: Quad-Lens Periscope & Ring Flash' },
    { id: 'rc_1inch', category: 'Camera', year: 2023, tier: 6, rarity: 'Legendary', cost: 250, name: '50MP 1-Inch Sony IMX989', description: 'True 1-inch sensor area with Leica/Zeiss T* anti-reflective lens coating.', unlocked: false, requires: ['rc_periscope'], icon: 'camera', bonus: { camera: 138, appeal: 32, cost: 112 }, labUnlocks: 'Phone Studio: 14-Bit RAW Pro & ProRes Log Pipeline' },
    { id: 'rc_200mp_var', category: 'Camera', year: 2025, tier: 6, rarity: 'Legendary', cost: 310, name: '200MP LOFIC + Variable Aperture', description: 'Stepless f/1.4–f/4.0 mechanical blades with lateral overflow capacitor HDR.', unlocked: false, requires: ['rc_1inch'], icon: 'camera', bonus: { camera: 170, appeal: 40, cost: 138 }, labUnlocks: 'Phone Studio: Stepless Variable Aperture & LOFIC HDR' },

    // Front Camera Historical Branch
    { id: 'fc_1', category: 'Camera', year: 2003, tier: 1, rarity: 'Common', cost: 0, name: '0.3MP VGA 3G Call Cam', description: 'Inward-facing VGA sensor designed for early 3G video telephony.', unlocked: true, icon: 'user', bonus: { camera: 4, cost: 4 }, labUnlocks: 'OS Lab: Classic Bezel Front Sensor Cutout' },
    { id: 'fc_cif', category: 'Camera', year: 2006, tier: 2, rarity: 'Common', cost: 20, name: '1.0MP Front Video Sensor', description: 'Fixed-focus front CMOS sensor for mobile video calling.', unlocked: false, requires: ['fc_1'], icon: 'user', bonus: { camera: 8, appeal: 3, cost: 6 }, labUnlocks: 'OS Lab: Front Video Call API Integration' },
    { id: 'fc_hd', category: 'Camera', year: 2010, tier: 3, rarity: 'Common', cost: 40, name: '1.2MP 720p FaceTime Cam', description: 'HD front sensor popularizing video chat and social self-portraits.', unlocked: false, requires: ['fc_cif'], icon: 'user', bonus: { camera: 14, appeal: 6, cost: 9 }, labUnlocks: 'OS Lab: Wide Notch Display Cutout Architecture' },
    { id: 'fc_8mp', category: 'Camera', year: 2016, tier: 4, rarity: 'Advanced', cost: 70, name: '8MP Autofocus + Retina Flash', description: 'Wide-angle selfie lens with display-driven true-tone flash illumination.', unlocked: false, requires: ['fc_hd'], icon: 'user', bonus: { camera: 22, appeal: 10, cost: 15 }, labUnlocks: 'OS Lab: Precision Hole-Punch Cutout Architecture' },
    { id: 'fc_truedepth', category: 'Camera', year: 2019, tier: 5, rarity: 'Rare', cost: 110, name: '12MP 3D IR Biometric Array', description: '30,000-dot infrared projector & flood illuminator for secure 3D Face ID.', unlocked: false, requires: ['fc_8mp'], icon: 'user', bonus: { camera: 32, appeal: 16, cost: 24 }, labUnlocks: 'OS Lab: Dynamic Island Cutout & 3D Face Biometrics' },
    { id: 'fc_udc_4k', category: 'Camera', year: 2024, tier: 6, rarity: 'Epic', cost: 165, name: '32MP 4K60 Under-Display Cam', description: '400 PPI transparent cathode matrix hides the front lens completely under pixels.', unlocked: false, requires: ['fc_truedepth'], icon: 'user', bonus: { camera: 45, appeal: 26, cost: 36 }, labUnlocks: 'OS Lab: Invisible Under-Display Camera (UDC) Matrix' },
  ],
  battery: [
    { id: 'bat_1', category: 'Battery', year: 2000, tier: 1, rarity: 'Common', cost: 0, name: '900mAh Removable NiMH', description: 'Nickel-metal hydride pack with memory effect and barrel-jack charging.', unlocked: true, icon: 'battery', bonus: { battery: 16, cost: 6 }, labUnlocks: 'Charger Lab: 10W Silicon Brick Adapter (1 Port)' },
    { id: 'bat_bl5c', category: 'Battery', year: 2003, tier: 1, rarity: 'Common', cost: 15, name: '1020mAh BL-5C Li-Ion Pack', description: 'Iconic user-swappable lithium-ion cell with 300-hour standby.', unlocked: false, requires: ['bat_1'], icon: 'battery', bonus: { battery: 22, cost: 9 }, labUnlocks: 'Phone Studio: Ultra-Light BL-5C Cell Chemistry' },
    { id: 'bat_li_ion', category: 'Battery', year: 2006, tier: 2, rarity: 'Common', cost: 25, name: '1400mAh Removable Li-Ion', description: 'High-drain 3G lithium-ion chemistry with 5W Mini/Micro-USB charging.', unlocked: false, requires: ['bat_bl5c'], icon: 'battery', bonus: { battery: 28, cost: 12 }, labUnlocks: 'Charger & Gear Lab: 20W Output, Cube Housing & 6h Bud Battery' },
    { id: 'bat_lipo_unibody', category: 'Battery', year: 2012, tier: 3, rarity: 'Advanced', cost: 50, name: '2600mAh Sealed Li-Polymer', description: 'High-density pouch cell contoured to fit ultra-thin unibody enclosures.', unlocked: false, requires: ['bat_li_ion'], icon: 'battery-full', bonus: { battery: 45, appeal: 5, cost: 20 }, labUnlocks: 'Charger & Gear Lab: 30W Output, 2x USB Ports & 8h Bud Battery' },
    { id: 'bat_qc_qi', category: 'Battery', year: 2016, tier: 4, rarity: 'Rare', cost: 85, name: '3600mAh + 18W USB-PD & Qi', description: 'Fast USB-C Power Delivery paired with induction wireless charging coil.', unlocked: false, requires: ['bat_lipo_unibody'], icon: 'battery-charging', bonus: { battery: 64, appeal: 12, cost: 30 }, labUnlocks: 'Charger & Gear Lab: 45W USB-PD, Slim Chassis & Qi Wireless Case' },
    { id: 'bat_dual_65w', category: 'Battery', year: 2020, tier: 5, rarity: 'Epic', cost: 130, name: '4500mAh Dual-Cell 65W Warp', description: 'Series-connected twin cells split current in half for 30-minute full charges.', unlocked: false, requires: ['bat_qc_qi'], icon: 'zap', bonus: { battery: 82, appeal: 18, cost: 42 }, labUnlocks: 'Charger Lab: 65W Dual-Pump Output & 3x USB-C PD Ports' },
    { id: 'bat_5000_120w', category: 'Battery', year: 2022, tier: 5, rarity: 'Epic', cost: 170, name: '5000mAh + 120W GaN Pump', description: '98.5% efficiency dual charge pumps with 50W magnetic wireless charging.', unlocked: false, requires: ['bat_dual_65w'], icon: 'zap', bonus: { battery: 98, appeal: 24, cost: 54 }, labUnlocks: 'Charger Lab: Gallium Nitride (GaN) Semiconductor & 120W Output' },
    { id: 'bat_silicon_carbon', category: 'Battery', year: 2024, tier: 6, rarity: 'Legendary', cost: 230, name: '6000mAh Silicon-Carbon Anode', description: 'Nano-silicon carbon composite anode boosts volumetric energy density by 20%.', unlocked: false, requires: ['bat_5000_120w'], icon: 'battery-full', bonus: { battery: 128, appeal: 30, cost: 68 }, labUnlocks: 'Charger & Gear Lab: 180W PD 3.1, 4x Ports & 12h/48h Earbud Reserve' },
    { id: 'bat_solid_state', category: 'Battery', year: 2026, tier: 6, rarity: 'Legendary', cost: 300, name: '7500mAh Solid-State Cell', description: 'Non-flammable ceramic electrolyte with 2000-cycle zero-degradation lifespan.', unlocked: false, requires: ['bat_silicon_carbon'], icon: 'zap', bonus: { battery: 165, appeal: 38, cost: 85 }, labUnlocks: 'Charger Lab: 240W Ultra GaN III Matrix & Zero-Degradation Cells' },
  ],
  software: [
    { id: 'os_1', category: 'Software', year: 2000, tier: 1, rarity: 'Common', cost: 0, name: 'Monochrome RTOS + WAP 1.1', description: 'Menu-driven real-time firmware with T9 predictive SMS and Snake.', unlocked: true, icon: 'terminal', bonus: { perf: 8, appeal: 5, cost: 0 }, labUnlocks: 'OS Lab: RTOS Kernel (Max Depth 3/10, 2-Yr Support)' },
    { id: 'os_wap2', category: 'Software', year: 2002, tier: 1, rarity: 'Common', cost: 15, name: 'WAP 2.0 + Polyphonic MMS OS', description: 'Multimedia messaging stack with color bitmap UI and polyphonic MIDI.', unlocked: false, requires: ['os_1'], icon: 'layout', bonus: { perf: 12, appeal: 9, cost: 3 }, labUnlocks: 'OS Lab: MMS Stack (Max Depth 4/10, Smoothness 4/10)' },
    { id: 'os_symbian', category: 'Software', year: 2005, tier: 2, rarity: 'Common', cost: 25, name: 'Symbian S60 / J2ME Runtime', description: 'Preemptive multitasking OS supporting downloadable Java mobile apps.', unlocked: false, requires: ['os_wap2'], icon: 'layout', bonus: { perf: 16, appeal: 12, cost: 5 }, labUnlocks: 'OS Lab: Multitasking Kernel (5/10), 3-Yr Support & Partner Suite' },
    { id: 'os_touch_v1', category: 'Software', year: 2007, tier: 2, rarity: 'Advanced', cost: 45, name: 'Multi-Touch OS + WebKit Browser', description: 'Physics-based inertial scrolling, virtual keyboard, and desktop-class HTML.', unlocked: false, requires: ['os_symbian'], icon: 'smartphone', bonus: { perf: 26, appeal: 24, cost: 10 }, labUnlocks: 'OS Lab: Inertial Touch Compositor (6/10) & 4-Yr Support' },
    { id: 'os_app_store', category: 'Software', year: 2010, tier: 3, rarity: 'Advanced', cost: 75, name: 'Native App Store SDK & Push', description: 'Third-party developer ecosystem with background push notification daemon.', unlocked: false, requires: ['os_touch_v1'], icon: 'grid', bonus: { perf: 36, appeal: 38, cost: 15 }, labUnlocks: 'OS Lab: App Ecosystem (7/10), Cloud Services Fee & Ad Slots' },
    { id: 'os_64bit_flat', category: 'Software', year: 2014, tier: 4, rarity: 'Rare', cost: 105, name: '64-Bit Metal/Vulkan UI + Cloud', description: 'Hardware-accelerated flat design language with seamless cloud backup.', unlocked: false, requires: ['os_app_store'], icon: 'layout', bonus: { perf: 50, appeal: 46, battery: 8, cost: 20 }, labUnlocks: 'OS Lab: 64-Bit Kernel (8/10), Always-On Display (AOD) & 5-Yr Support' },
    { id: 'os_comp_photo', category: 'Software', year: 2017, tier: 4, rarity: 'Rare', cost: 135, name: 'HDR+ Computational ISP Pipeline', description: 'Zero-shutter-lag multi-frame burst stacking and astrophotography algorithms.', unlocked: false, requires: ['os_64bit_flat'], icon: 'camera', bonus: { camera: 26, appeal: 54, perf: 58, cost: 25 }, labUnlocks: 'OS Lab: Computational ISP (9/10 Depth & Smoothness) & 6-Yr Support' },
    { id: 'os_gesture_sandbox', category: 'Software', year: 2020, tier: 5, rarity: 'Epic', cost: 180, name: 'Fluid Gesture Nav & Secure Enclave', description: '120Hz spring physics, per-app permission sandboxing, and Dynamic Island UI.', unlocked: false, requires: ['os_comp_photo'], icon: 'shield', bonus: { perf: 75, appeal: 68, battery: 12, cost: 30 }, labUnlocks: 'OS Lab: Secure Enclave (10/10 Security & Smoothness), Dynamic Island & 7-Yr Support' },
    { id: 'os_ondevice_llm', category: 'Software', year: 2025, tier: 6, rarity: 'Legendary', cost: 250, name: 'On-Device Multimodal Neural OS', description: 'Quantized 7B parameter local LLM integrated into system-wide context & voice.', unlocked: false, requires: ['os_gesture_sandbox'], icon: 'bot', bonus: { perf: 98, appeal: 90, camera: 22, cost: 40 }, labUnlocks: 'OS Lab: 10/10 Feature Depth & System-Wide Multimodal Neural AI' },
  ],
  manufacturing: [
    { id: 'mfg_1', category: 'Manufacturing', year: 2000, tier: 1, rarity: 'Common', cost: 0, name: 'ABS Injection Plastic Shell', description: 'Two-piece snap-fit polycarbonate shell with removable rear cover.', unlocked: true, icon: 'factory', bonus: { appeal: 5, cost: 5 }, labUnlocks: 'Gear Lab: IPX2 Splash Seals' },
    { id: 'mfg_magnesium', category: 'Manufacturing', year: 2006, tier: 2, rarity: 'Common', cost: 30, name: 'Magnesium Midframe + Soft-Touch', description: 'Die-cast internal structural frame with high-grip satin polymer shell.', unlocked: false, requires: ['mfg_1'], icon: 'layers', bonus: { appeal: 14, cost: 10 }, labUnlocks: 'Gear Lab: IPX4 Sweat Resistance & Matte Finishes' },
    { id: 'mfg_glass_steel', category: 'Manufacturing', year: 2010, tier: 3, rarity: 'Advanced', cost: 65, name: 'Aluminosilicate Glass + Steel Band', description: 'Chemically strengthened dual-glass sandwich with CNC stainless antenna rail.', unlocked: false, requires: ['mfg_magnesium'], icon: 'smartphone', bonus: { appeal: 26, cost: 18 }, labUnlocks: 'Gear Lab: IPX5 Acoustic Mesh & Precision Hinge' },
    { id: 'mfg_anodized_alu', category: 'Manufacturing', year: 2015, tier: 4, rarity: 'Advanced', cost: 95, name: '6000-Series Anodized Unibody', description: 'Bead-blasted aluminum body with diamond-cut chamfered edges and nano-molded bands.', unlocked: false, requires: ['mfg_glass_steel'], icon: 'shield', bonus: { appeal: 36, cost: 22 }, labUnlocks: 'Gear Lab: IPX6 Gasket Sealing & Dot Form Factor' },
    { id: 'mfg_ip68_7000', category: 'Manufacturing', year: 2017, tier: 4, rarity: 'Rare', cost: 125, name: '7000-Aerospace Alloy + IP68 Seals', description: 'Submersible acoustic gaskets and bend-resistant structural aluminum.', unlocked: false, requires: ['mfg_anodized_alu'], icon: 'shield', bonus: { appeal: 46, cost: 28 }, labUnlocks: 'Gear Lab: IPX7 Submersible Earbud Rating' },
    { id: 'mfg_ceramic_ag', category: 'Manufacturing', year: 2020, tier: 5, rarity: 'Epic', cost: 175, name: 'Nanocrystal Ceramic + AG Matte', description: '4x drop resistance with etched anti-glare satin rear glass texture.', unlocked: false, requires: ['mfg_ip68_7000'], icon: 'layers', bonus: { appeal: 60, cost: 34 }, labUnlocks: 'Gear Lab: IPX8 Waterproofing & Ceramic Acoustic Chambers' },
    { id: 'mfg_grade5_ti', category: 'Manufacturing', year: 2024, tier: 6, rarity: 'Legendary', cost: 240, name: 'Grade-5 Brushed Titanium Chassis', description: 'Solid-state diffusion bonded titanium rail with 100% recycled aluminum core.', unlocked: false, requires: ['mfg_ceramic_ag'], icon: 'factory', bonus: { appeal: 78, perf: 10, cost: 42 }, labUnlocks: 'Component Lab: -8% Unit BOM Cost Across All Divisions' },
  ],
  buttons: [
    { id: 'btn_membrane', category: 'Buttons', year: 2000, tier: 1, rarity: 'Common', cost: 0, name: 'Elastomer Tactile Membrane', description: 'Conductive carbon pills under moulded rubber dome side rockers.', unlocked: true, icon: 'smartphone', bonus: { appeal: 4, cost: 2 }, labUnlocks: 'Phone Studio: Standard Rocker & Flush Micro-Keys' },
    { id: 'btn_nav_joy', category: 'Buttons', year: 2002, tier: 1, rarity: 'Common', cost: 15, name: '5-Way Joystick & Jog-Dial', description: 'Precision metal-dome directional actuation and side ratcheting Jog-Dial wheel.', unlocked: false, requires: ['btn_membrane'], icon: 'smartphone', bonus: { appeal: 8, perf: 3, cost: 4 }, labUnlocks: 'Phone Studio: 3-Way Thumb Jog-Dial & 5-Way Joystick' },
    { id: 'btn_tactile_dome', category: 'Buttons', year: 2006, tier: 2, rarity: 'Common', cost: 25, name: '2-Stage Shutter & Media Keys', description: 'Dual-detent mechanical camera shutter and illuminated Walkman media buttons.', unlocked: false, requires: ['btn_nav_joy'], icon: 'camera', bonus: { appeal: 12, camera: 8, cost: 5 }, labUnlocks: 'Phone Studio: 2-Stage Camera Shutter & Play/Skip Media Keys' },
    { id: 'btn_alert_slider', category: 'Buttons', year: 2010, tier: 3, rarity: 'Advanced', cost: 50, name: 'Knurled Slider & Optical Pad', description: 'Precision CNC-machined 3-pos mute slider and infrared optical finger trackpad.', unlocked: false, requires: ['btn_tactile_dome'], icon: 'layers', bonus: { appeal: 17, perf: 5, cost: 8 }, labUnlocks: 'Phone Studio: Knurled Alert Slider, Contrast Accent & Optical Trackpad' },
    { id: 'btn_side_fp', category: 'Buttons', year: 2015, tier: 4, rarity: 'Rare', cost: 85, name: 'Sapphire Biometric & Rear Key', description: 'Sub-second capacitive fingerprint power switch and ergonomic rear index cluster.', unlocked: false, requires: ['btn_alert_slider'], icon: 'shield', bonus: { appeal: 24, perf: 8, cost: 12 }, labUnlocks: 'Phone Studio: Sapphire Touch-ID Power & Rear-Mounted Index Keys' },
    { id: 'btn_squeeze_frame', category: 'Buttons', year: 2017, tier: 4, rarity: 'Rare', cost: 95, name: 'Active-Edge Piezo Squeeze Rail', description: 'Strain-gauge sensors embedded in lower aluminum frame detect grip force.', unlocked: false, requires: ['btn_side_fp'], icon: 'activity', bonus: { appeal: 26, perf: 9, camera: 5, cost: 14 }, labUnlocks: 'Phone Studio: Active-Edge Piezo Frame Squeeze' },
    { id: 'btn_triggers', category: 'Buttons', year: 2020, tier: 5, rarity: 'Epic', cost: 135, name: 'Maglev Triggers, AirZones & Crown', description: 'Retractable magnetic gaming shoulder keys, ultrasonic AirTriggers, and rotary crown.', unlocked: false, requires: ['btn_squeeze_frame'], icon: 'zap', bonus: { appeal: 34, perf: 18, cost: 18 }, labUnlocks: 'Phone Studio: Digital Rotary Crown, Maglev Triggers & Ultrasonic AirTriggers' },
    { id: 'btn_solid_capture', category: 'Buttons', year: 2024, tier: 6, rarity: 'Legendary', cost: 200, name: 'Solid-State Haptic + Capture Bar', description: 'Strain-gauge sapphire crystal camera control bar, piezo strips, and Neural AI PTT key.', unlocked: false, requires: ['btn_triggers'], icon: 'activity', bonus: { appeal: 46, camera: 18, perf: 16, cost: 24 }, labUnlocks: 'Phone Studio: Solid-State Piezo Strips, Sapphire Capture Bar & Neural AI Key' },
  ],
  connectivity: [
    { id: 'net_2g', category: 'Connectivity', year: 2000, tier: 1, rarity: 'Common', cost: 0, name: '2G GSM / GPRS Tri-Band', description: 'Digital voice & 56kbps packet data with internal PIFA antenna.', unlocked: true, icon: 'wifi', bonus: { perf: 4, appeal: 2 }, labUnlocks: 'Gear Lab: Bluetooth 1.2 Radio (180ms Latency)' },
    { id: 'net_3g', category: 'Connectivity', year: 2006, tier: 2, rarity: 'Common', cost: 30, name: '3G HSDPA + Wi-Fi 802.11g + GPS', description: '3.6Mbps mobile broadband with Assisted-GPS turn-by-turn navigation.', unlocked: false, requires: ['net_2g'], icon: 'wifi', bonus: { perf: 10, appeal: 8 }, labUnlocks: 'Gear Lab: Bluetooth 2.1 + EDR Radio (140ms Latency)' },
    { id: 'net_4g_nfc', category: 'Connectivity', year: 2012, tier: 3, rarity: 'Advanced', cost: 65, name: '4G LTE Cat.4 + Contactless NFC', description: '150Mbps LTE carrier aggregation and secure element tap-to-pay.', unlocked: false, requires: ['net_3g'], icon: 'wifi', bonus: { perf: 18, appeal: 15 }, labUnlocks: 'Gear Lab: Bluetooth 4.0 LE Low-Energy Radio (100ms Latency)' },
    { id: 'net_gigabit_lte', category: 'Connectivity', year: 2016, tier: 4, rarity: 'Rare', cost: 95, name: '4x4 MIMO Gigabit LTE + BT 5.0', description: 'Licensed Assisted Access (LAA) 1Gbps modem with dual-audio Bluetooth 5.0.', unlocked: false, requires: ['net_4g_nfc'], icon: 'wifi', bonus: { perf: 24, appeal: 19 }, labUnlocks: 'Gear Lab: Bluetooth 5.0 & Dual-Device Multipoint Toggle' },
    { id: 'net_5g_uwb', category: 'Connectivity', year: 2020, tier: 5, rarity: 'Epic', cost: 140, name: '5G Sub-6/mmWave + Ultra-Wideband', description: 'Multi-gigabit 5G modem with centimeter-accurate spatial UWB ranging.', unlocked: false, requires: ['net_gigabit_lte'], icon: 'wifi', bonus: { perf: 32, appeal: 26 }, labUnlocks: 'Gear Lab: Bluetooth 5.3 + UWB Precision Case Finding (50ms Latency)' },
    { id: 'net_sat_wifi7', category: 'Connectivity', year: 2024, tier: 6, rarity: 'Legendary', cost: 200, name: 'Direct-to-Cell Satellite SOS + Wi-Fi 7', description: 'Off-grid LEO satellite messaging & 320MHz Multi-Link Wi-Fi 7.', unlocked: false, requires: ['net_5g_uwb'], icon: 'satellite', bonus: { perf: 42, appeal: 38 }, labUnlocks: 'Gear Lab: Bluetooth 5.4 Lossless XPAN Radio (24ms Latency)' },
  ],
  audio: [
    { id: 'aud_mono', category: 'Audio', year: 2000, tier: 1, rarity: 'Common', cost: 0, name: 'Piezo Buzzer & 3.5mm Wired Buds', description: '16-channel MIDI ringtone synthesizer and 3.5mm stereo wired earphones.', unlocked: true, icon: 'speaker', bonus: { appeal: 2 }, labUnlocks: 'Gear Lab: 3.5mm Wired Stereo Earphones (8–10mm Driver, 16Ω)' },
    { id: 'aud_dac', category: 'Audio', year: 2007, tier: 2, rarity: 'Common', cost: 25, name: '3.5mm Wolfson Hi-Fi DAC & Cans', description: 'Dedicated 24-bit audiophile headphone amplifier unlocking Over-Ear Studio Headphones.', unlocked: false, requires: ['aud_mono'], icon: 'headphones', bonus: { appeal: 10 }, labUnlocks: 'Gear Lab: 3.5mm Over-Ear Wired Studio Headphones (40mm Driver, OFC Cable, 15dB Isolation)' },
    { id: 'aud_dual_front', category: 'Audio', year: 2012, tier: 3, rarity: 'Advanced', cost: 50, name: 'BoomSound Stereo & BT Neckband', description: 'Dual front acoustic chambers and aptX wireless neckband architecture.', unlocked: false, requires: ['aud_dac'], icon: 'speaker', bonus: { appeal: 16 }, labUnlocks: 'Gear Lab: Wireless BT Neckband, 45mm Studio Headphones, APTX & 25dB ANC' },
    { id: 'aud_stereo', category: 'Audio', year: 2016, tier: 4, rarity: 'Rare', cost: 80, name: 'True Wireless (TWS) & USB-C DAC', description: 'Dual-earbud True Wireless charging case ecosystem and USB-C digital audio.', unlocked: false, requires: ['aud_dual_front'], icon: 'speaker', bonus: { appeal: 24, perf: 5 }, labUnlocks: 'Gear Lab: True Wireless Stem/Dot Buds w/ Case, USB-C DAC IEMs & 35dB ANC' },
    { id: 'aud_spatial', category: 'Audio', year: 2021, tier: 5, rarity: 'Epic', cost: 125, name: 'Dolby Atmos Spatial + Lossless BT', description: 'Head-tracked 3D binaural rendering with aptX Lossless / LDAC high-bitrate radio.', unlocked: false, requires: ['aud_stereo'], icon: 'music', bonus: { appeal: 32, perf: 8 }, labUnlocks: 'Gear Lab: 13mm TWS / 48mm Studio Cans, LDAC Lossless, Spatial 3D & 40dB ANC' },
    { id: 'aud_piezo_glass', category: 'Audio', year: 2025, tier: 6, rarity: 'Legendary', cost: 180, name: 'Planar Magnetic & 4-Mic Studio ANC', description: 'Ultra-low distortion planar ribbons and 45dB adaptive studio noise cancellation.', unlocked: false, requires: ['aud_spatial'], icon: 'music', bonus: { appeal: 44, perf: 12 }, labUnlocks: 'Gear Lab: 14mm Planar TWS / 50mm Planar Studio Headphones & 45dB ANC' },
  ],
};

// ============================================================================
// 12 WIRED EARPHONE & IEM ARCHITECTURES (ERAS I–VI)
// ============================================================================
export interface WiredEarphoneSpec {
  id: string;
  era: number;
  year: number;
  name: string;
  style:
    | 'mono_lapel'
    | 'foam_flathead'
    | 'walkman_canal'
    | 'white_click'
    | 'flat_ribbon'
    | 'contoured_pod'
    | 'kevlar_dual'
    | 'usbc_anc'
    | 'resin_stage'
    | 'planar_ti'
    | 'usbc_dsp'
    | 'tribrid_est';
  connector: '3.5mm' | 'usb_c';
  driverMm: number;
  impedance: number;
  cost: number;
  appeal: number;
  defaultColor: string;
  description: string;
}

export const WIRED_EARPHONE_MODELS: WiredEarphoneSpec[] = [
  {
    id: 'we_1_mono_handsfree',
    era: 1,
    year: 2000,
    name: 'HDC-5 Mono Hands-Free Bud',
    style: 'mono_lapel',
    connector: '3.5mm',
    driverMm: 8,
    impedance: 16,
    cost: 3,
    appeal: 4,
    defaultColor: '#18181b',
    description: 'Single-ear voice earpiece with shirt-collar lapel microphone button.',
  },
  {
    id: 'we_2_foam_flathead',
    era: 1,
    year: 2002,
    name: 'MDR-E888 Foam Flat-Head Buds',
    style: 'foam_flathead',
    connector: '3.5mm',
    driverMm: 15,
    impedance: 16,
    cost: 5,
    appeal: 7,
    defaultColor: '#18181b',
    description: 'Open-air 15mm dynamic flat-head earbuds with acoustic sponge foam cushions.',
  },
  {
    id: 'we_3_walkman_bass_iem',
    era: 2,
    year: 2005,
    name: 'HPM-70 Deep-Bass Canal IEMs',
    style: 'walkman_canal',
    connector: '3.5mm',
    driverMm: 9,
    impedance: 16,
    cost: 7,
    appeal: 11,
    defaultColor: '#18181b',
    description: 'Sealed silicone ear-canal buds with asymmetric neck-chain cord & bass duct.',
  },
  {
    id: 'we_4_iconic_white_remote',
    era: 2,
    year: 2007,
    name: 'MA663 Iconic White Click-Buds',
    style: 'white_click',
    connector: '3.5mm',
    driverMm: 10,
    impedance: 32,
    cost: 9,
    appeal: 14,
    defaultColor: '#f8fafc',
    description: 'High-gloss white polycarbonate buds with pinch-click inline mic capsule.',
  },
  {
    id: 'we_5_flat_tanglefree_red',
    era: 3,
    year: 2010,
    name: 'Tour Flat-Ribbon Crimson IEMs',
    style: 'flat_ribbon',
    connector: '3.5mm',
    driverMm: 11,
    impedance: 32,
    cost: 12,
    appeal: 18,
    defaultColor: '#e11d48',
    description: 'Tangle-free flat crimson ribbon cable with CNC machined metal bass housings.',
  },
  {
    id: 'we_6_contoured_earpods',
    era: 3,
    year: 2012,
    name: 'EarPod Acoustic-Vent Geometry',
    style: 'contoured_pod',
    connector: '3.5mm',
    driverMm: 11,
    impedance: 32,
    cost: 11,
    appeal: 19,
    defaultColor: '#f8fafc',
    description: 'Directional ear-concha geometry with dual bass tuning vents and 3-button remote.',
  },
  {
    id: 'we_7_kevlar_quad_iem',
    era: 4,
    year: 2015,
    name: 'Piston Pro Kevlar Hybrid IEMs',
    style: 'kevlar_dual',
    connector: '3.5mm',
    driverMm: 12,
    impedance: 32,
    cost: 15,
    appeal: 22,
    defaultColor: '#eab308',
    description: 'Coaxial dynamic + balanced armature driver with braided Kevlar fiber jacket.',
  },
  {
    id: 'we_8_usbc_active_anc',
    era: 4,
    year: 2017,
    name: 'USonic USB-C Active ANC Buds',
    style: 'usbc_anc',
    connector: 'usb_c',
    driverMm: 12,
    impedance: 32,
    cost: 18,
    appeal: 25,
    defaultColor: '#18181b',
    description: 'Direct USB-C digital audio with acoustic ear-canal sonar & active noise cancelling.',
  },
  {
    id: 'we_9_mmcx_acrylic_stage',
    era: 5,
    year: 2020,
    name: 'Andromeda 5-BA Stage Monitors',
    style: 'resin_stage',
    connector: '3.5mm',
    driverMm: 13,
    impedance: 64,
    cost: 26,
    appeal: 30,
    defaultColor: '#2563eb',
    description: 'Custom-molded translucent acrylic shell with 5 balanced armatures & MMCX ear-hooks.',
  },
  {
    id: 'we_10_planar_magnetic_iem',
    era: 5,
    year: 2022,
    name: 'Timeless 14.2mm Planar IEMs',
    style: 'planar_ti',
    connector: '3.5mm',
    driverMm: 14,
    impedance: 80,
    cost: 30,
    appeal: 33,
    defaultColor: '#18181b',
    description: 'Circular CNC faceplates housing a double-sided N52 planar magnetic array.',
  },
  {
    id: 'we_11_usbc_lossless_dsp',
    era: 6,
    year: 2024,
    name: 'Zero-DSP USB-C 32-Bit IEMs',
    style: 'usbc_dsp',
    connector: 'usb_c',
    driverMm: 13,
    impedance: 64,
    cost: 24,
    appeal: 32,
    defaultColor: '#f8fafc',
    description: 'Hardware 32-bit/384kHz DAC + parametric DSP chip integrated into the USB-C plug.',
  },
  {
    id: 'we_12_electrostatic_tribrid',
    era: 6,
    year: 2025,
    name: 'Odin Tribrid Electrostatic IEM',
    style: 'tribrid_est',
    connector: 'usb_c',
    driverMm: 14,
    impedance: 120,
    cost: 38,
    appeal: 39,
    defaultColor: '#7c3aed',
    description: 'Dual electrostatic + bone-conduction + subwoofer drivers with 8-core silver Litz.',
  },
];

// ============================================================================
// 12 WIRELESS AIRBUDS & TWS ARCHITECTURES (ERAS II–VI)
// ============================================================================
export interface WirelessAirbudSpec {
  id: string;
  era: number;
  year: number;
  name: string;
  style:
    | 'bt_earhook'
    | 'neck_collar'
    | 'sport_wing'
    | 'long_stem'
    | 'touch_dots'
    | 'anc_pro_stem'
    | 'kidney_bean'
    | 'cyber_clear'
    | 'rgb_gaming'
    | 'coaxial_ldac'
    | 'open_cuff'
    | 'oled_case_anc';
  driverMm: number;
  ancDb: number;
  batteryHrs: number;
  caseHrs: number;
  codec: 'SBC' | 'AAC' | 'APTX' | 'LDAC';
  cost: number;
  appeal: number;
  defaultColor: string;
  description: string;
}

export const WIRELESS_AIRBUD_MODELS: WirelessAirbudSpec[] = [
  {
    id: 'wb_1_bt_mono_earhook',
    era: 2,
    year: 2005,
    name: 'H700 Bluetooth Flip-Boom Hook',
    style: 'bt_earhook',
    driverMm: 9,
    ancDb: 0,
    batteryHrs: 5,
    caseHrs: 12,
    codec: 'SBC',
    cost: 10,
    appeal: 10,
    defaultColor: '#18181b',
    description: 'Executive Bluetooth 2.0 ear-hook headset with folding metallic microphone boom.',
  },
  {
    id: 'wb_2_retractable_collar',
    era: 3,
    year: 2011,
    name: 'Tone Pro Retractable Neckband',
    style: 'neck_collar',
    driverMm: 10,
    ancDb: 15,
    batteryHrs: 8,
    caseHrs: 18,
    codec: 'AAC',
    cost: 14,
    appeal: 15,
    defaultColor: '#18181b',
    description: 'Ergonomic memory-alloy collar with vibrating call alert & retractable buds.',
  },
  {
    id: 'wb_3_sport_fin_tether',
    era: 3,
    year: 2013,
    name: 'Jaybird X-Fin Sweatproof Wireless',
    style: 'sport_wing',
    driverMm: 10,
    ancDb: 15,
    batteryHrs: 7,
    caseHrs: 18,
    codec: 'APTX',
    cost: 16,
    appeal: 17,
    defaultColor: '#e11d48',
    description: 'Locked silicone sport ear-fins with micro-charging cradle & aptX radio.',
  },
  {
    id: 'wb_4_classic_long_stem',
    era: 4,
    year: 2016,
    name: 'AirPod Gen-1 Long-Stem Optical',
    style: 'long_stem',
    driverMm: 11,
    ancDb: 0,
    batteryHrs: 5,
    caseHrs: 24,
    codec: 'AAC',
    cost: 22,
    appeal: 25,
    defaultColor: '#f8fafc',
    description: 'Iconic long-stem open-fit wireless buds with magnetic dental-floss charging case.',
  },
  {
    id: 'wb_5_isolation_touch_dots',
    era: 4,
    year: 2017,
    name: 'IconX Stemless Touch-Ring Dots',
    style: 'touch_dots',
    driverMm: 11,
    ancDb: 20,
    batteryHrs: 6,
    caseHrs: 24,
    codec: 'AAC',
    cost: 24,
    appeal: 24,
    defaultColor: '#18181b',
    description: 'Flush in-ear capacitive touch spheres with compact pill charging capsule.',
  },
  {
    id: 'wb_6_angled_anc_pro_stem',
    era: 5,
    year: 2019,
    name: 'AirPod Pro Force-Stem 35dB ANC',
    style: 'anc_pro_stem',
    driverMm: 11,
    ancDb: 35,
    batteryHrs: 7,
    caseHrs: 30,
    codec: 'AAC',
    cost: 29,
    appeal: 32,
    defaultColor: '#f8fafc',
    description: 'Short angled stems with force-squeeze sensors, silicone seal & spatial transparency.',
  },
  {
    id: 'wb_7_ergo_kidney_beans',
    era: 5,
    year: 2020,
    name: 'Galaxy Live Metallic Kidney Beans',
    style: 'kidney_bean',
    driverMm: 12,
    ancDb: 25,
    batteryHrs: 8,
    caseHrs: 28,
    codec: 'AAC',
    cost: 26,
    appeal: 28,
    defaultColor: '#eab308',
    description: 'Tip-less ergonomic bean silhouette resting flush inside the outer ear concha.',
  },
  {
    id: 'wb_8_transparent_cyber_pods',
    era: 5,
    year: 2022,
    name: 'Ear (2) Transparent Skeleton Pods',
    style: 'cyber_clear',
    driverMm: 12,
    ancDb: 40,
    batteryHrs: 8,
    caseHrs: 36,
    codec: 'LDAC',
    cost: 28,
    appeal: 34,
    defaultColor: '#f8fafc',
    description: 'Crystal-clear stem and dimpled square case exposing circuit boards and magnets.',
  },
  {
    id: 'wb_9_lowlatency_rgb_gaming',
    era: 5,
    year: 2022,
    name: 'Hammerhead 2.4GHz RGB Gaming Buds',
    style: 'rgb_gaming',
    driverMm: 12,
    ancDb: 35,
    batteryHrs: 7,
    caseHrs: 32,
    codec: 'APTX',
    cost: 30,
    appeal: 30,
    defaultColor: '#18181b',
    description: 'Angular stealth buds with neon LED glyphs & 15ms USB-C HyperSpeed dongle.',
  },
  {
    id: 'wb_10_coaxial_ldac_studio',
    era: 6,
    year: 2023,
    name: 'WF-1000XM5 Foam-Tip LDAC Studio',
    style: 'coaxial_ldac',
    driverMm: 13,
    ancDb: 45,
    batteryHrs: 10,
    caseHrs: 36,
    codec: 'LDAC',
    cost: 35,
    appeal: 37,
    defaultColor: '#18181b',
    description: 'Dual-processor 45dB studio noise cancelling with polyurethane memory-foam tips.',
  },
  {
    id: 'wb_11_open_ear_air_cuff',
    era: 6,
    year: 2024,
    name: 'FreeClip Ti-Wire Open-Ear Cuffs',
    style: 'open_cuff',
    driverMm: 11,
    ancDb: 15,
    batteryHrs: 9,
    caseHrs: 38,
    codec: 'LDAC',
    cost: 32,
    appeal: 35,
    defaultColor: '#7c3aed',
    description: 'Zero-pressure nickel-titanium C-bridge acoustic clip that leaves the ear canal open.',
  },
  {
    id: 'wb_12_smartscreen_neural_anc',
    era: 6,
    year: 2025,
    name: 'Tour Pro 3 OLED-Screen Case Pods',
    style: 'oled_case_anc',
    driverMm: 14,
    ancDb: 45,
    batteryHrs: 12,
    caseHrs: 48,
    codec: 'LDAC',
    cost: 42,
    appeal: 42,
    defaultColor: '#18181b',
    description: 'Interactive 1.5" AMOLED touchscreen charging case with lossless Auracast transmitter.',
  },
];

// Historical Wafer Lithography Nodes for Component Lab CPU Foundry
export const CPU_LITHO_NODES = [
  { nm: 180, reqTech: 'cpu_1', era: 1, label: '180nm CMOS', maxCores: 1, maxSpeed: 0.4, maxGpu: 1, maxNpu: 0, maxRoyalty: 20 },
  { nm: 90, reqTech: 'cpu_90nm', era: 2, label: '90nm Strained-Si', maxCores: 2, maxSpeed: 1.0, maxGpu: 1, maxNpu: 0, maxRoyalty: 35 },
  { nm: 45, reqTech: 'cpu_45nm', era: 3, label: '45nm High-K', maxCores: 2, maxSpeed: 1.5, maxGpu: 2, maxNpu: 0, maxRoyalty: 45 },
  { nm: 28, reqTech: 'cpu_28nm', era: 3, label: '28nm HKMG', maxCores: 4, maxSpeed: 2.3, maxGpu: 2, maxNpu: 0, maxRoyalty: 55 },
  { nm: 14, reqTech: 'cpu_14nm', era: 4, label: '14nm 3D FinFET', maxCores: 8, maxSpeed: 2.8, maxGpu: 3, maxNpu: 0, maxRoyalty: 70 },
  { nm: 7, reqTech: 'cpu_7nm', era: 4, label: '7nm DUV', maxCores: 8, maxSpeed: 3.2, maxGpu: 3, maxNpu: 16, maxRoyalty: 85 },
  { nm: 5, reqTech: 'cpu_5nm', era: 5, label: '5nm EUV', maxCores: 12, maxSpeed: 3.8, maxGpu: 4, maxNpu: 32, maxRoyalty: 100 },
  { nm: 3, reqTech: 'cpu_3nm', era: 6, label: '3nm GAA', maxCores: 16, maxSpeed: 4.4, maxGpu: 5, maxNpu: 48, maxRoyalty: 110 },
  { nm: 2, reqTech: 'cpu_2nm', era: 6, label: '2nm RibbonFET', maxCores: 16, maxSpeed: 5.0, maxGpu: 5, maxNpu: 64, maxRoyalty: 120 },
];

// Master R&D -> Component Lab Capability Resolver
export function deriveLabCapabilities(unlockedTech: string[] = []) {
  const has = (id: string) => unlockedTech.includes(id);

  // 1. CPU Lab Capabilities
  const unlockedLithoNodes = CPU_LITHO_NODES.filter((n) => has(n.reqTech));
  const bestLitho = unlockedLithoNodes[unlockedLithoNodes.length - 1] || CPU_LITHO_NODES[0];
  const nextLitho = CPU_LITHO_NODES.find((n) => !has(n.reqTech)) || null;
  const hasVaporChamber = has('cpu_cooling');
  const hasCryoMatrix = has('cpu_cryo');

  // 2. OS Lab Capabilities
  const swOrder = [
    { id: 'os_1', maxFeat: 3, maxSec: 3, maxSmooth: 3, maxSupport: 2, maxFee: 0, maxAds: 0 },
    { id: 'os_wap2', maxFeat: 4, maxSec: 4, maxSmooth: 4, maxSupport: 2, maxFee: 0, maxAds: 1 },
    { id: 'os_symbian', maxFeat: 5, maxSec: 5, maxSmooth: 5, maxSupport: 3, maxFee: 0.99, maxAds: 2 },
    { id: 'os_touch_v1', maxFeat: 6, maxSec: 6, maxSmooth: 6, maxSupport: 4, maxFee: 1.99, maxAds: 3 },
    { id: 'os_app_store', maxFeat: 7, maxSec: 7, maxSmooth: 7, maxSupport: 5, maxFee: 3.99, maxAds: 4 },
    { id: 'os_64bit_flat', maxFeat: 8, maxSec: 8, maxSmooth: 8, maxSupport: 5, maxFee: 5.99, maxAds: 5 },
    { id: 'os_comp_photo', maxFeat: 9, maxSec: 8, maxSmooth: 9, maxSupport: 6, maxFee: 7.99, maxAds: 5 },
    { id: 'os_gesture_sandbox', maxFeat: 9, maxSec: 10, maxSmooth: 10, maxSupport: 7, maxFee: 8.99, maxAds: 5 },
    { id: 'os_ondevice_llm', maxFeat: 10, maxSec: 10, maxSmooth: 10, maxSupport: 7, maxFee: 9.99, maxAds: 5 },
  ];
  const unlockedSw = swOrder.filter((s) => has(s.id));
  const bestSw = unlockedSw[unlockedSw.length - 1] || swOrder[0];
  const nextSwId = swOrder.find((s) => !has(s.id))?.id || null;

  const canAOD = has('os_64bit_flat') || has('disp_qhd_edge');
  const canAI = has('cpu_7nm') || has('os_ondevice_llm');
  const canBloatware = has('os_symbian');
  const notchOptions: { id: string; label: string; unlocked: boolean; reqLabel: string }[] = [
    { id: 'classic_bezel', label: 'Classic Bezel', unlocked: true, reqLabel: 'Era I Baseline' },
    { id: 'notch_wide', label: 'Wide Notch', unlocked: has('fc_hd') || has('disp_retina'), reqLabel: '720p Cam / Retina' },
    { id: 'hole_punch', label: 'Hole Punch', unlocked: has('fc_8mp') || has('disp_qhd_edge'), reqLabel: '8MP Front / Curved OLED' },
    { id: 'dynamic_island', label: 'Dynamic Island', unlocked: has('fc_truedepth') || has('os_gesture_sandbox'), reqLabel: '3D IR Cam / Gesture OS' },
    { id: 'under_display', label: 'Under Display', unlocked: has('fc_udc_4k'), reqLabel: '32MP Under-Display Cam' },
  ];

  // 3. Audio Gear Capabilities
  const audOrder = [
    { id: 'aud_mono', maxDriver: 10, maxCanDriver: 32, maxAnc: 0, maxImpedance: 32, codecs: ['SBC'] },
    { id: 'aud_dac', maxDriver: 11, maxCanDriver: 40, maxAnc: 15, maxImpedance: 64, codecs: ['SBC', 'AAC'] },
    { id: 'aud_dual_front', maxDriver: 12, maxCanDriver: 45, maxAnc: 25, maxImpedance: 80, codecs: ['SBC', 'AAC', 'APTX'] },
    { id: 'aud_stereo', maxDriver: 12, maxCanDriver: 45, maxAnc: 35, maxImpedance: 120, codecs: ['SBC', 'AAC', 'APTX'] },
    { id: 'aud_spatial', maxDriver: 13, maxCanDriver: 48, maxAnc: 40, maxImpedance: 150, codecs: ['SBC', 'AAC', 'APTX', 'LDAC'] },
    { id: 'aud_piezo_glass', maxDriver: 14, maxCanDriver: 50, maxAnc: 45, maxImpedance: 300, codecs: ['SBC', 'AAC', 'APTX', 'LDAC'] },
  ];
  const unlockedAud = audOrder.filter((a) => has(a.id));
  const bestAud = unlockedAud[unlockedAud.length - 1] || audOrder[0];
  const nextAudId = audOrder.find((a) => !has(a.id))?.id || null;

  const audioCategories = [
    {
      id: 'wired_earphones' as const,
      label: 'Wired Earphones (12 Models)',
      shortLabel: 'Wired Earphones',
      era: 1,
      unlocked: true,
      reqLabel: 'Era I Baseline',
      isWireless: false,
      isOverEar: false,
      connector: '3.5mm' as const,
    },
    {
      id: 'tws_stem' as const,
      label: 'Wireless Airbuds (12 Models)',
      shortLabel: 'Wireless Airbuds',
      era: 2,
      unlocked: has('aud_dac') || has('net_3g') || has('aud_stereo'),
      reqLabel: 'Bluetooth / Hi-Fi Audio (Era II+)',
      isWireless: true,
      isOverEar: false,
      connector: 'wireless' as const,
    },
    {
      id: 'wired_headphones' as const,
      label: 'Over-Ear Studio Cans',
      shortLabel: 'Studio Cans',
      era: 2,
      unlocked: has('aud_dac'),
      reqLabel: 'Wolfson Hi-Fi DAC (Era II)',
      isWireless: false,
      isOverEar: true,
      connector: '3.5mm' as const,
    },
    {
      id: 'bt_neckband' as const,
      label: 'Wireless BT Neckband',
      shortLabel: 'BT Neckband',
      era: 3,
      unlocked: has('aud_dual_front') || has('net_4g_nfc'),
      reqLabel: 'BoomSound / BT 4.0 (Era III)',
      isWireless: true,
      isOverEar: false,
      connector: 'wireless' as const,
    },
    {
      id: 'usb_c_wired' as const,
      label: 'USB-C Digital DAC IEMs',
      shortLabel: 'USB-C IEMs',
      era: 4,
      unlocked: has('aud_stereo') || has('bat_qc_qi'),
      reqLabel: 'USB-C PD / TWS Audio (Era IV)',
      isWireless: false,
      isOverEar: false,
      connector: 'usb_c' as const,
    },
    {
      id: 'tws_dot' as const,
      label: 'TWS In-Ear Dot + Case',
      shortLabel: 'TWS Dot',
      era: 4,
      unlocked: has('aud_stereo') && has('mfg_anodized_alu'),
      reqLabel: 'TWS Audio + Anodized Unibody (Era IV)',
      isWireless: true,
      isOverEar: false,
      connector: 'wireless' as const,
    },
  ];

  const btGen = has('net_sat_wifi7')
    ? { ver: '5.4', latency: 24 }
    : has('net_5g_uwb')
    ? { ver: '5.3', latency: 50 }
    : has('net_gigabit_lte')
    ? { ver: '5.0', latency: 75 }
    : has('net_4g_nfc')
    ? { ver: '4.0 LE', latency: 100 }
    : has('net_3g')
    ? { ver: '2.1 EDR', latency: 140 }
    : { ver: '1.2', latency: 180 };

  const maxBudsHours = has('bat_silicon_carbon')
    ? 12
    : has('bat_dual_65w')
    ? 10
    : has('bat_qc_qi')
    ? 9
    : has('bat_lipo_unibody')
    ? 8
    : has('bat_li_ion')
    ? 6
    : 4;

  const maxCaseHours = has('bat_silicon_carbon')
    ? 48
    : has('bat_dual_65w')
    ? 40
    : has('bat_qc_qi')
    ? 32
    : has('bat_lipo_unibody')
    ? 24
    : has('bat_li_ion')
    ? 18
    : 12;

  const maxIpRating = has('mfg_ceramic_ag')
    ? 8
    : has('mfg_ip68_7000')
    ? 7
    : has('mfg_anodized_alu')
    ? 6
    : has('mfg_glass_steel')
    ? 5
    : has('mfg_magnesium')
    ? 4
    : 2;

  // 4. Charger Lab Capabilities
  const chgOrder = [
    { id: 'bat_1', maxWattage: 10, maxPorts: 1, canGan: false, forms: ['brick'], maxPrice: 39 },
    { id: 'bat_li_ion', maxWattage: 20, maxPorts: 1, canGan: false, forms: ['brick', 'cube'], maxPrice: 49 },
    { id: 'bat_lipo_unibody', maxWattage: 30, maxPorts: 2, canGan: false, forms: ['brick', 'cube'], maxPrice: 69 },
    { id: 'bat_qc_qi', maxWattage: 45, maxPorts: 2, canGan: false, forms: ['brick', 'cube', 'slim'], maxPrice: 89 },
    { id: 'bat_dual_65w', maxWattage: 65, maxPorts: 3, canGan: false, forms: ['brick', 'cube', 'slim'], maxPrice: 119 },
    { id: 'bat_5000_120w', maxWattage: 120, maxPorts: 3, canGan: true, forms: ['brick', 'cube', 'slim'], maxPrice: 149 },
    { id: 'bat_silicon_carbon', maxWattage: 180, maxPorts: 4, canGan: true, forms: ['brick', 'cube', 'slim'], maxPrice: 179 },
    { id: 'bat_solid_state', maxWattage: 240, maxPorts: 4, canGan: true, forms: ['brick', 'cube', 'slim'], maxPrice: 199 },
  ];
  const unlockedChg = chgOrder.filter((c) => has(c.id));
  const bestChg = unlockedChg[unlockedChg.length - 1] || chgOrder[0];
  const nextChgId = chgOrder.find((c) => !has(c.id))?.id || null;

  const hasTitaniumDiscount = has('mfg_grade5_ti');

  return {
    cpu: {
      bestLitho,
      nextLitho,
      hasVaporChamber,
      hasCryoMatrix,
    },
    os: {
      ...bestSw,
      nextSwId,
      canAOD,
      canAI,
      canBloatware,
      hasLtpoAod: has('disp_ltpo'),
      hasFoldableUx: has('disp_foldable'),
      hasMicroLedHdr: has('disp_microled'),
      notchOptions,
    },
    accessory: {
      ...bestAud,
      nextAudId,
      audioCategories,
      btVer: btGen.ver,
      latency: btGen.latency,
      canTransparency: has('aud_dual_front'),
      canSpatial: has('aud_spatial'),
      canMultipoint: has('net_gigabit_lte'),
      canWirelessCharge: has('bat_qc_qi'),
      canDotForm: has('mfg_anodized_alu'),
      canTws: has('aud_stereo'),
      canOverEar: has('aud_dac'),
      canOfcCable: has('aud_dac'),
      canSilverCable: has('aud_spatial'),
      maxBudsHours,
      maxCaseHours,
      maxIpRating,
    },
    charger: {
      ...bestChg,
      nextChgId,
    },
    hasTitaniumDiscount,
  };
}

export const ERA_BENCHMARKS: Record<
  number,
  {
    era: number;
    years: string;
    targetPerf: number;
    targetCamera: number;
    targetBattery: number;
    targetAppeal: number;
    minPrice: number;
    fairPrice: number;
    maxPrice: number;
    toolingCost: number;
    baseOpex: number;
    demandMult: number;
    ramOptions: number[];
    leadRival: string;
  }
> = {
  1: {
    era: 1,
    years: '2000–2003',
    targetPerf: 22,
    targetCamera: 18,
    targetBattery: 32,
    targetAppeal: 28,
    minPrice: 99,
    fairPrice: 199,
    maxPrice: 349,
    toolingCost: 120000,
    baseOpex: 18000,
    demandMult: 0.55,
    ramOptions: [0.25, 0.5, 1],
    leadRival: 'Nokia 3310 / 6600',
  },
  2: {
    era: 2,
    years: '2004–2008',
    targetPerf: 48,
    targetCamera: 36,
    targetBattery: 45,
    targetAppeal: 52,
    minPrice: 149,
    fairPrice: 349,
    maxPrice: 549,
    toolingCost: 240000,
    baseOpex: 34000,
    demandMult: 0.75,
    ramOptions: [0.5, 1, 2],
    leadRival: 'Motorola RAZR V3 / iPhone 2G',
  },
  3: {
    era: 3,
    years: '2009–2013',
    targetPerf: 86,
    targetCamera: 62,
    targetBattery: 60,
    targetAppeal: 82,
    minPrice: 199,
    fairPrice: 499,
    maxPrice: 699,
    toolingCost: 420000,
    baseOpex: 58000,
    demandMult: 1.0,
    ramOptions: [1, 2, 4],
    leadRival: 'iPhone 4S / Galaxy S III',
  },
  4: {
    era: 4,
    years: '2014–2018',
    targetPerf: 145,
    targetCamera: 95,
    targetBattery: 78,
    targetAppeal: 118,
    minPrice: 249,
    fairPrice: 699,
    maxPrice: 999,
    toolingCost: 680000,
    baseOpex: 92000,
    demandMult: 1.35,
    ramOptions: [4, 6, 8],
    leadRival: 'Galaxy S8 / iPhone X',
  },
  5: {
    era: 5,
    years: '2019–2022',
    targetPerf: 215,
    targetCamera: 138,
    targetBattery: 96,
    targetAppeal: 155,
    minPrice: 299,
    fairPrice: 899,
    maxPrice: 1399,
    toolingCost: 950000,
    baseOpex: 135000,
    demandMult: 1.6,
    ramOptions: [6, 8, 12, 16],
    leadRival: 'iPhone 13 Pro / S21 Ultra',
  },
  6: {
    era: 6,
    years: '2023–2026',
    targetPerf: 295,
    targetCamera: 185,
    targetBattery: 120,
    targetAppeal: 195,
    minPrice: 399,
    fairPrice: 1099,
    maxPrice: 1799,
    toolingCost: 1350000,
    baseOpex: 185000,
    demandMult: 1.85,
    ramOptions: [8, 12, 16, 24],
    leadRival: 'iPhone 16 Pro / Galaxy S25 Ultra',
  },
};

export const ERA_MARKET_RIVALS: Record<number, Record<string, { name: string; marketShare: number; color: string; focus: string }[]>> = {
  1: {
    global: [
      { name: 'Nokia', marketShare: 38, color: '#3b82f6', focus: 'Symbian & Monochrome Durability' },
      { name: 'Motorola', marketShare: 17, color: '#ef4444', focus: 'Clamshell & Tri-Band GSM' },
      { name: 'Ericsson', marketShare: 11, color: '#10b981', focus: 'GPRS & Bluetooth Enterprise' },
      { name: 'Siemens', marketShare: 9, color: '#f59e0b', focus: 'European Compact Handsets' },
      { name: 'Samsung', marketShare: 8, color: '#8b5cf6', focus: 'Color STN Flip Displays' },
    ],
    chinese: [
      { name: 'Nokia', marketShare: 32, color: '#3b82f6', focus: 'Tier-1 Urban Distribution' },
      { name: 'Motorola', marketShare: 25, color: '#ef4444', focus: 'Executive Clamshells' },
      { name: 'Ningbo Bird', marketShare: 13, color: '#10b981', focus: 'Domestic Channel Leader' },
      { name: 'TCL Mobile', marketShare: 10, color: '#f59e0b', focus: 'Value Feature Phones' },
    ],
    indian: [
      { name: 'Nokia', marketShare: 48, color: '#3b82f6', focus: 'Rugged Dust-Resistant Handsets' },
      { name: 'Motorola', marketShare: 18, color: '#ef4444', focus: 'Entry GSM Terminals' },
      { name: 'Sony Ericsson', marketShare: 10, color: '#10b981', focus: 'Polyphonic Audio Phones' },
      { name: 'Samsung', marketShare: 8, color: '#8b5cf6', focus: 'Mid-Range Flip Series' },
    ],
  },
  2: {
    global: [
      { name: 'Nokia', marketShare: 39, color: '#3b82f6', focus: 'N-Series Multimedia & Carl Zeiss' },
      { name: 'Motorola', marketShare: 18, color: '#ef4444', focus: 'RAZR Ultra-Thin Anodized Alloy' },
      { name: 'Samsung', marketShare: 14, color: '#8b5cf6', focus: 'Ultra Edition Sliders' },
      { name: 'Sony Ericsson', marketShare: 9, color: '#10b981', focus: 'Walkman & Cyber-shot' },
      { name: 'BlackBerry', marketShare: 7, color: '#f59e0b', focus: 'QWERTY Enterprise Push Mail' },
    ],
    chinese: [
      { name: 'Nokia', marketShare: 36, color: '#3b82f6', focus: 'Symbian S60 Dominance' },
      { name: 'Samsung', marketShare: 16, color: '#8b5cf6', focus: 'Dual-SIM Business Sliders' },
      { name: 'Motorola', marketShare: 14, color: '#ef4444', focus: 'Ming Stylus & RAZR' },
      { name: 'Lenovo', marketShare: 10, color: '#10b981', focus: 'Domestic Carrier Bundles' },
    ],
    indian: [
      { name: 'Nokia', marketShare: 54, color: '#3b82f6', focus: 'Unrivaled Retail & Service Reach' },
      { name: 'Samsung', marketShare: 15, color: '#8b5cf6', focus: 'Value Color Handsets' },
      { name: 'Motorola', marketShare: 10, color: '#ef4444', focus: 'Mass-Market GSM' },
      { name: 'LG Mobile', marketShare: 8, color: '#f59e0b', focus: 'CDMA & Chocolate Series' },
    ],
  },
  3: {
    global: [
      { name: 'Samsung', marketShare: 27, color: '#8b5cf6', focus: 'Galaxy Super AMOLED Portfolio' },
      { name: 'Apple', marketShare: 19, color: '#e2e8f0', focus: 'iPhone Retina & App Store Ecosystem' },
      { name: 'Nokia', marketShare: 15, color: '#3b82f6', focus: 'Lumia PureView Transition' },
      { name: 'HTC', marketShare: 9, color: '#10b981', focus: 'Unibody Aluminum Android' },
      { name: 'BlackBerry', marketShare: 7, color: '#f59e0b', focus: 'BBM & Bold Series' },
    ],
    chinese: [
      { name: 'Samsung', marketShare: 20, color: '#8b5cf6', focus: 'Galaxy Note Phablets' },
      { name: 'Lenovo', marketShare: 13, color: '#3b82f6', focus: 'Carrier 3G Android' },
      { name: 'Coolpad', marketShare: 11, color: '#10b981', focus: 'Dual-Mode 3G Handsets' },
      { name: 'Huawei', marketShare: 10, color: '#ef4444', focus: 'Ascend Series' },
      { name: 'Apple', marketShare: 9, color: '#e2e8f0', focus: 'Premium Urban Flagships' },
    ],
    indian: [
      { name: 'Samsung', marketShare: 26, color: '#8b5cf6', focus: 'Galaxy Duos Lineup' },
      { name: 'Micromax', marketShare: 22, color: '#f59e0b', focus: 'Canvas Value Phablets' },
      { name: 'Nokia', marketShare: 15, color: '#3b82f6', focus: 'Asha & Entry Lumia' },
      { name: 'Karbonn', marketShare: 11, color: '#10b981', focus: 'Budget Dual-SIM Android' },
    ],
  },
  4: {
    global: [
      { name: 'Samsung', marketShare: 22, color: '#8b5cf6', focus: 'Curved Dual-Edge QHD OLED' },
      { name: 'Apple', marketShare: 17, color: '#e2e8f0', focus: 'A-Series 64-Bit & Face ID' },
      { name: 'Huawei', marketShare: 14, color: '#ef4444', focus: 'Kirin NPU & Leica Optics' },
      { name: 'Xiaomi', marketShare: 9, color: '#f97316', focus: 'Direct-to-Consumer Price/Perf' },
      { name: 'OPPO', marketShare: 8, color: '#10b981', focus: 'VOOC Fast Charge & Selfie Camera' },
    ],
    chinese: [
      { name: 'Huawei', marketShare: 27, color: '#ef4444', focus: 'Mate & P-Series Flagships' },
      { name: 'OPPO', marketShare: 20, color: '#10b981', focus: 'R-Series Retail Powerhouse' },
      { name: 'vivo', marketShare: 19, color: '#3b82f6', focus: 'Hi-Fi Audio & Gimbal Optics' },
      { name: 'Xiaomi', marketShare: 14, color: '#f97316', focus: 'Mi Flagships & Redmi Volume' },
      { name: 'Apple', marketShare: 11, color: '#e2e8f0', focus: 'Ultra-Premium Tier' },
    ],
    indian: [
      { name: 'Xiaomi', marketShare: 28, color: '#f97316', focus: 'Redmi Note Battery Champions' },
      { name: 'Samsung', marketShare: 24, color: '#8b5cf6', focus: 'Galaxy J & A Series' },
      { name: 'vivo', marketShare: 12, color: '#3b82f6', focus: 'Offline Retail Network' },
      { name: 'OPPO', marketShare: 10, color: '#10b981', focus: 'Camera-Centric Midrange' },
    ],
  },
  5: {
    global: [
      { name: 'Samsung', marketShare: 21, color: '#8b5cf6', focus: 'Ultra Periscope & Foldables' },
      { name: 'Apple', marketShare: 18, color: '#e2e8f0', focus: '5nm A15 ProMotion Ecosystem' },
      { name: 'Xiaomi', marketShare: 14, color: '#f97316', focus: '120W HyperCharge & 1-Inch Sensors' },
      { name: 'OPPO', marketShare: 10, color: '#10b981', focus: 'Find X Custom MariSilicon ISP' },
      { name: 'vivo', marketShare: 9, color: '#3b82f6', focus: 'Zeiss T* Coating & V-Chip' },
    ],
    chinese: [
      { name: 'vivo', marketShare: 21, color: '#3b82f6', focus: 'X-Series Imaging Flagships' },
      { name: 'OPPO', marketShare: 20, color: '#10b981', focus: 'Reno & Find Series' },
      { name: 'Apple', marketShare: 17, color: '#e2e8f0', focus: '5G Pro Max Dominance' },
      { name: 'Honor', marketShare: 15, color: '#06b6d4', focus: 'Magic Series Resurgence' },
      { name: 'Xiaomi', marketShare: 14, color: '#f97316', focus: 'Leica Co-Engineered Flagships' },
    ],
    indian: [
      { name: 'Xiaomi', marketShare: 23, color: '#f97316', focus: '5G Midrange Volume Leader' },
      { name: 'Samsung', marketShare: 19, color: '#8b5cf6', focus: 'Galaxy M/F & S-Ultra' },
      { name: 'vivo', marketShare: 16, color: '#3b82f6', focus: 'Design & Camera Retail' },
      { name: 'realme', marketShare: 15, color: '#eab308', focus: 'GT Fast-Charging Performance' },
    ],
  },
  6: {
    global: [
      { name: 'Apple', marketShare: 20, color: '#e2e8f0', focus: '3nm Silicon, Titanium & Apple Intelligence' },
      { name: 'Samsung', marketShare: 19, color: '#8b5cf6', focus: 'Galaxy AI & Anti-Reflective Armor' },
      { name: 'Xiaomi', marketShare: 14, color: '#f97316', focus: 'HyperOS Ecosystem & Leica Summilux' },
      { name: 'Transsion', marketShare: 9, color: '#f59e0b', focus: 'Emerging Market Volume Powerhouse' },
      { name: 'vivo', marketShare: 8, color: '#3b82f6', focus: '200MP APO Periscope Telephoto' },
    ],
    chinese: [
      { name: 'Huawei', marketShare: 18, color: '#ef4444', focus: 'HarmonyOS NEXT & Kirin 5G Return' },
      { name: 'vivo', marketShare: 17, color: '#3b82f6', focus: 'BlueVolt Silicon-Carbon & Zeiss' },
      { name: 'Apple', marketShare: 16, color: '#e2e8f0', focus: 'Pro Flagship Installed Base' },
      { name: 'Honor', marketShare: 15, color: '#06b6d4', focus: 'Ultra-Thin Silicon-Carbon Foldables' },
      { name: 'Xiaomi', marketShare: 15, color: '#f97316', focus: 'Human x Car x Home Flagships' },
    ],
    indian: [
      { name: 'vivo', marketShare: 19, color: '#3b82f6', focus: 'Omnichannel 5G Market Leader' },
      { name: 'Xiaomi', marketShare: 17, color: '#f97316', focus: 'Redmi & Premium Civi/Ultra' },
      { name: 'Samsung', marketShare: 16, color: '#8b5cf6', focus: 'Premium Financing & Enterprise' },
      { name: 'realme', marketShare: 13, color: '#eab308', focus: 'Periscope Mid-Tier Disruptor' },
      { name: 'Apple', marketShare: 11, color: '#e2e8f0', focus: 'Local Assembly & Pro Growth' },
    ],
  },
};

export const INITIAL_RIVALS: Record<string, any[]> = ERA_MARKET_RIVALS[1];

export const COMPANY_LOGOS = [
  { id: 'cpu', name: 'Silicon Die', label: 'Silicon Die', tagline: 'Vertical Foundry & SoC Architecture' },
  { id: 'aperture', name: 'Optics Iris', label: 'Optics Iris', tagline: 'Computational Imaging & Glass' },
  { id: 'hexagon', name: 'Monolith Hex', label: 'Monolith Hex', tagline: 'Industrial Precision Hardware' },
  { id: 'zap', name: 'HyperVolt', label: 'HyperVolt', tagline: 'High-Wattage Performance Lab' },
  { id: 'globe', name: 'Orbital Net', label: 'Orbital Net', tagline: 'Global Telecom & Satellite Systems' },
  { id: 'shield', name: 'Aegis Core', label: 'Aegis Core', tagline: 'Enterprise Security & Titanium' },
  { id: 'layers', name: 'Prism Stack', label: 'Prism Stack', tagline: 'Next-Gen Display & OS Ecosystem' },
  { id: 'headphones', name: 'Sonic Wave', label: 'Sonic Wave', tagline: 'Master Acoustics & Hi-Fi Gear' },
];

export const COMPANY_COLORS = [
  { id: 'indigo', name: 'Indigo Core', hex: '#6366f1' },
  { id: 'sky', name: 'Cyan Photon', hex: '#0ea5e9' },
  { id: 'emerald', name: 'Emerald Wafer', hex: '#10b981' },
  { id: 'amber', name: 'Amber Gold', hex: '#f59e0b' },
  { id: 'rose', name: 'Crimson Redline', hex: '#f43f5e' },
  { id: 'violet', name: 'Ultraviolet', hex: '#a855f7' },
  { id: 'cyan', name: 'Electric Cyan', hex: '#06b6d4' },
  { id: 'orange', name: 'Cyber Orange', hex: '#f97316' },
  { id: 'lime', name: 'Matcha Matrix', hex: '#84cc16' },
  { id: 'pink', name: 'Neon Magenta', hex: '#ec4899' },
  { id: 'blue', name: 'Cobalt Sapphire', hex: '#3b82f6' },
  { id: 'teal', name: 'Aurora Teal', hex: '#14b8a6' },
];

export function computeRealisticMarketShare(
  era: number,
  marketId: string,
  products: any[],
  reputation: number = 15,
  isMarketUnlocked: boolean = true,
  companyName: string = 'Your Company',
  companyColor: string = '#6366f1'
) {
  const eraRivals = ERA_MARKET_RIVALS[era]?.[marketId] || ERA_MARKET_RIVALS[1].global;
  const eraBench = ERA_BENCHMARKS[era] || ERA_BENCHMARKS[1];
  const mkt = MARKETS[marketId.toUpperCase()] || MARKETS.GLOBAL;

  const regionalMonthlyIndustryUnits = Math.round((mkt.baseDemand || 2000) * eraBench.demandMult * 18);

  const activeProducts = products.filter((p) => !p.discontinued);
  const weeklyPlayerUnits = isMarketUnlocked
    ? activeProducts.reduce((sum, p) => {
        if (p.targetMarkets && !p.targetMarkets.includes(marketId)) return sum;
        const mktShareFactor = marketId === 'global' ? 0.45 : marketId === 'chinese' ? 0.32 : 0.23;
        return sum + Math.round((p.weeklyUnits || 0) * mktShareFactor);
      }, 0)
    : 0;

  const monthlyPlayerUnits = weeklyPlayerUnits * 4;
  const installedBaseUnits = isMarketUnlocked
    ? activeProducts.reduce((sum, p) => sum + Math.round((p.totalSold || 0) * 0.08), 0)
    : 0;

  const effectivePlayerVolume = monthlyPlayerUnits + installedBaseUnits;

  const rawShare =
    !isMarketUnlocked || activeProducts.length === 0
      ? 0
      : Math.min(
          48,
          Number(
            (
              (effectivePlayerVolume / Math.max(1000, regionalMonthlyIndustryUnits + effectivePlayerVolume)) *
              100 *
              (0.85 + reputation / 250)
            ).toFixed(1)
          )
        );

  const scaleFactor = Math.max(0.35, (100 - rawShare) / 100);
  const rivalSlices = eraRivals.map((r) => ({
    name: r.name,
    value: Number((r.marketShare * scaleFactor).toFixed(1)),
    color: r.color,
    focus: r.focus,
  }));

  const usedShare = rawShare + rivalSlices.reduce((s, r) => s + r.value, 0);
  const othersShare = Math.max(2, Number((100 - usedShare).toFixed(1)));

  return {
    playerShare: rawShare,
    monthlyIndustryUnits: regionalMonthlyIndustryUnits,
    monthlyPlayerUnits,
    breakdown: [
      { name: companyName || 'Your Company', value: rawShare, color: companyColor || '#6366f1', focus: 'In-House Hardware' },
      ...rivalSlices,
      { name: 'Other OEMs', value: othersShare, color: '#52525b', focus: 'Regional White-Label' },
    ],
  };
}

export const MARKET_EVENTS = [
  { text: 'Consumer demand surge across flagship tier (+20% sales)', sales: 20 },
  { text: 'Global foundry wafer supply constraint (-15% sales)', sales: -15 },
  { text: 'Incumbent market leader launches next-gen flagship (-15% sales)', sales: -15 },
  { text: 'Holiday carrier subsidy expansion boosts orders (+25% sales)', sales: 25 },
  { text: 'Local assembly incentives reduce regional import duties (+15% sales)', sales: 15 },
  { text: 'Independent hardware teardown praises your PCB layout (+10% sales)', sales: 10 },
];
