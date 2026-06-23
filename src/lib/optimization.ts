import { CutPiece, OptimizationResult, BarLayout, BarItem } from '../types';

const BAR_LENGTH = 6000;
const BLADE_KERF = 4; // lama di taglio reale in mm

interface CutTask {
  label: string;
  length_mm: number;
  color: string;
  category: string;
}

export function optimizeBars(pieces: CutPiece[]): OptimizationResult {
  // Espandi tutti i tagli in task individuali
  const tasks: CutTask[] = [];
  for (const piece of pieces) {
    const len = Math.round(piece.length_mm * 10) / 10;
    if (len <= 0) continue;
    for (let i = 0; i < piece.quantity; i++) {
      tasks.push({
        label: `${piece.component} [${piece.profileCode}]`,
        length_mm: len,
        color: piece.color,
        category: piece.category,
      });
    }
  }

  if (tasks.length === 0) {
    return { bars: [], totalBars: 0, wastePercent: 0, totalLength: 0, totalCapacity: 0 };
  }

  // First-Fit Decreasing (FFD)
  tasks.sort((a, b) => b.length_mm - a.length_mm);

  const barItems: BarItem[][] = [];

  for (const task of tasks) {
    let placed = false;
    for (const bar of barItems) {
      const usedMm = bar.reduce((s, it) => s + it.length_mm + BLADE_KERF, 0);
      if (usedMm + task.length_mm + BLADE_KERF <= BAR_LENGTH) {
        bar.push({ label: task.label, length_mm: task.length_mm, color: task.color, category: task.category });
        placed = true;
        break;
      }
    }
    if (!placed) {
      barItems.push([{ label: task.label, length_mm: task.length_mm, color: task.color, category: task.category }]);
    }
  }

  const bars: BarLayout[] = barItems.map(items => {
    const used_mm = items.reduce((s, it) => s + it.length_mm + BLADE_KERF, 0);
    const sfrido_mm = BAR_LENGTH - used_mm;
    return {
      items,
      used_mm: Math.round(used_mm),
      sfrido_mm: Math.max(0, Math.round(sfrido_mm)),
      efficiency: Math.min(100, (used_mm / BAR_LENGTH) * 100),
    };
  });

  const totalLength = tasks.reduce((s, t) => s + t.length_mm, 0);
  const totalCapacity = bars.length * BAR_LENGTH;
  const wastePercent = totalCapacity > 0
    ? Math.max(0, (1 - totalLength / totalCapacity) * 100)
    : 0;

  return {
    bars,
    totalBars: bars.length,
    wastePercent,
    totalLength,
    totalCapacity,
  };
}
