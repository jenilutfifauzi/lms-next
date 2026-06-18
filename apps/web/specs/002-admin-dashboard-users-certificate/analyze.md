# Analyze — 002 Admin Dashboard, Users, Certificate

## FR → Task Traceability Matrix

| FR | Description | Tasks |
|---|---|---|
| FR-001 | Admin stats: userCount, courseCount, enrollments, top5 | T-004, T-005 |
| FR-002 | Admin users list + pagination + search | T-007, T-009, T-010 |
| FR-003 | Admin PATCH role | T-008, T-009 |
| FR-004 | Self-role-change forbidden | T-008 |
| FR-005 | Certificate model: id, userId, courseId, completedAt, certNumber | T-001, T-002, T-003 |
| FR-006 | Auto-create cert saat 100% | T-013 |
| FR-007 | Public cert page | T-014, T-015, T-016 |
| FR-008 | Dashboard tombol sertifikat | T-017 |

**Coverage: 8/8 FRs terpenuhi ✅**

## Constitution Compliance

| Principle | Compliance |
|---|---|
| Spec-first | ✅ spec/research/data-model/contracts/plan ditulis sebelum implementasi |
| TypeScript strict | ✅ semua file `.tsx/.ts`, props typed |
| Security | ✅ setiap admin route cek `session.user.role !== 'ADMIN'`, self-protect |
| UX-first | ✅ optimistic toggle, print-friendly cert, progressive disclosure (cert button hanya muncul saat 100%) |
| No vibe coding | ✅ semua keputusan ada di research.md |

## Risk Summary

| Risk | Severity | Mitigation |
|---|---|---|
| nanoid tidak tersedia | Low | Check package.json; jika tidak ada, gunakan `Math.random().toString(36)` fallback |
| Print CSS vs Tailwind | Low | Gunakan `print:hidden` utility Tailwind v4 |
| Certificate auto-create di progress route: race condition | Low | `upsert` dengan `@@unique([userId, courseId])` → idempotent |
| Admin stats N+1 query | Medium | Gunakan `_count` di satu query dengan `include` Prisma |

## Pre-Implementation Checklist
- [x] spec.md lengkap
- [x] research.md semua keputusan terdokumentasi
- [x] data-model.md dengan cascade rules
- [x] contracts/api.md semua endpoint didefinisikan
- [x] plan.md dengan file tree lengkap
- [x] tasks.md semua 21 tasks dengan dependency graph
- [x] FR coverage 100%
- [ ] **READY TO IMPLEMENT** ✅
