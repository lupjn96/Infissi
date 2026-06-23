/**
 * Motore di Calcolo Ingegneristico — SerrCAD Pro v2
 *
 * Modulo: Peso, Ferramenta, Freccia, Trasmittanza Termica
 *
 * Riferimenti:
 * - EN ISO 10077-1:2017 — Trasmittanza termica finestre/porte
 * - EN ISO 10077-2:2017 — Trasmittanza profili (metodo numerico)
 * - EN 1991-1-4:2005 — Carichi da vento
 * - EN 14351-1:2006+A2:2016 — Prestazioni finestre esterne
 * - EN 13126-1:2018 — Ferramenta infissi
 * - EN 1935:2002 — Cerniere (classificazione)
 * - DM 26/06/2015 + Decreto 6/8/2020 — Requisiti minimi Italia
 */

import {
  WindowConfig, GeometryResult, VetroPreset, Profile,
  AntaEngineering, EngineeringResult, FerramantaResult
} from '../types';

// ── Costanti Materiali ────────────────────────────────────────────────────────

/** Modulo di elasticità longitudinale (MPa = N/mm²) */
const E_AL = 70_000;   // Alluminio EN AW-6060/6063 T5 (EN 1999-1-1)
const E_FE = 210_000;  // Acciaio S235 (EN 1993-1-1) — usato per ferro laminato

/** Densità (kg/m³) */
const RHO_AL = 2_700;
const RHO_FE = 7_850;

/** Pressione vento di riferimento (kN/m²) — Zona B Italia, altitudine < 500m */
const P_VENTO_REF_KN_M2 = 0.5;

function getE(mat: string): number { return mat === 'ferro' ? E_FE : E_AL; }
function getRho(mat: string): number { return mat === 'ferro' ? RHO_FE : RHO_AL; }

// ── Vetro Presets ─────────────────────────────────────────────────────────────

export const VETRO_PRESETS: VetroPreset[] = [
  {
    id: 'sg6',
    nome: 'Singolo 6mm',
    tipo: 'singolo',
    spessore_totale: 6,
    Ug: 5.8,
    peso_kg_m2: 15,
    descrizione: 'Vetro float singolo. Solo ambienti interni o climi caldi.',
  },
  {
    id: 'dg4_12_4',
    nome: 'Camera 4/12/4 Aria',
    tipo: 'camera',
    spessore_totale: 20,
    Ug: 3.0,
    peso_kg_m2: 20,
    descrizione: 'Vetrocamera standard con aria. Uso residenziale base.',
  },
  {
    id: 'dg4_16_4',
    nome: 'Camera 4/16/4 Aria',
    tipo: 'camera',
    spessore_totale: 24,
    Ug: 2.8,
    peso_kg_m2: 20,
    descrizione: 'Vetrocamera intercapedine 16mm con aria. Standard EN.',
  },
  {
    id: 'dg4_16_4_ar',
    nome: 'Camera 4/16/4 Argon',
    tipo: 'camera',
    spessore_totale: 24,
    Ug: 2.4,
    peso_kg_m2: 20,
    descrizione: 'Vetrocamera con argon (90%). Riduzione 20% trasmittanza vs aria.',
  },
  {
    id: 'dg4_20_4_le_ar',
    nome: 'Basso-e 4/20/4 Argon',
    tipo: 'camera',
    spessore_totale: 28,
    Ug: 1.1,
    peso_kg_m2: 20,
    descrizione: 'Vetro basso emissivo (ε = 0.03) + argon 90%. Standard Ecobonus.',
  },
  {
    id: 'dg6_20_6_le_ar',
    nome: 'Basso-e 6/20/6 Argon — Acustico',
    tipo: 'camera',
    spessore_totale: 32,
    Ug: 1.0,
    peso_kg_m2: 30,
    descrizione: 'Vetro basso-e + rinforzo acustico (Rw ≈ 36dB). Climi rumorosi.',
  },
  {
    id: 'tg4_14_4_14_4_ar',
    nome: 'Triplo 4/14/4/14/4 Argon',
    tipo: 'triplo',
    spessore_totale: 40,
    Ug: 0.7,
    peso_kg_m2: 30,
    descrizione: 'Triplo vetrocamera con argon. Per zone F (Bolzano, Aosta).',
  },
  {
    id: 'tg4_14_4_14_4_kr',
    nome: 'Triplo 4/14/4/14/4 Kripton — Passivhaus',
    tipo: 'triplo',
    spessore_totale: 40,
    Ug: 0.5,
    peso_kg_m2: 30,
    descrizione: 'Triplo vetrocamera con kripton. Standard Passivhaus / NZEB.',
  },
];

