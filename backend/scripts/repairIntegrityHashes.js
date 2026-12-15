/**
 * Recompute integrityHash for every certificate from current document fields.
 * Run after hash algorithm fixes: node scripts/repairIntegrityHashes.js
 */
import dotenv from 'dotenv';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { Certificate } from '../src/models/Certificate.js';
import { computeIntegrityHash, certificateFieldsForHash } from '../src/services/cryptoService.js';

dotenv.config();

async function main() {
  await connectDatabase();
  const certs = await Certificate.find({});
  let updated = 0;
  for (const cert of certs) {
    const nextHash = computeIntegrityHash(certificateFieldsForHash(cert));
    if (nextHash !== cert.integrityHash) {
      cert.integrityHash = nextHash;
      await cert.save();
      updated += 1;
      console.log('Repaired', cert.certificateId);
    }
  }
  console.log(`Done. ${updated} of ${certs.length} certificates updated.`);
  await disconnectDatabase();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});