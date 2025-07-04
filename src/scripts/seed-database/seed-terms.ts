import { config } from 'dotenv';
import path from 'path';

// Load environment variables from .env file in the root directory
config({ path: path.resolve(__dirname, '../../.env') });

// Debug: Log environment variables
console.log('Environment variables loaded:');
console.log('DB_HOST:', process.env.DB_HOST);
console.log('DB_PORT:', process.env.DB_PORT);
console.log('DB_USER:', process.env.DB_USER);
console.log('DB_PASSWORD:', process.env.DB_PASSWORD);
console.log('DB_NAME:', process.env.DB_NAME);
console.log('DATABASE_URL:', process.env.DATABASE_URL);

import { db, schema } from '../../db';
import { eq } from 'drizzle-orm';

const years = Array.from({ length: 12 }, (_, i) => 2024 + i);
const termTypes = [
  { code: 'W1', name: 'Winter Term 1', startMonth: 9, startDay: 1, endMonth: 12, endDay: 31 },
  { code: 'W2', name: 'Winter Term 2', startMonth: 1, startDay: 1, endMonth: 4, endDay: 30 },
  { code: 'S1', name: 'Summer Term 1', startMonth: 5, startDay: 1, endMonth: 6, endDay: 30 },
  { code: 'S2', name: 'Summer Term 2', startMonth: 7, startDay: 1, endMonth: 8, endDay: 31 },
];

async function seedTerms() {
  console.log('Seeding terms...');
  
  for (const year of years) {
    for (const term of termTypes) {
      // For W2, increment year by 1 for start/end
      const actualYear = term.code === 'W2' ? year + 1 : year;
      const code = `${year}${term.code}`;
      const name = `${term.name} ${year}`;
      const startDate = new Date(actualYear, term.startMonth - 1, term.startDay);
      const endDate = new Date(actualYear, term.endMonth - 1, term.endDay);

      // Check if term already exists
      const existing = await db.select().from(schema.terms).where(eq(schema.terms.code, code));
      if (existing.length === 0) {
        await db.insert(schema.terms).values({
          code,
          name,
          startDate,
          endDate,
        });
        console.log(`✅ Inserted term: ${code} (${name})`);
      } else {
        console.log(`⏭️  Term already exists: ${code}`);
      }
    }
  }
  
  console.log('🎉 Terms seeding completed!');
  process.exit(0);
}

seedTerms().catch((err) => {
  console.error('❌ Error seeding terms:', err);
  process.exit(1);
}); 