// ── Peso Lineare Profilo ───────────────────────────────────────────────────────

/**
 * Calcola il peso per metro lineare di un profilo.
 * Se il profilo ha il campo `peso_lineare_kg_m` compilato (da database), lo usa direttamente.
 * Altrimenti stima geometricamente dalla sezione trasversale.
 *
 * NOTA: I valori geometrici sono conservativi (profilo pieno ridotto).
 * Per dati precisi, inserire il peso dal catalogo costruttore nel campo apposito.
 */
export function pesoLineare(p: Profile): number {
  if (p.peso_lineare_kg_m && p.peso_lineare_kg_m > 0) return p.peso_lineare_kg_m;

  const t = Math.max(p.thickness_mm, 1);
  const rho = getRho(p.material) * 1e-9; // kg/mm³

  let area_mm2 = 0;
  switch (p.section_type) {
    case 'Z':
    case 'L':
      // Due alette + collo, sezione aperta
      area_mm2 = (2 * p.wing_mm + p.neck_mm) * t;
      break;
    case 'T':
      area_mm2 = (p.wing_mm * 2 + p.neck_mm) * t;
      break;
    case 'quad':
      // Tubo quadro cavo: (B² - bi²) dove bi = B - 2t
      const bi = Math.max(0, p.base_mm - 2 * t);
      area_mm2 = p.base_mm * p.base_mm - bi * bi;
      break;
  }

  return area_mm2 * rho * 1000; // converte in kg/m
}

// ── Momento di Inerzia ────────────────────────────────────────────────────────

/**
 * Momento di inerzia della sezione trasversale rispetto all'asse baricentrico.
 * Usa il valore del costruttore (`inerzia_mm4`) se disponibile.
 * Altrimenti stima con formula semplificata (ridotta per sezioni aperte).
 *
 * IMPORTANTE: Per la verifica di freccia normativa usare SEMPRE i dati
 * certificati del costruttore. La stima qui è di sicurezza (conservativa).
 */
export function momentoInerzia(p: Profile): number {
  if (p.inerzia_mm4 && p.inerzia_mm4 > 0) return p.inerzia_mm4;

  const t = p.thickness_mm;
  const h = p.height_mm;
  const b = p.base_mm;

  switch (p.section_type) {
    case 'quad': {
      const bi = Math.max(0, b - 2 * t);
      return (Math.pow(b, 4) - Math.pow(bi, 4)) / 12;
    }
    default: {
      // Profilo aperto → riduzione ~12% rispetto alla sezione equivalente solida
      return (b * Math.pow(h, 3)) / 12 * 0.12;
    }
  }
}

// ── Freccia Montante ──────────────────────────────────────────────────────────

/**
 * Verifica freccia su montante laterale dell'anta.
 *
 * Schema di calcolo: trave a due appoggi con carico uniformemente distribuito.
 *   δmax = 5qL⁴ / (384EI)
 *
 * Carico q = pressione vento × larghezza tributaria dell'anta
 * (area contributiva = metà della larghezza anta, proiettata sul montante)
 *
 * Limite normativo: δamm = min(L/200, 8mm) — EN 14351-1 Annex B
 */
export function verificaFreccia(
  L_mm: number,         // luce libera del montante (= altezza netta anta)
  antaW_m: number,      // larghezza netta anta in metri
  profile: Profile
): { freccia_mm: number; freccia_amm_mm: number; ok: boolean } {
  const E = getE(profile.material);
  const I = momentoInerzia(profile);

  // Carico lineare uniformemente distribuito (N/mm)
  const q_Nmm = (P_VENTO_REF_KN_M2 * 1000 * antaW_m) / 1000;

  const freccia_mm = I > 0
    ? (5 * q_Nmm * Math.pow(L_mm, 4)) / (384 * E * I)
    : 0;
  const freccia_amm_mm = Math.min(L_mm / 200, 8);

  return {
    freccia_mm: Math.round(freccia_mm * 100) / 100,
    freccia_amm_mm: Math.round(freccia_amm_mm * 100) / 100,
    ok: freccia_mm <= freccia_amm_mm,
  };
}

// ── Ferramenta ────────────────────────────────────────────────────────────────

