---
name: SerrCAD Pro Architecture
description: Key decisions and quirks for the SerrCAD Pro project on Replit
---

## Stack
- Frontend: React + Vite, port 5000, `npm run dev`
- Backend: Express + Drizzle ORM + pg, port 3001, `tsx server/index.ts`
- DB: PostgreSQL via env `DATABASE_URL`

## Workflow Quirk
The "Backend API" workflow must be configured WITHOUT `waitForPort` — the Replit port detector times out even though the server starts correctly (binds to localhost:3001). Use `outputType: "console"` and `autoStart: false` then manually restart.

## Geometry Engine (v2)
Real Z/T/L profile formulas in `src/lib/geometry.ts`:
- Frame: 45° miter on external dimensions (H, L)
- Panel height cut = H_luce - 2×ariaPerim + 2×overlap_mm
- Panel width cut = (L_luce - 2×ariaPerim - nodes) / N + 2×overlap_mm
- T-divider = H_luce + 2×neck_mm_telaio
- Three independent profile assignments: profileTelaio, profileAnta, profileDivisore

## DB Schema (profiles table)
Has these real-dimension columns: code, section_type, base_mm, height_mm, thickness_mm, wing_mm, neck_mm, overlap_mm, cut_angle. Old schema had only width_mm and node_type — migration SQL adds columns via ALTER TABLE IF NOT EXISTS.

## Why
Needed for accurate Z/T/L profile calculations — the sormonto (overlap) and neck determine actual cut lengths, not just profile width.
