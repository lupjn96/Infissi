import { pgTable, serial, text, integer, boolean, timestamp } from 'drizzle-orm/pg-core';

export const profiles = pgTable('profiles', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  material: text('material').notNull().default('alluminio'),
  width_mm: integer('width_mm').notNull().default(45),
  node_type: text('node_type').notNull().default('Z'),
  cut_angle: integer('cut_angle').notNull().default(90),
  is_custom: boolean('is_custom').notNull().default(true),
  created_at: timestamp('created_at').defaultNow(),
});

export type Profile = typeof profiles.$inferSelect;
export type NewProfile = typeof profiles.$inferInsert;