/**
 * Dimensionamento automatico ferramenta secondo EN 13126-1 / EN 1935.
 *
 * Categoria cerniere EN 1935:
 * Cat. 1-3: ≤ 40kg   Cat. 5: ≤ 80kg   Cat. 7: ≤ 120kg   Cat. 8+: > 120kg
 */
export function dimensionaFerramenta(pesoKg: number, altezzaMm: number): FerramantaResult {
  const note: string[] = [];
  let numCerniere = 2;
  let tipoCerniere = 'Cerniera standard acciaio inox (EN 1935 – Cat. 3)';
  let capacitaKg = 40;

  if (pesoKg > 120) {
    numCerniere = 5;
    tipoCerniere = 'Cerniera a cuscinetto pesante + consulenza strutturale (EN 1935 – Cat. 8)';
    capacitaKg = 160;
    note.push('⚠ Verifica strutturale individuale obbligatoria');
    note.push('Valutare anta scorrevole a ribalta o ante fisse + vasistas');
  } else if (pesoKg > 80) {
    numCerniere = 4;
    tipoCerniere = 'Cerniera rinforzata a cuscinetto (EN 1935 – Cat. 7)';
    capacitaKg = 120;
    note.push('Carter anti-estrazione raccomandato');
  } else if (pesoKg > 40) {
    numCerniere = 3;
    tipoCerniere = 'Cerniera rinforzata (EN 1935 – Cat. 5)';
    capacitaKg = 80;
  }

  if (altezzaMm > 2400 && numCerniere < 3) {
    numCerniere = 3;
    note.push('3ª cerniera aggiunta: anta alta > 2400mm (EN 13126-1 Tab.1)');
  }

  if (pesoKg > 50) note.push('Chiusura multipunto raccomandata (EN 12209)');
  if (pesoKg > 70) note.push('Considerare maniglione ergonomico antipanico');

  return { numCerniere, tipoCerniere, capacitaKg, noteSpeciali: note };
}

// ── Trasmittanza Termica Uw ───────────────────────────────────────────────────

/**
 * Calcola la trasmittanza termica dell'infisso completo.
 *
 * Formula (EN ISO 10077-1:2017):
 *   Uw = [Σ(Af,i × Uf,i) + Σ(Ag,j × Ug,j) + Σ(lg,j × Ψg,j)] / Aw
 *
 * Semplificazione applicata:
 * - Area profili Af = Aw − Ag (profili non disegnati nel dettaglio)
 * - Uf stimato da materiale se non specificato
 * - Ψg = 0.08 W/mK (Al standard), 0.05 (Al TGI), 0.04 (triplo)
 */
export function calcolaUw(config: WindowConfig, geo: GeometryResult, vetro: VetroPreset): number {
  const Aw = (config.L * config.H) / 1e6;
  if (Aw <= 0) return 0;

  const antaW_m = geo.antaW_netta / 1000;
  const antaH_m = geo.antaH_netta / 1000;
  const Ag = Math.max(0, antaW_m * antaH_m * config.numAnte);
  const Af = Math.max(0, Aw - Ag);

  // Uf — stima da tipo profilo se non nel database
  const pT = config.profileTelaio;
  let Uf = pT.Uf;
  if (!Uf || Uf <= 0) {
    const isRPT = pT.name.toLowerCase().includes('rpt') || pT.name.toLowerCase().includes('termico');
    Uf = pT.material === 'ferro' ? 5.8 : isRPT ? 1.8 : 3.2;
  }

  // Ψg (coefficiente lineare distanziale del distanziale)
  const Psi_g = vetro.tipo === 'triplo' ? 0.04 : vetro.Ug < 1.5 ? 0.05 : 0.08;

  // Perimetro vetri
  const lg = 2 * (antaW_m + antaH_m) * config.numAnte;

  const Uw = (Af * Uf + Ag * vetro.Ug + lg * Psi_g) / Aw;
  return Math.round(Uw * 100) / 100;
}

// ── Classe Energetica Infisso ─────────────────────────────────────────────────

export function classeTermica(Uw: number): { label: string; color: string } {
  if (Uw <= 0.8) return { label: 'A+++', color: '#059669' };
  if (Uw <= 1.0) return { label: 'A++',  color: '#10b981' };
  if (Uw <= 1.2) return { label: 'A+',   color: '#34d399' };
  if (Uw <= 1.4) return { label: 'A',    color: '#6ee7b7' };
  if (Uw <= 1.8) return { label: 'B',    color: '#fbbf24' };
  if (Uw <= 2.3) return { label: 'C',    color: '#f59e0b' };
  if (Uw <= 2.8) return { label: 'D',    color: '#f97316' };
  if (Uw <= 3.5) return { label: 'E',    color: '#ef4444' };
  if (Uw <= 4.5) return { label: 'F',    color: '#dc2626' };
  return { label: 'G', color: '#991b1b' };
}

