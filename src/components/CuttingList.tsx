import { CutPiece, GeometryResult, OptimizationResult } from '../types';

interface Props {
  pieces: CutPiece[];
  optimization: OptimizationResult;
  geometry: GeometryResult;
}

const CAT_COLORS: Record<string, string> = {
  telaio: 'var(--accent-blue)',
  anta: 'var(--accent-green)',
  nodo: '#f59e0b',
};

export default function CuttingList({ pieces, optimization, geometry }: Props) {
  const { totalBars, wastePercent, totalLength } = optimization;

  return (
    <aside
      style={{
        width: 320,
        minWidth: 320,
        background: 'var(--bg-panel)',
        borderLeft: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        overflowY: 'auto',
        flexShrink: 0,
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      <div style={{ padding: '14px 14px 0' }}>
        <p className="section-label">📋 Distinta di Taglio Live</p>
      </div>

      <div style={{ padding: '0 14px' }}>
        <div style={{ borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
            <thead>
              <tr style={{ background: 'var(--bg-input)' }}>
                <th style={th}>Componente</th>
                <th style={{ ...th, textAlign: 'center', width: 30 }}>Pz</th>
                <th style={{ ...th, textAlign: 'right', width: 72 }}>Misura</th>
                <th style={{ ...th, textAlign: 'center', width: 40 }}>Taglio</th>
              </tr>
            </thead>
            <tbody>
              {pieces.map((p, idx) => (
                <tr
                  key={idx}
                  style={{
                    borderBottom: '1px solid var(--border)',
                    background: idx % 2 === 1 ? 'var(--bg-input)' : 'transparent',
                  }}
                >
                  <td style={{ ...td, color: CAT_COLORS[p.category] ?? 'var(--text-primary)', fontWeight: 500 }}>
                    {p.component}
                  </td>
                  <td style={{ ...td, textAlign: 'center', color: 'var(--text-muted)' }}>{p.quantity}</td>
                  <td style={{ ...td, textAlign: 'right', fontFamily: 'monospace', color: CAT_COLORS[p.category] }}>
                    {p.length_mm.toFixed(0)} mm
                  </td>
                  <td style={{ ...td, textAlign: 'center', color: 'var(--text-muted)' }}>{p.cut_angle}°</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div style={{ height: 1, background: 'var(--border)', margin: '12px 0' }} />

      <div style={{ padding: '0 14px' }}>
        <p className="section-label">⚡ Ottimizzazione Barre 6m</p>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <StatRow label="Barre necessarie (6m)" value={`${totalBars} pz`} color="var(--accent-neon)" />
          <StatRow
            label="Sfrido totale stimato"
            value={`${wastePercent.toFixed(1)}%`}
            color={wastePercent < 10 ? 'var(--accent-green)' : wastePercent < 20 ? '#f59e0b' : '#ef4444'}
          />
          <StatRow
            label="Metallo totale (mm)"
            value={totalLength > 0 ? `${(totalLength / 1000).toFixed(2)} m` : '—'}
            color="var(--text-secondary)"
          />
        </div>
      </div>

      <div style={{ height: 1, background: 'var(--border)', margin: '12px 0' }} />

      {optimization.bars.length > 0 && (
        <div style={{ padding: '0 14px 14px' }}>
          <p className="section-label">Layout Barre</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {optimization.bars.map((bar, bi) => {
              const usedPct = bar.reduce((s, l) => s + l, 0) / 6000 * 100;
              return (
                <div key={bi}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>Barra {bi + 1}</span>
                    <span style={{ fontSize: 10, fontFamily: 'monospace', color: usedPct > 90 ? 'var(--accent-green)' : 'var(--text-muted)' }}>
                      {usedPct.toFixed(0)}%
                    </span>
                  </div>
                  <div style={{ height: 6, background: 'var(--bg-input)', borderRadius: 3, overflow: 'hidden', display: 'flex', gap: 1 }}>
                    {bar.map((len, ci) => (
                      <div
                        key={ci}
                        style={{
                          height: '100%',
                          width: `${len / 6000 * 100}%`,
                          background: ci % 2 === 0 ? 'var(--accent-blue)' : 'var(--accent-green)',
                          borderRadius: 1,
                        }}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {!geometry.valid && (
        <div style={{ padding: '0 14px 14px', color: 'var(--text-muted)', fontSize: 11, textAlign: 'center' }}>
          Inserisci dimensioni valide per calcolare la distinta.
        </div>
      )}
    </aside>
  );
}

const th: React.CSSProperties = {
  padding: '7px 8px',
  textAlign: 'left',
  fontSize: 9,
  fontWeight: 600,
  textTransform: 'uppercase',
  letterSpacing: '0.07em',
  color: 'var(--text-muted)',
};

const td: React.CSSProperties = {
  padding: '7px 8px',
};

function StatRow({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{label}</span>
      <span style={{ fontSize: 12, fontWeight: 700, fontFamily: 'monospace', color }}>{value}</span>
    </div>
  );
}
