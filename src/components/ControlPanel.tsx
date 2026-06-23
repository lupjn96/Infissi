import { Profile, NodeType, Material } from '../types';

interface Props {
  L: number; setL: (v: number) => void;
  H: number; setH: (v: number) => void;
  numAnte: number; setNumAnte: (v: number) => void;
  ariaPerim: number; setAriaPerim: (v: number) => void;
  ariaNodi: number; setAriaNodi: (v: number) => void;
  profiles: Profile[];
  selectedProfileId: number;
  setSelectedProfileId: (id: number) => void;
  onOpenProfileMgr: () => void;
}

const NODE_LABELS: Record<NodeType, string> = { Z: '⟮Z⟯', T: '⟮T⟯', L: '⟮L⟯', flat: '—' };
const MAT_COLORS: Record<Material, string> = { ferro: '#a8a29e', alluminio: 'var(--accent-neon)' };

export default function ControlPanel(props: Props) {
  const { L, setL, H, setH, numAnte, setNumAnte, ariaPerim, setAriaPerim, ariaNodi, setAriaNodi, profiles, selectedProfileId, setSelectedProfileId, onOpenProfileMgr } = props;

  const defaultProfiles = profiles.filter(p => !p.is_custom);
  const customProfiles = profiles.filter(p => p.is_custom);

  return (
    <aside
      className="no-print"
      style={{
        width: 272,
        minWidth: 272,
        background: 'var(--bg-panel)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        gap: 0,
        overflowY: 'auto',
        flexShrink: 0,
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      <div style={{ padding: '14px 14px 0' }}>
        <p className="section-label">Dimensioni Struttura</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <div>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Larghezza (mm)</p>
            <input
              className="input-field"
              type="number"
              value={L}
              onChange={e => setL(parseFloat(e.target.value) || 0)}
              placeholder="1200"
            />
          </div>
          <div>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Altezza (mm)</p>
            <input
              className="input-field"
              type="number"
              value={H}
              onChange={e => setH(parseFloat(e.target.value) || 0)}
              placeholder="2100"
            />
          </div>
        </div>
      </div>

      <Divider />

      <div style={{ padding: '0 14px' }}>
        <p className="section-label">Numero di Ante</p>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4,1fr)',
          gap: 4,
          background: 'var(--bg-input)',
          padding: 4,
          borderRadius: 9,
          border: '1px solid var(--border)',
        }}>
          {[1, 2, 3, 4].map(n => (
            <button
              key={n}
              className={`btn-segment${numAnte === n ? ' active' : ''}`}
              onClick={() => setNumAnte(n)}
            >
              {n}
            </button>
          ))}
        </div>
        <p style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 6, textAlign: 'center' }}>
          {numAnte === 1 ? 'Anta singola' : numAnte === 2 ? 'Due ante' : numAnte === 3 ? 'Tre ante' : 'Quattro ante'}
        </p>
      </div>

      <Divider />

      <div style={{ padding: '0 14px' }}>
        <p className="section-label">Spazi di Lavorazione (Aria)</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <div>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Perimetrale (mm)</p>
            <input
              className="input-field"
              type="number"
              value={ariaPerim}
              onChange={e => setAriaPerim(parseFloat(e.target.value) || 0)}
            />
          </div>
          <div>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Nodi Centrali (mm)</p>
            <input
              className="input-field"
              type="number"
              value={ariaNodi}
              onChange={e => setAriaNodi(parseFloat(e.target.value) || 0)}
            />
          </div>
        </div>
      </div>

      <Divider />

      <div style={{ padding: '0 14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <p className="section-label" style={{ marginBottom: 0 }}>Archivio Profili</p>
          <button onClick={onOpenProfileMgr} style={{ fontSize: 10, color: 'var(--accent-blue)', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
            + Nuovo profilo
          </button>
        </div>

        <select
          className="select-field"
          value={selectedProfileId}
          onChange={e => setSelectedProfileId(parseInt(e.target.value))}
        >
          <optgroup label="— Profili Standard —">
            {defaultProfiles.map(p => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </optgroup>
          {customProfiles.length > 0 && (
            <optgroup label="— Profili Personalizzati —">
              {customProfiles.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </optgroup>
          )}
        </select>

        {(() => {
          const prof = profiles.find(p => p.id === selectedProfileId);
          if (!prof) return null;
          return (
            <div className="card" style={{ marginTop: 8, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              <Stat label="Materiale" value={prof.material} color={MAT_COLORS[prof.material]} />
              <Stat label="Spessore" value={`${prof.width_mm} mm`} />
              <Stat label="Nodo" value={NODE_LABELS[prof.node_type]} />
              <Stat label="Taglio" value={`${prof.cut_angle}°`} />
            </div>
          );
        })()}
      </div>

      <Divider />

      <div style={{ padding: '0 14px 14px' }}>
        <p className="section-label">Legenda SVG</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          <LegendRow color="#3b82f6" label="Telaio Esterno" />
          <LegendRow color="#10b981" label="Ante" />
          <LegendRow color="rgba(56,189,248,0.4)" label="Vetro (simulato)" />
          <LegendRow color="#f59e0b" label="Nodi di Accoppiamento" dashed />
        </div>
      </div>
    </aside>
  );
}

function Divider() {
  return <div style={{ height: 1, background: 'var(--border)', margin: '12px 0' }} />;
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div>
      <p style={{ fontSize: 9, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>{label}</p>
      <p style={{ fontSize: 12, fontWeight: 600, color: color ?? 'var(--text-primary)', fontFamily: '"SF Mono", monospace' }}>{value}</p>
    </div>
  );
}

function LegendRow({ color, label, dashed }: { color: string; label: string; dashed?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{
        width: 24, height: 3, background: dashed ? 'transparent' : color,
        borderTop: dashed ? `2px dashed ${color}` : undefined,
        borderRadius: 2, flexShrink: 0,
      }} />
      <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{label}</span>
    </div>
  );
}