// Zone climatiche italiane con limiti Uw DM 26/6/2015 + Decreto 6/8/2020
export const ZONE_CLIMATICHE = [
  { zona: 'A', citta: 'Palermo, Agrigento, Lampedusa', Uw_max: 5.5 },
  { zona: 'B', citta: 'Napoli, Bari, Catanzaro',       Uw_max: 3.2 },
  { zona: 'C', citta: 'Roma, Firenze, Cagliari',       Uw_max: 2.6 },
  { zona: 'D', citta: 'Genova, Trieste, Venezia',      Uw_max: 2.1 },
  { zona: 'E', citta: 'Bologna, Milano, Torino',       Uw_max: 1.9 },
  { zona: 'F', citta: 'Bolzano, Aosta, Cuneo (mont.)', Uw_max: 1.5 },
];

// ── Calcolo Peso Anta ────────────────────────────────────────────────────────

export function calcolaPesoAnta(
  geo: GeometryResult,
  profileAnta: Profile,
  vetro: VetroPreset
): { peso_profili_kg: number; peso_vetro_kg: number; peso_totale_kg: number } {
  const kgM = pesoLineare(profileAnta);
  const perimM = (geo.antaH_cut * 2 + geo.antaW_cut * 2) / 1000;
  const peso_profili = kgM * perimM;

  const Ag_m2 = (geo.antaW_netta / 1000) * (geo.antaH_netta / 1000);
  const peso_vetro = Ag_m2 * vetro.peso_kg_m2;

  return {
    peso_profili_kg: Math.round(peso_profili * 100) / 100,
    peso_vetro_kg: Math.round(peso_vetro * 100) / 100,
    peso_totale_kg: Math.round((peso_profili + peso_vetro) * 100) / 100,
  };
}

// ── Risultato Ingegneria Completo ─────────────────────────────────────────────

export function calcolaEngineering(
  config: WindowConfig,
  geo: GeometryResult,
  vetro: VetroPreset
): EngineeringResult {
  const empty: EngineeringResult = {
    ante: [],
    peso_totale_struttura_kg: 0,
    Uw: 0,
    classeT: { label: '—', color: 'var(--text-muted)' },
    area_tot_m2: 0,
    area_vetro_m2: 0,
  };

  if (!geo.valid) return empty;

  const Uw = calcolaUw(config, geo, vetro);
  const classeT = classeTermica(Uw);

  const ante: AntaEngineering[] = Array.from({ length: config.numAnte }, (_, i) => {
    const pesi = calcolaPesoAnta(geo, config.profileAnta, vetro);
    const ferramenta = dimensionaFerramenta(pesi.peso_totale_kg, geo.antaH_cut);
    const fr = verificaFreccia(geo.antaH_cut, geo.antaW_netta / 1000, config.profileAnta);
    return {
      index: i,
      peso_profili_kg: pesi.peso_profili_kg,
      peso_vetro_kg: pesi.peso_vetro_kg,
      peso_totale_kg: pesi.peso_totale_kg,
      ferramenta,
      freccia_mm: fr.freccia_mm,
      freccia_amm_mm: fr.freccia_amm_mm,
      freccia_ok: fr.ok,
    };
  });

  const kgMTelaio = pesoLineare(config.profileTelaio);
  const perimTelaio = (config.L * 2 + config.H * 2) / 1000;
  const pesoTelaio = kgMTelaio * perimTelaio;
  const peso_ante = ante.reduce((s, a) => s + a.peso_totale_kg, 0);

  const area_tot_m2 = (config.L * config.H) / 1e6;
  const area_vetro_m2 = (geo.antaW_netta / 1000) * (geo.antaH_netta / 1000) * config.numAnte;

  return {
    ante,
    peso_totale_struttura_kg: Math.round((pesoTelaio + peso_ante) * 100) / 100,
    Uw,
    classeT,
    area_tot_m2: Math.round(area_tot_m2 * 1000) / 1000,
    area_vetro_m2: Math.round(area_vetro_m2 * 1000) / 1000,
  };
}
