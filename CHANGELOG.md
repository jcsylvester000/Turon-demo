# Turon Application — Changelog

---

## Phase 2 — Production Hardening & Feature Completion
**Date:** 2026-05-31  
**Skills used:** Next.js App Router, Prisma ORM, NextAuth v5, Leaflet/OpenStreetMap, GSAP + Lenis, Anime.js

### Summary
Phase 2 converted the prototype into a fully production-ready application. All simulation code was removed, every user action now reads from and writes to the PostgreSQL database, and three major feature areas were completed from scratch.

---

### Changes

#### Added — ACT Aircon Operator Management + Date/Time Picker + Admin Booking Notifications (2026-05-31)

**Schema changes:**
- New `Operator` model: `id`, `service` (ServiceType), `businessName`, `contactNumber`, `pointOfContact`, `latitude` (Float), `longitude` (Float), `isActive`, `createdAt`, `updatedAt`
- `NetworkRequest` model: added `operatorId String?` FK referencing `Operator` (onDelete: SetNull)
- ⚠️ Run `npx prisma db push` to apply

**Admin: ACT Aircon Operators page (`app/admin/operators/page.tsx`):**
- New dedicated page in admin sidebar (📍 ACT Aircon Operators)
- Add operator form: Business Name, Point of Contact, Contact Number, Longitude (decimal), Latitude (decimal)
- Coordinate inputs accept decimal numbers only; validated on both client and server
- Inline tip: "Find coordinates at maps.google.com → right-click → copy lat/lng"
- Table shows all operators with active/inactive status, edit and activate/deactivate buttons
- Edit modal pre-fills all fields for updating operator details
- Deactivate/Activate toggle — deactivated operators no longer appear on user-facing map

**APIs:**
- `GET/POST /api/admin/operators` — list and create operators (admin-only)
- `PATCH/DELETE /api/admin/operators/[id]` — update fields or deactivate operator
- `GET /api/user/operators?service=ACT_AIRCON` — returns active operators for user-facing map

**AirconModal (`components/dashboard/AirconModal.tsx`) — full rewrite:**
- Step 1: New 12-hour time picker (Hour / Minute / AM-PM dropdowns) alongside the date field; live preview shows full formatted date+time (e.g. "Monday, June 15, 2026 at 09:00 AM")
- Step 2: Operators loaded live from DB via `/api/user/operators`; map pins placed at real coordinates; operator cards now show Point of Contact and Contact Number
- Step 3 review: shows full Date & Time, Operator, Point of Contact, and Contact Number in the booking summary
- Booking sends `operatorId` to the network request API

**Network request API (`app/api/user/requests/network/route.ts`):**
- Accepts `operatorId` — resolves operator name from DB for audit log
- On every booking: creates admin notification for all admin accounts: "New Service Booking — [User] scheduled [ServiceType] with [Operator] on [Date]"
- GET now includes operator details (businessName, contactNumber, pointOfContact) in response

**Admin layout:** Added 📍 ACT Aircon Operators nav item between QR Codes and Document Requests


#### Added — ACT Aircon Operator Management + Date/Time Picker + Admin Booking Notifications (2026-05-31)

**Schema changes:**
- New `Operator` model: `id`, `service` (ServiceType), `businessName`, `contactNumber`, `pointOfContact`, `latitude` (Float), `longitude` (Float), `isActive`, `createdAt`, `updatedAt`
- `NetworkRequest` model: added `operatorId String?` FK referencing `Operator` (onDelete: SetNull)
- ⚠️ Run `npx prisma db push` to apply

**Admin: ACT Aircon Operators page (`app/admin/operators/page.tsx`):**
- New dedicated page in admin sidebar (📍 ACT Aircon Operators)
- Add operator form: Business Name, Point of Contact, Contact Number, Longitude (decimal), Latitude (decimal)
- Coordinate inputs accept decimal numbers only; validated on both client and server
- Inline tip: "Find coordinates at maps.google.com → right-click → copy lat/lng"
- Table shows all operators with active/inactive status, edit and activate/deactivate buttons
- Edit modal pre-fills all fields for updating operator details
- Deactivate/Activate toggle — deactivated operators no longer appear on user-facing map

**APIs:**
- `GET/POST /api/admin/operators` — list and create operators (admin-only)
- `PATCH/DELETE /api/admin/operators/[id]` — update fields or deactivate operator
- `GET /api/user/operators?service=ACT_AIRCON` — returns active operators for user-facing map

