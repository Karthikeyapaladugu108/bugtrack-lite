import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { createApp } from './app.js';
import { connectDatabase } from './config/database.js';

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });

try {
  const port = Number(process.env.PORT || 5000);
  await connectDatabase(process.env.MONGODB_URI);
  const server = createApp({ clientOrigin: process.env.CLIENT_ORIGIN }).listen(port, () => {
    console.log(`BugTrack Lite API listening on http://localhost:${port}`);
  });
  server.on('error', async (error) => {
    console.error('Server failed:', error.message);
    await mongoose.disconnect();
    process.exitCode = 1;
  });
  const shutdown = () => {
    server.close(async () => {
      await mongoose.disconnect();
      process.exitCode = 0;
    });
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
} catch (error) {
  console.error('Startup failed:', error.message);
  process.exitCode = 1;
}
