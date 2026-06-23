interface HeaderProps {
  onPrint: () => void;
  onOpenProfileMgr: () => void;
}

export default function Header({ onPrint, onOpenProfileMgr }: HeaderProps) {
  return (
    <header
      className="no-print"
      style={{
        background: 'rgba(10,10,14,0.95)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
        padding: '10px 18px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexShrink: 0,
        zIndex: 20,
        minHeight: 50,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
          <span style={{ color: 'var(--accent-blue)', fontWeight: 800, fontSize: 18, letterSpacing: '-0.8px', textShadow: '0 0 20px rgba(59,130,246,0.5)' }}>Serr</span>
          <span style={{ color: 'var(--accent-neon)', fontWeight: 800, fontSize: 18, letterSpacing: '-0.8px', textShadow: '0 0 20px rgba(34,211,238,0.5)' }}>CAD</span>
          <span style={{ color: 'var(--text-secondary)', fontWeight: 700, fontSize: 18, letterSpacing: '-0.8px' }}> Pro</span>
        </div>
        <span style={{
          background: 'rgba(59,130,246,0.12)',
          border: '1px solid rgba(59,130,246,0.22)',
          color: 'var(--accent-blue)',
          fontSize: 9,
          fontWeight: 700,
          padding: '2px 7px',
          borderRadius: 5,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
        }}>v2.0 Pro</span>
        <span style={{ color: 'var(--text-muted)', fontSize: 11, letterSpacing: '-0.01em' }}>
          CAD/CAM Industriale · Alluminio &amp; Ferro
        </span>
      </div>

      <div style={{ display: 'flex', gap: 7 }}>
        <button className="btn-ghost" onClick={onOpenProfileMgr} style={{ fontSize: 11, padding: '6px 12px' }}>
          ⚙ Database Profili
        </button>
        <button className="btn-primary" onClick={onPrint} style={{ fontSize: 11, padding: '6px 14px' }}>
          ↓ Scheda Tecnica PDF
        </button>
      </div>
    </header>
  );
}
