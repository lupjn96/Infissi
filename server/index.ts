import express from 'express';
import cors from 'cors';
import { db } from './db.js';
import routes from './routes.js';
import { sql } from 'drizzle-orm';

const app = express();
const PORT = 3001;

app.use(cors({ origin: '*' }));
app.use(express.json());
app.use('/api', routes);
app.get('/health', (_req, res) => res.json({ status: 'ok' }));

async function migrate() {
  try {
    // Ricrea la tabella con lo schema esteso
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS profiles (
        id SERIAL PRIMARY KEY,
        code TEXT NOT NULL DEFAULT '',
        name TEXT NOT NULL,
        material TEXT NOT NULL DEFAULT 'alluminio',
        section_type TEXT NOT NULL DEFAULT 'Z',
        base_mm REAL NOT NULL DEFAULT 45,
        height_mm REAL NOT NULL DEFAULT 45,
        thickness_mm REAL NOT NULL DEFAULT 2,
        wing_mm REAL NOT NULL DEFAULT 21,
        neck_mm REAL NOT NULL DEFAULT 2,
        overlap_mm REAL NOT NULL DEFAULT 18,
        cut_angle INTEGER NOT NULL DEFAULT 90,
        is_custom BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // Aggiungi le colonne mancanti se la tabella esiste già con schema vecchio
    const alterCols = [
      `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS code TEXT NOT NULL DEFAULT ''`,
      `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS section_type TEXT NOT NULL DEFAULT 'Z'`,
      `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS base_mm REAL NOT NULL DEFAULT 45`,
      `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS height_mm REAL NOT NULL DEFAULT 45`,
      `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS thickness_mm REAL NOT NULL DEFAULT 2`,
      `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS wing_mm REAL NOT NULL DEFAULT 21`,
      `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS neck_mm REAL NOT NULL DEFAULT 2`,
      `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS overlap_mm REAL NOT NULL DEFAULT 18`,
    ];

    for (const q of alterCols) {
      try { await db.execute(sql.raw(q)); } catch { /* col already exists */ }
    }

    console.log('✅ Schema DB aggiornato (SerrCAD Pro v2)');
  } catch (e) {
    console.error('❌ Errore migrazione:', e);
  }
}

app.listen(PORT, 'localhost', async () => {
  await migrate();
  console.log(`🚀 SerrCAD Pro API su http://localhost:${PORT}`);
});
