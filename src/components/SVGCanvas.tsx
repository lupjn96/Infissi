import { useCallback } from 'react';
import { GeometryResult, WindowConfig, SelectedElement } from '../types';

interface Props {
  geometry: GeometryResult;
  config: WindowConfig;
  selected: SelectedElement | null;
  onSelect: (el: SelectedElement | null) => void;
}

const VB = 820;
const PAD = 72;

export default function SVGCanvas({ geometry, config, selected, onSelect }: Props) {
  const { L, H, numAnte } = config;
  const handleBg = useCallback(() => onSelect(null), [onSelect]);

  if (!geometry.valid || L <= 0 || H <= 0) {
    return (
      <div style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', userSelect: 'none' }}>
        <div style={{ fontSize: 40, marginBottom: 12, opacity: 0.3 }}>◻</div>
        <p>Inserisci dimensioni valide</p>
        <p style={{ fontSize: 11, marginTop: 4, color: 'var(--text-muted)' }}>L &gt; 0 mm · H &gt; 0 mm</p>
      </div>
    );
  }

  const maxDim = Math.max(L, H);
  const scala = (VB - PAD * 2) / maxDim;
  const scaledL = L * scala;
  const scaledH = H * scala;
  const ox = (VB - scaledL) / 2;
  const oy = (VB - scaledH) / 2;

  const fB = geometry.frameBase * scala;         // frame base thickness (visual)
  const aP = geometry.ariaPerim * scala;
  const aN = geometry.ariaNodi * scala;
  const wA = geometry.antaW_netta * scala;       // anta visual width
  const hA = geometry.antaH_netta * scala;       // anta visual height
  const inv = geometry.invertitore * scala;

  const HITBOX = 44; // iOS min touch target
  const hitW = Math.max(HITBOX, wA);
  const hitH = Math.max(HITBOX, hA);

  // SVG antenna X position (from the formula in geometry.ts, scaled)
  const antaXS = (i: number) => ox + (fB + aP) + i * (wA + inv + aN);
  const antaYS = oy + fB + aP;

  const isSel = (type: string, idx?: number) =>
    selected?.type === type && (idx === undefined || selected.index === idx);

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 16, position: 'relative' }}>
      {selected && (
        <div style={{
          position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)',
          background: 'rgba(20,20,28,0.92)', backdropFilter: 'blur(16px)',
          border: '1px solid rgba(59,130,246,0.3)',
          borderRadius: 8, padding: '5px 14px',
          fontSize: 11, color: 'var(--text-secondary)',
          display: 'flex', gap: 12, alignItems: 'center',
          pointerEvents: 'none', zIndex: 5, whiteSpace: 'nowrap',
        }}>
          {selected.type === 'telaio' && <>
            <span>Telaio Esterno</span>
            <span className="tag tag-blue">{L} × {H} mm</span>
          </>}
          {selected.type === 'anta' && <>
            <span>Anta {(selected.index ?? 0) + 1}</span>
            <span className="tag tag-green">
              {geometry.antaW_cut.toFixed(1)} × {geometry.antaH_cut.toFixed(1)} mm (taglio)
            </span>
          </>}
          {selected.type === 'vetro' && <>
            <span>Vetro {(selected.index ?? 0) + 1}</span>
            <span className="tag tag-neon">
              {geometry.antaW_netta.toFixed(1)} × {geometry.antaH_netta.toFixed(1)} mm (luce netta)
            </span>
          </>}
          {selected.type === 'nodo' && <>
            <span>Nodo Divisore {(selected.index ?? 0) + 1}</span>
            <span className="tag tag-amber">{geometry.divisoreLen.toFixed(1)} mm</span>
          </>}
          <span style={{ color: 'var(--text-muted)', fontSize: 9 }}>tocca per info</span>
        </div>
      )}

      <svg
        viewBox={`0 0 ${VB} ${VB}`}
        style={{ maxWidth: '100%', maxHeight: '100%', filter: 'drop-shadow(0 8px 48px rgba(0,0,0,0.8))' }}
        xmlns="http://www.w3.org/2000/svg"
        onClick={handleBg}
      >
        <defs>
          <filter id="glow-b" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <filter id="glow-g" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="blur" />
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <filter id="glow-a" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="blur" />
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <pattern id="crosshatch" patternUnits="userSpaceOnUse" width="8" height="8">
            <line x1="0" y1="8" x2="8" y2="0" stroke="rgba(255,255,255,0.025)" strokeWidth="0.8"/>
          </pattern>
          <pattern id="glass-pat" patternUnits="userSpaceOnUse" width="12" height="12">
            <line x1="0" y1="12" x2="12" y2="0" stroke="rgba(34,211,238,0.06)" strokeWidth="0.8"/>
          </pattern>
        </defs>

        {/* Background */}
        <rect x={0} y={0} width={VB} height={VB} fill="var(--bg-base)" onClick={handleBg} />

        {/* Structure background hatch */}
        <rect x={ox} y={oy} width={scaledL} height={scaledH} fill="url(#crosshatch)" />

        {/* ── TELAIO ESTERNO ── */}
        {/* Invisible large hit-box for telaio (frame border area) */}
        <rect
          x={ox} y={oy} width={scaledL} height={scaledH}
          fill="none" stroke="transparent" strokeWidth={Math.max(HITBOX, fB * 2)}
          style={{ cursor: 'pointer' }}
          onClick={e => { e.stopPropagation(); onSelect({ type: 'telaio', label: 'Telaio', dims: { w: L, h: H } }); }}
        />
        {/* Visual frame */}
        <rect
          x={ox} y={oy} width={scaledL} height={scaledH}
          fill="none"
          stroke={isSel('telaio') ? '#60a5fa' : '#3b82f6'}
          strokeWidth={fB}
          filter={isSel('telaio') ? 'url(#glow-b)' : undefined}
          className={isSel('telaio') ? 'svg-selected' : undefined}
          style={{ cursor: 'pointer', pointerEvents: 'none' }}
        />

        {/* ── ANTE ── */}
        {Array.from({ length: numAnte }).map((_, i) => {
          const xA = antaXS(i);
          const yA = antaYS;
          const antaSel = isSel('anta', i);
          const vetroSel = isSel('vetro', i);

          return (
            <g key={`anta-${i}`}>
              {/* Anta frame */}
              <rect
                x={xA} y={yA} width={wA} height={hA}
                fill="none"
                stroke={antaSel ? '#34d399' : '#10b981'}
                strokeWidth={Math.max(2, geometry.antaBase * scala * 0.8)}
                filter={antaSel ? 'url(#glow-g)' : undefined}
                className={antaSel ? 'svg-selected' : undefined}
                style={{ cursor: 'pointer' }}
                onClick={e => {
                  e.stopPropagation();
                  onSelect({ type: 'anta', index: i, dims: { w: geometry.antaW_cut, h: geometry.antaH_cut } });
                }}
              />

              {/* Vetro (invisible large hit area) */}
              <rect
                x={xA + geometry.antaBase * scala} y={yA + geometry.antaBase * scala}
                width={Math.max(0, wA - geometry.antaBase * scala * 2)}
                height={Math.max(0, hA - geometry.antaBase * scala * 2)}
                fill="url(#glass-pat)"
                stroke={vetroSel ? 'rgba(34,211,238,0.8)' : 'rgba(34,211,238,0.2)'}
                strokeWidth={0.6}
                filter={vetroSel ? 'url(#glow-a)' : undefined}
                style={{ cursor: 'pointer' }}
                onClick={e => {
                  e.stopPropagation();
                  onSelect({ type: 'vetro', index: i, dims: { w: geometry.antaW_netta, h: geometry.antaH_netta } });
                }}
              />

              {/* Apertura indicator (linee trattegiate a Z) */}
              <path
                d={`M ${xA} ${yA + hA * 0.1} L ${xA + wA * 0.6} ${yA + hA * 0.5} L ${xA} ${yA + hA * 0.9}`}
                fill="none"
                stroke="rgba(255,255,255,0.05)"
                strokeWidth={0.7}
                strokeDasharray="3 3"
                style={{ pointerEvents: 'none' }}
              />

              {/* Numero anta */}
              <text
                x={xA + wA / 2} y={yA + hA / 2}
                textAnchor="middle" dominantBaseline="middle"
                fontSize={Math.max(8, Math.min(14, wA / 8))}
                fill="rgba(255,255,255,0.12)"
                fontFamily="monospace" fontWeight="700"
                style={{ pointerEvents: 'none' }}
              >
                {i + 1}
              </text>

              {/* Sormonto indicator – lato sinistro */}
              {geometry.antaOverlap > 0 && (
                <line
                  x1={xA} y1={yA} x2={xA} y2={yA + hA}
                  stroke="rgba(59,130,246,0.25)"
                  strokeWidth={geometry.antaOverlap * scala * 2}
                  style={{ pointerEvents: 'none' }}
                />
              )}
            </g>
          );
        })}

        {/* ── NODI DIVISORI ── */}
        {numAnte > 1 && Array.from({ length: numAnte - 1 }).map((_, i) => {
          const xN = antaXS(i) + wA;
          const yN = oy + fB;
          const nodSel = isSel('nodo', i);

          return (
            <g key={`nodo-${i}`}>
              {/* Hit area */}
              <rect
                x={xN - HITBOX / 2} y={yN} width={HITBOX} height={scaledH - fB * 2}
                fill="transparent" style={{ cursor: 'pointer' }}
                onClick={e => {
                  e.stopPropagation();
                  onSelect({ type: 'nodo', index: i });
                }}
              />
              {/* Visual divisore */}
              <rect
                x={xN + aP / 2} y={yN}
                width={Math.max(1.5, inv)}
                height={scaledH - fB * 2}
                fill={`rgba(245,158,11,${nodSel ? 0.2 : 0.08})`}
                stroke={nodSel ? '#f59e0b' : 'rgba(245,158,11,0.4)'}
                strokeWidth={0.8}
                strokeDasharray="4 2"
                filter={nodSel ? 'url(#glow-a)' : undefined}
                className={nodSel ? 'svg-selected' : undefined}
                style={{ pointerEvents: 'none' }}
              />
              <text
                x={xN + aP / 2 + Math.max(1.5, inv) / 2}
                y={oy + scaledH / 2}
                textAnchor="middle" dominantBaseline="middle"
                fontSize={8} fill="rgba(245,158,11,0.6)"
                fontFamily="monospace"
                transform={`rotate(-90, ${xN + aP / 2 + Math.max(1.5, inv) / 2}, ${oy + scaledH / 2})`}
                style={{ pointerEvents: 'none' }}
              >
                {config.profileDivisore.section_type}
              </text>
            </g>
          );
        })}

        {/* ── QUOTE ESTERNE (stile CAD) ── */}

        {/* Quota larghezza (sopra) */}
        <DimLine
          x1={ox} y1={oy - 28} x2={ox + scaledL} y2={oy - 28}
          label={`L: ${L.toFixed(0)} mm`}
          mid={ox + scaledL / 2}
          color="#3b82f6"
        />

        {/* Quota altezza (sinistra) */}
        <g transform={`rotate(-90, ${ox - 30}, ${oy + scaledH / 2})`}>
          <DimLine
            x1={oy} y1={ox - 30} x2={oy + scaledH} y2={ox - 30}
            label={`H: ${H.toFixed(0)} mm`}
            mid={oy + scaledH / 2}
            color="#3b82f6"
            rotated
          />
        </g>

        {/* Quota luce interna (sotto) */}
        {geometry.H_luce > 0 && (
          <DimLine
            x1={ox + fB} y1={oy + scaledH + 22}
            x2={ox + scaledL - fB} y2={oy + scaledH + 22}
            label={`Luce: ${geometry.L_luce.toFixed(0)} mm`}
            mid={ox + scaledL / 2}
            color="rgba(59,130,246,0.45)"
            small
          />
        )}

        {/* Quote singola anta (se width > threshold) */}
        {wA > 60 && (
          <text
            x={antaXS(0) + wA / 2}
            y={oy + scaledH + 42}
            textAnchor="middle"
            fontSize={8.5} fill="rgba(16,185,129,0.7)"
            fontFamily="monospace" fontWeight="700"
          >
            {`Anta: ${geometry.antaW_cut.toFixed(0)} mm`}
          </text>
        )}

        {/* Footer info */}
        <text
          x={VB - 10} y={VB - 8}
          textAnchor="end"
          fontSize={8} fill="rgba(255,255,255,0.12)"
          fontFamily="monospace"
        >
          {config.profileTelaio.code} / {config.profileAnta.code} · SerrCAD Pro v2
        </text>
      </svg>

      {/* Print page 1: SVG container */}
      <div className="print-page print-svg-container" style={{ display: 'none' }}>
        <svg
          viewBox={`0 0 ${VB} ${VB}`}
          width="180mm"
          xmlns="http://www.w3.org/2000/svg"
          style={{ border: '1px solid #ccc' }}
        >
          <rect x={0} y={0} width={VB} height={VB} fill="white" />
          <rect x={ox} y={oy} width={scaledL} height={scaledH} fill="none" stroke="#1a1a8f" strokeWidth={fB} />
          {Array.from({ length: numAnte }).map((_, i) => (
            <g key={i}>
              <rect x={antaXS(i)} y={antaYS} width={wA} height={hA}
                fill="rgba(0,80,200,0.06)" stroke="#10b981" strokeWidth={Math.max(2, geometry.antaBase * scala * 0.8)} />
              <rect
                x={antaXS(i) + geometry.antaBase * scala}
                y={antaYS + geometry.antaBase * scala}
                width={Math.max(0, wA - geometry.antaBase * scala * 2)}
                height={Math.max(0, hA - geometry.antaBase * scala * 2)}
                fill="rgba(34,211,238,0.08)" stroke="rgba(0,180,220,0.4)" strokeWidth={0.5}
              />
            </g>
          ))}
          {/* Print dimensions */}
          <text x={ox + scaledL / 2} y={oy - 18} textAnchor="middle" fontSize={11} fill="#1a1a8f" fontFamily="monospace" fontWeight="bold">
            L: {L.toFixed(0)} mm
          </text>
          <text x={ox - 30} y={oy + scaledH / 2} textAnchor="middle" fontSize={11} fill="#1a1a8f" fontFamily="monospace" fontWeight="bold"
            transform={`rotate(-90, ${ox - 30}, ${oy + scaledH / 2})`}>
            H: {H.toFixed(0)} mm
          </text>
        </svg>
      </div>
    </div>
  );
}

interface DimLineProps {
  x1: number; y1: number; x2: number; y2: number;
  label: string; mid: number; color: string;
  small?: boolean; rotated?: boolean;
}

function DimLine({ x1, y1, x2, y2, label, mid, color, small, rotated }: DimLineProps) {
  const fs = small ? 8.5 : 10;
  if (rotated) {
    return null; // handled separately with transform
  }
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={0.7} />
      <line x1={x1} y1={y1 - 4} x2={x1} y2={y1 + 4} stroke={color} strokeWidth={0.7} />
      <line x1={x2} y1={y2 - 4} x2={x2} y2={y2 + 4} stroke={color} strokeWidth={0.7} />
      <text
        x={mid} y={y1 - 5}
        textAnchor="middle"
        fontSize={fs} fill={color}
        fontFamily="monospace" fontWeight="700"
      >
        {label}
      </text>
    </g>
  );
}