**AirconModal (`components/dashboard/AirconModal.tsx`) — full rewrite:**
- Step 1: New 12-hour time picker (Hour / Minute / AM-PM dropdowns) alongside the date field; live preview shows full formatted date+time (e.g. "Monday, June 15, 2026 at 09:00 AM")
- Step 2: Operators loaded live from DB via `/api/user/operators`; map pins placed at real coordinates; operator cards now show Point of Contact and Contact Number
- Step 3 review: shows full Date & Time, Operator, Point of Contact, and Contact Number in the booking summary
- Booking sends `operatorId` to the network request API

**Network request API (`app/api/user/requests/network/route.ts`):**
- Accepts `operatorId` — resolves operator name from DB for audit log
- On every booking: creates admin notification for all admin accounts: "New Service Booking — [User] scheduled [ServiceType] with [Operator] on [Date]"
- GET now includes operator details (businessName, contactNumber, pointOfContact) in response

**Admin layout:** Added 📍 ACT Aircon Operators nav item between QR Codes and Document Requests


#### Added — Payments Overhaul, QR Templates, Expiry Notifications, Analytics (2026-05-31)

**Schema changes:**
- `PaymentStatus` enum: replaced `REJECTED` with `NOT_RECEIVED`
- `PaymentRequest` model: added `paymentMethod: String @default("GCash")`
- New `QrCode` model: stores per-tier payment QR codes (tier, label, imageData base64, isActive)
- `Subscription` model: added `expiryNotifiedAt: DateTime?` for dedup of 3-day expiry warnings
- ⚠️ Run `npx prisma db push` then `npm install` (adds recharts) after pulling this update

**Admin payments (`app/admin/payments/page.tsx` + `app/api/admin/payments/route.ts`):**
- Full table rewrite showing: user, plan, payment method, upload timestamp, status, reviewed-at timestamp, proof viewer button
- Status dropdown: Payment Pending / Payment Approved / Payment Not Received (replaces Approved/Rejected)
- Inline payment proof image viewer + full-screen lightbox (click to expand)
- Two-step confirm flow: select status → review summary → Confirm button
- APPROVED: sets 30-day subscription (not 1-year); writes detailed audit log with expiry date
- NOT_RECEIVED: sends user notification with context; audit log

**Admin QR codes (`app/admin/qr-codes/page.tsx` + `app/api/admin/qr-codes/route.ts`):**
- New page: manage one active QR code per tier (Starter, Growth)
- Admin uploads PNG/JPG with a label (e.g., "GCash — Starter Account")
- Uploading a new QR deactivates the previous one for that tier
- Remove button with confirmation dialog
- Added to admin nav sidebar

**User upgrade page (`app/dashboard/upgrade/page.tsx` + `app/api/user/payment-request/route.ts` + `app/api/user/payment-request/qr/route.ts`):**
- Step 1 now has a payment method dropdown (GCash, Maya, BPI, BDO, UnionBank, Bank Transfer, Other)
- QR code fetched live from admin's uploaded QR for the selected plan tier
- Live countdown timer in the header (shows "Expires in Xd Yh", red if < 3 days)
- Payment history table now shows paymentMethod and reviewedAt columns
- Subscription duration shown as 30 days (updated from misleading "1 year")

**Subscription expiry (`app/api/user/profile/route.ts`):**
- On every profile load: auto-downgrade expired paid subscriptions to FREE, create EXPIRY notification
- 3-day warning: if expiresAt ≤ 3 days away, send EXPIRY notification once per day (tracked via expiryNotifiedAt)
- Both actions write to AuditLog

**Analytics (`app/admin/analytics/page.tsx` + `app/api/admin/analytics/route.ts`):**
- New admin page with date range filter (from/to inputs + 7d/30d/90d presets) and daily/weekly/monthly grouping
- Stat cards: total users, free/starter/growth counts with percentage
- Area chart: user signups over time (recharts AreaChart)
- Pie chart: plan distribution with percentage labels
- Horizontal bar chart: top AI agencies requested
- Vertical bar chart: top services & networks used
- Added to admin nav sidebar
- Requires `npm install` (adds `recharts ^2.13.3` to package.json)


