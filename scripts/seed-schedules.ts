// Script to seed fake schedule data for November 25-26, 2025
// Run with: node --loader ts-node/esm scripts/seed-schedules.ts

import { seedFakeScheduleData } from '../lib/db';

console.log('🌱 Seeding fake schedule data...');
seedFakeScheduleData();
console.log('✅ Done!');
