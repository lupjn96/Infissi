import { Profile, SelectedElement, GeometryResult, WindowConfig, EngineeringResult } from '../types';

interface Props {
  element: SelectedElement | null;
  geometry: GeometryResult;
  config: WindowConfig;
  allProfiles: Profile[];
  engineering: EngineeringResult;
  onClose: () => void;
  onChangeProfileTelaio: (id: number) => void;
  onChangeProfileAnta: (id: number) => void;
  onChangeProfileDivisore: (id: number) => void;
  onDimEdit: (dim: 'L' | 'H' | 'ariaPerim' | 'ariaNodi' | 'invertitore', value: number) => void;
}

export default function BottomSheet({
  element, geometry, config, allProfiles, engineering,
  onClose,
  onChangeProfileTelaio, onChangeProfileAnta, onChangeProfileDivisore,
  onDimEdit,
}: Props) {
  if (!element) return null;

  const isTelaio = element.type === 'telaio';
  const isAnta   = element.type === 'anta';
  const isVetro  = element.type === 'vetro';
  const isNodo   = element.type === 'nodo';
  const antaIdx  = element.index ?? 0;
  const antaEng  = engineering.ante[antaIdx];

  const label = isTelaio ? 'Telaio Esterno'
    : isAnta  ? `Anta ${antaIdx + 1}`
    : isVetro ? `Vetro — Anta ${antaIdx + 1}`
    : `Nodo Divisore ${antaIdx + 1}`;

  const accent = isTelaio ? 'var(--accent-blue)'
    : isAnta  ? 'var(--accent-green)'
    : isVetro ? 'var(--accent-neon)'
    : 'var(--accent-amber)';

  return (
    <>
      <div className="bottom-sheet-backdrop" onClick={onClose} />
      <div className="bottom-sheet no-print">
        <div className="sheet-handle" />

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: accent, boxShadow: `0 0 8px ${accent}` }} />
              <span style={{ fontSize: 16, fontWeight: 700 }}>{label}</span>
            </div>
            <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              {isTelaio && `${config.profileTelaio.name} · base ${config.profileTelaio.base_mm}mm`}
              {isAnta   && `${config.profileAnta.name} · sormonto ${config.profileAnta.overlap_mm}mm`}
              {isVetro  && `Luce netta ${geometry.antaW_netta.toFixed(0)} × ${geometry.antaH_netta.toFixed(0)} mm`}
              {isNodo   && `${config.profileDivisore.name} · ${geometry.divisoreLen.toFixed(1)} mm`}
            </p>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.07)', border: 'none', borderRadius: 20, width: 32, height: 32, color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 16 }}>✕</button>
        </div>

        {/* ── Quote Contestuali ── */}
        <div className="card" style={{ marginBottom: 12 }}>
          <p className="section-label">Quote Contestuali</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {isTelaio && (
              <>
                <DimInput label="Larghezza L (mm)" value={config.L} onChange={v => onDimEdit('L', v)} />
                <DimInput label="Altezza H (mm)" value={config.H} onChange={v => onDimEdit('H', v)} />
                <DimInput label="Aria Perimetrale (mm)" value={config.ariaPerimetrale} onChange={v => onDimEdit('ariaPerim', v)} />
                <StatBox label="Luce H interna" value={`${geometry.H_luce.toFixed(0)} mm`} color="var(--accent-blue)" />
                <StatBox label="Luce L interna" value={`${geometry.L_luce.toFixed(0)} mm`} color="var(--accent-blue)" />
              </>
            )}
            {(isAnta || isVetro) && (
              <>
                <StatBox label="Taglio Anta W" value={`${geometry.antaW_cut.toFixed(1)} mm`} color="var(--accent-green)" />
                <StatBox label="Taglio Anta H" value={`${geometry.antaH_cut.toFixed(1)} mm`} color="var(--accent-green)" />
                <StatBox label="Luce Vetro W" value={`${geometry.antaW_netta.toFixed(1)} mm`} color="var(--accent-neon)" />
                <StatBox label="Luce Vetro H" value={`${geometry.antaH_netta.toFixed(1)} mm`} color="var(--accent-neon)" />
                <DimInput label="Aria Perimetrale (mm)" value={config.ariaPerimetrale} onChange={v => onDimEdit('ariaPerim', v)} />
                <DimInput label="Aria Nodi (mm)" value={config.ariaNodi} onChange={v => onDimEdit('ariaNodi', v)} />
              </>
            )}
            {isNodo && (
              <>
                <StatBox label="Lunghezza Divisore" value={`${geometry.divisoreLen.toFixed(1)} mm`} color="var(--accent-amber)" />
                <StatBox label="Luce interna H" value={`${geometry.H_luce.toFixed(1)} mm`} color="var(--text-secondary)" />
                <DimInput label="Invertitore Battuta (mm)" value={config.invertitoreSpessore} onChange={v => onDimEdit('invertitore', v)} />
                <DimInput label="Aria Nodi (mm)" value={config.ariaNodi} onChange={v => onDimEdit('ariaNodi', v)} />
              </>
            )}
          </div>
        </div>

        {/* ── Dati Ingegneristici Anta ── */}
        {(isAnta || isVetro) && antaEng && (
          <div className="card" style={{ marginBottom: 12 }}>
            <p className="section-label">Analisi Tecnica — Anta {antaIdx + 1}</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 8 }}>
              <StatBox label="Peso Profili" value={`${antaEng.peso_profili_kg.toFixed(1)} kg`} color="var(--text-secondary)" />
              <StatBox label="Peso Vetro" value={`${antaEng.peso_vetro_kg.toFixed(1)} kg`} color="var(--accent-neon)" />
              <StatBox label="Peso Totale" value={`${antaEng.peso_totale_kg.toFixed(1)} kg`} color={antaEng.peso_totale_kg > 80 ? 'var(--accent-amber)' : 'var(--accent-green)'} />
            </div>

            {/* Freccia */}
            <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: 7, padding: '8px 10px', marginBottom: 8, border: `1px solid ${antaEng.freccia_ok ? 'rgba(255,255,255,0.06)' : 'rgba(239,68,68,0.25)'}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>Freccia montante (EN 14351-1)</span>
                <span style={{ fontSize: 10, fontWeight: 700, color: antaEng.freccia_ok ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                  {antaEng.freccia_ok ? '✓ OK' : '✕ SUPERATA'}
                </span>
              </div>
              <div style={{ height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 2, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${Math.min(100, (antaEng.freccia_mm / antaEng.freccia_amm_mm) * 100)}%`, background: antaEng.freccia_ok ? 'var(--accent-green)' : 'var(--accent-red)', transition: 'width 0.3s' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                <span style={{ fontSize: 9, fontFamily: 'monospace', color: antaEng.freccia_ok ? 'var(--accent-green)' : 'var(--accent-red)' }}>{antaEng.freccia_mm.toFixed(2)} mm</span>
                <span style={{ fontSize: 9, color: 'var(--text-muted)', fontFamily: 'monospace' }}>max {antaEng.freccia_amm_mm.toFixed(2)} mm</span>
              </div>
            </div>

            {/* Ferramenta */}
            <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: 7, padding: '8px 10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>Ferramenta consigliata (EN 13126)</span>
                <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--accent-amber)', fontFamily: 'monospace' }}>{antaEng.ferramenta.numCerniere}×</span>
              </div>
              <p style={{ fontSize: 10, color: 'var(--text-secondary)', lineHeight: 1.4 }}>{antaEng.ferramenta.tipoCerniere}</p>
            </div>
          </div>
        )}

        {/* ── Cambio Profilo ── */}
        <div className="card" style={{ marginBottom: 12 }}>
          <p className="section-label">Cambia Profilo Assegnato</p>
          {isTelaio && <ProfileSelect profiles={allProfiles} value={config.profileTelaio.id} onChange={onChangeProfileTelaio} label="Profilo Telaio" />}
          {(isAnta || isVetro) && <ProfileSelect profiles={allProfiles} value={config.profileAnta.id} onChange={onChangeProfileAnta} label="Profilo Anta" />}
          {isNodo && <ProfileSelect profiles={allProfiles} value={config.profileDivisore.id} onChange={onChangeProfileDivisore} label="Profilo Divisore" />}
        </div>

        <button className="btn-ghost" style={{ width: '100%', padding: 12, fontSize: 13 }} onClick={onClose}>
          ✓ Applica e Chiudi
        </button>
      </div>
    </>
  );
}