#### Added — Payments Overhaul, QR Templates, Expiry Notifications, Analytics (2026-05-31)

**Schema changes:**
- `PaymentStatus` enum: replaced `REJECTED` with `NOT_RECEIVED`
- `PaymentRequest` model: added `paymentMethod: String @default("GCash")`
- New `QrCode` model: stores per-tier payment QR codes (tier, label, imageData base64, isActive)
- `Subscription` model: added `expiryNotifiedAt: DateTime?` for dedup of 3-day expiry warnings
- ⚠️ Run `npx prisma db push` then `npm install` (adds recharts) after pulling this update

**Admin payments (`app/admin/payments/page.tsx` + `app/api/admin/payments/route.ts`):**
- Full table rewrite showing: user, plan, payment method, upload timestamp, status, reviewed-at timestamp, proof viewer button
- Status dropdown: Payment Pending / Payment Approved / Payment Not Received (replaces Approved/Rejected)
- Inline payment proof image viewer + full-screen lightbox (click to expand)
- Two-step confirm flow: select status → review summary → Confirm button
- APPROVED: sets 30-day subscription (not 1-year); writes detailed audit log with expiry date
- NOT_RECEIVED: sends user notification with context; audit log

**Admin QR codes (`app/admin/qr-codes/page.tsx` + `app/api/admin/qr-codes/route.ts`):**
- New page: manage one active QR code per tier (Starter, Growth)
- Admin uploads PNG/JPG with a label (e.g., "GCash — Starter Account")
- Uploading a new QR deactivates the previous one for that tier
- Remove button with confirmation dialog
- Added to admin nav sidebar

**User upgrade page (`app/dashboard/upgrade/page.tsx` + `app/api/user/payment-request/route.ts` + `app/api/user/payment-request/qr/route.ts`):**
- Step 1 now has a payment method dropdown (GCash, Maya, BPI, BDO, UnionBank, Bank Transfer, Other)
- QR code fetched live from admin's uploaded QR for the selected plan tier
- Live countdown timer in the header (shows "Expires in Xd Yh", red if < 3 days)
- Payment history table now shows paymentMethod and reviewedAt columns
- Subscription duration shown as 30 days (updated from misleading "1 year")

**Subscription expiry (`app/api/user/profile/route.ts`):**
- On every profile load: auto-downgrade expired paid subscriptions to FREE, create EXPIRY notification
- 3-day warning: if expiresAt ≤ 3 days away, send EXPIRY notification once per day (tracked via expiryNotifiedAt)
- Both actions write to AuditLog

**Analytics (`app/admin/analytics/page.tsx` + `app/api/admin/analytics/route.ts`):**
- New admin page with date range filter (from/to inputs + 7d/30d/90d presets) and daily/weekly/monthly grouping
- Stat cards: total users, free/starter/growth counts with percentage
- Area chart: user signups over time (recharts AreaChart)
- Pie chart: plan distribution with percentage labels
- Horizontal bar chart: top AI agencies requested
- Vertical bar chart: top services & networks used
- Added to admin nav sidebar
- Requires `npm install` (adds `recharts ^2.13.3` to package.json)


#### Added — Admin Document File Upload + User Download (2026-05-31)
- **`app/api/admin/documents/route.ts`** *(updated)* — PATCH now sets `providedAt` timestamp on completion and records a detailed audit log entry including the completion datetime (e.g. `DR abc123 → COMPLETED · report.pdf — completed at May 31, 2026, 10:30 AM`). File data passed as a base64 data URL and stored in the `fileUrl` field.
- **`app/admin/documents/page.tsx`** *(updated)* — Process modal now requires a file upload when setting status to COMPLETED. File picker reads the chosen file as a base64 data URL via `FileReader`. Shows the existing file if already uploaded. Validates file is present before allowing COMPLETED save. File and status sent together in a single PATCH request.
- **`app/dashboard/ai-agency/page.tsx`** *(updated)* — `DocRequest` interface now includes `fileUrl`. File column renders a native `<a href={fileUrl} download={fileName}>` link when a file URL is present, enabling one-click download. Falls back to plain filename label if no URL, or dash if neither.


