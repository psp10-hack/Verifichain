import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { runSeed } from '../scripts/seed.js';
import { Certificate } from '../src/models/Certificate.js';

const app = createApp();
const password = 'ChangeMe!123';
let adminCookie;
let issuerCookie;
let studentCookie;

beforeAll(async () => {
  await connectDatabase();
  await runSeed({ force: true });
});

afterAll(async () => {
  await disconnectDatabase();
});

async function login(email) {
  const res = await request(app).post('/api/auth/login').send({ email, password });
  const cookie = res.headers['set-cookie'];
  return { res, cookie };
}

describe('Authentication', () => {
  it('registers a new student', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'newstudent@test.com', password: 'password123', fullName: 'New Student' });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
  });

  it('rejects duplicate registration', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'newstudent@test.com', password: 'password123', fullName: 'New Student' });
    expect(res.status).toBe(409);
  });

  it('logs in admin and issuer and student', async () => {
    const a = await login('admin@verifichain.demo');
    expect(a.res.status).toBe(200);
    adminCookie = a.cookie;

    const i = await login('issuer@nitdemo.edu');
    issuerCookie = i.cookie;

    const s = await login('student@example.com');
    studentCookie = s.cookie;
    expect(s.res.body.data.user.role).toBe('student');
  });

  it('rejects invalid password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@verifichain.demo', password: 'wrong' });
    expect(res.status).toBe(401);
  });

  it('blocks student from admin routes', async () => {
    const res = await request(app).get('/api/admin/dashboard').set('Cookie', studentCookie);
    expect(res.status).toBe(403);
  });
});

describe('Certificates and verification', () => {
  it('issues a certificate as issuer', async () => {
    const res = await request(app)
      .post('/api/issuer/certificates')
      .set('Cookie', issuerCookie)
      .send({
        recipientName: 'Test Recipient',
        recipientEmail: 'recipient@test.com',
        title: 'Unit Test Certificate',
        issueDate: '2025-01-01',
      });
    expect(res.status).toBe(201);
    expect(res.body.data.certificate.certificateId).toMatch(/^VC-/);
  });

  it('verifies valid seeded certificate', async () => {
    const res = await request(app).get('/api/verify/VC-DEMO-VALID-001');
    expect(res.body.data.outcome).toBe('VALID');
  });

  it('detects revoked certificate', async () => {
    const res = await request(app).get('/api/verify/VC-DEMO-REVOKED-001');
    expect(res.body.data.outcome).toBe('REVOKED');
  });

  it('detects expired certificate', async () => {
    const res = await request(app).get('/api/verify/VC-DEMO-EXPIRED-001');
    expect(res.body.data.outcome).toBe('EXPIRED');
  });

  it('detects tampering when hash is altered', async () => {
    const cert = await Certificate.findOne({ certificateId: 'VC-DEMO-VALID-001' });
    cert.integrityHash = 'deadbeef';
    await cert.save();
    const res = await request(app).get('/api/verify/VC-DEMO-VALID-001');
    expect(res.body.data.outcome).toBe('TAMPERED');
  });

  it('student sees only own certificates', async () => {
    const res = await request(app).get('/api/student/certificates').set('Cookie', studentCookie);
    expect(res.status).toBe(200);
    expect(res.body.data.every((c) => c.recipientEmail === 'student@example.com')).toBe(true);
  });
});