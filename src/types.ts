
export type WorkerType = "W1_TECHNICAL" | "W2_GRADUATED" | "W3_EXPERT";

export enum WorkerLevel {
  W1 = 1,
  W2 = 2,
  W3 = 3
}

export type CapabilityCategory = "PRODUCTION" | "ICT" | "DEPARTMENT" | "SECTOR"; // 'SECTOR' from CSV maps to DEPARTMENT

export type TrackType = "TECHNOLOGY" | "PEOPLE" | "OPERATIONS";

export type TechNodeType = "CAPABILITY" | "CERTIFICATE";

export interface WebResource {
  label: string;
  url: string;
}

export interface Objective {
  id: string;
  name: string;
  description?: string;
  victoryPointsMain?: number;
  victoryPointsSecondary?: number;
  requiredCertificatesMain?: string[];
  requiredCertificatesSecondary?: string[];
  tags: string[];
  // Wiki fields
  realLifeApplication?: string;
  resources?: WebResource[];
}

export interface WorkerSlotDefinition {
  minLevel: WorkerLevel;
  optional?: boolean; 
}

export interface Capability {
  id: string;
  name: string;
  category: CapabilityCategory;
  phaseAvailable: 1 | 2 | 3;
  cost: number;
  victoryPoints: number;
  productionCapacity: number;  // CP
  maintenanceCost: number;     // MNT
  
  workerSlots: WorkerSlotDefinition[];
  
  requiresCapabilities?: string[]; // IDs for logic
  requiresTrackLevels?: Partial<Record<TrackType, number>>; // Logic
  
  requiresCapabilitiesText?: string; // Text description from CSV
  requiresTracksText?: string; // Text description from CSV
  
  gridPos?: { x: number; y: number }; 
  
  isStartingCapability?: boolean;
  customColor?: string; 
  description?: string; 
  // Wiki fields
  realLifeApplication?: string;
  resources?: WebResource[];
}

export interface ExcellenceCertificate {
  id: string;
  name: string;
  cost: number;
  victoryPoints: number;
  maintenanceCost?: number;
  requiresCapabilities?: string[]; // IDs for logic
  requiresTrackLevels?: Partial<Record<TrackType, number>>; // Logic
  
  requiresCapabilitiesText?: string;
  requiresTracksText?: string;
  gridPos?: { x: number; y: number };

  // Wiki fields
  description?: string;
  realLifeApplication?: string;
  resources?: WebResource[];
}

// Logic for People track: replacing/adding workers
export interface WorkerChange {
  add?: Partial<Record<WorkerType, number>>;
  remove?: Partial<Record<WorkerType, number>>;
}

export interface TrackLevel {
  track: TrackType;
  level: number;
  cost: number;
  benefits: string; // Display text
  courseTitle?: string; // New: Title of the course
  
  // Structured bonuses for calculation
  victoryPointsBonus?: number;
  maintenanceDiscount?: number;
  productionCapacityBonus?: number;
  isCourseOrTool?: boolean; // For My Factory display
  workerChange?: WorkerChange; // For People track logic
  wikiDescription?: string; // For Wiki
}

// User State Types
export interface TeamProfile {
  name: string;
  color: string;
}

export interface CapabilitySelection {
  bought: boolean;
  assignedSlots: Record<number, WorkerType | null>; // Slot Index -> WorkerType
}

export interface NetIncomeSnapshot {
  cc: number; // base capacity
  tc: number; // total capacity
  r: number; // base revenue
  tr: number; // total revenue
  sw1: number;
  sw2: number;
  sw3: number;
  ts: number;
  mc: number; // base maintenance
  tm: number; // total maintenance
  ni: number; // net income
  w1Count: number;
  w2Count: number;
  w3Count: number;
}

export interface PhaseNetIncome {
  capacityBonus: number;
  revenueBonus: number;
  maintenanceBonus: number;
  received: boolean;
  snapshot?: NetIncomeSnapshot;
}

export interface AppState {
  team: TeamProfile;
  objectives: Record<string, { pursuing: boolean; achieved: boolean }>;
  capabilities: Record<string, CapabilitySelection>;
  certificates: Record<string, { bought: boolean }>;
  tracks: Record<TrackType, number>; // Current level
  hiredWorkers: Record<WorkerType, number>; // Workers manually added via Workers page
  netIncome: Record<number, PhaseNetIncome>; // 1, 2, 3
  endGameMoney: number; // For VP calculation
  hasSeenWelcome: boolean;
}
