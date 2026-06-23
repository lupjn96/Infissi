import { Router } from 'express';
import { db } from './db.js';
import { profiles, NewProfile } from './schema.js';
import { eq } from 'drizzle-orm';

const router = Router();

router.get('/profiles', async (_req, res) => {
  try {
    const rows = await db.select().from(profiles).orderBy(profiles.created_at);
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'DB error' });
  }
});

router.post('/profiles', async (req, res) => {
  try {
    const b = req.body as NewProfile;
    const [row] = await db.insert(profiles).values({
      code: b.code ?? '',
      name: b.name,
      material: b.material ?? 'alluminio',
      section_type: b.section_type ?? 'Z',
      base_mm: b.base_mm ?? 45,
      height_mm: b.height_mm ?? 45,
      thickness_mm: b.thickness_mm ?? 2,
      wing_mm: b.wing_mm ?? 21,
      neck_mm: b.neck_mm ?? 2,
      overlap_mm: b.overlap_mm ?? 18,
      cut_angle: b.cut_angle ?? 90,
      is_custom: true,
    }).returning();
    res.status(201).json(row);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'DB error' });
  }
});

router.put('/profiles/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const b = req.body as Partial<NewProfile>;
    const [row] = await db.update(profiles).set({
      code: b.code,
      name: b.name,
      material: b.material,
      section_type: b.section_type,
      base_mm: b.base_mm,
      height_mm: b.height_mm,
      thickness_mm: b.thickness_mm,
      wing_mm: b.wing_mm,
      neck_mm: b.neck_mm,
      overlap_mm: b.overlap_mm,
      cut_angle: b.cut_angle,
    }).where(eq(profiles.id, id)).returning();
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json(row);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'DB error' });
  }
});

router.delete('/profiles/:id', async (req, res) => {
  try {
    await db.delete(profiles).where(eq(profiles.id, parseInt(req.params.id)));
    res.status(204).send();
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'DB error' });
  }
});

export default router;
