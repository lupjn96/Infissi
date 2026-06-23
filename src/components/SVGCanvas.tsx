import { useRef, useCallback } from 'react';
import { GeometryResult, WindowConfig, SelectedElement, NodeType } from '../types';

interface Props {
  geometry: GeometryResult;
  config: WindowConfig;
  selected: SelectedElement | null;
  onSelect: (el: SelectedElement | null) => void;
}

const NODE_COLORS: Record<NodeType, string> = {
  Z: '#f59e0b',
  T: '#a78bfa',
  L: '#fb7185',
  flat: '#6b7280',
};

export default function SVGCanvas({ geometry, config, selected, onSelect }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const { L, H, numAnte } = config;

  const handleBackground = useCallback(() => onSelect(null), [onSelect]);

  if (!geometry.valid || L <= 0 || H <= 0) {
    return (
      <div style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center' }}>
        <div style={{ fontSize: 32, marginBottom: 8 }}>⬜</div>
        Inserisci dimensioni valide
      </div>
    );
  }

  const VB = 800;
  const PAD = 60;
  const maxDim = Math.max(L, H);
  const scala = (VB - PAD * 2) / maxDim;
  const scaledL = L * scala;
  const scaledH = H * scala;
  const offsetX = (VB - scaledL) / 2;
  const offsetY = (VB - scaledH) / 2;
  const s = geometry.profileWidth * scala;
  const aP = geometry.ariaPerim * scala;
  const aN = geometry.ariaNodi * scala;
  const wA = geometry.antaW * scala;
  const hA = geometry.antaH * scala;

  const nodeColor = NODE_COLORS[config.profile.node_type];
  const isTelaioSelected = selected?.type === 'telaio';

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      {selected && (
        <div style={{
          position: 'absolute', top: 16, left: '50%', transform: 'translateX(-50%)',
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 8, padding: '6px 14px',
          fontSize: 12, color: 'var(--text-secondary)',
          display: 'flex', gap: 16, alignItems: 'center',
          pointerEvents: 'none',
          zIndex: 5,
        }}>
          {selected.type === 'telaio' && (
            <>
              <span>Telaio Esterno</span>
              <span className="tag-blue">{L} × {H} mm</span>
            </>
          )}
          {selected.type === 'anta' && (
            <>
              <span>Anta {(selected.index ?? 0) + 1}</span>
              <span className="tag-green">{geometry.antaW.toFixed(0)} × {geometry.antaH.toFixed(0)} mm</span>
            </>
          )}
          {selected.type === 'vetro' && (
            <>
              <span>Vetro Anta {(selected.index ?? 0) + 1}</span>
              <span className="tag-neon">Pannello vetro</span>
            </>
          )}
          <span style={{ color: 'var(--text-muted)', fontSize: 10 }}>click fuori per deselezionare</span>
        </div>
      )}

      <svg
        ref={svgRef}
        viewBox={`0 0 ${VB} ${VB}`}
        style={{ maxWidth: '100%', maxHeight: '100%', filter: 'drop-shadow(0 4px 32px rgba(0,0,0,0.6))' }}
        xmlns="http://www.w3.org/2000/svg"
        onClick={handleBackground}
      >
        <defs>
          <filter id="glow-blue">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          <filter id="glow-green">
            <feGaussianBlur stdDeviation="1.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          <pattern id="hatch" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" stroke="rgba(255,255,255,0.04)" strokeWidth="2" />
          </pattern>
        </defs>

        <rect x={0} y={0} width={VB} height={VB} fill="var(--bg-base)" onClick={handleBackground} />

        <rect x={offsetX} y={offsetY} width={scaledL} height={scaledH} fill="url(#hatch)" />

        <rect
          x={offsetX} y={offsetY}
          width={scaledL} height={scaledH}
          fill="none"
          stroke={isTelaioSelected ? '#60a5fa' : '#3b82f6'}
          strokeWidth={s}
          style={{ cursor: 'pointer' }}
          filter={isTelaioSelected ? 'url(#glow-blue)' : undefined}
          onClick={e => { e.stopPropagation(); onSelect({ type: 'telaio' }); }}
        />

        {Array.from({ length: numAnte }).map((_, i) => {
          const xA = offsetX + geometry.antaX(i) * scala;
          const yA = offsetY + geometry.antaY * scala;
          const isAntaSelected = selected?.type === 'anta' && selected.index === i;
          const isVetroSelected = selected?.type === 'vetro' && selected.index === i;

          return (
            <g key={i}>
              <rect
                x={xA} y={yA} width={wA} height={hA}
                fill="none"
                stroke={isAntaSelected ? '#34d399' : '#10b981'}
                strokeWidth={s * 0.75}
                style={{ cursor: 'pointer' }}
                filter={isAntaSelected ? 'url(#glow-green)' : undefined}
                onClick={e => { e.stopPropagation(); onSelect({ type: 'anta', index: i }); }}
              />
              <rect
                x={xA + s * 0.75} y={yA + s * 0.75}
                width={Math.max(0, wA - s * 1.5)} height={Math.max(0, hA - s * 1.5)}
                fill={isVetroSelected ? 'rgba(56,189,248,0.25)' : 'rgba(56,189,248,0.1)'}
                stroke={isVetroSelected ? 'rgba(56,189,248,0.6)' : 'rgba(56,189,248,0.2)'}
                strokeWidth={0.5}
                style={{ cursor: 'pointer' }}
                onClick={e => { e.stopPropagation(); onSelect({ type: 'vetro', index: i }); }}
              />
              <path
                d={`M ${xA} ${yA} L ${xA + wA} ${yA + hA / 2} L ${xA} ${yA + hA}`}
                fill="none"
                stroke="rgba(255,255,255,0.06)"
                strokeWidth={0.8}
                strokeDasharray="4 3"
                style={{ pointerEvents: 'none' }}
              />
              <text
                x={xA + wA / 2} y={yA + hA / 2}
                textAnchor="middle" dominantBaseline="middle"
                fontSize={Math.max(8, Math.min(14, wA / 8))}
                fill="rgba(255,255,255,0.2)"
                style={{ pointerEvents: 'none', fontFamily: 'monospace' }}
              >
                {i + 1}
              </text>
            </g>
          );
        })}

        {numAnte > 1 && Array.from({ length: numAnte - 1 }).map((_, i) => {
          const xN = offsetX + (geometry.antaX(i) + geometry.antaW) * scala;
          const yN = offsetY + s;
          const nodeW = aN;
          return (
            <g key={`node-${i}`}>
              <rect
                x={xN + aP} y={yN}
                width={Math.max(2, nodeW)} height={scaledH - s * 2}
                fill={`${nodeColor}18`}
                stroke={nodeColor}
                strokeWidth={0.8}
                strokeDasharray="3 2"
                style={{ pointerEvents: 'none' }}
              />
              <text
                x={xN + aP + nodeW / 2} y={yN + (scaledH - s * 2) / 2}
                textAnchor="middle" dominantBaseline="middle"
                fontSize={8} fill={nodeColor}
                style={{ pointerEvents: 'none', fontFamily: 'monospace' }}
              >
                {config.profile.node_type}
              </text>
            </g>
          );
        })}

        <line
          x1={offsetX} y1={offsetY - 22} x2={offsetX + scaledL} y2={offsetY - 22}
          stroke="rgba(59,130,246,0.4)" strokeWidth={0.8}
        />
        <line x1={offsetX} y1={offsetY - 26} x2={offsetX} y2={offsetY - 18} stroke="#3b82f6" strokeWidth={0.8} />
        <line x1={offsetX + scaledL} y1={offsetY - 26} x2={offsetX + scaledL} y2={offsetY - 18} stroke="#3b82f6" strokeWidth={0.8} />
        <text x={offsetX + scaledL / 2} y={offsetY - 30} textAnchor="middle" fontSize={11} fill="#3b82f6" fontFamily="monospace" fontWeight="bold">
          L: {L.toFixed(0)} mm
        </text>

        <line
          x1={offsetX - 22} y1={offsetY} x2={offsetX - 22} y2={offsetY + scaledH}
          stroke="rgba(59,130,246,0.4)" strokeWidth={0.8}
        />
        <line x1={offsetX - 26} y1={offsetY} x2={offsetX - 18} y2={offsetY} stroke="#3b82f6" strokeWidth={0.8} />
        <line x1={offsetX - 26} y1={offsetY + scaledH} x2={offsetX - 18} y2={offsetY + scaledH} stroke="#3b82f6" strokeWidth={0.8} />
        <text
          x={offsetX - 32} y={offsetY + scaledH / 2}
          textAnchor="middle" fontSize={11} fill="#3b82f6" fontFamily="monospace" fontWeight="bold"
          transform={`rotate(-90, ${offsetX - 32}, ${offsetY + scaledH / 2})`}
        >
          H: {H.toFixed(0)} mm
        </text>

        {config.profile.node_type !== 'flat' && (
          <text
            x={VB - 8} y={VB - 10}
            textAnchor="end" fontSize={9}
            fill="var(--text-muted)" fontFamily="monospace"
          >
            Nodo: {config.profile.node_type} · Profilo: {config.profile.name}
          </text>
        )}
      </svg>
    </div>
  );
}
