import { CutPiece, OptimizationResult } from '../types';

const BAR_LENGTH = 6000;
const BLADE_KERF = 3;

export function optimizeBars(pieces: CutPiece[]): OptimizationResult {
  const allCuts: number[] = [];

  for (const piece of pieces) {
    const len = Math.round(piece.length_mm);
    if (len > 0) {
      for (let i = 0; i < piece.quantity; i++) {
        allCuts.push(len);
      }
    }
  }

  if (allCuts.length === 0) {
    return { bars: [], totalBars: 0, wastePercent: 0, totalLength: 0 };
  }

  allCuts.sort((a, b) => b - a);

  const bars: number[][] = [];

  for (const cut of allCuts) {
    let placed = false;
    for (const bar of bars) {
      const used = bar.reduce((s, l) => s + l + BLADE_KERF, 0);
      if (used + cut + BLADE_KERF <= BAR_LENGTH) {
        bar.push(cut);
        placed = true;
        break;
      }
    }
    if (!placed) {
      bars.push([cut]);
    }
  }

  const totalLength = allCuts.reduce((s, l) => s + l, 0);
  const totalCapacity = bars.length * BAR_LENGTH;
  const wastePercent = totalCapacity > 0
    ? ((1 - totalLength / totalCapacity) * 100)
    : 0;

  return {
    bars,
    totalBars: bars.length,
    wastePercent: Math.max(0, wastePercent),
    totalLength,
  };
}
