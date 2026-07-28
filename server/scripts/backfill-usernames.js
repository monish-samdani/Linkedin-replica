import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import User from '../src/features/auth/auth.model.js';
import { slugifyName, findUniqueUsername } from '../src/utils/username.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

const run = async () => {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI is not set in server/.env');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  const users = await User.find({
    $or: [{ username: { $exists: false } }, { username: null }, { username: '' }],
  }).sort({ createdAt: 1 });

  const takenSet = new Set(
    (await User.find({ username: { $exists: true, $nin: [null, ''] } }).select('username').lean()).map(
      (u) => u.username
    )
  );

  const updates = [];

  for (const user of users) {
    const baseSlug = slugifyName(user.name);
    const username = await findUniqueUsername(baseSlug, User, takenSet);
    user.username = username;
    await user.save();
    takenSet.add(username);
    updates.push({ id: String(user._id), name: user.name, username });
  }

  const remaining = await User.countDocuments({
    $or: [{ username: { $exists: false } }, { username: null }, { username: '' }],
  });

  console.log('\n--- Backfill summary ---');
  console.log(`Updated: ${updates.length} user(s)`);
  updates.forEach(({ name, username, id }) => {
    console.log(`  ${name} → @${username} (${id})`);
  });
  console.log(`Remaining without username: ${remaining}`);

  if (remaining > 0) {
    console.error('Migration incomplete — some users still lack a username.');
    process.exit(1);
  }

  console.log('All users now have a username.');
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