#### Removed — Demo/Prototype Code
- **`app/globals.css`** — Removed `.demo-bar`, `.demo-bar-label`, `.demo-tier-btn`, `.demo-tier-btn.active` CSS rules
- **`app/dashboard/layout.tsx`** — Removed `DemoBar` component and all tier-simulation state
- **`app/login/page.tsx`** — Removed hardcoded demo credential hints from UI
- All mock operator arrays, placeholder data, and `localStorage` state removed from dashboard pages

#### Added — Session Staleness Fix
- **`context/ProfileContext.tsx`** *(new)* — React context that fetches `/api/user/profile` on mount to get live subscription tier, expiry, name, and businessName. Solves the problem where NextAuth JWT bakes tier at login time and never reflects admin upgrades.
- **`app/dashboard/layout.tsx`** — Refactored into `ProfileProvider` wrapper + `DashboardShell` inner component. All dashboard pages now use `useProfile()` instead of stale session data.

#### Added — Profile & Password Management
- **`app/dashboard/profile/page.tsx`** *(rewritten)* — Full editable profile form (name, businessName, businessType, industry, teamSize, source) with a separate password change section. Calls `refreshContext()` after successful save so the sidebar reflects name changes immediately.
- **`app/api/user/profile/route.ts`** *(updated)* — `GET` returns fresh user + subscription from DB. `PATCH` updates all profile fields.
- **`app/api/user/password/route.ts`** *(new)* — `PATCH` verifies current password via bcryptjs, hashes new password at cost 12, updates DB.

#### Added — GCash Payment Upload Flow
- **`app/dashboard/upgrade/page.tsx`** *(rewritten)* — Plan comparison cards (FREE / STARTER / GROWTH), 2-step GCash payment modal (Step 1: QR placeholder + account details; Step 2: file upload with image preview), payment history table, and FAQ section.
- **`app/api/user/payment-request/route.ts`** *(new)* — `POST` reads multipart formData, converts proof image to base64, stores `PaymentRequest` in DB. `GET` returns the current user's payment history (fileData excluded for performance).
- **`app/api/admin/payments/route.ts`** *(new)* — `GET` returns paginated list of all PaymentRequests with user info. `PATCH` approves (upserts Subscription, creates UPGRADE Notification + AuditLog) or rejects (creates INFO Notification).
- **`app/admin/payments/page.tsx`** *(new)* — Admin review table with modal showing base64 proof image and approve/reject controls.
- **`app/admin/layout.tsx`** — Added Payments nav item linking to `/admin/payments`.
- **`prisma/schema.prisma`** — Added `PaymentRequest` model and `PaymentStatus` enum (`PENDING`, `APPROVED`, `REJECTED`).

#### Added — Scroll-Driven Video Landing Page
- **`app/page.tsx`** *(replaced)* — Minimal server component that renders `LandingClient`.
- **`components/landing/LandingClient.tsx`** *(new, 851 lines)* — Full client-side landing page with GSAP ScrollTrigger + Lenis smooth scrolling (both dynamic-imported to avoid SSR errors). Sections: Hero (scroll-driven video via `NEXT_PUBLIC_HERO_VIDEO_URL`), Mission/About, Services/AI Agencies, Partner Networks, Pricing, CTA + Footer. All CSS is inline (`const LANDING_CSS` template literal injected via `<style>`) with `lp-` prefix to avoid globals.css collisions.

#### Added — AirconModal with Leaflet/OpenStreetMap
- **`components/dashboard/AirconModal.tsx`** *(new, 317 lines)* — 3-step modal: (1) service type + date + address; (2) Leaflet map with 5 Metro Manila operator pins, selectable operator cards; (3) confirmation + submit. Leaflet and its CSS are dynamically imported inside a `useEffect` gated on `step === 2` to prevent SSR errors.
- **`components/dashboard/GoDriveModal.tsx`** *(new)* — Booking form for GoDrive logistics (serviceType, serviceDate, pickupAddress, deliveryAddress, notes). Submits `POST /api/user/requests/network` with `service: 'GODRIVE'`.
- **`app/dashboard/networks/page.tsx`** — Wired up AirconModal and GoDriveModal with real open/close state. Removed all mock operator arrays.

