# Research: Admin Course Management

## Decision Log

### D1: State management untuk chapter/lesson list di client
- **Decision**: React `useState` + `useReducer` lokal di halaman edit, bukan Zustand
- **Rationale**: State hanya dipakai di 1 halaman; Zustand overkill untuk form state
- **Alternatives**: Zustand (rejected — unnecessary global state), React Query (rejected — tidak butuh background sync)

### D2: Reorder mechanism
- **Decision**: Simple button ↑↓ untuk reorder (bukan drag-drop library)
- **Rationale**: Menghindari dependency tambahan (dnd-kit ±30KB); cukup untuk MVP admin
- **Alternatives**: dnd-kit (rejected — tambah complexity), react-beautiful-dnd (deprecated)

### D3: Delete confirmation UI
- **Decision**: shadcn/ui `AlertDialog` untuk konfirmasi delete
- **Rationale**: Sudah tersedia di `@workspace/ui/components/alert-dialog`; tidak perlu library tambahan
- **Check**: Verifikasi `alert-dialog` tersedia di workspace

### D4: Toast notifications
- **Decision**: `sonner` (sudah include di shadcn b0 preset)
- **Rationale**: Minimal setup, beautiful default, sudah di-install

### D5: Tab navigation di edit page
- **Decision**: Query param `?tab=metadata|chapters|lessons` untuk tab state
- **Rationale**: Deep-linkable; tidak perlu state management; reload-safe
- **Alternatives**: shadcn Tabs (client-side only, state lost on reload) — will use for UI rendering tapi sync dengan searchParams

### D6: Cascade delete strategy
- **Decision**: Prisma schema cascade delete (`onDelete: Cascade`)
- **Rationale**: DB-level guarantee; tidak perlu manual delete di aplikasi layer
- **Check**: Schema sudah punya cascade atau perlu migration

### D7: API route pattern
- **Decision**: RESTful di `app/api/admin/courses/[id]/route.ts` dan nested routes
- **Rationale**: Konsisten dengan existing pattern; mudah di-test dengan curl

### D8: Admin role check
- **Decision**: Cek `session.user.role === 'ADMIN'` di setiap API handler dan server page
- **Rationale**: Constitution principle III — admin routes MUST verify role

### D9: Form state management
- **Decision**: Controlled form dengan `useState` per field, bukan `react-hook-form`
- **Rationale**: Form tidak kompleks; menghindari dependency tambahan
- **Alternatives**: react-hook-form (bisa dipakai jika form semakin kompleks di future)
