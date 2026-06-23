import { WindowConfig, GeometryResult, CutPiece } from '../types';

export function calculateGeometry(config: WindowConfig): GeometryResult {
  const { L, H, numAnte, profile, ariaPerimetrale, ariaNodi } = config;
  const pw = profile.width_mm;

  if (L <= 0 || H <= 0 || pw <= 0) {
    return {
      pieces: [], telaioH: 0, telaioL: 0, antaW: 0, antaH: 0,
      antaX: () => 0, antaY: 0, profileWidth: pw,
      ariaPerim: ariaPerimetrale, ariaNodi, valid: false,
    };
  }

  const telaioH = H;
  const telaioL = L;

  const nodeCorrection = (() => {
    switch (profile.node_type) {
      case 'Z': return pw * 0.5;
      case 'T': return pw * 0.6;
      case 'L': return pw * 0.4;
      default: return 0;
    }
  })();

  const spazioDisponibile = L - pw * 2 - ariaPerimetrale * 2 - ariaNodi * (numAnte - 1);
  const antaW = Math.max(0, spazioDisponibile / numAnte - nodeCorrection);
  const antaH = Math.max(0, H - pw * 2 - ariaPerimetrale * 2);

  const antaX = (i: number) =>
    pw + ariaPerimetrale + i * (antaW + nodeCorrection + ariaNodi);
  const antaY = pw + ariaPerimetrale;

  const pieces: CutPiece[] = [
    { component: 'Montanti Telaio', quantity: 2, length_mm: telaioH, cut_angle: 45, category: 'telaio' },
    { component: 'Traversi Telaio', quantity: 2, length_mm: telaioL, cut_angle: 45, category: 'telaio' },
    { component: 'Montanti Ante', quantity: numAnte * 2, length_mm: antaH, cut_angle: profile.cut_angle, category: 'anta' },
    { component: 'Traversi Ante', quantity: numAnte * 2, length_mm: antaW, cut_angle: profile.cut_angle, category: 'anta' },
  ];

  if (numAnte > 1) {
    const nodoLen = antaH + nodeCorrection * 2;
    pieces.push({
      component: `Montanti Nodo (${profile.node_type})`,
      quantity: numAnte - 1,
      length_mm: nodoLen,
      cut_angle: 90,
      category: 'nodo',
    });
  }

  return { pieces, telaioH, telaioL, antaW, antaH, antaX, antaY, profileWidth: pw, ariaPerim: ariaPerimetrale, ariaNodi, valid: true };
}
