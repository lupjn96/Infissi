import { WindowConfig, GeometryResult, CutPiece } from '../types';

/*
 * MOTORE GEOMETRICO REALE — SerrCAD Pro
 *
 * Profilo Z:
 *  ┌──────────────────┐  <- aletta esterna (wing_mm)
 *  │       collo      │  <- neck_mm (spessore del collo)
 *  └──────────────────┘  <- aletta interna (wing_mm)
 *  ├─── base_mm ──────┤
 *
 * Telaio esterno (Z): tagli a 45° sulle misure esterne L e H
 * Ante (Z): entrano nella battuta del telaio per `overlap_mm`; l'aria perim
 *   è tra il collo del telaio e il fianco dell'anta
 * Divisore (T): si inserisce nel collo (battuta) dei profili perimetrali
 *   lunghezza = H_luce + 2 × neck_telaio
 */

const BLUE = '#3b82f6';
const GREEN = '#10b981';
const AMBER = '#f59e0b';

export function calculateGeometry(config: WindowConfig): GeometryResult {
  const {
    L, H, numAnte,
    profileTelaio: pT,
    profileAnta: pA,
    profileDivisore: pD,
    ariaPerimetrale, ariaNodi, invertitoreSpessore,
  } = config;

  const invalid: GeometryResult = {
    pieces: [], H_luce: 0, L_luce: 0, antaW_netta: 0, antaW_cut: 0,
    antaH_netta: 0, antaH_cut: 0, divisoreLen: 0,
    antaX: () => 0, antaY: 0, frameBase: pT.base_mm, antaBase: pA.base_mm,
    antaOverlap: pA.overlap_mm, ariaPerim: ariaPerimetrale, ariaNodi, invertitore: invertitoreSpessore,
    valid: false,
  };

  if (L <= 0 || H <= 0 || pT.base_mm <= 0) return invalid;

  // ── TELAIO ESTERNO (tagli a 45° sulle misure esterne) ──
  const telaioMontanteLen = H; // filo esterno aletta
  const telaioTraversoLen = L;

  // ── LUCE INTERNA DEL TELAIO ──
  // Sottraiamo il profilo intero (base) da ogni lato
  const H_luce = H - 2 * pT.base_mm;
  const L_luce = L - 2 * pT.base_mm;

  // ── CALCOLO ANTE (profilo Z) ──
  // H anta: la luce netta meno l'aria perim da ogni lato;
  //         il sormonto aggiunge materiale perché l'anta entra nella battuta
  const antaH_netta = H_luce - 2 * ariaPerimetrale;
  const antaH_cut = antaH_netta + 2 * pA.overlap_mm;

  // W anta: spazio disponibile orizzontale tolto aria e nodi invertitore
  const invertitoriTotale = numAnte > 1 ? (numAnte - 1) * (invertitoreSpessore + ariaNodi) : 0;
  const W_disponibile = L_luce - 2 * ariaPerimetrale - invertitoriTotale;
  const antaW_netta = Math.max(0, W_disponibile / numAnte);
  const antaW_cut = antaW_netta + 2 * pA.overlap_mm;

  // ── DIVISORE T (montanti / traversini interni tra ante) ──
  // Formula industriale: Luce interna + 2 × SpessoreCollo telaio
  // = H_luce + 2 × neck_telaio → il T "entra" nel collo del perimetro
  const divisoreLen = H_luce + 2 * pT.neck_mm;

  // ── POSIZIONAMENTO SVG ──
  // L'anta inizia all'interno del profilo telaio + aria, con offset per il sormonto (visivo)
  const antaY = pT.base_mm + ariaPerimetrale; // dalla sommità interna + aria

  // X posizione di ogni anta (bordo sinistro del profilo anta, includendo sormonto)
  const antaX = (i: number): number => {
    const baseX = pT.base_mm + ariaPerimetrale; // inizio luce interna + aria
    const pitch = antaW_netta + invertitoreSpessore + ariaNodi;
    return baseX + i * pitch;
  };

  // ── DISTINTA DI TAGLIO ──
  const pieces: CutPiece[] = [];

  // Telaio esterno
  pieces.push({
    component: 'Montanti Telaio',
    profileCode: pT.code,
    quantity: 2,
    length_mm: Math.round(telaioMontanteLen * 10) / 10,
    cut_angle: 45,
    category: 'telaio',
    color: BLUE,
  });
  pieces.push({
    component: 'Traversi Telaio',
    profileCode: pT.code,
    quantity: 2,
    length_mm: Math.round(telaioTraversoLen * 10) / 10,
    cut_angle: 45,
    category: 'telaio',
    color: BLUE,
  });

  // Ante
  pieces.push({
    component: 'Montanti Anta',
    profileCode: pA.code,
    quantity: numAnte * 2,
    length_mm: Math.round(antaH_cut * 10) / 10,
    cut_angle: pA.cut_angle,
    category: 'anta',
    color: GREEN,
  });
  pieces.push({
    component: 'Traversi Anta',
    profileCode: pA.code,
    quantity: numAnte * 2,
    length_mm: Math.round(antaW_cut * 10) / 10,
    cut_angle: pA.cut_angle,
    category: 'anta',
    color: GREEN,
  });

  // Divisori (solo se numAnte > 1)
  if (numAnte > 1) {
    pieces.push({
      component: `Montanti Divisore (${pD.section_type})`,
      profileCode: pD.code,
      quantity: numAnte - 1,
      length_mm: Math.round(divisoreLen * 10) / 10,
      cut_angle: 90,
      category: 'nodo',
      color: AMBER,
    });
  }

  return {
    pieces,
    H_luce: Math.round(H_luce * 10) / 10,
    L_luce: Math.round(L_luce * 10) / 10,
    antaW_netta: Math.round(antaW_netta * 10) / 10,
    antaW_cut: Math.round(antaW_cut * 10) / 10,
    antaH_netta: Math.round(antaH_netta * 10) / 10,
    antaH_cut: Math.round(antaH_cut * 10) / 10,
    divisoreLen: Math.round(divisoreLen * 10) / 10,
    antaX,
    antaY,
    frameBase: pT.base_mm,
    antaBase: pA.base_mm,
    antaOverlap: pA.overlap_mm,
    ariaPerim: ariaPerimetrale,
    ariaNodi,
    invertitore: invertitoreSpessore,
    valid: antaW_netta > 0 && antaH_netta > 0,
  };
}
