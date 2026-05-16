import mongoose from 'mongoose';
import app from './app.js';
import { env } from './config/env.js';

async function main() {
  await mongoose.connect(env.mongoUri);
  console.log('[api] connected to MongoDB');
  app.listen(env.port, () => {
    console.log(`[api] listening on http://localhost:${env.port}`);
  });
}

main().catch(err => {
  console.error('[api] startup failed:', err);
  process.exit(1);
});
