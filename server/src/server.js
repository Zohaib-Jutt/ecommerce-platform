import env from './config/env.js';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';

try {
  await connectDB();
  console.log(`MongoDB connected: ${env.mongoUri}`);
} catch (err) {
  console.error(`Could not connect to MongoDB at ${env.mongoUri}`);
  console.error(`Make sure MongoDB is running, or fix MONGO_URI in server/.env. (${err.message})`);
  process.exit(1);
}

createApp().listen(env.port, () => {
  console.log(`BN Traders API running on http://localhost:${env.port}`);
});