#### Fixed — TypeScript & Build
- **`middleware.ts`** — Added explicit `NextAuthRequest` type annotation on middleware callback parameter to satisfy `noImplicitAny`.
- **`types/global.d.ts`** *(new)* — Wildcard CSS module declaration (`declare module '*.css' {}`) to allow dynamic Leaflet CSS import without TS errors.
- **`next-env.d.ts`** *(new)* — Standard Next.js type reference file (normally auto-generated by `next dev`; added manually so tsc can resolve Next.js type declarations).
- **Null byte corruption** — Removed null bytes from `app/login/page.tsx` (803 bytes), `app/page.tsx` (7,379 bytes), `next.config.ts` (35 bytes), and three admin redirect pages.
- **Prisma client** — Ran `prisma generate` to produce `.prisma/client` type declarations from `schema.prisma`.

---

### Developer Setup (one-time, on Windows)

```bash
# 1. Install dependencies (if not already done)
cd "4 - Final Application Build Out/turon-app"
npm install

# 2. Set environment variables
cp .env.example .env.local
# Fill in: DATABASE_URL, NEXTAUTH_SECRET, NEXTAUTH_URL, NEXT_PUBLIC_HERO_VIDEO_URL

# 3. Start PostgreSQL (Docker)
docker run --name turon-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=turon -p 5432:5432 -d postgres:15

# 4. Generate Prisma client and run migrations
npx prisma generate
npx prisma migrate dev --name init

# 5. (Optional) Seed database
npx prisma db seed

# 6. Start dev server
npm run dev
```

---

## Phase 1 — Initial Production Build
**Date:** 2026-05-31  
**Skills used:** Next.js 15 App Router, Prisma ORM, NextAuth v5, React Context

### Summary
Converted the Turon v4 Vite/localStorage prototype into a full-stack Next.js 15 application with PostgreSQL, real authentication, and a complete admin dashboard.

### Files Created
- `prisma/schema.prisma` — 6 models: User, Subscription, NetworkRequest, DocumentRequest, AuditLog, Notification
- `lib/prisma.ts`, `lib/auth.ts` — Prisma singleton, NextAuth v5 Credentials provider
- `middleware.ts` — Route protection (dashboard → login, admin → ADMIN role check)
- All API routes under `app/api/` — auth, users, documents, network requests, subscriptions, notifications, audit
- All dashboard pages — home, AI agency, networks, documents, profile, upgrade, notifications
- All admin pages — overview, users, documents, network requests, audit log
- `app/globals.css` — Full design system (CSS custom properties, component classes)
- `components/dashboard/` — Shared UI components

## [Phase 3] 2026-05-31 — Landing Page Prototype Rebuild

### Files Modified
- `app/globals.css` — Complete rewrite (328 lines)
- `components/landing/LandingClient.tsx` — Complete rewrite (487 lines)

### Changes
- **Fonts**: Google Fonts import added — Outfit (display) + Manrope (body); CSS variables `--fd`/`--fb` updated from DM Mono/system-ui
- **CSS variables**: Added `--white:#F4F6FB`, `--blue-lt:#5BA3F5`, `--bhi`, `--px:clamp(...)`, `--border`, `--g1`–`--g4` rgba values matching prototype exactly
- **Video background**: `VideoBackground` component with RAF loop scrubbing `video.currentTime` toward target via `diff * 0.28` easing; reads from `/videos/turon-bg.mp4`
- **Scroll architecture**: 700vh scroll wrapper (7 × 100vh), sticky `.scene-stage` with `perspective:1200px`
- **GSAP ScrollTrigger**: 3D panel transitions — out: `z:420, rotateY:4, rotateX:-1.5`; in: `z:-650, rotateY:-5, rotateX:1.5`; `scrub:1.3`
- **Lenis smooth scroll**: `duration:1.2`, exponential easing; wired to `ScrollTrigger.update` and GSAP RAF
- **anime.js text animations**: Per-scene character-level stagger on `.hl` spans via `splitWords()` helper; fires once per scene activation via `prev.current` guard
- **Services scene**: Dedicated layout with 3-column service grid and CTA strip
- **Navigation**: 7 nav buttons wired to `scrollToScene`, session-aware CTA (Dashboard vs Get Started)
- **Progress bar**: Fixed top bar tracking scroll progress
- **Scene counter**: `01/07` style indicator bottom-right
- **Scroll hint**: Animated bottom arrow shown on first scene only

### Notes
- Video file must be placed at `public/videos/turon-bg.mp4` (webm fallback: `turon-bg.webm`); dark gradient renders as fallback when absent
- All animation libraries loaded as dynamic imports inside `useEffect` — SSR-safe
