import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../src/models/User.js';

const email = 'shakthivelyogi001@gmail.com';
const password = 'pass123';
const name = 'any thing';
const phone = '9360008057';

await mongoose.connect(process.env.MONGODB_URI);
const hash = await bcrypt.hash(password, 10);

const existing = await User.findOne({ email });
if (existing) {
  await User.updateOne(
    { _id: existing._id },
    {
      $set: {
        name,
        phone,
        passwordHash: hash,
        role: 'guardian',
        updatedAt: new Date(),
      },
    }
  );
  console.log('updated-user');
} else {
  const byDemo = await User.findOne({ email: 'demo@womensafety.app' });
  if (byDemo) {
    await User.updateOne(
      { _id: byDemo._id },
      {
        $set: {
          email,
          name,
          phone,
          passwordHash: hash,
          role: 'guardian',
          updatedAt: new Date(),
        },
      }
    );
    console.log('renamed-demo-user');
  } else {
    await User.create({
      name,
      email,
      phone,
      passwordHash: password,
      role: 'guardian',
    });
    console.log('created-user');
  }
}

await mongoose.disconnect();
