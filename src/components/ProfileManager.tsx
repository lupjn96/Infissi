import { useState } from 'react';
import { Profile, Material, SectionType, CutAngle } from '../types';

interface Props {
  profiles: Profile[];
  onClose: () => void;
  onCreate: (data: Omit<Profile, 'id' | 'created_at'>) => void;
  onUpdate: (id: number, data: Partial<Profile>) => void;
  onDelete: (id: number) => void;
  isLoading: boolean;
}

const EMPTY: Omit<Profile, 'id' | 'created_at'> = {
  code: '',
  name: '',
  material: 'alluminio',
  section_type: 'Z',
  base_mm: 45,
  height_mm: 45,
  thickness_mm: 2,
  wing_mm: 21,
  neck_mm: 3,
  overlap_mm: 18,
  cut_angle: 90,
  is_custom: true,
};

const PRESETS: Record<string, Partial<typeof EMPTY>> = {
  'Z-AL-45':  { material: 'alluminio', section_type: 'Z', base_mm: 45, height_mm: 45, thickness_mm: 2,   wing_mm: 21,   neck_mm: 3, overlap_mm: 18 },
  'Z-AL-65':  { material: 'alluminio', section_type: 'Z', base_mm: 65, height_mm: 65, thickness_mm: 2,   wing_mm: 31.5, neck_mm: 2, overlap_mm: 25 },
  'Z-FE-40':  { material: 'ferro',     section_type: 'Z', base_mm: 40, height_mm: 40, thickness_mm: 3,   wing_mm: 18.5, neck_mm: 3, overlap_mm: 15 },
  'T-AL-50':  { material: 'alluminio', section_type: 'T', base_mm: 50, height_mm: 50, thickness_mm: 2,   wing_mm: 24,   neck_mm: 2, overlap_mm: 0  },
  'QUAD-FE-40': { material: 'ferro',   section_type: 'quad', base_mm: 40, height_mm: 40, thickness_mm: 3, wing_mm: 0,   neck_mm: 40, overlap_mm: 0 },
};

const SECTION_HELP: Record<SectionType, string> = {
  Z:    'Profilo a Z: usato per telaio e anta. Il sormonto determina il disaccoppiamento telaio/anta.',
  T:    'Profilo a T: usato come divisore/montante interno. Si inserisce nel collo del profilo perimetrale.',
  L:    'Profilo a L: usato per spigoli e connessioni angolari.',
  quad: 'Profilo quadro/tubolare: sezione uniforme, usato per telaio in ferro. Nessun sormonto.',
};

