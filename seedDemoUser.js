import dotenv from 'dotenv';
import { connectDB, disconnectDB } from '../src/config/database.js';
import User from '../src/models/User.js';

dotenv.config();

const DEMO_USER = {
  name: 'Demo Guardian',
  email: 'demo@womensafety.app',
  phone: '+10000000001',
  passwordHash: 'Demo@12345',
  role: 'guardian',
};

const seedDemoUser = async () => {
  try {
    await connectDB();

    const existingUser = await User.findOne({ email: DEMO_USER.email });

    if (existingUser) {
      existingUser.name = DEMO_USER.name;
      existingUser.phone = DEMO_USER.phone;
      existingUser.role = DEMO_USER.role;
      existingUser.passwordHash = DEMO_USER.passwordHash;
      await existingUser.save();
      console.log(`✓ Updated demo user: ${DEMO_USER.email}`);
    } else {
      await User.create(DEMO_USER);
      console.log(`✓ Created demo user: ${DEMO_USER.email}`);
    }

    console.log('Demo credentials ready:');
    console.log(`Email: ${DEMO_USER.email}`);
    console.log(`Password: ${DEMO_USER.passwordHash}`);
    console.log(`Role: ${DEMO_USER.role}`);
  } catch (error) {
    console.error(`✗ Failed to seed demo user: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
};

seedDemoUser();
