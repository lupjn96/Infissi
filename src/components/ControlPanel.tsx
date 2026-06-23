import { Profile, SectionType } from '../types';

interface Props {
  L: number; setL: (v: number) => void;
  H: number; setH: (v: number) => void;
  numAnte: number; setNumAnte: (v: number) => void;
  ariaPerim: number; setAriaPerim: (v: number) => void;
  ariaNodi: number; setAriaNodi: (v: number) => void;
  invertitore: number; setInvertitore: (v: number) => void;
  profiles: Profile[];
  profileTelaioId: number; setProfileTelaioId: (id: number) => void;
  profileAntaId: number; setProfileAntaId: (id: number) => void;
  profileDivisoreId: number; setProfileDivisoreId: (id: number) => void;
  onOpenProfileMgr: () => void;
}

const SECTION_COLORS: Record<SectionType, string> = {
  Z: 'var(--accent-blue)',
  T: 'var(--accent-amber)',
  L: '#a78bfa',
  quad: 'var(--text-secondary)',
};

export default function ControlPanel(props: Props) {
  const {
    L, setL, H, setH, numAnte, setNumAnte,
    ariaPerim, setAriaPerim, ariaNodi, setAriaNodi,
    invertitore, setInvertitore,
    profiles, profileTelaioId, setProfileTelaioId,
    profileAntaId, setProfileAntaId,
    profileDivisoreId, setProfileDivisoreId,
    onOpenProfileMgr,
  } = props;

  const pTelaio = profiles.find(p => p.id === profileTelaioId);
  const pAnta = profiles.find(p => p.id === profileAntaId);
  const pDivisore = profiles.find(p => p.id === profileDivisoreId);

  return (
    <aside
      className="panel-glass no-print"
      style={{
        width: 280,
        minWidth: 280,
        display: 'flex',
        flexDirection: 'column',
        gap: 0,
        overflowY: 'auto',
        flexShrink: 0,
      }}
    >
      {/* Dimensioni struttura */}
      <Section label="Dimensioni Struttura">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <NumField label="Larghezza L (mm)" value={L} onChange={setL} />
          <NumField label="Altezza H (mm)" value={H} onChange={setH} />
        </div>
      </Section>

      <div className="divider" />

      {/* Numero ante */}
      <Section label="Numero Ante">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 3, background: 'rgba(0,0,0,0.4)', padding: 3, borderRadius: 9, border: '1px solid var(--border)' }}>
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
        <p style={{ fontSize: 10, color: 'var(--text-muted)', textAlign: 'center', marginTop: 6 }}>
          {['Anta singola','Due ante – battuta centrale','Tre ante – 2 nodi','Quattro ante – 3 nodi'][numAnte - 1]}
        </p>
      </Section>

      <div className="divider" />

      {/* Tolleranze aria */}
      <Section label="Tolleranze & Spazi (mm)">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <NumField label="Aria Perimetrale" value={ariaPerim} onChange={setAriaPerim} />
          <NumField label="Aria Nodi" value={ariaNodi} onChange={setAriaNodi} />
        </div>
        {numAnte > 1 && (
          <div style={{ marginTop: 8 }}>
            <NumField label="Spessore Invertitore Battuta" value={invertitore} onChange={setInvertitore} />
          </div>
        )}
      </Section>

      <div className="divider" />

      {/* Profili separati */}
      <Section label="Assegnazione Profili">
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 6 }}>
          <button onClick={onOpenProfileMgr} style={{ fontSize: 10, color: 'var(--accent-blue)', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
            + Nuovo profilo
          </button>
        </div>

        {/* Telaio */}
        <div style={{ marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5 }}>
            <span className="role-badge telaio">Telaio</span>
          </div>
          <ProfileSelectInline profiles={profiles} value={profileTelaioId} onChange={setProfileTelaioId} />
          {pTelaio && <ProfileMiniCard profile={pTelaio} />}
        </div>

        {/* Anta */}
        <div style={{ marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5 }}>
            <span className="role-badge anta">Perimetro Ante</span>
          </div>
          <ProfileSelectInline profiles={profiles} value={profileAntaId} onChange={setProfileAntaId} />
          {pAnta && <ProfileMiniCard profile={pAnta} />}
        </div>

        {/* Divisore (visible only when numAnte > 1) */}
        {numAnte > 1 && (
          <div style={{ marginBottom: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5 }}>
              <span className="role-badge divisore">Divisori (T/Z)</span>
            </div>
            <ProfileSelectInline profiles={profiles} value={profileDivisoreId} onChange={setProfileDivisoreId} />
            {pDivisore && <ProfileMiniCard profile={pDivisore} />}
          </div>
        )}
      </Section>

      <div className="divider" />

      {/* Legenda */}
      <Section label="Legenda SVG">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <LegRow color="var(--accent-blue)" label="Telaio (profilo Z/quad)" />
          <LegRow color="var(--accent-green)" label="Ante (profilo Z)" />
          <LegRow color="var(--accent-neon)" label="Vetro (simulato)" fill />
          <LegRow color="var(--accent-amber)" label="Nodi / Divisori" dashed />
        </div>
      </Section>
    </aside>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ padding: '13px 14px 1px' }}>
      <p className="section-label">{label}</p>
      <div style={{ paddingBottom: 12 }}>{children}</div>
    </div>
  );
}

