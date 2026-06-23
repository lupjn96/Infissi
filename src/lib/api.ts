import { Profile } from '../types';

const BASE = '/api';

export async function fetchProfiles(): Promise<Profile[]> {
  const res = await fetch(`${BASE}/profiles`);
  if (!res.ok) throw new Error('Errore nel caricamento profili');
  return res.json();
}

export async function createProfile(data: Omit<Profile, 'id' | 'created_at'>): Promise<Profile> {
  const res = await fetch(`${BASE}/profiles`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Errore nella creazione profilo');
  return res.json();
}

export async function updateProfile(id: number, data: Partial<Profile>): Promise<Profile> {
  const res = await fetch(`${BASE}/profiles/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Errore nell\'aggiornamento profilo');
  return res.json();
}

export async function deleteProfile(id: number): Promise<void> {
  const res = await fetch(`${BASE}/profiles/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Errore nell\'eliminazione profilo');
}
