export type Material = 'ferro' | 'alluminio';
export type SectionType = 'Z' | 'T' | 'L' | 'quad';
export type CutAngle = 45 | 90;
export type ProfileRole = 'telaio' | 'anta' | 'divisore';

export interface Profile {
  id: number;
  code: string;
  name: string;
  material: Material;
  section_type: SectionType;
  base_mm: number;
  height_mm: number;
  thickness_mm: number;
  wing_mm: number;
  neck_mm: number;
  overlap_mm: number;
  cut_angle: CutAngle;
  is_custom: boolean;
  // Proprietà ingegneristiche (opzionali — usano default se non specificate)
  peso_lineare_kg_m?: number; // kg/m lineare profilo
  Uf?: number;                // Trasmittanza termica profilo W/m²K (EN ISO 10077-2)
  inerzia_mm4?: number;       // Momento di inerzia sezione trasversale mm⁴ (EN 1993/1999)
  created_at?: string;
}

export interface WindowConfig {
  L: number;
  H: number;
  numAnte: number;
  profileTelaio: Profile;
  profileAnta: Profile;
  profileDivisore: Profile;
  ariaPerimetrale: number;
  ariaNodi: number;
  invertitoreSpessore: number;
}

export interface CutPiece {
  component: string;
  profileCode: string;
  quantity: number;
  length_mm: number;
  cut_angle: CutAngle;
  category: 'telaio' | 'anta' | 'nodo';
  color: string;
}

export interface GeometryResult {
  pieces: CutPiece[];
  H_luce: number;
  L_luce: number;
  antaW_netta: number;
  antaW_cut: number;
  antaH_netta: number;
  antaH_cut: number;
  divisoreLen: number;
  antaX: (i: number) => number;
  antaY: number;
  frameBase: number;
  antaBase: number;
  antaOverlap: number;
  ariaPerim: number;
  ariaNodi: number;
  invertitore: number;
  valid: boolean;
}

export interface BarItem {
  label: string;
  length_mm: number;
  color: string;
  category: string;
}

export interface BarLayout {
  items: BarItem[];
  sfrido_mm: number;
  used_mm: number;
  efficiency: number;
}

export interface OptimizationResult {
  bars: BarLayout[];
  totalBars: number;
  wastePercent: number;
  totalLength: number;
  totalCapacity: number;
}

export interface SelectedElement {
  type: 'telaio' | 'anta' | 'vetro' | 'nodo';
  index?: number;
  label?: string;
  dims?: { w: number; h: number };
}

// ── Vetro ────────────────────────────────────────────────────────────────────
export interface VetroPreset {
  id: string;
  nome: string;
  tipo: 'singolo' | 'camera' | 'triplo';
  spessore_totale: number;    // mm totali del pacco vetro
  Ug: number;                 // W/m²K — EN 673
  peso_kg_m2: number;         // kg/m²
  descrizione: string;
}

// ── Validazione ───────────────────────────────────────────────────────────────
export type ValidationSeverity = 'error' | 'warning' | 'info';

export interface ValidationIssue {
  severity: ValidationSeverity;
  code: string;
  title: string;
  detail: string;
  norm?: string;              // riferimento normativo (es. "EN 14351-1")
}

// ── Ingegneria ────────────────────────────────────────────────────────────────
export interface FerramantaResult {
  numCerniere: number;
  tipoCerniere: string;
  capacitaKg: number;
  noteSpeciali: string[];
}

export interface AntaEngineering {
  index: number;
  peso_profili_kg: number;
  peso_vetro_kg: number;
  peso_totale_kg: number;
  ferramenta: FerramantaResult;
  freccia_mm: number;
  freccia_amm_mm: number;
  freccia_ok: boolean;
}

export interface EngineeringResult {
  ante: AntaEngineering[];
  peso_totale_struttura_kg: number;
  Uw: number;
  classeT: { label: string; color: string };
  area_tot_m2: number;
  area_vetro_m2: number;
}
