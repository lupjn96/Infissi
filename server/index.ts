import express from 'express';
import cors from 'cors';
import { db } from './db.js';
import { profiles } from './schema.js';
import routes from './routes.js';
import { sql } from 'drizzle-orm';

const app = express();
const PORT = 3001;

app.use(cors({ origin: '*' }));
app.use(express.json());

app.use('/api', routes);

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

async function ensureTable() {
  try {
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS profiles (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        material TEXT NOT NULL DEFAULT 'alluminio',
        width_mm INTEGER NOT NULL DEFAULT 45,
        node_type TEXT NOT NULL DEFAULT 'Z',
        cut_angle INTEGER NOT NULL DEFAULT 90,
        is_custom BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);
    console.log('✅ Tabella profiles pronta');
  } catch (e) {
    console.error('❌ Errore creazione tabella:', e);
  }
}

app.listen(PORT, 'localhost', async () => {
  await ensureTable();
  console.log(`🚀 SerrCAD Pro server su http://localhost:${PORT}`);
});
