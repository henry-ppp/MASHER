// this script is used to seed the term summary data for the TA scheduler dashboard
// it is used to test the UI components of the TA scheduler dashboard
// it is not used in the production environment

import { db } from '../../db/db';
import { users } from '../../db/schema/users';
import { courses, courseOfferings, terms } from '../../db/schema/academic';
import { taRequests, taApplications, taAllocations } from '../../db/schema/taFlow';
import { eq } from 'drizzle-orm';

async function seedTermSummary() {
  // 1. Seed a term
  const [term] = await db.insert(terms).values({
    code: '2024W1',
    name: 'Winter Term 1 2024',
    startDate: new Date(2024, 8, 1),
    endDate: new Date(2024, 11, 31),
  }).returning();

  // 2. Seed users (TAs)
  const taUsers = await db.insert(users).values([
    { ubcEmail: 'ta1@ubc.ca', username: 'ta1', legalFirst: 'TA', legalLast: 'One', passwordHash: 'hash1' },
    { ubcEmail: 'ta2@ubc.ca', username: 'ta2', legalFirst: 'TA', legalLast: 'Two', passwordHash: 'hash2' },
    { ubcEmail: 'ta3@ubc.ca', username: 'ta3', legalFirst: 'TA', legalLast: 'Three', passwordHash: 'hash3' },
    { ubcEmail: 'ta4@ubc.ca', username: 'ta4', legalFirst: 'TA', legalLast: 'Four', passwordHash: 'hash4' },
  ]).returning();

  // 3. Seed courses
  const courseRows = await db.insert(courses).values([
    { subject: 'COSC', number: '101', title: 'Intro to CS', description: '...' },
    { subject: 'COSC', number: '221', title: 'Discrete Math', description: '...' },
    { subject: 'COSC', number: '304', title: 'Databases', description: '...' },
    { subject: 'COSC', number: '102', title: 'Programming II', description: '...' },
    { subject: 'COSC', number: '303', title: 'Software Eng', description: '...' },
    { subject: 'COSC', number: '449', title: 'Capstone', description: '...' },
  ]).returning();

  // 4. Seed course offerings for the term
  const offeringRows = await db.insert(courseOfferings).values(courseRows.map((c, i) => ({
    courseId: c.id,
    termId: term.id,
    section: '001',
    seats: 30,
    status: 'open' as const,
  }))).returning();

  // 5. Seed TA requests for each offering
  const requestRows = await db.insert(taRequests).values(offeringRows.map((o, i) => ({
    offeringId: o.id,
    requestedBy: taUsers[0].id,
    status: 'filled' as const,
    numberOfTAs: 2,
    totalHours: 80,
    requiredSkills: ['SkillA', 'SkillB'],
  }))).returning();

  // 6. Seed TA applications and allocations
  for (let i = 0; i < requestRows.length; i++) {
    const req = requestRows[i];
    // Each TA applies
    const appRows = await db.insert(taApplications).values(taUsers.map((ta, j) => ({
      applicantId: ta.id,
      requestId: req.id,
      status: 'offered' as const,
    }))).returning();
    // Allocate first TA to each course
    await db.insert(taAllocations).values({
      applicationId: appRows[0].id,
      assignedHours: 40,
      status: 'accepted' as const,
      assignedBy: taUsers[0].id,
      conflictChecked: true,
    });
  }

  console.log('Seeded term summary data!');
  process.exit(0);
}

seedTermSummary().catch((err) => {
  console.error(err);
  process.exit(1);
}); 