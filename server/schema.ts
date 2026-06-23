import { pgTable, serial, text, integer, boolean, timestamp, real } from 'drizzle-orm/pg-core';

export const profiles = pgTable('profiles', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().default(''),
  name: text('name').notNull(),
  material: text('material').notNull().default('alluminio'),
  section_type: text('section_type').notNull().default('Z'),
  base_mm: real('base_mm').notNull().default(45),
  height_mm: real('height_mm').notNull().default(45),
  thickness_mm: real('thickness_mm').notNull().default(2),
  wing_mm: real('wing_mm').notNull().default(21),
  neck_mm: real('neck_mm').notNull().default(2),
  overlap_mm: real('overlap_mm').notNull().default(18),
  cut_angle: integer('cut_angle').notNull().default(90),
  is_custom: boolean('is_custom').notNull().default(true),
  created_at: timestamp('created_at').defaultNow(),
});

export type ProfileRow = typeof profiles.$inferSelect;
export type NewProfile = typeof profiles.$inferInsert;
