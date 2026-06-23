import { useCallback } from 'react';
import { GeometryResult, WindowConfig, SelectedElement, ValidationIssue } from '../types';

interface Props {
  geometry: GeometryResult;
  config: WindowConfig;
  selected: SelectedElement | null;
  onSelect: (el: SelectedElement | null) => void;
  validationIssues?: ValidationIssue[];
}

const VB = 820;
const PAD = 72;

export default function SVGCanvas({ geometry, config, selected, onSelect, validationIssues = [] }: Props) {
  const { L, H, numAnte } = config;
  const handleBg = useCallback(() => onSelect(null), [onSelect]);

  const hasErrors   = validationIssues.some(i => i.severity === 'error');
  const hasWarnings = validationIssues.some(i => i.severity === 'warning');

  if (!geometry.valid || L <= 0 || H <= 0) {
    return (
      <div style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', userSelect: 'none' }}>
        <div style={{ fontSize: 40, marginBottom: 12, opacity: 0.3 }}>◻</div>
        <p>Inserisci dimensioni valide</p>
        <p style={{ fontSize: 11, marginTop: 4 }}>L &gt; 0 mm · H &gt; 0 mm</p>
      </div>
    );
  }

  const maxDim = Math.max(L, H);
  const topPad = validationIssues.length > 0 ? PAD + 48 : PAD;
  const usableH = VB - topPad - PAD;
  const usableW = VB - PAD * 2;
  const scala = Math.min(usableW / L, usableH / H);
  const scaledL = L * scala;
  const scaledH = H * scala;
  const ox = (VB - scaledL) / 2;
  const oy = topPad + (usableH - scaledH) / 2;

  const fB = geometry.frameBase * scala;
  const aP = geometry.ariaPerim * scala;
  const wA = geometry.antaW_netta * scala;
  const hA = geometry.antaH_netta * scala;
  const inv = geometry.invertitore * scala;

  const HITBOX = 44;

  const antaXS = (i: number) => ox + fB + aP + i * (wA + inv + geometry.ariaNodi * scala);
  const antaYS = oy + fB + aP;

  const isSel = (type: string, idx?: number) =>
    selected?.type === type && (idx === undefined || selected.index === idx);

  // Frame border glow color based on validation
  const frameStroke = hasErrors ? '#ef4444' : hasWarnings ? '#f59e0b' : isSel('telaio') ? '#60a5fa' : '#3b82f6';

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 16, position: 'relative' }}>

      {/* Tooltip contextuale in alto */}
      {selected && (
        <div style={{
          position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)',
          background: 'rgba(20,20,28,0.95)', backdropFilter: 'blur(16px)',
          border: '1px solid rgba(59,130,246,0.3)', borderRadius: 8,
          padding: '5px 14px', fontSize: 11, color: 'var(--text-secondary)',
          display: 'flex', gap: 12, alignItems: 'center',
          pointerEvents: 'none', zIndex: 5, whiteSpace: 'nowrap',
        }}>
          {selected.type === 'telaio' && <><span>Telaio</span><span className="tag tag-blue">{L} × {H} mm</span></>}
          {selected.type === 'anta'   && <><span>Anta {(selected.index ?? 0) + 1}</span><span className="tag tag-green">{geometry.antaW_cut.toFixed(1)} × {geometry.antaH_cut.toFixed(1)} mm taglio</span></>}
          {selected.type === 'vetro'  && <><span>Vetro {(selected.index ?? 0) + 1}</span><span className="tag tag-neon">{geometry.antaW_netta.toFixed(1)} × {geometry.antaH_netta.toFixed(1)} mm luce</span></>}
          {selected.type === 'nodo'   && <><span>Nodo {(selected.index ?? 0) + 1}</span><span className="tag tag-amber">{geometry.divisoreLen.toFixed(1)} mm</span></>}
          <span style={{ color: 'var(--text-muted)', fontSize: 9 }}>tocca per dettagli</span>
        </div>
      )}

      <svg
        viewBox={`0 0 ${VB} ${VB}`}
        style={{ maxWidth: '100%', maxHeight: '100%', filter: 'drop-shadow(0 8px 48px rgba(0,0,0,0.8))' }}
        xmlns="http://www.w3.org/2000/svg"
        onClick={handleBg}
      >
        <defs>
          <filter id="glow-b">
            <feGaussianBlur in="SourceGraphic" stdDeviation="3.5" result="blur" />
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <filter id="glow-g">
            <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="blur" />
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <filter id="glow-a">
            <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="blur" />
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <pattern id="hatch" patternUnits="userSpaceOnUse" width="8" height="8">
            <line x1="0" y1="8" x2="8" y2="0" stroke="rgba(255,255,255,0.025)" strokeWidth="0.8"/>
          </pattern>
          <pattern id="glass" patternUnits="userSpaceOnUse" width="12" height="12">
            <line x1="0" y1="12" x2="12" y2="0" stroke="rgba(34,211,238,0.06)" strokeWidth="0.8"/>
          </pattern>
          <pattern id="section-hatch" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" stroke="rgba(59,130,246,0.3)" strokeWidth="1.5"/>
          </pattern>
        </defs>

        {/* Background */}
        <rect x={0} y={0} width={VB} height={VB} fill="var(--bg-base)" onClick={handleBg} />

        {/* Grid CAD background */}
        <rect x={ox - 30} y={oy - 30} width={scaledL + 60} height={scaledH + 60} fill="url(#hatch)" />

        {/* ── SEZIONE PROFILO TELAIO (mini sketch angolo in basso a dx) ── */}
        <ProfileSectionSketch
          x={VB - 90} y={VB - 90} size={72}
          sectionType={config.profileTelaio.section_type}
          color="#3b82f6"
          label={config.profileTelaio.code}
        />

        {/* ── TELAIO ESTERNO ── */}
        {/* Profilo con campiture secondo ISO 128 (sezione campita) */}
        <rect x={ox} y={oy} width={scaledL} height={scaledH}
          fill="url(#section-hatch)" stroke={frameStroke} strokeWidth={fB}
          style={{ pointerEvents: 'none' }}
        />
        {/* Rettangolo interno (luce interna) */}
        <rect x={ox + fB} y={oy + fB} width={scaledL - fB * 2} height={scaledH - fB * 2}
          fill="rgba(0,0,0,0.0)" stroke="rgba(59,130,246,0.12)" strokeWidth={0.5} strokeDasharray="3 3"
          style={{ pointerEvents: 'none' }}
        />
        {/* Hit area telaio */}
        <rect x={ox} y={oy} width={scaledL} height={scaledH}
          fill="none" stroke="transparent" strokeWidth={Math.max(HITBOX, fB * 2)}
          style={{ cursor: 'pointer' }}
          onClick={e => { e.stopPropagation(); onSelect({ type: 'telaio', dims: { w: L, h: H } }); }}
        />
        {/* Glow su selezione */}
        {isSel('telaio') && (
          <rect x={ox} y={oy} width={scaledL} height={scaledH}
            fill="none" stroke="#60a5fa" strokeWidth={fB}
            filter="url(#glow-b)"
            className="svg-selected"
            style={{ pointerEvents: 'none' }}
          />
        )}

        {/* ── ANTE ── */}
        {Array.from({ length: numAnte }).map((_, i) => {
          const xA = antaXS(i);
          const yA = antaYS;
          const antaSel  = isSel('anta',  i);
          const vetroSel = isSel('vetro', i);
          const pB = geometry.antaBase * scala;

          return (
            <g key={`anta-${i}`}>
              {/* Frame anta */}
              <rect x={xA} y={yA} width={wA} height={hA}
                fill="none"
                stroke={antaSel ? '#34d399' : '#10b981'}
                strokeWidth={Math.max(2, pB * 0.9)}
                filter={antaSel ? 'url(#glow-g)' : undefined}
                className={antaSel ? 'svg-selected' : undefined}
                style={{ cursor: 'pointer' }}
                onClick={e => { e.stopPropagation(); onSelect({ type: 'anta', index: i, dims: { w: geometry.antaW_cut, h: geometry.antaH_cut } }); }}
              />

              {/* Vetro */}
              <rect
                x={xA + pB} y={yA + pB}
                width={Math.max(0, wA - pB * 2)} height={Math.max(0, hA - pB * 2)}
                fill="url(#glass)"
                stroke={vetroSel ? 'rgba(34,211,238,0.9)' : 'rgba(34,211,238,0.22)'}
                strokeWidth={0.7}
                filter={vetroSel ? 'url(#glow-a)' : undefined}
                style={{ cursor: 'pointer' }}
                onClick={e => { e.stopPropagation(); onSelect({ type: 'vetro', index: i, dims: { w: geometry.antaW_netta, h: geometry.antaH_netta } }); }}
              />

              {/* Linea apertura (indicatore cinematico) */}
              <path d={`M ${xA} ${yA + hA * 0.12} L ${xA + wA * 0.55} ${yA + hA * 0.5} L ${xA} ${yA + hA * 0.88}`}
                fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={0.8} strokeDasharray="3 3"
                style={{ pointerEvents: 'none' }}
              />

              {/* Sormonto indicator */}
              {geometry.antaOverlap > 0 && (
                <rect x={xA - geometry.antaOverlap * scala} y={yA}
                  width={geometry.antaOverlap * scala} height={hA}
                  fill="rgba(59,130,246,0.06)"
                  style={{ pointerEvents: 'none' }}
                />
              )}

              {/* Numero anta */}
              <text x={xA + wA / 2} y={yA + hA / 2}
                textAnchor="middle" dominantBaseline="middle"
                fontSize={Math.max(9, Math.min(16, wA / 7))}
                fill="rgba(255,255,255,0.1)"
                fontFamily="monospace" fontWeight="700"
                style={{ pointerEvents: 'none' }}
              >{i + 1}</text>
            </g>
          );
        })}

        {/* ── NODI DIVISORI ── */}
        {numAnte > 1 && Array.from({ length: numAnte - 1 }).map((_, i) => {
          const xN = antaXS(i) + wA;
          const yN = oy + fB;
          const nodSel = isSel('nodo', i);
          const aniN = geometry.ariaNodi * scala;
          const invN = Math.max(2, inv);

          return (
            <g key={`nodo-${i}`}>
              <rect x={xN - HITBOX / 2} y={yN} width={HITBOX} height={scaledH - fB * 2}
                fill="transparent" style={{ cursor: 'pointer' }}
                onClick={e => { e.stopPropagation(); onSelect({ type: 'nodo', index: i }); }}
              />
              {/* Profilo T visuale */}
              <rect x={xN + aniN / 2} y={yN} width={invN} height={scaledH - fB * 2}
                fill={`rgba(245,158,11,${nodSel ? 0.2 : 0.07})`}
                stroke={nodSel ? '#f59e0b' : 'rgba(245,158,11,0.4)'}
                strokeWidth={nodSel ? 1.2 : 0.7}
                strokeDasharray={nodSel ? undefined : "4 2"}
                filter={nodSel ? 'url(#glow-a)' : undefined}
                className={nodSel ? 'svg-selected' : undefined}
                style={{ pointerEvents: 'none' }}
              />
              {/* Tipo sezione */}
              <text
                x={xN + aniN / 2 + invN / 2} y={oy + scaledH / 2}
                textAnchor="middle" dominantBaseline="middle"
                fontSize={9} fill="rgba(245,158,11,0.6)"
                fontFamily="monospace"
                transform={`rotate(-90, ${xN + aniN / 2 + invN / 2}, ${oy + scaledH / 2})`}
                style={{ pointerEvents: 'none' }}
              >{config.profileDivisore.section_type}</text>
            </g>
          );
        })}

        {/* ── QUOTE CAD (stile ISO 128) ── */}

        {/* Quota larghezza totale */}
        <DimArrow
          x1={ox} y1={oy - 32} x2={ox + scaledL} y2={oy - 32}
          label={`L: ${L.toFixed(0)} mm`} color="#3b82f6"
        />

        {/* Quota altezza totale */}
        <DimArrow
          x1={ox - 36} y1={oy} x2={ox - 36} y2={oy + scaledH}
          label={`H: ${H.toFixed(0)} mm`} color="#3b82f6" vertical
        />

        {/* Quota luce interna inferiore */}
        {geometry.L_luce > 0 && (
          <DimArrow
            x1={ox + fB} y1={oy + scaledH + 26}
            x2={ox + scaledL - fB} y2={oy + scaledH + 26}
            label={`Luce: ${geometry.L_luce.toFixed(0)}`} color="rgba(59,130,246,0.5)" small
          />
        )}

        {/* Quota anta singola (se larghezza SVG lo permette) */}
        {wA > 70 && (
          <DimArrow
            x1={antaXS(0)} y1={oy + scaledH + 44}
            x2={antaXS(0) + wA} y2={oy + scaledH + 44}
            label={`${geometry.antaW_cut.toFixed(0)}`} color="rgba(16,185,129,0.6)" small
          />
        )}

        {/* Profilo telaio label */}
        <text x={ox + 4} y={oy + 12}
          fontSize={8.5} fill="rgba(59,130,246,0.7)" fontFamily="monospace">
          {config.profileTelaio.code}
        </text>

        {/* Footer */}
        <text x={VB - 8} y={VB - 7} textAnchor="end"
          fontSize={8} fill="rgba(255,255,255,0.1)" fontFamily="monospace">
          {config.profileTelaio.code} / {config.profileAnta.code} · EN 14351-1 · SerrCAD Pro v2
        </text>
      </svg>

      {/* Print SVG — Pagina 1 */}
      <div className="print-page print-svg-container" style={{ display: 'none' }}>
        <svg viewBox={`0 0 ${VB} ${VB}`} width="180mm" xmlns="http://www.w3.org/2000/svg" style={{ border: '1px solid #ccc' }}>
          <rect x={0} y={0} width={VB} height={VB} fill="white" />
          <rect x={ox} y={oy} width={scaledL} height={scaledH} fill="none" stroke="#1a1a8f" strokeWidth={fB} />
          {Array.from({ length: numAnte }).map((_, i) => {
            const xA = antaXS(i);
            const pB = geometry.antaBase * scala;
            return (
              <g key={i}>
                <rect x={xA} y={antaYS} width={wA} height={hA} fill="rgba(0,80,200,0.06)" stroke="#10b981" strokeWidth={Math.max(2, pB * 0.9)} />
                <rect x={xA + pB} y={antaYS + pB} width={Math.max(0, wA - pB * 2)} height={Math.max(0, hA - pB * 2)} fill="rgba(0,200,240,0.06)" stroke="rgba(0,180,220,0.4)" strokeWidth={0.5} />
              </g>
            );
          })}
          {/* Quote stampa */}
          <text x={ox + scaledL / 2} y={oy - 16} textAnchor="middle" fontSize={11} fill="#1a1a8f" fontFamily="monospace" fontWeight="bold">L: {L.toFixed(0)} mm</text>
          <text x={ox - 28} y={oy + scaledH / 2} textAnchor="middle" fontSize={11} fill="#1a1a8f" fontFamily="monospace" fontWeight="bold" transform={`rotate(-90, ${ox - 28}, ${oy + scaledH / 2})`}>H: {H.toFixed(0)} mm</text>
          <text x={VB - 8} y={VB - 8} textAnchor="end" fontSize={8} fill="#999" fontFamily="monospace">SerrCAD Pro v2 · EN 14351-1 · {new Date().toLocaleDateString('it-IT')}</text>
        </svg>
      </div>
    </div>
  );
}

