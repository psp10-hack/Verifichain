import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { User } from '../src/models/User.js';
import { Institution } from '../src/models/Institution.js';
import { Certificate } from '../src/models/Certificate.js';
import { computeIntegrityHash } from '../src/services/cryptoService.js';
import { generateCertificateId } from '../src/utils/certificateId.js';

dotenv.config();

const DEMO_PASSWORD = 'ChangeMe!123';

export async function runSeed({ force = false, quiet = false } = {}) {
  const log = quiet ? () => {} : console.log;

  if (force) {
    await Certificate.deleteMany({});
    await User.deleteMany({});
    await Institution.deleteMany({});
  } else {
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) {
      log('[seed] Data already present — skipping (use force to reset)');
      return { skipped: true };
    }
  }

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);

  const admin = await User.create({
    email: 'admin@verifichain.demo',
    passwordHash,
    fullName: 'Platform Administrator',
    role: 'admin',
  });

  const instA = await Institution.create({
    name: 'National Institute of Technology Demo',
    contactEmail: 'contact@nitdemo.edu',
    registrationNumber: 'NIT-DEMO-001',
    address: 'Demo City',
    website: 'https://nitdemo.edu',
    status: 'approved',
    registeredByUserId: admin._id,
  });

  const instB = await Institution.create({
    name: 'Global Skills Academy',
    contactEmail: 'hello@globalskills.demo',
    registrationNumber: 'GSA-2024',
    status: 'approved',
    registeredByUserId: admin._id,
  });

  await Institution.create({
    name: 'Pending Polytechnic College',
    contactEmail: 'pending@poly.demo',
    status: 'pending',
  });

  const issuerA = await User.create({
    email: 'issuer@nitdemo.edu',
    passwordHash,
    fullName: 'Dr. Ananya Issuer',
    role: 'issuer',
    institutionId: instA._id,
    jobTitle: 'Registrar',
  });

  const issuerB = await User.create({
    email: 'issuer@globalskills.demo',
    passwordHash,
    fullName: 'Rahul Mehta',
    role: 'issuer',
    institutionId: instB._id,
  });

  const student = await User.create({
    email: 'student@example.com',
    passwordHash,
    fullName: 'Priya Sharma',
    role: 'student',
  });

  const student2 = await User.create({
    email: 'arjun@example.com',
    passwordHash,
    fullName: 'Arjun Patel',
    role: 'student',
  });

  async function makeCert(fields) {
    const certificateId = fields.certificateId || generateCertificateId();
    const issueDate = fields.issueDate || new Date('2024-06-01');
    const expiryDate = fields.expiryDate ?? null;
    const integrityHash = computeIntegrityHash({
      certificateId,
      recipientName: fields.recipientName,
      recipientEmail: fields.recipientEmail,
      institutionId: fields.institutionId,
      title: fields.title,
      description: fields.description || '',
      courseInfo: fields.courseInfo || '',
      eventCourse: fields.eventCourse || fields.courseInfo || '',
      mobile: fields.mobile || '',
      fontStyle: fields.fontStyle || '',
      issueDate,
      expiryDate,
    });

    return Certificate.create({
      certificateId,
      recipientName: fields.recipientName,
      recipientEmail: fields.recipientEmail,
      title: fields.title,
      description: fields.description || '',
      courseInfo: fields.courseInfo || '',
      eventCourse: fields.eventCourse || fields.courseInfo || '',
      mobile: fields.mobile || '',
      fontStyle: fields.fontStyle || '',
      institutionId: fields.institutionId,
      issuedByUserId: fields.issuedByUserId,
      issueDate,
      expiryDate,
      integrityHash,
      status: fields.status || 'active',
      revokedAt: fields.revokedAt || null,
      revocationReason: fields.revocationReason || '',
      revokedByUserId: fields.revokedByUserId || null,
    });
  }

  const validCert = await makeCert({
    recipientName: student.fullName,
    recipientEmail: student.email,
    title: 'Bachelor of Technology — Computer Science',
    courseInfo: 'FSD Capstone Track',
    description: 'Completed with distinction.',
    institutionId: instA._id,
    issuedByUserId: issuerA._id,
    issueDate: new Date('2024-05-20'),
    expiryDate: new Date('2029-05-20'),
    certificateId: 'VC-DEMO-VALID-001',
  });

  await makeCert({
    recipientName: student2.fullName,
    recipientEmail: student2.email,
    title: 'Professional Certificate in Cloud Fundamentals',
    institutionId: instB._id,
    issuedByUserId: issuerB._id,
    issueDate: new Date('2023-01-10'),
    expiryDate: new Date('2024-01-10'),
    certificateId: 'VC-DEMO-EXPIRED-001',
  });

  await makeCert({
    recipientName: 'Former Student',
    recipientEmail: 'former@example.com',
    title: 'Workshop Participation',
    institutionId: instA._id,
    issuedByUserId: issuerA._id,
    status: 'revoked',
    revokedAt: new Date('2024-08-01'),
    revocationReason: 'Issued in error',
    revokedByUserId: issuerA._id,
    certificateId: 'VC-DEMO-REVOKED-001',
  });

  log('[seed] Demo data ready');
  log('  Admin:   admin@verifichain.demo');
  log('  Issuer:  issuer@nitdemo.edu');
  log('  Student: student@example.com');
  log(`  Password (all demo users): ${DEMO_PASSWORD}`);
  log(`  Sample valid certificate ID: ${validCert.certificateId}`);

  return { admin, validCertId: validCert.certificateId };
}

import { fileURLToPath } from 'url';

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const force = process.argv.includes('--force');
  await connectDatabase();
  await runSeed({ force });
  await disconnectDatabase();
}