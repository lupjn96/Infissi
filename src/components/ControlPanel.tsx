import { Profile, SectionType, VetroPreset } from '../types';
import { VETRO_PRESETS } from '../lib/engineering';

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
  vetroId: string; setVetroId: (id: string) => void;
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
    profiles,
    profileTelaioId, setProfileTelaioId,
    profileAntaId, setProfileAntaId,
    profileDivisoreId, setProfileDivisoreId,
    vetroId, setVetroId,
    onOpenProfileMgr,
  } = props;

  const pTelaio = profiles.find(p => p.id === profileTelaioId);
  const pAnta = profiles.find(p => p.id === profileAntaId);
  const pDivisore = profiles.find(p => p.id === profileDivisoreId);
  const vetro = VETRO_PRESETS.find(v => v.id === vetroId) ?? VETRO_PRESETS[0];

  const UgColor = vetro.Ug <= 1.0 ? 'var(--accent-green)' : vetro.Ug <= 2.0 ? 'var(--accent-amber)' : 'var(--accent-red)';

  return (
    <aside className="panel-glass no-print" style={{ width: 288, minWidth: 288, display: 'flex', flexDirection: 'column', overflowY: 'auto', flexShrink: 0 }}>

      {/* DIMENSIONI */}
      <Sec label="Dimensioni Struttura">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <NumField label="L — larghezza (mm)" value={L} onChange={setL} />
          <NumField label="H — altezza (mm)" value={H} onChange={setH} />
        </div>
      </Sec>
      <Div />

      {/* NUMERO ANTE */}
      <Sec label="Numero Ante">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 3, background: 'rgba(0,0,0,0.4)', padding: 3, borderRadius: 9, border: '1px solid var(--border)' }}>
          {[1, 2, 3, 4].map(n => (
            <button key={n} className={`btn-segment${numAnte === n ? ' active' : ''}`} onClick={() => setNumAnte(n)}>{n}</button>
          ))}
        </div>
        <p style={{ fontSize: 10, color: 'var(--text-muted)', textAlign: 'center', marginTop: 6 }}>
          {['Anta singola', 'Due ante — battuta centrale', 'Tre ante — 2 nodi', 'Quattro ante — 3 nodi'][numAnte - 1]}
        </p>
      </Sec>
      <Div />

      {/* TOLLERANZE */}
      <Sec label="Tolleranze & Spazi (mm)">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <NumField label="Aria perimetrale" value={ariaPerim} onChange={setAriaPerim} />
          <NumField label="Aria nodi" value={ariaNodi} onChange={setAriaNodi} />
        </div>
        {numAnte > 1 && (
          <div style={{ marginTop: 8 }}>
            <NumField label="Spessore invertitore battuta" value={invertitore} onChange={setInvertitore} />
          </div>
        )}
      </Sec>
      <Div />

      {/* PROFILI */}
      <Sec label="Assegnazione Profili">
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 8 }}>
          <button onClick={onOpenProfileMgr} style={{ fontSize: 10, color: 'var(--accent-blue)', background: 'none', border: 'none', cursor: 'pointer', padding: 0, textDecoration: 'underline', textUnderlineOffset: 2 }}>
            + Gestisci profili
          </button>
        </div>

        <RoleBlock label="Telaio" role="telaio" profiles={profiles} value={profileTelaioId} onChange={setProfileTelaioId} profile={pTelaio} />
        <div style={{ marginTop: 10 }}>
          <RoleBlock label="Perimetro Ante" role="anta" profiles={profiles} value={profileAntaId} onChange={setProfileAntaId} profile={pAnta} />
        </div>
        {numAnte > 1 && (
          <div style={{ marginTop: 10 }}>
            <RoleBlock label="Divisori" role="divisore" profiles={profiles} value={profileDivisoreId} onChange={setProfileDivisoreId} profile={pDivisore} />
          </div>
        )}
      </Sec>
      <Div />

      {/* VETRO */}
      <Sec label="Configurazione Vetro">
        <select className="select-field" value={vetroId} onChange={e => setVetroId(e.target.value)} style={{ marginBottom: 8 }}>
          {VETRO_PRESETS.map(v => (
            <option key={v.id} value={v.id}>{v.nome}</option>
          ))}
        </select>
        <div className="card-sm" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginBottom: 6 }}>
          <MiniStat label="Ug" value={`${vetro.Ug}`} unit="W/m²K" color={UgColor} />
          <MiniStat label="Spessore" value={`${vetro.spessore_totale}`} unit="mm" />
          <MiniStat label="Peso" value={`${vetro.peso_kg_m2}`} unit="kg/m²" />
        </div>
        <div className="card-sm" style={{ background: 'rgba(59,130,246,0.04)', borderColor: 'rgba(59,130,246,0.1)', marginTop: 0 }}>
          <p style={{ fontSize: 9.5, color: 'var(--text-muted)', lineHeight: 1.5 }}>{vetro.descrizione}</p>
        </div>
      </Sec>
      <Div />

      {/* LEGENDA */}
      <Sec label="Legenda SVG">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          <LegRow color="var(--accent-blue)"  label="Telaio esterno (Z/quad)" />
          <LegRow color="var(--accent-green)" label="Perimetro ante (Z)" />
          <LegRow color="var(--accent-neon)"  label="Luce vetro" fill />
          <LegRow color="var(--accent-amber)" label="Nodi / Divisori (T)" dashed />
        </div>
      </Sec>
    </aside>
  );
}