// ── Mini profilo sezione (sketch tecnico) ─────────────────────────────────────

function ProfileSectionSketch({ x, y, size, sectionType, color, label }: {
  x: number; y: number; size: number;
  sectionType: string; color: string; label: string;
}) {
  const s = size;
  const t = s * 0.12; // spessore relativo

  return (
    <g opacity={0.5}>
      <rect x={x} y={y} width={s} height={s}
        fill="rgba(0,0,0,0.4)" stroke="rgba(255,255,255,0.05)" strokeWidth={0.5} rx={4} />

      {sectionType === 'Z' && (
        <path d={`M ${x + t} ${y + t} H ${x + s - t} V ${y + t * 3} H ${x + t * 3} V ${y + s - t * 3} H ${x + s - t} V ${y + s - t} H ${x + t} V ${y + s - t * 3} H ${x + s - t * 3} V ${y + t * 3} H ${x + t} Z`}
          fill={`${color}20`} stroke={color} strokeWidth={0.8} />
      )}
      {sectionType === 'T' && (
        <>
          <rect x={x + t} y={y + t} width={s - t * 2} height={t * 2} fill={`${color}20`} stroke={color} strokeWidth={0.8} />
          <rect x={x + s / 2 - t} y={y + t * 3} width={t * 2} height={s - t * 4} fill={`${color}20`} stroke={color} strokeWidth={0.8} />
        </>
      )}
      {sectionType === 'quad' && (
        <rect x={x + t} y={y + t} width={s - t * 2} height={s - t * 2}
          fill="none" stroke={color} strokeWidth={t} />
      )}
      {sectionType === 'L' && (
        <path d={`M ${x + t} ${y + t} H ${x + s - t} V ${y + t * 3} H ${x + t * 3} V ${y + s - t} H ${x + t} Z`}
          fill={`${color}20`} stroke={color} strokeWidth={0.8} />
      )}

      <text x={x + s / 2} y={y + s + 10} textAnchor="middle" fontSize={7} fill={color} fontFamily="monospace">{label}</text>
    </g>
  );
}

