import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Profile, WindowConfig, SelectedElement } from './types';
import { fetchProfiles, createProfile, updateProfile, deleteProfile } from './lib/api';
import { calculateGeometry } from './lib/geometry';
import { optimizeBars } from './lib/optimization';
import Header from './components/Header';
import ControlPanel from './components/ControlPanel';
import SVGCanvas from './components/SVGCanvas';
import CuttingList from './components/CuttingList';
import ProfileManager from './components/ProfileManager';
import BottomSheet from './components/BottomSheet';

const DEFAULT_PROFILES: Profile[] = [
  {
    id: -1, code: 'FE-Z-40', name: 'Tubolare Ferro Z 40mm',
    material: 'ferro', section_type: 'Z',
    base_mm: 40, height_mm: 40, thickness_mm: 3,
    wing_mm: 18.5, neck_mm: 3, overlap_mm: 15,
    cut_angle: 45, is_custom: false,
  },
  {
    id: -2, code: 'FE-Z-50', name: 'Tubolare Ferro Z 50mm',
    material: 'ferro', section_type: 'Z',
    base_mm: 50, height_mm: 50, thickness_mm: 3,
    wing_mm: 23.5, neck_mm: 3, overlap_mm: 18,
    cut_angle: 45, is_custom: false,
  },
  {
    id: -3, code: 'AL-Z-45-RPT', name: 'Alluminio RPT 45 (Z – Taglio Termico)',
    material: 'alluminio', section_type: 'Z',
    base_mm: 45, height_mm: 45, thickness_mm: 2,
    wing_mm: 21.5, neck_mm: 2, overlap_mm: 18,
    cut_angle: 90, is_custom: false,
  },
  {
    id: -4, code: 'AL-Z-65', name: 'Alluminio Premium 65 (Z)',
    material: 'alluminio', section_type: 'Z',
    base_mm: 65, height_mm: 65, thickness_mm: 2,
    wing_mm: 31.5, neck_mm: 2, overlap_mm: 25,
    cut_angle: 90, is_custom: false,
  },
  {
    id: -5, code: 'AL-T-50', name: 'Alluminio T-Divisore 50mm',
    material: 'alluminio', section_type: 'T',
    base_mm: 50, height_mm: 50, thickness_mm: 2,
    wing_mm: 24, neck_mm: 2, overlap_mm: 0,
    cut_angle: 90, is_custom: false,
  },
  {
    id: -6, code: 'FE-QUAD-40', name: 'Ferro Quadro 40×40mm',
    material: 'ferro', section_type: 'quad',
    base_mm: 40, height_mm: 40, thickness_mm: 3,
    wing_mm: 0, neck_mm: 40, overlap_mm: 0,
    cut_angle: 45, is_custom: false,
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

  // ── State ──
  const [L, setL] = useState(1200);
  const [H, setH] = useState(2100);
  const [numAnte, setNumAnte] = useState(1);
  const [ariaPerim, setAriaPerim] = useState(5);
  const [ariaNodi, setAriaNodi] = useState(6);
  const [invertitore, setInvertitore] = useState(10);

  const [profileTelaioId, setProfileTelaioId] = useState(-3);
  const [profileAntaId, setProfileAntaId] = useState(-3);
  const [profileDivisoreId, setProfileDivisoreId] = useState(-5);

  const [showProfileMgr, setShowProfileMgr] = useState(false);
  const [selected, setSelected] = useState<SelectedElement | null>(null);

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

  const geometry = useMemo(() => calculateGeometry(config),
    [L, H, numAnte, profileTelaioId, profileAntaId, profileDivisoreId, ariaPerim, ariaNodi, invertitore, allProfiles]);
  const optimization = useMemo(() => optimizeBars(geometry.pieces), [geometry]);

  const handleDimEdit = (dim: 'L' | 'H' | 'ariaPerim' | 'ariaNodi' | 'invertitore', v: number) => {
    if (dim === 'L') setL(v);
    if (dim === 'H') setH(v);
    if (dim === 'ariaPerim') setAriaPerim(v);
    if (dim === 'ariaNodi') setAriaNodi(v);
    if (dim === 'invertitore') setInvertitore(v);
  };

  const handlePrint = () => {
    // Show print elements before printing
    document.querySelectorAll('.print-page').forEach(el => {
      (el as HTMLElement).style.display = 'block';
    });
    window.print();
    // Hide again after
    setTimeout(() => {
      document.querySelectorAll('.print-page').forEach(el => {
        (el as HTMLElement).style.display = 'none';
      });
    }, 1000);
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
          onOpenProfileMgr={() => setShowProfileMgr(true)}
        />

        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative', background: 'radial-gradient(ellipse at center, #12121a 0%, #0A0A0C 70%)' }}>
          <SVGCanvas
            geometry={geometry}
            config={config}
            selected={selected}
            onSelect={setSelected}
          />
        </div>

        <CuttingList
          pieces={geometry.pieces}
          optimization={optimization}
          geometry={geometry}
        />
      </div>

      {/* Bottom Sheet (click-to-edit) */}
      {selected && (
        <BottomSheet
          element={selected}
          geometry={geometry}
          config={config}
          allProfiles={allProfiles}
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
