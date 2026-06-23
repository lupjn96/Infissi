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
    const body = req.body as NewProfile;
    const [row] = await db.insert(profiles).values({
      name: body.name,
      material: body.material ?? 'alluminio',
      width_mm: body.width_mm ?? 45,
      node_type: body.node_type ?? 'Z',
      cut_angle: body.cut_angle ?? 90,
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
    const body = req.body as Partial<NewProfile>;
    const [row] = await db.update(profiles)
      .set({
        name: body.name,
        material: body.material,
        width_mm: body.width_mm,
        node_type: body.node_type,
        cut_angle: body.cut_angle,
      })
      .where(eq(profiles.id, id))
      .returning();
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json(row);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'DB error' });
  }
});

router.delete('/profiles/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(profiles).where(eq(profiles.id, id));
    res.status(204).send();
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'DB error' });
  }
});

export default router;
