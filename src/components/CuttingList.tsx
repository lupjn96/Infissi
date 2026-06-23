import { useState } from 'react';
import { CutPiece, GeometryResult, OptimizationResult, EngineeringResult, VetroPreset } from '../types';
import { ZONE_CLIMATICHE } from '../lib/engineering';

const BAR_LENGTH = 6000;
const BLADE_KERF = 4;

interface Props {
  pieces: CutPiece[];
  optimization: OptimizationResult;
  geometry: GeometryResult;
  engineering: EngineeringResult;
  vetro: VetroPreset;
}

type Tab = 'distinta' | 'nesting' | 'analisi';

export default function CuttingList({ pieces, optimization, geometry, engineering, vetro }: Props) {
  const [tab, setTab] = useState<Tab>('distinta');

  return (
    <aside
      className="panel-glass panel-glass-right"
      style={{ width: 340, minWidth: 340, display: 'flex', flexDirection: 'column', overflow: 'hidden', flexShrink: 0 }}
    >
      {/* Tab bar */}
      <div
        className="no-print"
        style={{ display: 'flex', padding: '10px 10px 0', gap: 2, borderBottom: '1px solid var(--border)', background: 'rgba(0,0,0,0.2)', flexShrink: 0 }}
      >
        {([
          { id: 'distinta', label: '📋 Distinta' },
          { id: 'nesting',  label: '⚡ Nesting' },
          { id: 'analisi',  label: '🔬 Analisi' },
        ] as { id: Tab; label: string }[]).map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              flex: 1, padding: '7px 0', fontSize: 11, fontWeight: 600,
              cursor: 'pointer', border: 'none', background: 'transparent',
              borderBottom: tab === t.id ? '2px solid var(--accent-blue)' : '2px solid transparent',
              color: tab === t.id ? 'var(--accent-blue)' : 'var(--text-muted)',
              marginBottom: -1, transition: 'all 0.15s',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div style={{ flex: 1, overflowY: 'auto', paddingBottom: 'env(safe-area-inset-bottom)' }}>
        {tab === 'distinta' && <TabDistinta pieces={pieces} geometry={geometry} />}
        {tab === 'nesting'  && <TabNesting optimization={optimization} geometry={geometry} />}
        {tab === 'analisi'  && <TabAnalisi engineering={engineering} vetro={vetro} geometry={geometry} />}
      </div>

      {/* Print: Pagina 2 */}
      <PrintPage pieces={pieces} optimization={optimization} />
    </aside>
  );
}

// ── TAB 1: DISTINTA DI TAGLIO ─────────────────────────────────────────────────

function TabDistinta({ pieces, geometry }: { pieces: CutPiece[]; geometry: GeometryResult }) {
  const groups: { label: string; cat: string }[] = [
    { label: 'Telaio Esterno', cat: 'telaio' },
    { label: 'Perimetro Ante', cat: 'anta' },
    { label: 'Divisori', cat: 'nodo' },
  ];

  const exportCSV = () => {
    const BOM = '\uFEFF';
    const header = 'Componente;Codice Profilo;Quantità;Lunghezza (mm);Taglio (°);Categoria\n';
    const rows = pieces.map(p =>
      `"${p.component}";"${p.profileCode}";${p.quantity};${p.length_mm.toFixed(1)};${p.cut_angle};"${p.category}"`
    ).join('\n');
    const blob = new Blob([BOM + header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SerrCAD-Distinta-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ padding: '12px 13px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <p className="section-label" style={{ margin: 0 }}>Distinta di Taglio</p>
        <button className="btn-ghost" style={{ fontSize: 10, padding: '4px 10px' }} onClick={exportCSV}>
          ↓ CSV
        </button>
      </div>

      {!geometry.valid ? (
        <p style={{ color: 'var(--text-muted)', fontSize: 11, textAlign: 'center', padding: '20px 0' }}>Inserisci dimensioni valide.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {groups.map(g => {
            const gp = pieces.filter(p => p.category === g.cat);
            if (gp.length === 0) return null;
            return (
              <div key={g.cat}>
                <p style={{ fontSize: 9, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 5 }}>
                  — {g.label} —
                </p>
                <div style={{ borderRadius: 7, overflow: 'hidden', border: '1px solid var(--border)' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
                    <thead>
                      <tr style={{ background: 'rgba(255,255,255,0.03)' }}>
                        <th style={TH}>Componente</th>
                        <th style={{ ...TH, textAlign: 'center', width: 24 }}>Pz</th>
                        <th style={{ ...TH, textAlign: 'right', width: 80 }}>Misura</th>
                        <th style={{ ...TH, textAlign: 'center', width: 30 }}>°</th>
                      </tr>
                    </thead>
                    <tbody>
                      {gp.map((p, i) => (
                        <tr key={i} style={{ borderTop: '1px solid var(--border)', background: i % 2 === 1 ? 'rgba(255,255,255,0.012)' : 'transparent' }}>
                          <td style={{ ...TD }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                              <div style={{ width: 5, height: 5, borderRadius: 1, background: p.color, flexShrink: 0 }} />
                              <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{p.component}</span>
                            </div>
                            <div style={{ fontSize: 9, color: 'var(--text-muted)', marginLeft: 10, fontFamily: 'monospace' }}>{p.profileCode}</div>
                          </td>
                          <td style={{ ...TD, textAlign: 'center', color: 'var(--text-muted)' }}>{p.quantity}</td>
                          <td style={{ ...TD, textAlign: 'right', fontFamily: 'monospace', color: p.color, fontWeight: 700 }}>
                            {p.length_mm.toFixed(1)}
                          </td>
                          <td style={{ ...TD, textAlign: 'center', color: 'var(--text-muted)' }}>{p.cut_angle}°</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
          <div className="card" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <Kpi label="Luce H interna" value={`${geometry.H_luce.toFixed(0)} mm`} color="var(--text-secondary)" />
            <Kpi label="Luce L interna" value={`${geometry.L_luce.toFixed(0)} mm`} color="var(--text-secondary)" />
            <Kpi label="Taglio Anta H" value={`${geometry.antaH_cut.toFixed(1)} mm`} color="var(--accent-green)" />
            <Kpi label="Taglio Anta W" value={`${geometry.antaW_cut.toFixed(1)} mm`} color="var(--accent-green)" />
          </div>
        </div>
      )}
    </div>
  );
}

// ── TAB 2: PIANO DI NESTING ───────────────────────────────────────────────────

function TabNesting({ optimization, geometry }: { optimization: OptimizationResult; geometry: GeometryResult }) {
  const { totalBars, wastePercent, totalLength } = optimization;
  const wasteColor = wastePercent < 10 ? 'var(--accent-green)' : wastePercent < 22 ? 'var(--accent-amber)' : 'var(--accent-red)';

  return (
    <div style={{ padding: '12px 13px' }}>
      <p className="section-label">Piano di Nesting — Barre 6m · Lama {BLADE_KERF}mm</p>

      <div className="card" style={{ marginBottom: 12, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <Kpi label="Barre necessarie" value={`${totalBars} pz`} color="var(--accent-neon)" />
        <Kpi label="Sfrido totale" value={`${wastePercent.toFixed(1)}%`} color={wasteColor} />
        <Kpi label="Metallo tagliato" value={`${(totalLength / 1000).toFixed(2)} m`} color="var(--text-secondary)" />
        <Kpi label="Capacità totale" value={`${(optimization.totalCapacity / 1000).toFixed(0)} m`} color="var(--text-muted)" />
      </div>

      {!geometry.valid && (
        <p style={{ color: 'var(--text-muted)', fontSize: 11, textAlign: 'center', padding: '20px 0' }}>
          Inserisci dimensioni valide per il piano nesting.
        </p>
      )}

      {optimization.bars.map((bar, bi) => (
        <div key={bi} style={{ marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <span style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'monospace', fontWeight: 700 }}>Barra {bi + 1}</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <span style={{ fontSize: 9, color: wasteColor, fontFamily: 'monospace' }}>
                sfrido {bar.sfrido_mm}mm
              </span>
              <span style={{ fontSize: 9, color: bar.efficiency > 90 ? 'var(--accent-green)' : 'var(--text-muted)', fontFamily: 'monospace', fontWeight: 700 }}>
                {bar.efficiency.toFixed(0)}%
              </span>
            </div>
          </div>
          {/* Visual */}
          <div style={{ height: 10, background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)', borderRadius: 4, overflow: 'hidden', display: 'flex', gap: 0.5 }}>
            {bar.items.map((item, ii) => (
              <div key={ii} title={`${item.label}: ${item.length_mm}mm`}
                style={{ height: '100%', width: `${(item.length_mm / BAR_LENGTH) * 100}%`, background: item.color, opacity: 0.85, flexShrink: 0 }} />
            ))}
            <div style={{ flex: 1, background: 'repeating-linear-gradient(45deg, rgba(255,255,255,0.04) 0, rgba(255,255,255,0.04) 2px, transparent 2px, transparent 6px)' }} />
          </div>
          {/* Items */}
          <div style={{ marginTop: 4, display: 'flex', flexDirection: 'column', gap: 2 }}>
            {bar.items.map((item, ii) => (
              <div key={ii} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <div style={{ width: 6, height: 6, borderRadius: 1, background: item.color, flexShrink: 0 }} />
                <span style={{ fontSize: 9, color: 'var(--text-muted)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.label}</span>
                <span style={{ fontSize: 9, color: 'var(--text-secondary)', fontFamily: 'monospace', flexShrink: 0 }}>{item.length_mm}mm</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── TAB 3: ANALISI TECNICA ────────────────────────────────────────────────────

function TabAnalisi({ engineering, vetro, geometry }: { engineering: EngineeringResult; vetro: VetroPreset; geometry: GeometryResult }) {
  const { ante, peso_totale_struttura_kg, Uw, classeT, area_tot_m2, area_vetro_m2 } = engineering;

  if (!geometry.valid) {
    return <p style={{ color: 'var(--text-muted)', fontSize: 11, textAlign: 'center', padding: '24px 0' }}>Inserisci dimensioni valide.</p>;
  }

  const fc_factor = area_tot_m2 > 0 ? (area_vetro_m2 / area_tot_m2) * 100 : 0;

  return (
    <div style={{ padding: '12px 13px', display: 'flex', flexDirection: 'column', gap: 12 }}>

      {/* ── Peso Struttura ── */}
      <section>
        <p className="section-label">Pesi Strutturali</p>
        <div className="card" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
          <Kpi label="Peso tot. struttura" value={`${peso_totale_struttura_kg.toFixed(1)} kg`} color="var(--accent-blue)" />
          <Kpi label="Area infisso" value={`${area_tot_m2.toFixed(3)} m²`} color="var(--text-secondary)" />
          <Kpi label="Area vetrata" value={`${area_vetro_m2.toFixed(3)} m²`} color="var(--accent-neon)" />
          <Kpi label="Fattore luce" value={`${fc_factor.toFixed(0)}%`} color={fc_factor > 65 ? 'var(--accent-green)' : 'var(--text-muted)'} />
        </div>

        {ante.map((a) => (
          <div key={a.index} className="card" style={{ marginBottom: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent-green)' }}>Anta {a.index + 1}</span>
              <span style={{ fontSize: 12, fontWeight: 800, fontFamily: 'monospace', color: a.peso_totale_kg > 100 ? 'var(--accent-red)' : 'var(--accent-neon)' }}>
                {a.peso_totale_kg.toFixed(1)} kg
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginBottom: 8 }}>
              <MiniKpi label="Profili" value={`${a.peso_profili_kg.toFixed(1)} kg`} />
              <MiniKpi label="Vetro" value={`${a.peso_vetro_kg.toFixed(1)} kg`} />
              <MiniKpi label={vetro.nome.split(' ')[0]} value={`Ug ${vetro.Ug}`} />
            </div>

            {/* Freccia */}
            <FrecciaBadge freccia={a.freccia_mm} ammessa={a.freccia_amm_mm} ok={a.freccia_ok} />

            {/* Ferramenta */}
            <div style={{ marginTop: 8, padding: '7px 9px', background: 'rgba(0,0,0,0.3)', borderRadius: 7, border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)' }}>Ferramenta — EN 13126</span>
                <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--accent-amber)', fontFamily: 'monospace' }}>
                  {a.ferramenta.numCerniere}× cerniere
                </span>
              </div>
              <p style={{ fontSize: 10, color: 'var(--text-muted)', lineHeight: 1.4 }}>{a.ferramenta.tipoCerniere}</p>
              <p style={{ fontSize: 9, color: 'var(--text-muted)', marginTop: 2 }}>Portata certificata: ≤ {a.ferramenta.capacitaKg} kg</p>
              {a.ferramenta.noteSpeciali.map((n, ni) => (
                <p key={ni} style={{ fontSize: 9.5, color: 'var(--accent-amber)', marginTop: 3, lineHeight: 1.4 }}>• {n}</p>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* ── Termica ── */}
      <section>
        <p className="section-label">Analisi Termica — EN ISO 10077-1</p>
        <div className="card" style={{ marginBottom: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div>
              <p style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Trasmittanza totale infisso</p>
              <p style={{ fontSize: 22, fontWeight: 800, fontFamily: 'monospace', color: 'var(--text-primary)', letterSpacing: '-1px' }}>
                {Uw.toFixed(2)}
                <span style={{ fontSize: 12, fontWeight: 400, color: 'var(--text-muted)', marginLeft: 4 }}>W/m²K</span>
              </p>
            </div>
            <div style={{
              width: 52, height: 52,
              border: `3px solid ${classeT.color}`,
              borderRadius: 10,
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              boxShadow: `0 0 16px ${classeT.color}50`,
            }}>
              <span style={{ fontSize: 16, fontWeight: 900, color: classeT.color, letterSpacing: '-0.5px' }}>{classeT.label}</span>
              <span style={{ fontSize: 8, color: 'var(--text-muted)' }}>CLASSE</span>
            </div>
          </div>

          {/* Vetro info */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginBottom: 10, padding: '7px', background: 'rgba(0,0,0,0.25)', borderRadius: 7 }}>
            <MiniKpi label="Vetro" value={vetro.nome.split(' ').slice(0, 2).join(' ')} />
            <MiniKpi label="Ug" value={`${vetro.Ug} W/m²K`} />
            <MiniKpi label="Peso" value={`${vetro.peso_kg_m2} kg/m²`} />
          </div>

          {/* Zone climatiche conformità */}
          <p style={{ fontSize: 9, color: 'var(--text-muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
            Conformità DM 26/06/2015 per zona climatica
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {ZONE_CLIMATICHE.map(z => {
              const ok = Uw <= z.Uw_max;
              return (
                <div key={z.zona} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <div style={{ width: 18, height: 18, borderRadius: 4, background: ok ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.1)', border: `1px solid ${ok ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.2)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <span style={{ fontSize: 9, color: ok ? 'var(--accent-green)' : 'var(--accent-red)' }}>{ok ? '✓' : '✕'}</span>
                  </div>
                  <span style={{ fontSize: 10, color: 'var(--text-secondary)', flex: 1 }}>
                    Zona <strong style={{ color: ok ? 'var(--accent-green)' : 'var(--accent-red)' }}>{z.zona}</strong> — {z.citta}
                  </span>
                  <span style={{ fontSize: 9, fontFamily: 'monospace', color: 'var(--text-muted)' }}>max {z.Uw_max}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Note normative */}
        <div className="card-sm" style={{ background: 'rgba(59,130,246,0.05)', borderColor: 'rgba(59,130,246,0.1)' }}>
          <p style={{ fontSize: 9.5, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
            Per Ecobonus/Superbonus 90%: verificare Uw ≤ limite zona e allegare scheda tecnica certificata (EN 14351-1) e documentazione vetro (EN 673). Il valore Uf profilo deve essere calcolato con EN ISO 10077-2 dal produttore.
          </p>
        </div>
      </section>
    </div>
  );
}

// ── PRINT PAGE 2 ──────────────────────────────────────────────────────────────

function PrintPage({ pieces, optimization }: { pieces: CutPiece[]; optimization: OptimizationResult }) {
  const { totalBars, wastePercent } = optimization;
  return (
    <div className="print-page" style={{ display: 'none' }}>
      <h2 className="print-title">Distinta di Taglio — SerrCAD Pro</h2>
      <p className="print-subtitle">
        Barre da 6000mm · Lama {BLADE_KERF}mm · {totalBars} barre necessarie · Sfrido: {wastePercent.toFixed(1)}%
      </p>
      <table className="print-table">
        <thead>
          <tr>
            <th>Componente</th><th>Profilo</th><th>Pz</th><th>Misura (mm)</th><th>°</th><th>Cat.</th>
          </tr>
        </thead>
        <tbody>
          {pieces.map((p, i) => (
            <tr key={i}>
              <td>{p.component}</td>
              <td style={{ fontFamily: 'monospace', fontSize: 10 }}>{p.profileCode}</td>
              <td style={{ textAlign: 'center' }}>{p.quantity}</td>
              <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 700 }}>{p.length_mm.toFixed(1)}</td>
              <td style={{ textAlign: 'center' }}>{p.cut_angle}°</td>
              <td style={{ textAlign: 'center', fontSize: 10, color: '#666' }}>{p.category}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3 style={{ fontSize: 13, fontWeight: 700, marginTop: 20, marginBottom: 10 }}>Piano di Nesting — Troncatrice</h3>
      {optimization.bars.map((bar, bi) => (
        <div key={bi} className="print-bar">
          <p className="print-bar-header">Barra {bi + 1} — {bar.items.length} tagli — Sfrido: {bar.sfrido_mm}mm — {bar.efficiency.toFixed(1)}%</p>
          <div className="print-bar-visual">
            {bar.items.map((item, ii) => (
              <div key={ii} className="print-bar-piece"
                style={{ width: `${(item.length_mm / BAR_LENGTH) * 100}%`, background: `${item.color}80` }} />
            ))}
            <div className="print-bar-sfrido" />
          </div>
          <div style={{ fontSize: 9, marginTop: 3, display: 'flex', flexWrap: 'wrap', gap: '3px 14px' }}>
            {bar.items.map((item, ii) => (
              <span key={ii}>{ii + 1}. {item.label} — {item.length_mm}mm</span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── UI helpers ────────────────────────────────────────────────────────────────

function FrecciaBadge({ freccia, ammessa, ok }: { freccia: number; ammessa: number; ok: boolean }) {
  const pct = Math.min(100, (freccia / ammessa) * 100);
  const barColor = ok ? (pct > 75 ? 'var(--accent-amber)' : 'var(--accent-green)') : 'var(--accent-red)';

  return (
    <div style={{ padding: '7px 9px', background: 'rgba(0,0,0,0.25)', borderRadius: 7, border: `1px solid ${ok ? 'rgba(255,255,255,0.06)' : 'rgba(239,68,68,0.25)'}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
        <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>Freccia montante — EN 14351-1</span>
        <span style={{ fontSize: 10, fontWeight: 700, color: ok ? 'var(--accent-green)' : 'var(--accent-red)' }}>
          {ok ? '✓ OK' : '✕ SUPERA'}
        </span>
      </div>
      <div style={{ height: 5, background: 'rgba(255,255,255,0.06)', borderRadius: 3, overflow: 'hidden', marginBottom: 4 }}>
        <div style={{ height: '100%', width: `${pct}%`, background: barColor, borderRadius: 3, transition: 'width 0.4s ease' }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 9, fontFamily: 'monospace', color: barColor }}>{freccia.toFixed(2)} mm calc.</span>
        <span style={{ fontSize: 9, fontFamily: 'monospace', color: 'var(--text-muted)' }}>max {ammessa.toFixed(2)} mm (L/200)</span>
      </div>
    </div>
  );
}

function Kpi({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div>
      <p style={{ fontSize: 9, color: 'var(--text-muted)', marginBottom: 2, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</p>
      <p style={{ fontSize: 13, fontWeight: 700, color, fontFamily: 'monospace' }}>{value}</p>
    </div>
  );
}

function MiniKpi({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p style={{ fontSize: 8, color: 'var(--text-muted)', marginBottom: 1, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
      <p style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-secondary)', fontFamily: 'monospace' }}>{value}</p>
    </div>
  );
}

const TH: React.CSSProperties = {
  padding: '7px 8px',
  textAlign: 'left',
  fontSize: 9,
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  color: 'var(--text-muted)',
};
const TD: React.CSSProperties = { padding: '7px 8px' };
