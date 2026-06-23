export type Material = 'ferro' | 'alluminio';
export type NodeType = 'Z' | 'T' | 'L' | 'flat';
export type CutAngle = 45 | 90;

export interface Profile {
  id: number;
  name: string;
  material: Material;
  width_mm: number;
  node_type: NodeType;
  cut_angle: CutAngle;
  is_custom: boolean;
  created_at?: string;
}

export interface WindowConfig {
  L: number;
  H: number;
  numAnte: number;
  profile: Profile;
  ariaPerimetrale: number;
  ariaNodi: number;
}

export interface CutPiece {
  component: string;
  quantity: number;
  length_mm: number;
  cut_angle: CutAngle;
  category: 'telaio' | 'anta' | 'nodo';
  anteIndex?: number;
}

export interface GeometryResult {
  pieces: CutPiece[];
  telaioH: number;
  telaioL: number;
  antaW: number;
  antaH: number;
  antaX: (i: number) => number;
  antaY: number;
  profileWidth: number;
  ariaPerim: number;
  ariaNodi: number;
  valid: boolean;
}

export interface OptimizationResult {
  bars: number[][];
  totalBars: number;
  wastePercent: number;
  totalLength: number;
}

export interface SelectedElement {
  type: 'telaio' | 'anta' | 'vetro';
  index?: number;
  data?: Record<string, unknown>;
}