function NumField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <p style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 4 }}>{label}</p>
      <input
        className="input-field"
        type="number"
        value={value}
        onChange={e => { const v = parseFloat(e.target.value); if (!isNaN(v) && v >= 0) onChange(v); }}
      />
    </div>
  );
}

function ProfileSelectInline({ profiles, value, onChange }: { profiles: Profile[]; value: number; onChange: (id: number) => void }) {
  const defaults = profiles.filter(p => !p.is_custom);
  const custom = profiles.filter(p => p.is_custom);
  return (
    <select className="select-field" style={{ fontSize: 11 }} value={value} onChange={e => onChange(parseInt(e.target.value))}>
      <optgroup label="Standard">
        {defaults.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
      </optgroup>
      {custom.length > 0 && (
        <optgroup label="Personalizzati">
          {custom.map(p => <option key={p.id} value={p.id}>{p.code} – {p.name}</option>)}
        </optgroup>
      )}
    </select>
  );
}

function ProfileMiniCard({ profile }: { profile: Profile }) {
  return (
    <div className="card-sm" style={{ marginTop: 6, display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 6 }}>
      <MiniStat label="Mat." value={profile.material} color={profile.material === 'alluminio' ? 'var(--accent-neon)' : 'var(--text-secondary)'} />
      <MiniStat label="Base" value={`${profile.base_mm}mm`} />
      <MiniStat label={`Sez.`} value={profile.section_type} color={SECTION_COLORS[profile.section_type]} />
      {profile.section_type !== 'quad' && (
        <>
          <MiniStat label="Collo" value={`${profile.neck_mm}mm`} />
          <MiniStat label="Aletta" value={`${profile.wing_mm}mm`} />
          <MiniStat label="Sormonto" value={`${profile.overlap_mm}mm`} />
        </>
      )}
    </div>
  );
}

function MiniStat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div>
      <p style={{ fontSize: 8, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 1 }}>{label}</p>
      <p style={{ fontSize: 11, fontWeight: 600, color: color ?? 'var(--text-primary)', fontFamily: 'monospace' }}>{value}</p>
    </div>
  );
}

function LegRow({ color, label, dashed, fill }: { color: string; label: string; dashed?: boolean; fill?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{
        width: 24, height: fill ? 8 : 3,
        background: fill ? `${color}30` : dashed ? 'transparent' : color,
        borderTop: dashed ? `2px dashed ${color}` : undefined,
        border: fill ? `1px solid ${color}60` : undefined,
        borderRadius: 2, flexShrink: 0,
      }} />
      <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{label}</span>
    </div>
  );
}
