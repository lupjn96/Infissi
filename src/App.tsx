import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Profile, WindowConfig, SelectedElement } from './types';
import { fetchProfiles, createProfile, updateProfile, deleteProfile } from './lib/api';
import { calculateGeometry } from './lib/geometry';
import { optimizeBars } from './lib/optimization';
import { calcolaEngineering, VETRO_PRESETS } from './lib/engineering';
import { validateConfig } from './lib/validation';
import Header from './components/Header';
import ControlPanel from './components/ControlPanel';
import SVGCanvas from './components/SVGCanvas';
import CuttingList from './components/CuttingList';
import ProfileManager from './components/ProfileManager';
import BottomSheet from './components/BottomSheet';
import ValidationBar from './components/ValidationBar';

// ── Profili di default (Hardcoded — negative ID) ─────────────────────────────

const DEFAULT_PROFILES: Profile[] = [
  {
    id: -1, code: 'FE-Z-40', name: 'Ferro Z 40mm',
    material: 'ferro', section_type: 'Z',
    base_mm: 40, height_mm: 40, thickness_mm: 3,
    wing_mm: 18.5, neck_mm: 3, overlap_mm: 15,
    cut_angle: 45, is_custom: false,
    peso_lineare_kg_m: 2.2, Uf: 5.8, inerzia_mm4: 42000,
  },
  {
    id: -2, code: 'FE-Z-50', name: 'Ferro Z 50mm',
    material: 'ferro', section_type: 'Z',
    base_mm: 50, height_mm: 50, thickness_mm: 3,
    wing_mm: 23.5, neck_mm: 3, overlap_mm: 18,
    cut_angle: 45, is_custom: false,
    peso_lineare_kg_m: 2.8, Uf: 5.8, inerzia_mm4: 65000,
  },
  {
    id: -3, code: 'AL-Z-45-RPT', name: 'Alluminio Z 45mm — Taglio Termico (RPT)',
    material: 'alluminio', section_type: 'Z',
    base_mm: 45, height_mm: 45, thickness_mm: 2,
    wing_mm: 21.5, neck_mm: 2, overlap_mm: 18,
    cut_angle: 90, is_custom: false,
    peso_lineare_kg_m: 0.75, Uf: 1.8, inerzia_mm4: 35000,
  },
  {
    id: -4, code: 'AL-Z-65', name: 'Alluminio Z 65mm Premium',
    material: 'alluminio', section_type: 'Z',
    base_mm: 65, height_mm: 65, thickness_mm: 2.5,
    wing_mm: 31.5, neck_mm: 3, overlap_mm: 25,
    cut_angle: 90, is_custom: false,
    peso_lineare_kg_m: 1.2, Uf: 1.4, inerzia_mm4: 75000,
  },
  {
    id: -5, code: 'AL-T-50', name: 'Alluminio T-Divisore 50mm',
    material: 'alluminio', section_type: 'T',
    base_mm: 50, height_mm: 50, thickness_mm: 2,
    wing_mm: 24, neck_mm: 2, overlap_mm: 0,
    cut_angle: 90, is_custom: false,
    peso_lineare_kg_m: 0.9, Uf: 2.8, inerzia_mm4: 45000,
  },
  {
    id: -6, code: 'FE-QUAD-40', name: 'Ferro Quadro 40×40mm',
    material: 'ferro', section_type: 'quad',
    base_mm: 40, height_mm: 40, thickness_mm: 3,
    wing_mm: 0, neck_mm: 40, overlap_mm: 0,
    cut_angle: 45, is_custom: false,
    peso_lineare_kg_m: 3.8, Uf: 5.8, inerzia_mm4: 86000,
  },
  {
    id: -7, code: 'AL-Z-55-RPT', name: 'Alluminio Z 55mm — RPT Alta Prestazione',
    material: 'alluminio', section_type: 'Z',
    base_mm: 55, height_mm: 55, thickness_mm: 2,
    wing_mm: 26.5, neck_mm: 2, overlap_mm: 22,
    cut_angle: 90, is_custom: false,
    peso_lineare_kg_m: 0.95, Uf: 1.5, inerzia_mm4: 52000,
  },
  {
    id: -8, code: 'FE-T-45', name: 'Ferro T-Divisore 45mm',
    material: 'ferro', section_type: 'T',
    base_mm: 45, height_mm: 45, thickness_mm: 3,
    wing_mm: 21, neck_mm: 3, overlap_mm: 0,
    cut_angle: 90, is_custom: false,
    peso_lineare_kg_m: 2.0, Uf: 5.8, inerzia_mm4: 38000,
  },
];

