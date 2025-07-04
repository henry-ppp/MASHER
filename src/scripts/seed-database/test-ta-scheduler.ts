// Test script for TA Scheduler workflow
// Follows the established database patterns from the main branch
// Tests the complete workflow: seeding → API → validation

import { config } from 'dotenv';
import path from 'path';
import { execSync } from 'child_process';

// Load environment variables from .env file in the root directory
config({ path: path.resolve(__dirname, '../../.env') });

async function testTAScheduler() {
  console.log('🧪 Testing TA Scheduler Workflow...\n');

  try {
    // 1. Run the seed script
    console.log('1️⃣ Seeding database with test data...');
    execSync('npx tsx scripts/seed-database/seed-term-summary.ts', { 
      cwd: path.join(__dirname, '..'),
      stdio: 'inherit'
    });
    console.log('✅ Database seeded successfully!\n');

    // 2. Test the API endpoint
    console.log('2️⃣ Testing API endpoint...');
    const response = await fetch('http://localhost:3000/api/ta-scheduler/data');
    
    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log('✅ API endpoint working!');
    console.log('\n📊 Summary Data:');
    console.log(JSON.stringify(data.summary, null, 2));
    console.log('\n📋 Course Data (first 2 items):');
    console.log(JSON.stringify(data.courseData.slice(0, 2), null, 2));

    // 3. Validate data structure
    console.log('\n3️⃣ Validating data structure...');
    
    // Check summary structure
    const requiredSummaryFields = ['totalTAs', 'avgAssign', 'unassigned', 'heavy'];
    for (const field of requiredSummaryFields) {
      if (!(field in data.summary)) {
        throw new Error(`Missing summary field: ${field}`);
      }
    }

    // Check course data structure
    if (data.courseData.length > 0) {
      const requiredCourseFields = ['course', 'instructor', 'tas', 'heavyLoad', 'weeklyHours', 'assignmentsPerTA', 'courseStatus', 'offeringId'];
      for (const field of requiredCourseFields) {
        if (!(field in data.courseData[0])) {
          throw new Error(`Missing course data field: ${field}`);
        }
      }
    }

    console.log('✅ Data structure validation passed!');

    // 4. Check expected values based on seed data
    console.log('\n4️⃣ Checking expected values...');
    
    // Based on seed script: 6 courses, 1 TA assigned to each, 4 total TAs
    if (data.summary.totalTAs !== 4) {
      console.warn(`⚠️  Expected 4 TAs, got ${data.summary.totalTAs}`);
    } else {
      console.log('✅ Total TAs count correct');
    }

    if (data.courseData.length !== 6) {
      console.warn(`⚠️  Expected 6 courses, got ${data.courseData.length}`);
    } else {
      console.log('✅ Course count correct');
    }

    // Check that all courses have instructor names (not 'TBD')
    const coursesWithInstructors = data.courseData.filter((c: any) => c.instructor !== 'TBD');
    if (coursesWithInstructors.length === data.courseData.length) {
      console.log('✅ All courses have instructor names');
    } else {
      console.warn(`⚠️  ${data.courseData.length - coursesWithInstructors.length} courses missing instructor names`);
    }

    // 5. Test filtering functionality
    console.log('\n5️⃣ Testing data integrity...');
    
    // Check that all courses have valid status
    const validStatuses = ['Assigned', 'Partially Assigned', 'Unassigned', 'Pending', 'Conflicts'];
    const invalidStatuses = data.courseData.filter((c: any) => !validStatuses.includes(c.courseStatus));
    if (invalidStatuses.length === 0) {
      console.log('✅ All courses have valid status');
    } else {
      console.warn(`⚠️  ${invalidStatuses.length} courses have invalid status`);
    }

    // Check that weekly hours are reasonable
    const unreasonableHours = data.courseData.filter((c: any) => c.weeklyHours < 0 || c.weeklyHours > 200);
    if (unreasonableHours.length === 0) {
      console.log('✅ All weekly hours are reasonable');
    } else {
      console.warn(`⚠️  ${unreasonableHours.length} courses have unreasonable hours`);
    }

    console.log('\n🎉 TA Scheduler workflow test completed successfully!');
    console.log('\n📝 Next steps:');
    console.log('   - Run the frontend to see the dashboard');
    console.log('   - Test the filtering and table functionality');
    console.log('   - Verify the data matches expectations');
    console.log('\n🌐 Dashboard URL: http://localhost:3000/ta-scheduler');

  } catch (error) {
    console.error('❌ Test failed:', error);
    console.log('\n🔧 Troubleshooting tips:');
    console.log('   - Ensure Docker containers are running');
    console.log('   - Check that migrations have been applied');
    console.log('   - Verify environment variables are set correctly');
    console.log('   - Check database connectivity');
    process.exit(1);
  }
}

// Run the test
testTAScheduler(); 