// ── Sub-components ──────────────────────────────────────────────────────────

function Sec({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ padding: '13px 14px 1px' }}>
      <p className="section-label">{label}</p>
      <div style={{ paddingBottom: 12 }}>{children}</div>
    </div>
  );
}
function Div() { return <div className="divider" />; }

function NumField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <p style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 4 }}>{label}</p>
      <input className="input-field" type="number" value={value}
        onChange={e => { const v = parseFloat(e.target.value); if (!isNaN(v) && v >= 0) onChange(v); }} />
    </div>
  );
}

function RoleBlock({ label, role, profiles, value, onChange, profile }: {
  label: string; role: string; profiles: Profile[]; value: number; onChange: (id: number) => void; profile?: Profile;
}) {
  const defaults = profiles.filter(p => !p.is_custom);
  const custom = profiles.filter(p => p.is_custom);
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5 }}>
        <span className={`role-badge ${role}`}>{label}</span>
      </div>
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
      {profile && <ProfileMiniCard profile={profile} />}
    </div>
  );
}

function ProfileMiniCard({ profile }: { profile: Profile }) {
  return (
    <div className="card-sm" style={{ marginTop: 6, display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 5 }}>
      <MiniStat label="Mat." value={profile.material} color={profile.material === 'alluminio' ? 'var(--accent-neon)' : 'var(--text-secondary)'} />
      <MiniStat label="Base" value={`${profile.base_mm}`} unit="mm" />
      <MiniStat label="Sez." value={profile.section_type} color={SECTION_COLORS[profile.section_type]} />
      {profile.section_type !== 'quad' && (
        <>
          <MiniStat label="Collo" value={`${profile.neck_mm}`} unit="mm" />
          <MiniStat label="Aletta" value={`${profile.wing_mm}`} unit="mm" />
          <MiniStat label="Sorm." value={`${profile.overlap_mm}`} unit="mm" />
        </>
      )}
      {profile.Uf && (
        <MiniStat label="Uf" value={`${profile.Uf}`} unit="W/m²K" color="var(--accent-blue)" />
      )}
    </div>
  );
}

function MiniStat({ label, value, unit, color }: { label: string; value: string; unit?: string; color?: string }) {
  return (
    <div>
      <p style={{ fontSize: 8, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 1 }}>{label}</p>
      <p style={{ fontSize: 10, fontWeight: 600, color: color ?? 'var(--text-primary)', fontFamily: 'monospace' }}>
        {value}{unit && <span style={{ fontSize: 8, color: 'var(--text-muted)', marginLeft: 1 }}>{unit}</span>}
      </p>
    </div>
  );
}

function LegRow({ color, label, dashed, fill }: { color: string; label: string; dashed?: boolean; fill?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{
        width: 22, height: fill ? 7 : 3,
        background: fill ? `${color}28` : dashed ? 'transparent' : color,
        borderTop: dashed ? `2px dashed ${color}` : undefined,
        border: fill ? `1px solid ${color}55` : undefined,
        borderRadius: 2, flexShrink: 0,
      }} />
      <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{label}</span>
    </div>
  );
}