function DimInput({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <p style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 4 }}>{label}</p>
      <input className="input-field" type="number" value={value}
        onChange={e => { const v = parseFloat(e.target.value); if (!isNaN(v) && v >= 0) onChange(v); }} />
    </div>
  );
}

function StatBox({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="card-sm" style={{ background: 'rgba(0,0,0,0.3)' }}>
      <p style={{ fontSize: 9, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>{label}</p>
      <p style={{ fontSize: 12, fontWeight: 700, color, fontFamily: 'monospace' }}>{value}</p>
    </div>
  );
}

function ProfileSelect({ profiles, value, onChange, label }: { profiles: Profile[]; value: number; onChange: (id: number) => void; label: string }) {
  const defaults = profiles.filter(p => !p.is_custom);
  const custom   = profiles.filter(p => p.is_custom);
  return (
    <div>
      <p style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 6 }}>{label}</p>
      <select className="select-field" value={value} onChange={e => onChange(parseInt(e.target.value))}>
        <optgroup label="Standard">
          {defaults.map(p => <option key={p.id} value={p.id}>{p.name} — {p.base_mm}mm {p.section_type}</option>)}
        </optgroup>
        {custom.length > 0 && (
          <optgroup label="Personalizzati">
            {custom.map(p => <option key={p.id} value={p.id}>{p.code} — {p.name}</option>)}
          </optgroup>
        )}
      </select>
    </div>
  );
}
