import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { runSeed } from '../scripts/seed.js';

async function main() {
  await connectDatabase();

  if (env.seedOnStart) {
    await runSeed({ quiet: true });
  }

  const app = createApp();
  app.listen(env.port, '127.0.0.1', () => {
    console.log(`VerifiChain API listening on http://127.0.0.1:${env.port}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});