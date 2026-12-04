// Phase 0 Security Rules Test Specification for Maja Living ERP
// Verifies the "Dirty Dozen" attack payloads against firestore.rules expectations.

export interface SecurityTestCase {
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOWED';
}

export const dirtyDozenPayloads: SecurityTestCase[] = [
  {
    name: '1. Unauthenticated read on projects',
    operation: 'get',
    path: 'projects/proj-1',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Email spoofing with unverified admin email',
    operation: 'create',
    path: 'projects/proj-spoof',
    auth: { uid: 'attacker-1', email: 'deniareef@gmail.com', email_verified: false },
    payload: { id: 'proj-spoof', ownerId: 'attacker-1' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Cross-tenant identity spoofing on create',
    operation: 'create',
    path: 'projects/proj-cross',
    auth: { uid: 'attacker-1', email: 'attacker@example.com', email_verified: true },
    payload: { id: 'proj-cross', ownerId: 'victim-uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. Shadow / ghost field injection on Project',
    operation: 'create',
    path: 'projects/proj-shadow',
    auth: { uid: 'user-1', email: 'user@example.com', email_verified: true },
    payload: { id: 'proj-shadow', ownerId: 'user-1', isAdmin: true, ghostField: 123 },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. Path ID poisoning with illegal characters',
    operation: 'create',
    path: 'projects/invalid$id..bad',
    auth: { uid: 'user-1', email: 'user@example.com', email_verified: true },
    payload: { id: 'invalid$id..bad', ownerId: 'user-1' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Orphaned daily report referencing nonexistent project',
    operation: 'create',
    path: 'daily_reports/rep-orphan',
    auth: { uid: 'user-1', email: 'user@example.com', email_verified: true },
    payload: { id: 'rep-orphan', ownerId: 'user-1', projectId: 'non-existent-proj' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. Cross-tenant daily report linked to another user project',
    operation: 'create',
    path: 'daily_reports/rep-cross',
    auth: { uid: 'attacker-1', email: 'attacker@example.com', email_verified: true },
    payload: { id: 'rep-cross', ownerId: 'attacker-1', projectId: 'victim-proj-1' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. Immutable field tampering (ownerId/code/createdAt)',
    operation: 'update',
    path: 'projects/proj-1',
    auth: { uid: 'user-1', email: 'user@example.com', email_verified: true },
    payload: { ownerId: 'attacker-2', code: 'HACKED' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. Client-forged timestamp != request.time',
    operation: 'create',
    path: 'master_products/mp-fake-time',
    auth: { uid: 'user-1', email: 'user@example.com', email_verified: true },
    payload: { id: 'mp-fake-time', ownerId: 'user-1', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Unbounded array or invalid element type in bomItems',
    operation: 'update',
    path: 'projects/proj-1',
    auth: { uid: 'user-1', email: 'user@example.com', email_verified: true },
    payload: { bomItems: [123, 456] },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Oversized string DoW attack (> 250 chars projectTitle)',
    operation: 'create',
    path: 'projects/proj-long',
    auth: { uid: 'user-1', email: 'user@example.com', email_verified: true },
    payload: { id: 'proj-long', ownerId: 'user-1', projectTitle: 'A'.repeat(5000) },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Blanket list query scraping without ownerId filter',
    operation: 'list',
    path: 'projects',
    auth: { uid: 'user-1', email: 'user@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
];
