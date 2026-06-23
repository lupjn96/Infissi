import { useState } from 'react';
import { Profile, Material, NodeType, CutAngle } from '../types';

interface Props {
  profiles: Profile[];
  onClose: () => void;
  onCreate: (data: Omit<Profile, 'id' | 'created_at'>) => void;
  onUpdate: (id: number, data: Partial<Profile>) => void;
  onDelete: (id: number) => void;
  isLoading: boolean;
}

const EMPTY_FORM = {
  name: '',
  material: 'alluminio' as Material,
  width_mm: 45,
  node_type: 'Z' as NodeType,
  cut_angle: 90 as CutAngle,
};

export default function ProfileManager({ profiles, onClose, onCreate, onUpdate, onDelete, isLoading }: Props) {
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [editId, setEditId] = useState<number | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);

  const handleSubmit = () => {
    if (!form.name.trim()) return;
    if (editId !== null) {
      onUpdate(editId, { ...form, is_custom: true });
      setEditId(null);
    } else {
      onCreate({ ...form, is_custom: true });
    }
    setForm({ ...EMPTY_FORM });
  };

  const handleEdit = (p: Profile) => {
    setEditId(p.id);
    setForm({ name: p.name, material: p.material, width_mm: p.width_mm, node_type: p.node_type, cut_angle: p.cut_angle });
  };

  const handleCancel = () => {
    setEditId(null);
    setForm({ ...EMPTY_FORM });
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      background: 'rgba(0,0,0,0.7)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      backdropFilter: 'blur(4px)',
    }} onClick={onClose}>
      <div
        style={{
          background: 'var(--bg-panel)',
          border: '1px solid var(--border)',
          borderRadius: 14,
          width: '92%', maxWidth: 560,
          maxHeight: '88vh',
          overflowY: 'auto',
          boxShadow: '0 24px 80px rgba(0,0,0,0.8)',
        }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: 15, fontWeight: 700, margin: 0 }}>Gestione Profili</h2>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0, marginTop: 2 }}>Crea e gestisci profili personalizzati</p>
          </div>
          <button onClick={onClose} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 7, width: 28, height: 28, color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 14 }}>
            ✕
          </button>
        </div>

        <div style={{ padding: 20 }}>
          <p className="section-label">{editId !== null ? '✎ Modifica Profilo' : '+ Nuovo Profilo Personalizzato'}</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div>
              <p style={labelStyle}>Nome Profilo</p>
              <input
                className="input-field"
                style={{ textAlign: 'left' }}
                type="text"
                placeholder="es. Alluminio Termico 55mm"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <p style={labelStyle}>Materiale</p>
                <select className="select-field" value={form.material} onChange={e => setForm(f => ({ ...f, material: e.target.value as Material }))}>
                  <option value="alluminio">Alluminio</option>
                  <option value="ferro">Ferro</option>
                </select>
              </div>
              <div>
                <p style={labelStyle}>Spessore (mm)</p>
                <input
                  className="input-field"
                  type="number"
                  value={form.width_mm}
                  onChange={e => setForm(f => ({ ...f, width_mm: parseFloat(e.target.value) || 0 }))}
                />
              </div>
              <div>
                <p style={labelStyle}>Tipo Nodo</p>
                <select className="select-field" value={form.node_type} onChange={e => setForm(f => ({ ...f, node_type: e.target.value as NodeType }))}>
                  <option value="Z">Profilo Z (scorrevole)</option>
                  <option value="T">Profilo T (divisore)</option>
                  <option value="L">Profilo L (angolare)</option>
                  <option value="flat">Piatto (nessun nodo)</option>
                </select>
              </div>
              <div>
                <p style={labelStyle}>Angolo Taglio</p>
                <select className="select-field" value={form.cut_angle} onChange={e => setForm(f => ({ ...f, cut_angle: parseInt(e.target.value) as CutAngle }))}>
                  <option value={45}>45° (a mitra)</option>
                  <option value={90}>90° (quadro)</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              <button className="btn-primary" onClick={handleSubmit} disabled={isLoading || !form.name.trim()} style={{ flex: 1 }}>
                {isLoading ? '…' : editId !== null ? 'Aggiorna Profilo' : 'Salva Profilo nel DB'}
              </button>
              {editId !== null && (
                <button className="btn-ghost" onClick={handleCancel}>Annulla</button>
              )}
            </div>
          </div>
        </div>

        {profiles.length > 0 && (
          <>
            <div style={{ height: 1, background: 'var(--border)' }} />
            <div style={{ padding: 20 }}>
              <p className="section-label">Profili Salvati nel Database ({profiles.length})</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {profiles.map(p => (
                  <div key={p.id} className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                    {confirmDelete === p.id ? (
                      <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 11, color: '#ef4444' }}>Eliminare definitivamente?</span>
                        <button className="btn-danger" style={{ padding: '4px 10px', fontSize: 11 }} onClick={() => { onDelete(p.id); setConfirmDelete(null); }}>Sì</button>
                        <button className="btn-ghost" style={{ padding: '4px 10px', fontSize: 11 }} onClick={() => setConfirmDelete(null)}>No</button>
                      </div>
                    ) : (
                      <>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ fontSize: 12, fontWeight: 600, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</p>
                          <p style={{ fontSize: 10, color: 'var(--text-muted)', margin: 0, marginTop: 2, fontFamily: 'monospace' }}>
                            {p.material} · {p.width_mm}mm · Nodo {p.node_type} · {p.cut_angle}°
                          </p>
                        </div>
                        <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                          <button className="btn-ghost" style={{ padding: '4px 10px', fontSize: 11 }} onClick={() => handleEdit(p)}>✎</button>
                          <button className="btn-danger" style={{ padding: '4px 10px', fontSize: 11 }} onClick={() => setConfirmDelete(p.id)}>✕</button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  fontSize: 11,
  color: 'var(--text-muted)',
  marginBottom: 4,
  marginTop: 0,
};
