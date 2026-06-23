/**
 * Motore di Validazione Normativa — SerrCAD Pro v2
 *
 * Riferimenti normativi applicati:
 * - EN 14351-1:2006+A2:2016 — Finestre e porte pedonali esterne
 * - EN 13126:2018 — Ferramenta: requisiti e classificazione
 * - UNI EN 12600 — Vetro negli edifici
 * - DM 26/06/2015 + Decreto 6/8/2020 — Requisiti minimi energetici (Italia)
 * - EN 1991-1-4 — Carichi vento
 */

import { WindowConfig, GeometryResult, ValidationIssue } from '../types';

interface EngineeringCtx {
  freccia_mm?: number;
  freccia_amm_mm?: number;
  pesoAnte_kg?: number;
  Uw?: number;
}

export function validateConfig(
  config: WindowConfig,
  geo: GeometryResult,
  eng?: EngineeringCtx
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const pT = config.profileTelaio;
  const pA = config.profileAnta;

  if (!geo.valid) return issues;

  // ─── 1. COMPATIBILITÀ GEOMETRICA PROFILI ──────────────────────────────────

  // [ERR] Sormonto anta > collo telaio → anta non entra in battuta
  if (pA.overlap_mm > pT.neck_mm + 1) {
    issues.push({
      severity: 'error',
      code: 'OVERLAP_EXCEEDS_NECK',
      title: 'Sormonto anta supera collo telaio',
      detail: `Il sormonto dell'anta (${pA.overlap_mm}mm) supera il collo del telaio (${pT.neck_mm}mm). L'anta non entra fisicamente in battuta. Ridurre il sormonto o usare un profilo telaio con collo maggiore.`,
      norm: 'EN 14351-1 §4.3.2',
    });
  }

  // [WARN] Sormonto anta insufficiente (< 8mm) → tenuta battuta compromessa
  if (pA.overlap_mm < 8 && pA.section_type !== 'quad') {
    issues.push({
      severity: 'warning',
      code: 'OVERLAP_TOO_SMALL',
      title: 'Sormonto anta insufficiente',
      detail: `Sormonto attuale: ${pA.overlap_mm}mm. Raccomandato ≥ 8mm per garantire tenuta aria e acqua secondo EN 12207 e EN 12208.`,
      norm: 'EN 12207/12208',
    });
  }

  // ─── 2. DIMENSIONI LUCE ───────────────────────────────────────────────────

  // [WARN] Anta troppo stretta
  if (geo.antaW_netta < 250 && geo.antaW_netta > 0) {
    issues.push({
      severity: 'warning',
      code: 'ANTA_TOO_NARROW',
      title: 'Anta molto stretta',
      detail: `Larghezza netta anta: ${geo.antaW_netta.toFixed(0)}mm (< 250mm). Difficoltà di movimentazione e tenuta; valutare un numero inferiore di ante.`,
      norm: 'EN 13126-1',
    });
  }

  // [WARN] Anta molto larga → doppio punto chiusura
  if (geo.antaW_cut > 1000) {
    issues.push({
      severity: 'warning',
      code: 'ANTA_WIDE',
      title: 'Anta larga — chiusura multipunto',
      detail: `Larghezza taglio anta: ${geo.antaW_cut.toFixed(0)}mm > 1000mm. Raccomandato sistema di chiusura a più punti e cerniere certificate EN 1935 cat. ≥ 5.`,
      norm: 'EN 13126-3',
    });
  }

  // [WARN] Anta molto alta → cerniera aggiuntiva
  if (geo.antaH_cut > 2200) {
    issues.push({
      severity: 'warning',
      code: 'ANTA_TALL',
      title: 'Anta alta — cerniera aggiuntiva',
      detail: `Altezza taglio anta: ${geo.antaH_cut.toFixed(0)}mm > 2200mm. Aggiungere una terza cerniera a 1/2 altezza per ridurre i momenti di inflessione e il carico sulla ferramenta.`,
      norm: 'EN 13126-1 Tab. 1',
    });
  }

  // ─── 3. PROPORZIONI STRUTTURALI ───────────────────────────────────────────

  // [WARN] Rapporto H/L fuori range → flambaggio montante
  if (config.H > 0 && config.L > 0) {
    const ratio = config.H / config.L;
    if (ratio > 5) {
      issues.push({
        severity: 'warning',
        code: 'HIGH_ASPECT_RATIO',
        title: `Proporzioni fuori range (H/L = ${ratio.toFixed(1)})`,
        detail: `Struttura molto slanciata. I montanti laterali sono soggetti a carichi di flambaggio elevati con vento. Verificare la resistenza alla spinta laterale e aumentare il momento di inerzia del profilo.`,
        norm: 'EN 1991-1-4 §7.2',
      });
    }
    if (ratio < 0.3) {
      issues.push({
        severity: 'info',
        code: 'LOW_ASPECT_RATIO',
        title: `Struttura molto tozza (H/L = ${ratio.toFixed(1)})`,
        detail: `I traversi superiore e inferiore sono i profili critici per il carico vento. Verificare la freccia trasversale.`,
      });
    }
  }

  // ─── 4. INVERTITORE BATTUTA ───────────────────────────────────────────────

  if (config.numAnte > 1 && config.invertitoreSpessore < 8) {
    issues.push({
      severity: 'warning',
      code: 'INVERTITORE_THIN',
      title: 'Invertitore di battuta troppo sottile',
      detail: `Spessore invertitore: ${config.invertitoreSpessore}mm (< 8mm). La tenuta alla pioggia battente nel nodo centrale potrebbe essere compromessa.`,
      norm: 'EN 12208 classe ≥ 3A',
    });
  }

  // ─── 5. FRECCIA (passato dal motore ingegneria) ───────────────────────────

  if (eng?.freccia_mm !== undefined && eng?.freccia_amm_mm !== undefined) {
    if (!eng.freccia_ok) {
      issues.push({
        severity: 'error',
        code: 'DEFLECTION_EXCEEDED',
        title: `Freccia superata (${eng.freccia_mm.toFixed(1)} / ${eng.freccia_amm_mm.toFixed(1)} mm amm.)`,
        detail: `La freccia calcolata del montante (${eng.freccia_mm.toFixed(2)}mm) supera il limite normativo di L/200 = ${eng.freccia_amm_mm.toFixed(2)}mm. Aumentare il momento di inerzia del profilo o ridurre la luce libera.`,
        norm: 'EN 14351-1 Annex B',
      });
    } else if (eng.freccia_mm > eng.freccia_amm_mm * 0.75) {
      issues.push({
        severity: 'warning',
        code: 'DEFLECTION_HIGH',
        title: `Freccia elevata (${eng.freccia_mm.toFixed(1)} / ${eng.freccia_amm_mm.toFixed(1)} mm)`,
        detail: `La freccia è all'75% del limite ammissibile. Considerare un profilo con maggiore rigidità.`,
        norm: 'EN 14351-1 Annex B',
      });
    }
  }

  // ─── 6. PESO ANTE ────────────────────────────────────────────────────────

  if (eng?.pesoAnte_kg !== undefined && eng.pesoAnte_kg > 120) {
    issues.push({
      severity: 'warning',
      code: 'ANTA_HEAVY',
      title: `Anta molto pesante (${eng.pesoAnte_kg.toFixed(0)} kg)`,
      detail: `Peso anta > 120kg: richiede ferramenta speciale certificata e verifica strutturale individuale. Considerare anta scorrevole a ribalta.`,
      norm: 'EN 13126-1 cat. 7',
    });
  }

  // ─── 7. TRASMITTANZA TERMICA (DM Requisiti Minimi Italia) ────────────────

  if (eng?.Uw !== undefined && eng.Uw > 0) {
    if (eng.Uw > 3.2) {
      issues.push({
        severity: 'warning',
        code: 'UW_HIGH',
        title: `Uw = ${eng.Uw.toFixed(2)} W/m²K — non conforme zona E/F`,
        detail: `La trasmittanza termica supera i limiti minimi per le zone climatiche E (1.9) e F (1.5). In zona C/D si supera il limite di 2.6/2.1. Usare vetro basso emissivo e profilo con taglio termico.`,
        norm: 'DM 26/06/2015 + Decreto 6/8/2020',
      });
    } else if (eng.Uw > 1.9) {
      issues.push({
        severity: 'info',
        code: 'UW_MEDIUM',
        title: `Uw = ${eng.Uw.toFixed(2)} W/m²K — verifica zona climatica`,
        detail: `Conforme zone A-D. Non conforme zona E (max 1.9) e F (max 1.5). Per incentivi fiscali (Superbonus/Ecobonus) verificare il limite di zona.`,
        norm: 'DM 26/06/2015',
      });
    }
  }

  // ─── 8. LUCE VETRO MINIMA ───────────────────────────────────────────────

  if (geo.antaW_netta < 100 || geo.antaH_netta < 100) {
    issues.push({
      severity: 'error',
      code: 'GLASS_TOO_SMALL',
      title: 'Luce vetro insufficiente',
      detail: `Luce netta vetro: ${geo.antaW_netta.toFixed(0)} × ${geo.antaH_netta.toFixed(0)} mm. Dimensione minima pratica: 100×100mm. Rivedere le tolleranze o il numero di ante.`,
    });
  }

  // ─── 9. TELAIO TROPPO SOTTILE RISPETTO AL SERRAMENTO ────────────────────

  if (pT.base_mm < 35 && (config.L > 1400 || config.H > 2000)) {
    issues.push({
      severity: 'warning',
      code: 'FRAME_THIN_LARGE',
      title: 'Profilo telaio sottile per struttura grande',
      detail: `Base telaio ${pT.base_mm}mm su struttura ${config.L}×${config.H}mm. Per serramenti grandi si raccomanda base ≥ 45mm per adeguata rigidezza perimetrale.`,
    });
  }

  return issues;
}
