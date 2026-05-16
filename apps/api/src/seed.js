// Seed the database with crops, markets, a demo farmer, and 60 days of prices.
// Usage: npm run seed
import mongoose from 'mongoose';
import { env } from './config/env.js';
import User from './models/User.js';
import Crop from './models/Crop.js';
import Market from './models/Market.js';
import Price from './models/Price.js';

const CROPS = [
  { name: 'Tomato',   category: 'vegetable', basePrice: 12 },
  { name: 'Potato',   category: 'vegetable', basePrice: 9  },
  { name: 'Onion',    category: 'vegetable', basePrice: 7  },
  { name: 'Cucumber', category: 'vegetable', basePrice: 11 },
  { name: 'Carrot',   category: 'vegetable', basePrice: 10 },
  { name: 'Pepper',   category: 'vegetable', basePrice: 18 },
  { name: 'Orange',   category: 'fruit',     basePrice: 14 },
  { name: 'Mango',    category: 'fruit',     basePrice: 35 },
  { name: 'Banana',   category: 'fruit',     basePrice: 20 },
  { name: 'Lemon',    category: 'fruit',     basePrice: 22 },
  { name: 'Wheat',    category: 'grain',     basePrice: 6  },
  { name: 'Rice',     category: 'grain',     basePrice: 15 },
];

const MARKETS = [
  { name: 'Obour Market',     governorate: 'Cairo',       city: 'Obour' },
  { name: 'October Market',   governorate: 'Giza',        city: '6th of October' },
  { name: 'Mansoura Market',  governorate: 'Dakahlia',    city: 'Mansoura' },
  { name: 'Tanta Market',     governorate: 'Gharbia',     city: 'Tanta' },
  { name: 'Alex Souq',        governorate: 'Alexandria',  city: 'Alexandria' },
  { name: 'Aswan Market',     governorate: 'Aswan',       city: 'Aswan' },
];

function jitter(base, day, seed) {
  // Smooth seasonal-ish wave + small daily noise.
  const wave = Math.sin((day + seed) / 7) * 0.15 * base;
  const noise = (Math.random() - 0.5) * 0.1 * base;
  return Math.max(1, Number((base + wave + noise).toFixed(2)));
}

async function run() {
  await mongoose.connect(env.mongoUri);
  console.log('[seed] connected');

  await Promise.all([
    Price.deleteMany({}),
    Crop.deleteMany({}),
    Market.deleteMany({}),
    User.deleteMany({ email: 'demo@farmer.local' }),
  ]);

  const crops   = await Crop.insertMany(CROPS.map(({ name, category }) => ({ name, category, unit: 'kg' })));
  const markets = await Market.insertMany(MARKETS);

  const passwordHash = await User.hashPassword('demo1234');
  const user = await User.create({
    name: 'Demo Farmer', email: 'demo@farmer.local', passwordHash,
    governorate: 'Dakahlia',
  });

  const docs = [];
  const now = Date.now();
  for (let day = 59; day >= 0; day--) {
    const ts = new Date(now - day * 86_400_000);
    for (const [ci, crop] of crops.entries()) {
      const base = CROPS[ci].basePrice;
      for (const [mi, market] of markets.entries()) {
        docs.push({
          crop: crop._id,
          market: market._id,
          pricePerKg: jitter(base, day, ci + mi),
          recordedAt: ts,
          recordedBy: user._id,
        });
      }
    }
  }
  await Price.insertMany(docs);

  console.log(`[seed] inserted ${crops.length} crops, ${markets.length} markets, ${docs.length} prices`);
  console.log('[seed] demo login -> demo@farmer.local / demo1234');
  await mongoose.disconnect();
}

run().catch(err => {
  console.error('[seed] failed:', err);
  process.exit(1);
});
