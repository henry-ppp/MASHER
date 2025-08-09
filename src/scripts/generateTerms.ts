import { db } from '../db';
import { terms } from '../db/schema/academic';

async function generateTerms() {
  const years = Array.from({ length: 11 }, (_, i) => 2025 + i); // 2025 to 2035
  const termTypes = [
    { code: 'W1', name: 'Winter Term 1', startMonth: 1, endMonth: 4 },
    { code: 'W2', name: 'Winter Term 2', startMonth: 5, endMonth: 8 },
    { code: 'S1', name: 'Summer Term 1', startMonth: 9, endMonth: 12 },
    { code: 'S2', name: 'Summer Term 2', startMonth: 1, endMonth: 4 }
  ];

  for (const year of years) {
    for (const term of termTypes) {
      const startDate = new Date(year, term.startMonth - 1, 1);
      const endDate = new Date(year, term.endMonth - 1, 30);
      
      await db.insert(terms).values({
        code: `${year}${term.code}`,
        name: `${term.name} ${year}`,
        startDate: startDate,
        endDate: endDate
      });
    }
  }

  console.log('Terms generated successfully!');
  process.exit(0);
}

generateTerms().catch(console.error); 