export default function App() {
  const qc = useQueryClient();

  const { data: dbProfiles = [] } = useQuery<Profile[]>({
    queryKey: ['profiles'],
    queryFn: fetchProfiles,
    retry: false,
  });

  const allProfiles = useMemo(() => [...DEFAULT_PROFILES, ...dbProfiles], [dbProfiles]);

  const createMut = useMutation({ mutationFn: createProfile, onSuccess: () => qc.invalidateQueries({ queryKey: ['profiles'] }) });
  const updateMut = useMutation({ mutationFn: ({ id, data }: { id: number; data: Partial<Profile> }) => updateProfile(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: ['profiles'] }) });
  const deleteMut = useMutation({ mutationFn: deleteProfile, onSuccess: () => qc.invalidateQueries({ queryKey: ['profiles'] }) });

  // ── Configurazione serramento ─────────────────────────────────────────────
  const [L, setL] = useState(1200);
  const [H, setH] = useState(2100);
  const [numAnte, setNumAnte] = useState(1);
  const [ariaPerim, setAriaPerim] = useState(5);
  const [ariaNodi, setAriaNodi] = useState(6);
  const [invertitore, setInvertitore] = useState(10);

  // ── Profili selezionati ───────────────────────────────────────────────────
  const [profileTelaioId, setProfileTelaioId] = useState(-3);
  const [profileAntaId, setProfileAntaId] = useState(-3);
  const [profileDivisoreId, setProfileDivisoreId] = useState(-5);

  // ── Vetro ──────────────────────────────────────────────────────────────────
  const [vetroId, setVetroId] = useState('dg4_20_4_le_ar');

  // ── UI ────────────────────────────────────────────────────────────────────
  const [showProfileMgr, setShowProfileMgr] = useState(false);
  const [selected, setSelected] = useState<SelectedElement | null>(null);

  // ── Derivazioni ───────────────────────────────────────────────────────────
  const findProfile = (id: number) => allProfiles.find(p => p.id === id) ?? allProfiles[0];

  const config: WindowConfig = {
    L, H, numAnte,
    profileTelaio: findProfile(profileTelaioId),
    profileAnta: findProfile(profileAntaId),
    profileDivisore: findProfile(profileDivisoreId),
    ariaPerimetrale: ariaPerim,
    ariaNodi,
    invertitoreSpessore: invertitore,
  };

  const vetro = useMemo(() => VETRO_PRESETS.find(v => v.id === vetroId) ?? VETRO_PRESETS[0], [vetroId]);

  const geometry = useMemo(
    () => calculateGeometry(config),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [L, H, numAnte, profileTelaioId, profileAntaId, profileDivisoreId, ariaPerim, ariaNodi, invertitore, allProfiles.length]
  );

  const optimization = useMemo(() => optimizeBars(geometry.pieces), [geometry]);

  const engineering = useMemo(
    () => calcolaEngineering(config, geometry, vetro),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [geometry, vetroId, allProfiles.length]
  );

  const validationIssues = useMemo(() => validateConfig(config, geometry, {
    freccia_mm: engineering.ante[0]?.freccia_mm,
    freccia_amm_mm: engineering.ante[0]?.freccia_amm_mm,
    freccia_ok: engineering.ante[0]?.freccia_ok,
    pesoAnte_kg: engineering.ante[0]?.peso_totale_kg,
    Uw: engineering.Uw,
  }), [config, geometry, engineering]);

  const handleDimEdit = (dim: 'L' | 'H' | 'ariaPerim' | 'ariaNodi' | 'invertitore', v: number) => {
    if (dim === 'L') setL(v);
    if (dim === 'H') setH(v);
    if (dim === 'ariaPerim') setAriaPerim(v);
    if (dim === 'ariaNodi') setAriaNodi(v);
    if (dim === 'invertitore') setInvertitore(v);
  };

  const handlePrint = () => {
    document.querySelectorAll('.print-page').forEach(el => { (el as HTMLElement).style.display = 'block'; });
    window.print();
    setTimeout(() => {
      document.querySelectorAll('.print-page').forEach(el => { (el as HTMLElement).style.display = 'none'; });
    }, 1200);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', background: 'var(--bg-base)' }}>
      <Header onPrint={handlePrint} onOpenProfileMgr={() => setShowProfileMgr(true)} />

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden', minHeight: 0 }}>
        <ControlPanel
          L={L} setL={setL}
          H={H} setH={setH}
          numAnte={numAnte} setNumAnte={setNumAnte}
          ariaPerim={ariaPerim} setAriaPerim={setAriaPerim}
          ariaNodi={ariaNodi} setAriaNodi={setAriaNodi}
          invertitore={invertitore} setInvertitore={setInvertitore}
          profiles={allProfiles}
          profileTelaioId={profileTelaioId} setProfileTelaioId={setProfileTelaioId}
          profileAntaId={profileAntaId} setProfileAntaId={setProfileAntaId}
          profileDivisoreId={profileDivisoreId} setProfileDivisoreId={setProfileDivisoreId}
          vetroId={vetroId} setVetroId={setVetroId}
          onOpenProfileMgr={() => setShowProfileMgr(true)}
        />

        {/* Canvas centrale con ValidationBar overlay */}
        <div style={{
          flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
          overflow: 'hidden', position: 'relative',
          background: 'radial-gradient(ellipse at center, #111118 0%, #0A0A0C 70%)',
        }}>
          <ValidationBar issues={validationIssues} />
          <SVGCanvas
            geometry={geometry}
            config={config}
            selected={selected}
            onSelect={setSelected}
            validationIssues={validationIssues}
          />
        </div>

        <CuttingList
          pieces={geometry.pieces}
          optimization={optimization}
          geometry={geometry}
          engineering={engineering}
          vetro={vetro}
        />
      </div>

      {/* Bottom Sheet (click-to-edit) */}
      {selected && (
        <BottomSheet
          element={selected}
          geometry={geometry}
          config={config}
          allProfiles={allProfiles}
          engineering={engineering}
          onClose={() => setSelected(null)}
          onChangeProfileTelaio={setProfileTelaioId}
          onChangeProfileAnta={setProfileAntaId}
          onChangeProfileDivisore={setProfileDivisoreId}
          onDimEdit={handleDimEdit}
        />
      )}

      {/* Profile Manager Modal */}
      {showProfileMgr && (
        <ProfileManager
          profiles={dbProfiles}
          onClose={() => setShowProfileMgr(false)}
          onCreate={data => createMut.mutate(data)}
          onUpdate={(id, data) => updateMut.mutate({ id, data })}
          onDelete={id => deleteMut.mutate(id)}
          isLoading={createMut.isPending || updateMut.isPending || deleteMut.isPending}
        />
      )}
    </div>
  );
}
