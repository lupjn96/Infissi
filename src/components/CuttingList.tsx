import { CutPiece, GeometryResult, OptimizationResult } from '../types';

const BAR_LENGTH = 6000;
const BLADE_KERF = 4;

interface Props {
  pieces: CutPiece[];
  optimization: OptimizationResult;
  geometry: GeometryResult;
}

export default function CuttingList({ pieces, optimization, geometry }: Props) {
  const { totalBars, wastePercent, totalLength } = optimization;
  const wasteColor = wastePercent < 10 ? 'var(--accent-green)' : wastePercent < 22 ? 'var(--accent-amber)' : 'var(--accent-red)';

  // Group pieces by category for the print view
  const telaioPieces = pieces.filter(p => p.category === 'telaio');
  const antaPieces = pieces.filter(p => p.category === 'anta');
  const nodoPieces = pieces.filter(p => p.category === 'nodo');

  return (
    <aside
      className="panel-glass panel-glass-right"
      style={{
        width: 330,
        minWidth: 330,
        display: 'flex',
        flexDirection: 'column',
        overflowY: 'auto',
        flexShrink: 0,
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      {/* SCREEN VIEW */}
      <div className="no-print">
        <SectionHead label="📋 Distinta di Taglio" />
        <div style={{ padding: '0 13px' }}>
          <DistintaTable pieces={pieces} />
        </div>

        <div className="divider" style={{ margin: '12px 0' }} />

        <SectionHead label="⚡ Piano di Nesting (Barre 6m)" />
        <div style={{ padding: '0 13px' }}>
          {/* Summary */}
          <div className="card" style={{ marginBottom: 10, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <NestStat label="Barre necessarie" value={`${totalBars} pz`} color="var(--accent-neon)" />
            <NestStat label="Sfrido totale" value={`${wastePercent.toFixed(1)}%`} color={wasteColor} />
            <NestStat label="Metallo totale" value={`${(totalLength / 1000).toFixed(2)} m`} color="var(--text-secondary)" />
            <NestStat label="Lama taglio" value={`${BLADE_KERF}mm`} color="var(--text-muted)" />
          </div>

          {/* Visual bar layout */}
          {optimization.bars.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {optimization.bars.map((bar, bi) => (
                <div key={bi}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'monospace' }}>Barra {bi + 1}</span>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span style={{ fontSize: 9, color: 'var(--text-muted)' }}>
                        {bar.items.length} pz · sfrido: <span style={{ color: wasteColor, fontWeight: 600 }}>{bar.sfrido_mm}mm</span>
                      </span>
                      <span style={{ fontSize: 9, fontFamily: 'monospace', color: bar.efficiency > 90 ? 'var(--accent-green)' : 'var(--text-muted)' }}>
                        {bar.efficiency.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                  {/* Visual bar */}
                  <div style={{
                    height: 10,
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid var(--border)',
                    borderRadius: 4,
                    overflow: 'hidden',
                    display: 'flex',
                    gap: 1,
                  }}>
                    {bar.items.map((item, ii) => (
                      <div
                        key={ii}
                        style={{
                          height: '100%',
                          width: `${(item.length_mm / BAR_LENGTH) * 100}%`,
                          background: item.color,
                          opacity: 0.85,
                          minWidth: 2,
                          flexShrink: 0,
                        }}
                        title={`${item.label}: ${item.length_mm}mm`}
                      />
                    ))}
                    {bar.sfrido_mm > 0 && (
                      <div style={{
                        height: '100%',
                        flex: 1,
                        background: 'repeating-linear-gradient(45deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 2px, transparent 2px, transparent 6px)',
                      }} />
                    )}
                  </div>
                  {/* Piece list */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: 4 }}>
                    {bar.items.map((item, ii) => (
                      <div key={ii} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <div style={{ width: 6, height: 6, borderRadius: 1, background: item.color, flexShrink: 0 }} />
                        <span style={{ fontSize: 9, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                          {item.label}
                        </span>
                        <span style={{ fontSize: 9, color: 'var(--text-secondary)', fontFamily: 'monospace', flexShrink: 0 }}>
                          {item.length_mm}mm
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {!geometry.valid && (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 11, padding: '20px 0' }}>
              Inserisci dimensioni valide per calcolare la distinta.
            </p>
          )}
        </div>
      </div>

      {/* PRINT VIEW – Pagina 2 */}
      <div className="print-page" style={{ display: 'none' }}>
        <h2 className="print-title">Distinta di Taglio</h2>
        <p className="print-subtitle">
          Barre {BLADE_KERF}mm lama · {totalBars} barre da 6m · Sfrido: {wastePercent.toFixed(1)}%
        </p>

        {/* Grouped tables */}
        {[
          { label: '— Telaio Esterno —', items: telaioPieces },
          { label: '— Perimetro Ante —', items: antaPieces },
          { label: '— Divisori —', items: nodoPieces },
        ].filter(g => g.items.length > 0).map(group => (
          <div key={group.label} style={{ marginBottom: 16 }}>
            <p style={{ fontSize: 11, fontWeight: 700, marginBottom: 4 }}>{group.label}</p>
            <table className="print-table">
              <thead>
                <tr>
                  <th>Componente</th>
                  <th>Profilo</th>
                  <th>Pz</th>
                  <th>Misura (mm)</th>
                  <th>Taglio</th>
                </tr>
              </thead>
              <tbody>
                {group.items.map((p, i) => (
                  <tr key={i}>
                    <td>{p.component}</td>
                    <td style={{ fontFamily: 'monospace' }}>{p.profileCode}</td>
                    <td style={{ textAlign: 'center' }}>{p.quantity}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 600 }}>{p.length_mm.toFixed(1)}</td>
                    <td style={{ textAlign: 'center' }}>{p.cut_angle}°</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}

        {/* Nesting plan */}
        <h3 style={{ fontSize: 14, fontWeight: 700, marginTop: 24, marginBottom: 12 }}>Piano di Nesting – Troncatrice</h3>
        {optimization.bars.map((bar, bi) => (
          <div key={bi} className="print-bar">
            <p className="print-bar-header">
              Barra {bi + 1} — {bar.items.length} tagli — Sfrido: {bar.sfrido_mm}mm — Efficienza: {bar.efficiency.toFixed(1)}%
            </p>
            <div className="print-bar-visual">
              {bar.items.map((item, ii) => (
                <div
                  key={ii}
                  className="print-bar-piece"
                  style={{ width: `${(item.length_mm / BAR_LENGTH) * 100}%`, background: `${item.color}80` }}
                  title={`${item.label}: ${item.length_mm}mm`}
                />
              ))}
              <div className="print-bar-sfrido" />
            </div>
            <div style={{ fontSize: 10, marginTop: 4, display: 'flex', flexWrap: 'wrap', gap: '4px 16px' }}>
              {bar.items.map((item, ii) => (
                <span key={ii}>{ii + 1}. {item.label}: {item.length_mm}mm</span>
              ))}
              <span style={{ color: '#888' }}>↳ Sfrido: {bar.sfrido_mm}mm</span>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}

function SectionHead({ label }: { label: string }) {
  return (
    <div style={{ padding: '13px 13px 8px' }}>
      <p className="section-label">{label}</p>
    </div>
  );
}

function DistintaTable({ pieces }: { pieces: CutPiece[] }) {
  return (
    <div style={{ borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border)' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
        <thead>
          <tr style={{ background: 'rgba(255,255,255,0.03)' }}>
            <th style={TH}>Componente</th>
            <th style={{ ...TH, textAlign: 'center', width: 26 }}>Pz</th>
            <th style={{ ...TH, textAlign: 'right', width: 76 }}>Misura</th>
            <th style={{ ...TH, textAlign: 'center', width: 36 }}>°</th>
          </tr>
        </thead>
        <tbody>
          {pieces.map((p, i) => (
            <tr key={i} style={{ borderTop: '1px solid var(--border)', background: i % 2 === 1 ? 'rgba(255,255,255,0.012)' : 'transparent' }}>
              <td style={{ ...TD, color: p.color, fontWeight: 500 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <div style={{ width: 5, height: 5, borderRadius: 1, background: p.color, flexShrink: 0 }} />
                  {p.component}
                </div>
                <div style={{ fontSize: 9, color: 'var(--text-muted)', marginLeft: 10, fontFamily: 'monospace' }}>{p.profileCode}</div>
              </td>
              <td style={{ ...TD, textAlign: 'center', color: 'var(--text-muted)' }}>{p.quantity}</td>
              <td style={{ ...TD, textAlign: 'right', fontFamily: 'monospace', color: p.color, fontWeight: 600 }}>
                {p.length_mm.toFixed(1)} mm
              </td>
              <td style={{ ...TD, textAlign: 'center', color: 'var(--text-muted)' }}>{p.cut_angle}°</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function NestStat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div>
      <p style={{ fontSize: 9, color: 'var(--text-muted)', marginBottom: 2, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</p>
      <p style={{ fontSize: 13, fontWeight: 700, color, fontFamily: 'monospace' }}>{value}</p>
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
