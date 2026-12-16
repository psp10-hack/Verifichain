import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { runSeed } from '../scripts/seed.js';

async function main() {
  await connectDatabase();

  if (env.seedOnStart) {
    try {
      await runSeed({ quiet: false });
    } catch (err) {
      if (err?.code === 11000) {
        console.warn(
          '[seed] Skipped — duplicate key (demo data already in MongoDB). Use `npm run reseed` to reset, or `npm run migrate-accounts` if you still have a legacy `users` collection.'
        );
      } else {
        throw err;
      }
    }
  }

  const app = createApp();
  app.listen(env.port, env.host, () => {
    console.log(`VerifiChain API listening on http://localhost:${env.port} (host ${env.host})`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});