// ── Linee di Quota CAD ────────────────────────────────────────────────────────

interface DimArrowProps {
  x1: number; y1: number; x2: number; y2: number;
  label: string; color: string; vertical?: boolean; small?: boolean;
}

function DimArrow({ x1, y1, x2, y2, label, color, vertical, small }: DimArrowProps) {
  const fs = small ? 8.5 : 10;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;

  if (vertical) {
    return (
      <g>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={0.8} markerStart="url(#arrow)" markerEnd="url(#arrow)" />
        <line x1={x1 - 4} y1={y1} x2={x1 + 4} y2={y1} stroke={color} strokeWidth={0.8} />
        <line x1={x2 - 4} y1={y2} x2={x2 + 4} y2={y2} stroke={color} strokeWidth={0.8} />
        <text x={x1 - 5} y={my} textAnchor="end" dominantBaseline="middle"
          fontSize={fs} fill={color} fontFamily="monospace" fontWeight="700"
          transform={`rotate(-90, ${x1 - 5}, ${my})`}>{label}</text>
      </g>
    );
  }

  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={0.8} />
      <line x1={x1} y1={y1 - 4} x2={x1} y2={y1 + 4} stroke={color} strokeWidth={0.8} />
      <line x1={x2} y1={y2 - 4} x2={x2} y2={y2 + 4} stroke={color} strokeWidth={0.8} />
      <text x={mx} y={y1 - 6} textAnchor="middle"
        fontSize={fs} fill={color} fontFamily="monospace" fontWeight="700">{label}</text>
    </g>
  );
}
