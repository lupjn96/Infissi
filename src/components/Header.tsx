interface HeaderProps {
  onPrint: () => void;
  onOpenProfileMgr: () => void;
}

export default function Header({ onPrint, onOpenProfileMgr }: HeaderProps) {
  return (
    <header
      className="no-print"
      style={{
        background: 'var(--bg-panel)',
        borderBottom: '1px solid var(--border)',
        padding: '10px 16px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexShrink: 0,
        zIndex: 10,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
          <span style={{ color: 'var(--accent-blue)', fontWeight: 800, fontSize: 18, letterSpacing: '-0.5px' }}>Serr</span>
          <span style={{ color: 'var(--accent-neon)', fontWeight: 800, fontSize: 18, letterSpacing: '-0.5px' }}>CAD</span>
          <span style={{ color: 'var(--text-secondary)', fontWeight: 600, fontSize: 18, letterSpacing: '-0.5px' }}> Pro</span>
        </div>
        <span style={{
          background: 'rgba(59,130,246,0.12)',
          border: '1px solid rgba(59,130,246,0.25)',
          color: 'var(--accent-blue)',
          fontSize: 10,
          fontWeight: 600,
          padding: '2px 7px',
          borderRadius: 5,
          letterSpacing: '0.05em',
        }}>v1.0</span>
        <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>Alluminio &amp; Ferro CAD/CAM</span>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button className="btn-ghost" onClick={onOpenProfileMgr} style={{ fontSize: 12 }}>
          ⚙ Profili
        </button>
        <button className="btn-primary" onClick={onPrint} style={{ fontSize: 12 }}>
          ↓ Esporta / Stampa
        </button>
      </div>
    </header>
  );
}
