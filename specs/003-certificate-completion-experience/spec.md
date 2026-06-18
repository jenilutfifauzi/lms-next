# Feature Specification: Certificate & Completion Experience

**Feature Branch**: `003-certificate-completion-experience`  
**Created**: 2026-06-18  
**Status**: Draft  
**Input**: User request: "lanjutkan ke fitur Certificate & Completion Experience, dengan menggunakan speckit loop"

## User Scenarios & Testing

### User Story 1 - Student sees course completion status (Priority: P1)
A student who is learning a course can clearly see whether the course is still in progress or already completed from the lesson player.

**Independent Test**: Complete lessons in a course and verify the learn page displays completed lesson count, percentage, and a completion callout when all lessons are complete.

**Acceptance Scenarios**:
1. **Given** a student has incomplete lessons, **When** they open any lesson, **Then** the page shows remaining progress and no certificate CTA.
2. **Given** a student has completed all lessons, **When** they open a lesson, **Then** the page shows a completion callout with a certificate CTA.

---

### User Story 2 - Student receives and manages certificates (Priority: P1)
A student who completes a course receives one certificate and can access all owned certificates from their dashboard.

**Independent Test**: Mark the final incomplete lesson complete, then visit the certificate center and open the generated certificate.

**Acceptance Scenarios**:
1. **Given** the student completes the last lesson, **When** progress reaches 100%, **Then** exactly one certificate exists for that student and course.
2. **Given** a student owns certificates, **When** they visit `/dashboard/certificates`, **Then** they see certificate number, course title, completion date, and actions to view/print.
3. **Given** a student owns no certificates, **When** they visit the certificate center, **Then** they see a helpful empty state.

---

### User Story 3 - Admin audits issued certificates (Priority: P2)
An admin can view issued certificates to validate student completion records.

**Independent Test**: Sign in as admin and visit `/admin/certificates`; verify certificate rows and search filtering.

**Acceptance Scenarios**:
1. **Given** certificates exist, **When** admin opens the certificate management page, **Then** all certificates are listed with student, course, number, and completion date.
2. **Given** admin searches by student email, course title, or certificate number, **When** results are shown, **Then** only matching certificates are displayed.
3. **Given** no certificates match, **When** admin searches, **Then** a clear empty state is shown.

---

### User Story 4 - Certificates are presentable on mobile and print (Priority: P2)
A certificate page should look acceptable on mobile and still print cleanly as a PDF.

**Independent Test**: Open a certificate at mobile width and desktop width, then verify no horizontal overflow and the print button remains available.

## Edge Cases

- Re-clicking "Tandai Selesai" must not create duplicate certificates.
- Opening `/dashboard/certificates` as an unauthenticated user redirects to login through the member layout.
- Admin-only certificate management must be blocked for non-admin users by the existing admin layout guard.
- A certificate page opened with an invalid id returns not found.
- Courses with zero lessons must not create certificates from progress marking.

## Requirements

### Functional Requirements

- **FR-001**: The learn page MUST show a completed-course callout when the signed-in student has completed every lesson in the current course.
- **FR-002**: The progress API MUST create a certificate exactly once when a student reaches 100% completion for a course.
- **FR-003**: The progress API MUST return certificate information when a certificate is created or already exists after completion.
- **FR-004**: Students MUST have a `/dashboard/certificates` page listing their certificates.
- **FR-005**: Certificate center rows MUST include course title, certificate number, completion date, and a link to view/print.
- **FR-006**: Admins MUST have an `/admin/certificates` page listing issued certificates.
- **FR-007**: Admin certificate management MUST support search by student name/email, course title, or certificate number.
- **FR-008**: Admin navigation MUST include a Certificates entry on desktop and mobile.
- **FR-009**: Certificate pages MUST be mobile-friendly and printable without requiring extra setup.
- **FR-010**: Empty states MUST be shown when a student/admin has no certificates or no search matches.

### Key Entities

- **Certificate**: issued completion credential; identified by certificate number, related to one user and one course.
- **Progress**: lesson completion record; used to calculate course completion percentage.
- **Course**: learning product that owns chapters and lessons.
- **User**: student or admin interacting with certificates.

## Success Criteria

- **SC-001**: A student who completes all lessons can reach their certificate from the learn page in no more than one click.
- **SC-002**: A student can find all certificates from dashboard navigation without knowing certificate IDs.
- **SC-003**: An admin can find a known certificate by number, student email, or course title.
- **SC-004**: Mobile viewport validation for `/dashboard/certificates`, `/admin/certificates`, and `/certificate/[id]` has no horizontal overflow.
- **SC-005**: TypeScript and lint checks pass for all touched files.

## Assumptions

- Existing certificate model is sufficient; no database migration is required.
- Existing `/api/progress` is the only action that marks lesson completion.
- Certificate revoke/regenerate is intentionally deferred to a later admin-control phase.
