import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { connectDatabase } from './config/database.js';
import { Bug } from './models/Bug.js';
import { sampleBugs } from './sampleBugs.js';

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });
try {
  await connectDatabase(process.env.MONGODB_URI);
  if (await Bug.countDocuments()) {
    console.log('Seed skipped: bugs already exist. No data changed.');
  } else {
    await Bug.insertMany(sampleBugs.map((bug, i) => ({ ...bug, createdAt: new Date(Date.now() - i * 86400000) })));
    console.log('Created example bugs.');
  }
} catch (error) {
  console.error('Seed failed:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
