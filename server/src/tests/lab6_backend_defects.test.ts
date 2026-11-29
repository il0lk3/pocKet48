import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { app } from '../app';
import { prisma } from '../db';

describe('Lab 6 Backend Defect Regression Tests (#89 DEF-01, #93 DEF-05, #94 DEF-06)', () => {
  const testEmail = 'lab6_sec_user@pocket48.local';
  const testPassword = 'Lab6SecPassword123!';

  async function cleanup() {
    await prisma.session.deleteMany({
      where: { user: { email: testEmail } },
    });
    await prisma.transaction.deleteMany({
      where: { user: { email: testEmail } },
    });
    await prisma.user.deleteMany({
      where: { email: testEmail },
    });
  }

  beforeAll(async () => {
    await cleanup();
    const passwordHash = await bcrypt.hash(testPassword, 10);
    await prisma.user.create({
      data: {
        email: testEmail,
        passwordHash,
        displayName: 'Lab 6 Security Test User',
        role: 'USER',
        isActive: true,
      },
    });
  });

  afterAll(async () => {
    await cleanup();
    await prisma.$disconnect();
  });

  // DEF-01 (#89): Unsigned or tampered session cookies must NOT authenticate
  it('DEF-01 (#89): rejects raw unsigned and tampered pocket48_session cookies with 401 while accepting validly signed cookies', async () => {
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: testEmail, password: testPassword });
    expect(loginRes.status).toBe(200);

    const cookies = loginRes.headers['set-cookie'] as string[];
    const signedCookie = cookies.find((c) => c.startsWith('pocket48_session='))!;
    expect(signedCookie).toBeDefined();

    // Validly signed cookie still authenticates
    const signedMe = await request(app)
      .get('/api/auth/me')
      .set('Cookie', [signedCookie]);
    expect(signedMe.status).toBe(200);
    expect(signedMe.body.data.email).toBe(testEmail);

    // Fetch raw session UUID from DB (mirrors extracting UUID from s:<id>.<sig>)
    const sessionRow = await prisma.session.findFirst({
      where: { user: { email: testEmail } },
      orderBy: { createdAt: 'desc' },
    });
    expect(sessionRow).not.toBeNull();

    // 1. Raw unsigned cookie must be rejected with 401
    const unsignedMe = await request(app)
      .get('/api/auth/me')
      .set('Cookie', [`pocket48_session=${sessionRow!.id}`]);
    expect(unsignedMe.status).toBe(401);
    expect(unsignedMe.body.error?.code).toBe('UNAUTHORIZED');

    const unsignedTx = await request(app)
      .get('/api/transactions')
      .set('Cookie', [`pocket48_session=${sessionRow!.id}`]);
    expect(unsignedTx.status).toBe(401);
    expect(unsignedTx.body.error?.code).toBe('UNAUTHORIZED');

    // 2. Tampered signature cookie must be rejected with 401
    const tamperedCookie = `pocket48_session=s%3A${sessionRow!.id}.tamperedSignatureValue`;
    const tamperedMe = await request(app)
      .get('/api/auth/me')
      .set('Cookie', [tamperedCookie]);
    expect(tamperedMe.status).toBe(401);
    expect(tamperedMe.body.error?.code).toBe('UNAUTHORIZED');
  });

  // DEF-05 (#93): Malformed JSON, unknown /api/* paths, and unsupported HTTP methods return JSON contract
  it('DEF-05 (#93): returns structured JSON error contract (never HTML) for malformed JSON, unknown /api/* paths, and unsupported methods', async () => {
    // 1. Malformed JSON body -> 400 JSON
    const malformedRes = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{invalid-json');
    expect(malformedRes.status).toBe(400);
    expect(malformedRes.headers['content-type']).toMatch(/application\/json/i);
    expect(malformedRes.body.error?.code).toBe('VALIDATION_ERROR');
    expect(typeof malformedRes.body.error?.message).toBe('string');

    // 2. Unknown /api/* GET path -> 404 JSON
    const unknownRes = await request(app).get('/api/nonexistent-endpoint');
    expect(unknownRes.status).toBe(404);
    expect(unknownRes.headers['content-type']).toMatch(/application\/json/i);
    expect(unknownRes.body.error?.code).toBe('NOT_FOUND');

    // 3. Unsupported method on existing Sprint 1 route -> 404 JSON
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: testEmail, password: testPassword });
    const signedCookie = (loginRes.headers['set-cookie'] as string[]).find((c) =>
      c.startsWith('pocket48_session=')
    )!;

    const unsupportedRes = await request(app)
      .delete('/api/transactions/d9f46192-2e3c-4ddf-b8c5-037ef574ac6e')
      .set('Cookie', [signedCookie]);
    expect(unsupportedRes.status).toBe(404);
    expect(unsupportedRes.headers['content-type']).toMatch(/application\/json/i);
    expect(unsupportedRes.body.error?.code).toBe('NOT_FOUND');
  });

  // DEF-06 (#94): Logout clearCookie mirrors login cookie attributes + no-cache & security headers
  it('DEF-06 (#94): mirrors HttpOnly/SameSite/Secure attributes on logout clearCookie and emits no-cache + security headers without X-Powered-By', async () => {
    const prevNodeEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    try {
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({ email: testEmail, password: testPassword });
      expect(loginRes.status).toBe(200);
      const signedCookie = (loginRes.headers['set-cookie'] as string[]).find((c) =>
        c.startsWith('pocket48_session=')
      )!;

      // Verify security & no-cache headers on authenticated financial/auth endpoints
      const txRes = await request(app)
        .get('/api/transactions')
        .set('Cookie', [signedCookie]);
      expect(txRes.status).toBe(200);
      expect(txRes.headers['x-powered-by']).toBeUndefined();
      expect(txRes.headers['x-content-type-options']).toBe('nosniff');
      expect(txRes.headers['x-frame-options']).toBe('DENY');
      expect(txRes.headers['referrer-policy']).toBe('no-referrer');
      expect(txRes.headers['cache-control']).toMatch(/no-store/i);

      const meRes = await request(app)
        .get('/api/auth/me')
        .set('Cookie', [signedCookie]);
      expect(meRes.status).toBe(200);
      expect(meRes.headers['x-powered-by']).toBeUndefined();
      expect(meRes.headers['cache-control']).toMatch(/no-store/i);

      const healthRes = await request(app).get('/api/health');
      expect(healthRes.status).toBe(200);
      expect(healthRes.headers['x-powered-by']).toBeUndefined();
      expect(healthRes.headers['x-content-type-options']).toBe('nosniff');

      // Verify logout clearCookie mirrors login cookie attributes (HttpOnly, SameSite=Lax, Secure in prod, Path=/)
      const logoutRes = await request(app)
        .post('/api/auth/logout')
        .set('Cookie', [signedCookie]);
      expect(logoutRes.status).toBe(200);
      const clearCookies = logoutRes.headers['set-cookie'] as string[];
      const clearSessionCookie = clearCookies?.find((c) =>
        c.startsWith('pocket48_session=')
      );
      expect(clearSessionCookie).toBeDefined();
      expect(clearSessionCookie).toContain('HttpOnly');
      expect(clearSessionCookie).toContain('SameSite=Lax');
      expect(clearSessionCookie).toContain('Secure');
      expect(clearSessionCookie).toContain('Path=/');
    } finally {
      process.env.NODE_ENV = prevNodeEnv;
    }
  });
});
