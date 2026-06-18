# Research — 002 Admin Dashboard, Users, Certificate

## Decision Log

### 1. Stats Aggregation — Server Component vs API
**Decision**: Server Component langsung query DB di page.tsx
**Rationale**: Stats hanya di-load sekali saat halaman dibuka, tidak butuh polling. Server Component lebih simpel, tidak perlu client fetch + loading skeleton.
**Rejected**: API route terpisah — overhead tidak perlu untuk read-only admin page.

### 2. Certificate Format — PDF Library vs Print CSS
**Decision**: HTML page dengan print CSS (`@media print`)
**Rationale**: 
- Tidak perlu install library PDF (puppeteer terlalu berat, jsPDF client-side kurang reliable)
- Browser `window.print()` = "Save as PDF" bawaan — zero dependency
- Style bisa dikontrol penuh via Tailwind + print utilities
**Rejected**: puppeteer (heavy dep), react-pdf (terlalu complex untuk use-case ini)

### 3. Certificate Auto-Generation
**Decision**: Trigger di API route `/api/progress` saat mark complete — cek apakah 100%, jika ya create Certificate record
**Rationale**: Satu tempat logika completion, tidak scattered di banyak komponen
**Rejected**: Client-side trigger (tidak reliable, bisa di-skip)

### 4. Admin Users Pagination
**Decision**: Server-side pagination (DB `skip`/`take`) + client-side search (filter in-memory dari page 1)
**Rationale**: User count tidak akan sangat besar (< 10k untuk MVP). Client search lebih snappy UX.
**Rejected**: Full server-side search dengan searchParams — menambah complexity tanpa benefit nyata di scale ini.

### 5. Role Toggle — Optimistic UI
**Decision**: `useOptimistic` dari React 19 (tersedia di Next.js 16)
**Rationale**: Project sudah Next.js 16.2.6 = React 19. Toggle role tampak instan tanpa loading state.
**Rejected**: Plain `fetch` + `router.refresh()` — terasa lambat karena full page refresh.

### 6. Certificate Number Format
**Decision**: `CERT-{YYYY}-{nanoid(8).toUpperCase()}` — contoh: `CERT-2026-A3BX9KPQ`
**Rationale**: Human-readable, sortable by year, collision-resistant
**Rejected**: UUID (terlalu panjang untuk sertifikat), sequential integer (predictable/guessable)
