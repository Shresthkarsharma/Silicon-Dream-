
export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  MARKETS = 'MARKETS',
  DESIGN = 'DESIGN',
  RESEARCH = 'RESEARCH',
  REVIEWS = 'REVIEWS',
  LAB = 'LAB'
}

export interface Supplier {
  id: string;
  name: string;
  quality: number;        // affects defects & user ratings
  reliability: number;    // affects delay chance
  costMultiplier: number;
  description: string;
}

export interface ProductSpec {
  name: string;
  type: 'Smartphone' | 'Tablet' | 'Smartwatch' | 'Console';
  cpu: any;
  ram: number;
  display: any;
  camera: any;
  battery: any;
  buildQuality: number;
  price: number;
}

export interface CompanyProfile {
  name: string;
  logo: string;
  color: string;
}

export type AudioCategory =
  | 'wired_earphones'
  | 'wired_headphones'
  | 'bt_neckband'
  | 'usb_c_wired'
  | 'tws_stem'
  | 'tws_dot';

export interface Accessory {
  id: string;
  name: string;
  type: "Case" | "Charger" | "Earbuds" | "WiredEarphones" | "Headphones" | "Neckband" | "Smartwatch" | "Stylus";
  audioCategory?: AudioCategory;
  audioModelId?: string;
  connector?: '3.5mm' | 'usb_c' | 'wireless';
  cableMaterial?: 'tpe' | 'ofc_braided' | 'silver_litz';
  impedance?: number;
  hasInlineMic?: boolean;
  cost: number;
  price: number;
  appeal: number;
  compatibility: string[];
  color?: string; 
  skin?: string; 
  shape?: string;
  wattage?: number;
  ports?: number;
  gan?: boolean;
  ancDb?: number;
  driverSize?: number;
  batteryBuds?: number;
  codecs?: string;
  spatialAudio?: boolean;
  btVersion?: string;
  weeklyUnits?: number;
  weeklyRevenue?: number;
  weeklyProfit?: number;
  totalSold?: number;
  totalRevenue?: number;
  totalProfit?: number;
  year?: number;
  era?: number;
  baseTechId?: string;
  rpEarned?: number;
}

export interface CustomCPU {
  id: string;
  name: string;
  cores: number;
  nm: number;
  speed: number;
  power: number;
  productionCost: number; 
  score: number;
  revenue: number;
  weeklyUnits?: number;
  totalSold?: number;
  totalRevenue?: number;
  sellToRivals?: boolean;
  licensingPrice?: number;
  year: number;
  era?: number;
  baseTechId?: string;
  rpEarned?: number;
  skin?: string;
  gpuTier?: number;
  npuCores?: number;
}

export interface CustomOS {
  id: string;
  name: string;
  version: string;
  features: number;
  security: number;
  uiSmooth: number;
  appeal: number;
  performance: number; 
  productionCost: number; 
  revenue: number;
  weeklyUnits?: number;
  totalSold?: number;
  totalRevenue?: number;
  year: number;
  era?: number;
  baseTechId?: string;
  rpEarned?: number;
  batteryImpact?: number;
  hasAOD?: boolean;
  hasAI?: boolean;
  hasBloatware?: boolean;
  notchStyle?: string;
}

export interface ReviewBreakdown {
  score: number;
  siliconScore: number;
  opticsScore: number;
  enduranceScore: number;
  valueScore: number;
  publication: string;
  pros: string[];
  cons: string[];
  verdict: string;
}

export interface ReleasedProduct {
  id: string | number;
  name: string;
  type: string;
  design: any;
  releaseDate: number;
  launchYear: number;
  launchMonth: number;
  era?: number;
  totalSold: number;
  totalSales: number;
  revenue: number;
  weeklyUnits?: number;
  weeklyProfit?: number;
  totalProfit: number;
  rating: number;
  aiReview?: string;
  reviewBreakdown?: ReviewBreakdown;
  stats: any;
  targetMarkets: string[];
  marketPrices: Record<string, number>;
  supplier?: Supplier;
  discontinued?: boolean;
}

export interface GameResources {
  cash: number;
  reputation: number;
  techPoints: number;
  week: number;
  month: number;
  year: number;
  era?: number;
  weeklyNet?: number;
  weeklyOpex?: number;
  globalShare?: number;
}

export interface ResearchNode {
  id: string;
  name: string;
  description: string;
  year?: number;
  cost: number;
  category: string;
  tier: number;
  rarity: 'Common' | 'Advanced' | 'Rare' | 'Epic' | 'Legendary';
  unlocked: boolean;
  icon?: string;
  requires?: string[];
  bonus?: { perf?: number; battery?: number; heat?: number; camera?: number; cost?: number; appeal?: number };
  labUnlocks?: string;
}