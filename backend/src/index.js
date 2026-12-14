import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { runSeed } from '../scripts/seed.js';

async function main() {
  await connectDatabase();

  if (env.seedOnStart) {
    await runSeed({ quiet: false });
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