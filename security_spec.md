# Security Specification — Maja Living ERP

## 1. Data Invariants
1. **Identity & Ownership**: Every record in `master_products`, `inventory`, `projects`, and `daily_reports` MUST contain `ownerId == request.auth.uid` on creation, and `ownerId` is immutable on update.
2. **Email Verification**: All authenticated reads and writes require `request.auth != null` and `request.auth.token.email_verified == true`.
3. **Referential Integrity**: A `daily_reports` document cannot be created without a valid `projectId` referencing an existing `/projects/{projectId}` document owned by `request.auth.uid`.
4. **PII Isolation**: User profiles (`/users/{userId}`) and project client PII (`clientPhone`, `clientEmail`, `location`) are strictly readable and writable only by the document owner (`ownerId == request.auth.uid`) or verified admin (`deniareef@gmail.com` with `email_verified == true`).
5. **Bounded Arrays & Strict Keys**: Every collection enforces `keys().hasAll(...) && keys().hasOnly(...)` on creation, strict `affectedKeys().hasOnly(...)` on action-based updates, and bounded array limits (`.size() <= 50` for BOM/RAB/materials, `.size() <= 12` for termyns).
6. **Temporal Integrity**: `createdAt` on create and `updatedAt` on update MUST equal `request.time`, and `createdAt` is immutable on update.
7. **Path Hardening**: All single-document operations validate path IDs with `isValidId()` (`^[a-zA-Z0-9_-]+$`, `<= 128` chars).

## 2. The "Dirty Dozen" Attack Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Read/Write**: Reading `/projects/proj-1` without `request.auth`.
2. **Unverified Email Spoofing**: Writing as `deniareef@gmail.com` when `email_verified == false`.
3. **Cross-Tenant Identity Spoofing**: Creating a project with `ownerId: "victim-uid"` while authenticated as `"attacker-uid"`.
4. **Shadow / Ghost Field Injection**: Creating a `Project` with extra `"isAdmin": true` or `"ghostField": 123`.
5. **Path ID Poisoning**: Creating `/projects/invalid$id..with.1500chars` failing `isValidId()`.
6. **Orphaned Daily Report**: Creating `/daily_reports/rep-999` pointing to non-existent `projectId: "missing-proj"`.
7. **Cross-Tenant Daily Report**: Creating `/daily_reports/rep-999` pointing to another user's `projectId`.
8. **Immutable Field Tampering**: Updating a project and modifying `ownerId`, `code`, or `createdAt`.
9. **Client-Forged Timestamp**: Creating or updating a document with a backdated `createdAt` / `updatedAt` != `request.time`.
10. **Unbounded Array / Type Poisoning**: Updating `bomItems` with a list exceeding 50 items or `[123]` instead of map objects.
11. **Oversized String DoW Attack**: Creating a project with `projectTitle` of 5,000 characters (> 250 maxLength).
12. **Blanket List Query Scraping**: Listing `/projects` without constraining `ownerId == request.auth.uid`.
