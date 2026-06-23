import { Profile, SelectedElement, GeometryResult, WindowConfig } from '../types';

interface Props {
  element: SelectedElement | null;
  geometry: GeometryResult;
  config: WindowConfig;
  allProfiles: Profile[];
  onClose: () => void;
  onChangeProfileTelaio: (id: number) => void;
  onChangeProfileAnta: (id: number) => void;
  onChangeProfileDivisore: (id: number) => void;
  onDimEdit: (dim: 'L' | 'H' | 'ariaPerim' | 'ariaNodi' | 'invertitore', value: number) => void;
}

export default function BottomSheet({
  element, geometry, config, allProfiles,
  onClose,
  onChangeProfileTelaio, onChangeProfileAnta, onChangeProfileDivisore,
  onDimEdit,
}: Props) {
  if (!element) return null;

  const isTelaio = element.type === 'telaio';
  const isAnta = element.type === 'anta';
  const isVetro = element.type === 'vetro';
  const isNodo = element.type === 'nodo';

  const label = (() => {
    if (isTelaio) return 'Telaio Esterno';
    if (isAnta) return `Anta ${(element.index ?? 0) + 1}`;
    if (isVetro) return `Vetro Anta ${(element.index ?? 0) + 1}`;
    if (isNodo) return `Nodo Divisore ${(element.index ?? 0) + 1}`;
    return '';
  })();

  const accentColor = isTelaio ? 'var(--accent-blue)'
    : isAnta ? 'var(--accent-green)'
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
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: accentColor, boxShadow: `0 0 8px ${accentColor}` }} />
              <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>{label}</span>
            </div>
            <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              {isTelaio && `Profilo: ${config.profileTelaio.name} — Base ${config.profileTelaio.base_mm}mm`}
              {isAnta && `Profilo: ${config.profileAnta.name} — Sormonto ${config.profileAnta.overlap_mm}mm`}
              {isVetro && `Luce vetro: ${geometry.antaW_netta.toFixed(0)} × ${geometry.antaH_netta.toFixed(0)} mm`}
              {isNodo && `Profilo: ${config.profileDivisore.name}`}
            </p>
          </div>
          <button onClick={onClose} style={{
            background: 'rgba(255,255,255,0.06)', border: 'none', borderRadius: 20,
            width: 32, height: 32, color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 16,
          }}>✕</button>
        </div>

        {/* Dimensioni contestuali */}
        <div className="card" style={{ marginBottom: 14 }}>
          <p className="section-label">Quote Contestuali</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {isTelaio && (
              <>
                <DimInput label="Larghezza totale (mm)" value={config.L} onChange={v => onDimEdit('L', v)} />
                <DimInput label="Altezza totale (mm)" value={config.H} onChange={v => onDimEdit('H', v)} />
                <DimInput label="Aria Perimetrale (mm)" value={config.ariaPerimetrale} onChange={v => onDimEdit('ariaPerim', v)} />
              </>
            )}
            {(isAnta || isVetro) && (
              <>
                <StatBox label="Luce Netta W" value={`${geometry.antaW_netta.toFixed(1)} mm`} color="var(--accent-green)" />
                <StatBox label="Luce Netta H" value={`${geometry.antaH_netta.toFixed(1)} mm`} color="var(--accent-green)" />
                <StatBox label="Misura Taglio W" value={`${geometry.antaW_cut.toFixed(1)} mm`} color="var(--accent-blue)" />
                <StatBox label="Misura Taglio H" value={`${geometry.antaH_cut.toFixed(1)} mm`} color="var(--accent-blue)" />
                <DimInput label="Aria Perimetrale (mm)" value={config.ariaPerimetrale} onChange={v => onDimEdit('ariaPerim', v)} />
                <DimInput label="Aria Nodi (mm)" value={config.ariaNodi} onChange={v => onDimEdit('ariaNodi', v)} />
              </>
            )}
            {isNodo && (
              <>
                <StatBox label="Lunghezza Divisore" value={`${geometry.divisoreLen.toFixed(1)} mm`} color="var(--accent-amber)" />
                <StatBox label="Luce interna H" value={`${geometry.H_luce.toFixed(1)} mm`} color="var(--text-secondary)" />
                <DimInput label="Spessore Invertitore (mm)" value={config.invertitoreSpessore} onChange={v => onDimEdit('invertitore', v)} />
                <DimInput label="Aria Nodi (mm)" value={config.ariaNodi} onChange={v => onDimEdit('ariaNodi', v)} />
              </>
            )}
          </div>
        </div>

        {/* Cambio profilo */}
        <div className="card" style={{ marginBottom: 14 }}>
          <p className="section-label">Cambia Profilo Assegnato</p>
          {isTelaio && (
            <ProfileSelect profiles={allProfiles} value={config.profileTelaio.id} onChange={onChangeProfileTelaio} role="Telaio" />
          )}
          {(isAnta || isVetro) && (
            <ProfileSelect profiles={allProfiles} value={config.profileAnta.id} onChange={onChangeProfileAnta} role="Anta" />
          )}
          {isNodo && (
            <ProfileSelect profiles={allProfiles} value={config.profileDivisore.id} onChange={onChangeProfileDivisore} role="Divisore" />
          )}
        </div>

        {/* Info tecnica */}
        {(isAnta || isVetro) && (
          <div className="card" style={{ marginBottom: 14 }}>
            <p className="section-label">Nota Tecnica – Inversione di Battuta</p>
            <p style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Con profilo <strong style={{ color: 'var(--accent-blue)' }}>{config.profileAnta.section_type}</strong>,
              le ante adiacenti si incastrano specularmente nel nodo centrale.
              L'invertitore di battuta (<strong style={{ color: 'var(--accent-amber)' }}>{config.invertitoreSpessore}mm</strong>) e l'aria nodo ({config.ariaNodi}mm) sono
              inclusi nella distinta di taglio del divisore.
            </p>
          </div>
        )}

        {/* Azione globale */}
        <button className="btn-ghost" style={{ width: '100%', padding: 12, fontSize: 13 }} onClick={onClose}>
          ✓ Applica e chiudi
        </button>
      </div>
    </>
  );
}

function DimInput({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <p style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 4 }}>{label}</p>
      <input
        className="input-field"
        type="number"
        value={value}
        onChange={e => {
          const v = parseFloat(e.target.value);
          if (!isNaN(v) && v >= 0) onChange(v);
        }}
      />
    </div>
  );
}

function StatBox({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="card-sm" style={{ background: 'rgba(0,0,0,0.3)' }}>
      <p style={{ fontSize: 9, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>{label}</p>
      <p style={{ fontSize: 13, fontWeight: 700, color, fontFamily: 'monospace' }}>{value}</p>
    </div>
  );
}

function ProfileSelect({ profiles, value, onChange, role }: { profiles: Profile[]; value: number; onChange: (id: number) => void; role: string }) {
  const defaults = profiles.filter(p => !p.is_custom);
  const custom = profiles.filter(p => p.is_custom);
  return (
    <div>
      <p style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 6 }}>Profilo {role}</p>
      <select className="select-field" value={value} onChange={e => onChange(parseInt(e.target.value))}>
        <optgroup label="Standard">
          {defaults.map(p => <option key={p.id} value={p.id}>{p.name} – {p.base_mm}mm {p.section_type}</option>)}
        </optgroup>
        {custom.length > 0 && (
          <optgroup label="Personalizzati">
            {custom.map(p => <option key={p.id} value={p.id}>{p.code} – {p.name}</option>)}
          </optgroup>
        )}
      </select>
    </div>
  );
}
