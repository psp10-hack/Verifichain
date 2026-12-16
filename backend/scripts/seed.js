import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { AdminAccount } from '../src/models/AdminAccount.js';
import { IssuerAccount } from '../src/models/IssuerAccount.js';
import { StudentAccount } from '../src/models/StudentAccount.js';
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
    await AdminAccount.deleteMany({});
    await IssuerAccount.deleteMany({});
    await StudentAccount.deleteMany({});
    await Institution.deleteMany({});
    try {
      await mongoose.connection.db.dropCollection('users');
    } catch {
      /* legacy collection may not exist */
    }
  } else {
    const existingAdmin = await AdminAccount.findOne();
    if (existingAdmin) {
      log('[seed] Data already present — skipping (use force to reset)');
      return { skipped: true };
    }
  }

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);

  const admin = await AdminAccount.create({
    email: 'admin@verifichain.demo',
    passwordHash,
    fullName: 'Platform Administrator',
  });

  const instA = await Institution.create({
    name: 'National Institute of Technology Demo',
    contactEmail: 'contact@nitdemo.edu',
    registrationNumber: 'NIT-DEMO-001',
    address: 'Demo City',
    website: 'https://nitdemo.edu',
    status: 'approved',
  });

  const instB = await Institution.create({
    name: 'Global Skills Academy',
    contactEmail: 'hello@globalskills.demo',
    registrationNumber: 'GSA-2024',
    status: 'approved',
  });

  await Institution.create({
    name: 'Pending Polytechnic College',
    contactEmail: 'pending@poly.demo',
    status: 'pending',
  });

  const issuerA = await IssuerAccount.create({
    email: 'issuer@nitdemo.edu',
    passwordHash,
    fullName: 'Dr. Ananya Issuer',
    institutionId: instA._id,
    jobTitle: 'Registrar',
  });

  instA.registeredByUserId = issuerA._id;
  await instA.save();

  const issuerB = await IssuerAccount.create({
    email: 'issuer@globalskills.demo',
    passwordHash,
    fullName: 'Rahul Mehta',
    institutionId: instB._id,
  });

  instB.registeredByUserId = issuerB._id;
  await instB.save();

  const student = await StudentAccount.create({
    email: 'student@example.com',
    passwordHash,
    fullName: 'Priya Sharma',
  });

  const student2 = await StudentAccount.create({
    email: 'arjun@example.com',
    passwordHash,
    fullName: 'Arjun Patel',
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
      revokedByUserId: fields.revokedByUserId || null,
      revokeReason: fields.revokeReason || '',
    });
  }

  await makeCert({
    certificateId: 'VC-DEMO-VALID-001',
    recipientName: 'Priya Sharma',
    recipientEmail: student.email,
    title: 'Full Stack Development Capstone',
    courseInfo: 'Full Stack Development (FSD) Capstone',
    institutionId: instA._id,
    issuedByUserId: issuerA._id,
    fontStyle: 'Playfair Display',
  });

  await makeCert({
    certificateId: 'VC-DEMO-REVOKED-001',
    recipientName: 'Arjun Patel',
    recipientEmail: student2.email,
    title: 'Cloud Fundamentals',
    institutionId: instB._id,
    issuedByUserId: issuerB._id,
    status: 'revoked',
    revokedAt: new Date(),
    revokedByUserId: issuerB._id,
    revokeReason: 'Demo revocation',
  });

  await makeCert({
    certificateId: 'VC-DEMO-EXPIRED-001',
    recipientName: 'Priya Sharma',
    recipientEmail: student.email,
    title: 'Cybersecurity Workshop',
    institutionId: instA._id,
    issuedByUserId: issuerA._id,
    issueDate: new Date('2020-01-01'),
    expiryDate: new Date('2021-01-01'),
    status: 'expired',
  });

  log('[seed] Done — account collections: admin_accounts, issuer_accounts, student_accounts');
  log('  Admin:', admin.email);
  log('  Issuer:', issuerA.email);
  log('  Student:', student.email);
  return { skipped: false };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const force = process.argv.includes('--force');
  await connectDatabase();
  await runSeed({ force });
  await disconnectDatabase();
}