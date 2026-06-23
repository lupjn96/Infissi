---
name: SerrCAD Pro Architecture
description: Key decisions and quirks for the SerrCAD Pro project on Replit — v2 with full engineering
---

## Stack
- Frontend: React + Vite, port 5000, `npm run dev`
- Backend: Express + Drizzle ORM + pg, port 3001, `tsx server/index.ts`
- DB: PostgreSQL via env `DATABASE_URL`

## Workflow Quirk
The "Backend API" workflow must be configured WITHOUT `waitForPort` — the Replit port detector times out even though the server starts correctly (binds to localhost:3001).

## Geometry Engine (v2)
Real Z/T/L profile formulas in `src/lib/geometry.ts`:
- Frame: 45° miter on external dimensions (H, L)
- Panel height cut = H_luce - 2×ariaPerim + 2×overlap_mm
- Panel width cut = (L_luce - 2×ariaPerim - nodes) / N + 2×overlap_mm
- T-divider = H_luce + 2×neck_mm_telaio
- Three independent profile assignments: profileTelaio, profileAnta, profileDivisore

## Engineering Module (src/lib/engineering.ts)
- `VETRO_PRESETS`: 8 glass configs from singolo 6mm to triplo Passivhaus (Ug 5.8 → 0.5)
- `pesoLineare(profile)`: geometric cross-section estimate or uses profile.peso_lineare_kg_m
- `momentoInerzia(profile)`: uses profile.inerzia_mm4 or geometric estimate (conservative)
- `verificaFreccia()`: 5qL⁴/384EI — trave a 2 appoggi — EN 14351-1 Annex B limit L/200 or 8mm
- `dimensionaFerramenta()`: EN 1935 categories 3/5/7/8 by weight+height
- `calcolaUw()`: EN ISO 10077-1 with Uf from profile.Uf field
- `classeTermica()`: A+++ to G scale
- `ZONE_CLIMATICHE`: DM 26/06/2015 Italy zones A-F with Uw_max

## Validation Module (src/lib/validation.ts)
10 normative checks with severity (error/warning/info), code, title, detail, norm reference:
- OVERLAP_EXCEEDS_NECK: sormonto > collo → physically impossible
- OVERLAP_TOO_SMALL, ANTA_TOO_NARROW, ANTA_WIDE, ANTA_TALL, INVERTITORE_THIN
- HIGH_ASPECT_RATIO: H/L > 5 → flambaggio risk
- DEFLECTION_EXCEEDED / HIGH (from engineering ctx)
- ANTA_HEAVY: > 120kg → special cert required
- UW_HIGH / UW_MEDIUM: DM compliance

## DB Schema (profiles table)
Extended columns: code, section_type, base_mm, height_mm, thickness_mm, wing_mm, neck_mm, overlap_mm, cut_angle. Migration via ALTER TABLE IF NOT EXISTS.

## Profile Interface
Optional engineering fields: `peso_lineare_kg_m`, `Uf`, `inerzia_mm4` — used by engineering module, with fallbacks.

## UI Architecture
- Left panel: ControlPanel (dimensions, ante, tolerances, 3 profile selectors, vetro config)
- Center: SVGCanvas with ValidationBar overlay, ProfileSectionSketch, ISO 128 dim arrows
- Right panel: 3-tab (Distinta/Nesting/Analisi Tecnica with Uw/zone compliance table/ferramenta)
- Bottom Sheet: iOS-style, click-to-edit any SVG element, shows per-anta engineering data
