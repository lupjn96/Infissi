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
