/**
 * One-time migration: split legacy `users` collection into segregated account collections.
 * Run: node scripts/migrateLegacyUsers.js
 */
import dotenv from 'dotenv';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { AdminAccount } from '../src/models/AdminAccount.js';
import { IssuerAccount } from '../src/models/IssuerAccount.js';
import { StudentAccount } from '../src/models/StudentAccount.js';
import mongoose from 'mongoose';

dotenv.config();

async function main() {
  await connectDatabase();
  const legacy = mongoose.connection.db.collection('users');
  const count = await legacy.countDocuments();
  if (!count) {
    console.log('No legacy users collection — nothing to migrate.');
    await disconnectDatabase();
    return;
  }

  const rows = await legacy.find().toArray();
  let moved = 0;
  for (const u of rows) {
    const base = {
      email: u.email,
      passwordHash: u.passwordHash,
      fullName: u.fullName,
      isActive: u.isActive !== false,
      phone: u.phone || '',
      createdAt: u.createdAt,
      updatedAt: u.updatedAt,
    };
    const role = u.role || 'student';
    if (role === 'admin') {
      await AdminAccount.updateOne({ email: u.email }, { $set: base }, { upsert: true });
    } else if (role === 'issuer') {
      await IssuerAccount.updateOne(
        { email: u.email },
        {
          $set: {
            ...base,
            institutionId: u.institutionId ?? null,
            jobTitle: u.jobTitle || '',
            issuerApprovalStatus: u.issuerApprovalStatus || 'approved',
          },
        },
        { upsert: true }
      );
    } else {
      await StudentAccount.updateOne({ email: u.email }, { $set: base }, { upsert: true });
    }
    moved += 1;
  }

  console.log(`Migrated ${moved} document(s) into admin_accounts / issuer_accounts / student_accounts.`);
  console.log('Optional: drop legacy collection with: db.users.drop() in MongoDB Compass after verifying login.');
  await disconnectDatabase();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});