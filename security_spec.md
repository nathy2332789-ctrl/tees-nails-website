# Nails by Tee — Security Specification (Phase 0 TDD)

## 1. Data Invariants

1. **Zero-Trust Public Storefront**: Visitors may read non-PII storefront catalog documents (`collections`, `designs`, `design_media`, `services`, `settings`) to browse the real nail portfolio, take the personality quiz, and launch WhatsApp bookings. No customer PII (emails, phones, addresses) is ever stored in Firestore.
2. **Owner-Only Mutations**: Only a verified studio admin (`request.auth.token.email_verified == true` matching the bootstrapped owner email OR present in `/admins/{uid}`) may create, update, or delete catalog documents, media, pricing, or settings.
3. **Referential Integrity**: Every `/designs/{designId}` created must reference an existing `/collections/{collectionId}` document via `exists()`.
4. **Immutable Ownership & Timestamps**: `ownerId` and `createdAt` cannot change after creation; `createdAt` and `updatedAt` must equal `request.time`.
5. **Strict Key Allowlists & Size Bounds**: Every document enforces exact `hasAll` / `hasOnly` keys on create, `affectedKeys().hasOnly(...)` on update, bounded strings, bounded arrays (≤ 6 tags, ≤ 4 swatches, ≤ 8 delivery zones), and a strict 850 KB cap on `design_media.dataUrl`.
6. **Path Hardening**: All single-document operations validate document IDs against `^[a-zA-Z0-9_\-]+$` and `<= 128` chars.
7. **Admin Roster Protection**: `/admins/{adminId}` is readable only by the owning admin or another verified admin; clients can never self-assign admin status.

## 2. The "Dirty Dozen" Attack Payloads (All Must Yield `PERMISSION_DENIED`)

1. Unauthenticated `create` on `/designs/d1` with valid schema.
2. Signed-in non-owner (`other@example.com`, verified) `create` on `/collections/c1`.
3. Spoofed admin email (`nathy2332789@gmail.com`) with `email_verified: false` attempting `update` on `/settings/studio`.
4. Authenticated user attempting to self-insert `/admins/{theirUid}` with `role: "owner"`.
5. Owner attempting a Shadow Update on `/designs/d1` adding ghost field `isVerified: true`.
6. Owner attempting Value Poisoning on `/designs/d1` updating `price: "free"` (string instead of number) or `price: -50`.
7. Owner creating `/designs/d1` referencing non-existent `collectionId: "missing-col"`.
8. Owner creating `/design_media/m1` with `dataUrl` exceeding 850,000 characters (DoW / 1MB overflow).
9. Owner creating `/design_media/m1` with invalid `mimeType: "image/svg+xml"` (XSS vector).
10. Owner creating `/designs/bad id with spaces!` (path ID poisoning).
11. Owner updating `/designs/d1` with tampered `ownerId` or `createdAt` (immutable field override).
12. Owner updating `/services/s1` with client-forged `updatedAt: "2020-01-01T00:00:00Z"` instead of `request.time`.

## 3. Rules Verification Checklist
- Default deny catch-all `match /{document=**} { allow read, write: if false; }` at top.
- Zero `request.resource` usage in `allow read` or `allow delete`.
- Zero `isSignedIn()` blanket reads on `/admins`.
- Every `allow update` wrapped in its `isValid[Entity]` blueprint helper and action-based `affectedKeys().hasOnly(...)`.
- ESLint `@firebase/eslint-plugin-security-rules` clean with zero errors.
