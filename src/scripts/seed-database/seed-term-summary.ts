// This script seeds comprehensive test data for the TA Scheduler dashboard
// It creates terms, courses, users, instructors, and TA assignments
// Following the established database patterns from the main branch

import { config } from 'dotenv';
import path from 'path';

// Load environment variables from .env file in the root directory
config({ path: path.resolve(__dirname, '../../../.env') });

import { db, schema } from '../../db';
import { eq } from 'drizzle-orm';

async function seedTermSummary() {
  console.log('🌱 Seeding TA Scheduler test data...');

  try {
    // 1. Seed a term (2024W1)
    console.log('📅 Creating term...');
    const [term] = await db.insert(schema.terms).values({
      code: '2024W1',
      name: 'Winter Term 1 2024',
      startDate: new Date(2024, 8, 1),
      endDate: new Date(2024, 11, 31),
    }).returning();
    console.log(`✅ Created term: ${term.code}`);

    // 2. Seed users (TAs and Instructors)
    console.log('👥 Creating users...');
    const taUsers = await db.insert(schema.users).values([
      { ubcEmail: 'ta1@ubc.ca', username: 'ta1', legalFirst: 'TA', legalLast: 'One', passwordHash: 'hash1' },
      { ubcEmail: 'ta2@ubc.ca', username: 'ta2', legalFirst: 'TA', legalLast: 'Two', passwordHash: 'hash2' },
      { ubcEmail: 'ta3@ubc.ca', username: 'ta3', legalFirst: 'TA', legalLast: 'Three', passwordHash: 'hash3' },
      { ubcEmail: 'ta4@ubc.ca', username: 'ta4', legalFirst: 'TA', legalLast: 'Four', passwordHash: 'hash4' },
    ]).returning();
    console.log(`✅ Created ${taUsers.length} TA users`);

    const instructorUsers = await db.insert(schema.users).values([
      { ubcEmail: 'instructor1@ubc.ca', username: 'instructor1', legalFirst: 'Dr.', legalLast: 'Smith', passwordHash: 'hash5' },
      { ubcEmail: 'instructor2@ubc.ca', username: 'instructor2', legalFirst: 'Dr.', legalLast: 'Johnson', passwordHash: 'hash6' },
      { ubcEmail: 'instructor3@ubc.ca', username: 'instructor3', legalFirst: 'Dr.', legalLast: 'Williams', passwordHash: 'hash7' },
    ]).returning();
    console.log(`✅ Created ${instructorUsers.length} instructor users`);

    // 3. Seed courses
    console.log('📚 Creating courses...');
    const courseRows = await db.insert(schema.courses).values([
      { subject: 'COSC', number: '101', title: 'Intro to CS', description: 'Introduction to Computer Science' },
      { subject: 'COSC', number: '221', title: 'Discrete Math', description: 'Discrete Mathematics for Computer Science' },
      { subject: 'COSC', number: '304', title: 'Databases', description: 'Database Systems' },
      { subject: 'COSC', number: '102', title: 'Programming II', description: 'Advanced Programming Concepts' },
      { subject: 'COSC', number: '303', title: 'Software Eng', description: 'Software Engineering' },
      { subject: 'COSC', number: '449', title: 'Capstone', description: 'Software Engineering Capstone' },
    ]).returning();
    console.log(`✅ Created ${courseRows.length} courses`);

    // 4. Seed course offerings for the term
    console.log('🏫 Creating course offerings...');
    const offeringRows = await db.insert(schema.courseOfferings).values(courseRows.map((c, i) => ({
      courseId: c.id,
      termId: term.id,
      section: '001',
      seats: 30,
      status: 'open' as const,
    }))).returning();
    console.log(`✅ Created ${offeringRows.length} course offerings`);

    // 5. Seed instructors for each offering
    console.log('👨‍🏫 Assigning instructors...');
    await db.insert(schema.instructors).values(offeringRows.map((o, i) => ({
      userId: instructorUsers[i % instructorUsers.length].id,
      courseOfferingId: o.id,
      name: `${instructorUsers[i % instructorUsers.length].legalFirst} ${instructorUsers[i % instructorUsers.length].legalLast}`,
    })));
    console.log('✅ Assigned instructors to course offerings');

    // 6. Seed TA requests for each offering
    console.log('📋 Creating TA requests...');
    const requestRows = await db.insert(schema.taRequests).values(offeringRows.map((o, i) => ({
      offeringId: o.id,
      requestedBy: instructorUsers[i % instructorUsers.length].id,
      status: 'filled' as const,
      numberOfTAs: 2,
      totalHours: 80,
      requiredSkills: ['SkillA', 'SkillB'],
    }))).returning();
    console.log(`✅ Created ${requestRows.length} TA requests`);

    // 7. Seed TA applications and allocations
    console.log('📝 Creating applications and allocations...');
    for (let i = 0; i < requestRows.length; i++) {
      const req = requestRows[i];
      // Each TA applies
      const appRows = await db.insert(schema.taApplications).values(taUsers.map((ta, j) => ({
        applicantId: ta.id,
        requestId: req.id,
        status: 'offered' as const,
      }))).returning();
      
      // Allocate first TA to each course
      await db.insert(schema.taAllocations).values({
        applicationId: appRows[0].id,
        assignedHours: 40,
        status: 'accepted' as const,
        assignedBy: instructorUsers[i % instructorUsers.length].id,
        conflictChecked: true,
      });
    }
    console.log('✅ Created applications and allocations');

    console.log('🎉 TA Scheduler test data seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`   - 1 term created (2024W1)`);
    console.log(`   - ${courseRows.length} courses created`);
    console.log(`   - ${taUsers.length} TA users created`);
    console.log(`   - ${instructorUsers.length} instructor users created`);
    console.log(`   - ${offeringRows.length} course offerings created`);
    console.log(`   - ${requestRows.length} TA requests created`);
    console.log('\n🚀 You can now test the TA Scheduler dashboard!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding TA Scheduler data:', error);
    process.exit(1);
  }
}

seedTermSummary(); 