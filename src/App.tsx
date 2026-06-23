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

const DEFAULT_PROFILES: Profile[] = [
  { id: -1, name: 'Tubolare Ferro 40mm', material: 'ferro', width_mm: 40, node_type: 'flat', cut_angle: 45, is_custom: false },
  { id: -2, name: 'Tubolare Ferro 50mm', material: 'ferro', width_mm: 50, node_type: 'flat', cut_angle: 45, is_custom: false },
  { id: -3, name: 'Alluminio RPT 45 (Z – Taglio Termico)', material: 'alluminio', width_mm: 45, node_type: 'Z', cut_angle: 90, is_custom: false },
  { id: -4, name: 'Alluminio Premium 65 (Z)', material: 'alluminio', width_mm: 65, node_type: 'Z', cut_angle: 90, is_custom: false },
];

export default function App() {
  const qc = useQueryClient();

  const { data: dbProfiles = [] } = useQuery<Profile[]>({
    queryKey: ['profiles'],
    queryFn: fetchProfiles,
    retry: false,
  });

  const allProfiles = useMemo(() => [...DEFAULT_PROFILES, ...dbProfiles], [dbProfiles]);

  const createMutation = useMutation({
    mutationFn: createProfile,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['profiles'] }),
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Profile> }) => updateProfile(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['profiles'] }),
  });
  const deleteMutation = useMutation({
    mutationFn: deleteProfile,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['profiles'] }),
  });

  const [L, setL] = useState(1200);
  const [H, setH] = useState(2100);
  const [numAnte, setNumAnte] = useState(1);
  const [selectedProfileId, setSelectedProfileId] = useState(-3);
  const [ariaPerim, setAriaPerim] = useState(5);
  const [ariaNodi, setAriaNodi] = useState(6);
  const [showProfileMgr, setShowProfileMgr] = useState(false);
  const [selected, setSelected] = useState<SelectedElement | null>(null);

  const profile = allProfiles.find(p => p.id === selectedProfileId) ?? allProfiles[0];

  const config: WindowConfig = { L, H, numAnte, profile, ariaPerimetrale: ariaPerim, ariaNodi };
  const geometry = useMemo(() => calculateGeometry(config), [L, H, numAnte, profile, ariaPerim, ariaNodi]);
  const optimization = useMemo(() => optimizeBars(geometry.pieces), [geometry]);

  const handlePrint = () => window.print();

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
          profiles={allProfiles}
          selectedProfileId={selectedProfileId}
          setSelectedProfileId={setSelectedProfileId}
          onOpenProfileMgr={() => setShowProfileMgr(true)}
        />

        <div style={{ flex: 1, background: 'var(--bg-base)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative' }}>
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

      {showProfileMgr && (
        <ProfileManager
          profiles={dbProfiles}
          onClose={() => setShowProfileMgr(false)}
          onCreate={(data) => createMutation.mutate(data)}
          onUpdate={(id, data) => updateMutation.mutate({ id, data })}
          onDelete={(id) => deleteMutation.mutate(id)}
          isLoading={createMutation.isPending || updateMutation.isPending || deleteMutation.isPending}
        />
      )}
    </div>
  );
}