export default function ProfileManager({ profiles, onClose, onCreate, onUpdate, onDelete, isLoading }: Props) {
  const [form, setForm] = useState<Omit<Profile, 'id' | 'created_at'>>({ ...EMPTY });
  const [editId, setEditId] = useState<number | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
  const [tab, setTab] = useState<'form' | 'list'>('form');

  const F = (k: keyof typeof form, v: unknown) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = () => {
    if (!form.name.trim() || !form.code.trim()) return;
    if (editId !== null) { onUpdate(editId, form); setEditId(null); }
    else { onCreate(form); }
    setForm({ ...EMPTY });
  };

  const handleEdit = (p: Profile) => {
    setEditId(p.id);
    setForm({ code: p.code, name: p.name, material: p.material, section_type: p.section_type, base_mm: p.base_mm, height_mm: p.height_mm, thickness_mm: p.thickness_mm, wing_mm: p.wing_mm, neck_mm: p.neck_mm, overlap_mm: p.overlap_mm, cut_angle: p.cut_angle, is_custom: true });
    setTab('form');
  };

  const applyPreset = (key: string) => {
    const p = PRESETS[key];
    if (p) setForm(f => ({ ...f, ...p, code: key, name: `Profilo ${key}` }));
  };

  const hasZ = form.section_type !== 'quad';

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,0.72)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={onClose}>
      <div
        style={{ background: 'rgba(18,18,24,0.97)', backdropFilter: 'blur(32px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 18, width: '94%', maxWidth: 580, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 32px 96px rgba(0,0,0,0.85)' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ padding: '18px 22px 14px', borderBottom: '1px solid rgba(255,255,255,0.07)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, background: 'rgba(18,18,24,0.98)', zIndex: 1, borderRadius: '18px 18px 0 0' }}>
          <div>
            <h2 style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.3px' }}>Database Profili</h2>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>Definisci profili commerciali con dimensioni reali</p>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 20, width: 30, height: 30, color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 14 }}>✕</button>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 2, padding: '12px 22px 0', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
          {(['form', 'list'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                padding: '6px 14px', fontSize: 12, fontWeight: 600, cursor: 'pointer', border: 'none',
                borderBottom: tab === t ? '2px solid var(--accent-blue)' : '2px solid transparent',
                background: 'transparent',
                color: tab === t ? 'var(--accent-blue)' : 'var(--text-muted)',
                marginBottom: -1,
                transition: 'all 0.15s',
              }}
            >
              {t === 'form' ? (editId !== null ? '✎ Modifica Profilo' : '+ Nuovo Profilo') : `Archivio (${profiles.length})`}
            </button>
          ))}
        </div>

        {/* FORM TAB */}
        {tab === 'form' && (
          <div style={{ padding: '18px 22px' }}>
            {/* Preset selector */}
            <div style={{ marginBottom: 16 }}>
              <p className="section-label">Carica da Preset</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {Object.keys(PRESETS).map(k => (
                  <button
                    key={k}
                    className="btn-ghost"
                    style={{ fontSize: 10, padding: '4px 10px' }}
                    onClick={() => applyPreset(k)}
                  >
                    {k}
                  </button>
                ))}
              </div>
            </div>

            {/* Identity */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 10, marginBottom: 12 }}>
              <Field label="Codice Commerciale" hint="es. JANSEN-01">
                <input className="input-field" style={{ textAlign: 'left' }} type="text" value={form.code} onChange={e => F('code', e.target.value)} placeholder="JAN-Z45-TH" />
              </Field>
              <Field label="Nome Profilo">
                <input className="input-field" style={{ textAlign: 'left' }} type="text" value={form.name} onChange={e => F('name', e.target.value)} placeholder="es. Alluminio Z Taglio Termico 45mm" />
              </Field>
            </div>

            {/* Type & Material */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
              <Field label="Materiale">
                <select className="select-field" value={form.material} onChange={e => F('material', e.target.value as Material)}>
                  <option value="alluminio">Alluminio</option>
                  <option value="ferro">Ferro</option>
                </select>
              </Field>
              <Field label="Tipo Sezione">
                <select className="select-field" value={form.section_type} onChange={e => F('section_type', e.target.value as SectionType)}>
                  <option value="Z">Z – Telaio / Anta</option>
                  <option value="T">T – Divisore interno</option>
                  <option value="L">L – Angolare</option>
                  <option value="quad">Quadro / Tubolare</option>
                </select>
              </Field>
            </div>

            {/* Section help */}
            <div className="card-sm" style={{ marginBottom: 12, background: 'rgba(59,130,246,0.06)', borderColor: 'rgba(59,130,246,0.15)' }}>
              <p style={{ fontSize: 10, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{SECTION_HELP[form.section_type]}</p>
            </div>

            {/* Dimensions */}
            <p className="section-label">Dimensioni Reali (mm)</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 12 }}>
              <Field label="Base totale">
                <input className="input-field" type="number" value={form.base_mm} onChange={e => F('base_mm', parseFloat(e.target.value) || 0)} />
              </Field>
              <Field label="Altezza totale">
                <input className="input-field" type="number" value={form.height_mm} onChange={e => F('height_mm', parseFloat(e.target.value) || 0)} />
              </Field>
              <Field label="Spessore lamiera">
                <input className="input-field" type="number" value={form.thickness_mm} onChange={e => F('thickness_mm', parseFloat(e.target.value) || 0)} />
              </Field>
              {hasZ && (
                <>
                  <Field label="Aletta (wing)">
                    <input className="input-field" type="number" value={form.wing_mm} onChange={e => F('wing_mm', parseFloat(e.target.value) || 0)} />
                  </Field>
                  <Field label="Collo (neck)">
                    <input className="input-field" type="number" value={form.neck_mm} onChange={e => F('neck_mm', parseFloat(e.target.value) || 0)} />
                  </Field>
                  <Field label="Sormonto">
                    <input className="input-field" type="number" value={form.overlap_mm} onChange={e => F('overlap_mm', parseFloat(e.target.value) || 0)} />
                  </Field>
                </>
              )}
            </div>

            <Field label="Angolo di Taglio">
              <div style={{ display: 'flex', gap: 8 }}>
                {([45, 90] as CutAngle[]).map(a => (
                  <button
                    key={a}
                    className={`btn-ghost${form.cut_angle === a ? '' : ''}`}
                    style={{
                      flex: 1,
                      background: form.cut_angle === a ? 'var(--accent-blue-dim)' : undefined,
                      borderColor: form.cut_angle === a ? 'var(--accent-blue)' : undefined,
                      color: form.cut_angle === a ? 'var(--accent-blue)' : undefined,
                    }}
                    onClick={() => F('cut_angle', a)}
                  >
                    {a}° {a === 45 ? '(a mitra)' : '(quadro)'}
                  </button>
                ))}
              </div>
            </Field>

            <div style={{ display: 'flex', gap: 8, marginTop: 18 }}>
              <button className="btn-primary" onClick={handleSubmit} disabled={isLoading || !form.name.trim() || !form.code.trim()} style={{ flex: 1 }}>
                {isLoading ? '…' : editId !== null ? '✓ Aggiorna nel Database' : '✓ Salva nel Database'}
              </button>
              {editId !== null && (
                <button className="btn-ghost" onClick={() => { setEditId(null); setForm({ ...EMPTY }); }}>Annulla</button>
              )}
            </div>
          </div>
        )}

        {/* LIST TAB */}
        {tab === 'list' && (
          <div style={{ padding: '14px 22px 22px' }}>
            {profiles.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '30px 0', color: 'var(--text-muted)' }}>
                <p style={{ fontSize: 13 }}>Nessun profilo personalizzato</p>
                <button className="btn-primary" style={{ marginTop: 12 }} onClick={() => setTab('form')}>+ Crea il primo profilo</button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {profiles.map(p => (
                  <div key={p.id} className="card" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    {confirmDelete === p.id ? (
                      <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 11, color: 'var(--accent-red)', flex: 1 }}>Eliminare definitivamente?</span>
                        <button className="btn-danger" style={{ padding: '4px 10px', fontSize: 11 }} onClick={() => { onDelete(p.id); setConfirmDelete(null); }}>Sì</button>
                        <button className="btn-ghost" style={{ padding: '4px 10px', fontSize: 11 }} onClick={() => setConfirmDelete(null)}>No</button>
                      </div>
                    ) : (
                      <>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 3 }}>
                            <span style={{ fontSize: 9, fontWeight: 700, fontFamily: 'monospace', color: 'var(--accent-neon)', background: 'rgba(34,211,238,0.1)', padding: '1px 6px', borderRadius: 3 }}>{p.code}</span>
                            <span style={{ fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</span>
                          </div>
                          <p style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                            {p.material} · {p.section_type} · base {p.base_mm}mm · aletta {p.wing_mm}mm · collo {p.neck_mm}mm · sorm. {p.overlap_mm}mm · {p.cut_angle}°
                          </p>
                        </div>
                        <div style={{ display: 'flex', gap: 5, flexShrink: 0 }}>
                          <button className="btn-ghost" style={{ padding: '5px 10px', fontSize: 11 }} onClick={() => handleEdit(p)}>✎</button>
                          <button className="btn-danger" style={{ padding: '5px 10px', fontSize: 11 }} onClick={() => setConfirmDelete(p.id)}>✕</button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <p style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 4 }}>
        {label}{hint && <span style={{ color: 'var(--text-muted)', opacity: 0.6 }}> · {hint}</span>}
      </p>
      {children}
    </div>
  );
}
