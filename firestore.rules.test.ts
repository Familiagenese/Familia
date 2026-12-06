/**
 * Phase 0 Dirty Dozen Security Specification Cases for Olar Firestore Rules.
 * Covers all 12 adversarial payloads against /workspaces, /missions, /transactions, /awards.
 */
export const dirtyDozenPayloads = [
  { name: 'Unauthenticated read workspace', path: '/workspaces/userA', operation: 'get', auth: null },
  { name: 'Unverified email workspace create', path: '/workspaces/userA', operation: 'create', auth: { uid: 'userA', token: { email_verified: false } } },
  { name: 'Identity spoofing on workspace ownerId', path: '/workspaces/userA', operation: 'create', data: { ownerId: 'userB' } },
  { name: 'Shadow field injection on mission', path: '/workspaces/userA/missions/m1', operation: 'create', data: { isAdmin: true } },
  { name: 'Path poisoning oversized ID', path: `/workspaces/${'a'.repeat(200)}`, operation: 'create', data: {} },
  { name: 'Client timestamp forgery on createdAt', path: '/workspaces/userA', operation: 'create', data: { createdAt: '2020-01-01T00:00:00Z' } },
  { name: 'Immutable ownerId mutation on update', path: '/workspaces/userA', operation: 'update', data: { ownerId: 'attacker' } },
  { name: 'Negative transaction amount', path: '/workspaces/userA/transactions/t1', operation: 'create', data: { amount: -500, type: 'ganho' } },
  { name: 'Oversized mission title > 120 chars', path: '/workspaces/userA/missions/m1', operation: 'create', data: { title: 'x'.repeat(150) } },
  { name: 'Cross-workspace orphan mission write', path: '/workspaces/userB/missions/m1', operation: 'create', auth: { uid: 'userA', token: { email_verified: true } } },
  { name: 'Blanket list query without ownerId filter', path: '/workspaces', operation: 'list', queryFilter: null },
  { name: 'Invalid mission category and points overflow', path: '/workspaces/userA/missions/m1', operation: 'create', data: { category: 'hack', points: 999999 } },
];
