import { NextResponse } from 'next/server';
import { db } from '@/db';
import { documents } from '@/db/schema/documents';
import { users, courses } from '@/db/schema';
import { taApplications } from '@/db/schema/taFlow';
import { courseOfferings } from '@/db/schema/academic';
import { testDocuments } from '@/lib/seed-data';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

// Only allow in development
function checkEnvironment() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Seed endpoints are not available in production');
  }
}

export async function POST() {
  try {
    checkEnvironment();

    // Get existing data
    const existingUsers = await db.select().from(users);
    const existingApplications = await db.select().from(taApplications);
    const existingOfferings = await db.select().from(courseOfferings);
    const existingCourses = await db.select().from(courses);

    if (existingUsers.length === 0) {
      return NextResponse.json(
        { error: 'No users found. Please seed users first.' },
        { status: 400 }
      );
    }

    // Clear existing documents
    await db.delete(documents);

    // Create sample CSV content for course data documents
    const generateCourseDataCSV = (courseCode: string, term: string, sections: number = 2) => {
      const instructors = ['Dr. Smith', 'Dr. Johnson', 'Dr. Wilson', 'Dr. Brown', 'Dr. Davis'];
      const meetingTimes = ['MWF 10:00-11:00', 'TTh 14:00-15:30', 'MWF 09:00-10:00', 'TTh 13:00-14:30', 'MWF 11:00-12:00'];
      const statuses = ['Assigned', 'Partially Assigned', 'Unassigned'];
      
      let csv = 'Course,Term,Section,Instructor,Meeting times,TAs requested,TAs assigned,TAs with heavy load,Assignments per TA,Course status\n';
      
      for (let i = 1; i <= sections; i++) {
        const section = i.toString().padStart(3, '0');
        const instructor = instructors[Math.floor(Math.random() * instructors.length)];
        const meetingTime = meetingTimes[Math.floor(Math.random() * meetingTimes.length)];
        const tasRequested = Math.floor(Math.random() * 5) + 1;
        const tasAssigned = Math.floor(Math.random() * (tasRequested + 1));
        const heavyLoad = Math.floor(Math.random() * (tasAssigned + 1));
        const assignmentsPerTA = (Math.random() * 2 + 0.5).toFixed(1);
        const status = statuses[Math.floor(Math.random() * statuses.length)];
        
        csv += `${courseCode},${term},${section},${instructor},${meetingTime},${tasRequested},${tasAssigned},${heavyLoad},${assignmentsPerTA},${status}\n`;
      }
      
      return csv;
    };

    // Create uploads directory for course data
    const uploadsDir = path.join(process.cwd(), 'uploads', 'docs');
    const courseDataDir = path.join(process.cwd(), 'uploads', 'docs', 'course-data');
    await mkdir(uploadsDir, { recursive: true });
    await mkdir(courseDataDir, { recursive: true });

    // Generate CSV files for all course data documents
    const courseDataFiles = [
      // CPSC 110
      { name: 'CPSC_110_2022W1.csv', content: generateCourseDataCSV('CPSC 110', '2022W1', 3) },
      { name: 'CPSC_110_2022W2.csv', content: generateCourseDataCSV('CPSC 110', '2022W2', 3) },
      { name: 'CPSC_110_2023W1.csv', content: generateCourseDataCSV('CPSC 110', '2023W1', 4) },
      { name: 'CPSC_110_2023W2.csv', content: generateCourseDataCSV('CPSC 110', '2023W2', 4) },
      { name: 'CPSC_110_2024W1.csv', content: generateCourseDataCSV('CPSC 110', '2024W1', 4) },
      { name: 'CPSC_110_2024W2.csv', content: generateCourseDataCSV('CPSC 110', '2024W2', 4) },
      // CPSC 121
      { name: 'CPSC_121_2023W1.csv', content: generateCourseDataCSV('CPSC 121', '2023W1', 2) },
      { name: 'CPSC_121_2023W2.csv', content: generateCourseDataCSV('CPSC 121', '2023W2', 2) },
      { name: 'CPSC_121_2024W1.csv', content: generateCourseDataCSV('CPSC 121', '2024W1', 3) },
      // CPSC 210
      { name: 'CPSC_210_2023S.csv', content: generateCourseDataCSV('CPSC 210', '2023S', 2) },
      { name: 'CPSC_210_2024W1.csv', content: generateCourseDataCSV('CPSC 210', '2024W1', 3) },
      // CPSC 221
      { name: 'CPSC_221_2023W2.csv', content: generateCourseDataCSV('CPSC 221', '2023W2', 2) },
      { name: 'CPSC_221_2024W1.csv', content: generateCourseDataCSV('CPSC 221', '2024W1', 3) },
      // CPSC 310
      { name: 'CPSC_310_2023W1.csv', content: generateCourseDataCSV('CPSC 310', '2023W1', 2) },
      { name: 'CPSC_310_2024W1.csv', content: generateCourseDataCSV('CPSC 310', '2024W1', 2) },
      // CPSC 320
      { name: 'CPSC_320_2023W2.csv', content: generateCourseDataCSV('CPSC 320', '2023W2', 2) },
      { name: 'CPSC_320_2024W2.csv', content: generateCourseDataCSV('CPSC 320', '2024W2', 2) },
      // MATH 100
      { name: 'MATH_100_2022W1.csv', content: generateCourseDataCSV('MATH 100', '2022W1', 4) },
      { name: 'MATH_100_2022W2.csv', content: generateCourseDataCSV('MATH 100', '2022W2', 4) },
      { name: 'MATH_100_2023W1.csv', content: generateCourseDataCSV('MATH 100', '2023W1', 5) },
      { name: 'MATH_100_2023W2.csv', content: generateCourseDataCSV('MATH 100', '2023W2', 5) },
      { name: 'MATH_100_2024W1.csv', content: generateCourseDataCSV('MATH 100', '2024W1', 5) },
      // MATH 101
      { name: 'MATH_101_2023W2.csv', content: generateCourseDataCSV('MATH 101', '2023W2', 3) },
      { name: 'MATH_101_2024W1.csv', content: generateCourseDataCSV('MATH 101', '2024W1', 3) },
      // MATH 200
      { name: 'MATH_200_2023W1.csv', content: generateCourseDataCSV('MATH 200', '2023W1', 2) },
      { name: 'MATH_200_2024W1.csv', content: generateCourseDataCSV('MATH 200', '2024W1', 2) },
      // PHYS 101
      { name: 'PHYS_101_2023W1.csv', content: generateCourseDataCSV('PHYS 101', '2023W1', 3) },
      { name: 'PHYS_101_2024W1.csv', content: generateCourseDataCSV('PHYS 101', '2024W1', 3) },
      // PHYS 102
      { name: 'PHYS_102_2023W2.csv', content: generateCourseDataCSV('PHYS 102', '2023W2', 2) },
      { name: 'PHYS_102_2024W2.csv', content: generateCourseDataCSV('PHYS 102', '2024W2', 2) },
      // STAT 200
      { name: 'STAT_200_2023S.csv', content: generateCourseDataCSV('STAT 200', '2023S', 2) },
      { name: 'STAT_200_2024W1.csv', content: generateCourseDataCSV('STAT 200', '2024W1', 3) },
      // STAT 251
      { name: 'STAT_251_2023W2.csv', content: generateCourseDataCSV('STAT 251', '2023W2', 2) },
      { name: 'STAT_251_2024W2.csv', content: generateCourseDataCSV('STAT 251', '2024W2', 2) }
    ];

    for (const file of courseDataFiles) {
      const filePath = path.join(courseDataDir, file.name);
      await writeFile(filePath, file.content);
    }

    // Link and insert documents
    const linkedDocuments = testDocuments.map((doc, index) => {
      let entityId = '';
      
      if (doc.relatedEntity === 'ta_application') {
        entityId = existingApplications[index % existingApplications.length]?.id || '';
      } else if (doc.relatedEntity === 'course_offering') {
        entityId = existingOfferings[index % existingOfferings.length]?.id || '';
      } else if (doc.relatedEntity === 'course_data') {
        // For course data, extract course code from filename and find matching course
        const fileName = doc.fileName;
        const courseCodeMatch = fileName.match(/^([A-Z]+_\d+)_/);
        if (courseCodeMatch) {
          const courseCode = courseCodeMatch[1].replace('_', ' ');
          const matchingCourse = existingCourses.find(course => `${course.subject} ${course.number}` === courseCode);
          entityId = matchingCourse?.id || existingCourses[0]?.id || '';
        } else {
          entityId = existingCourses[0]?.id || '';
        }
      }

      return {
        ...doc,
        uploadedBy: existingUsers[index % existingUsers.length].id,
        entityId: entityId
      };
    });

    const insertedDocuments = await db.insert(documents).values(linkedDocuments).returning();

    return NextResponse.json({
      message: `Successfully seeded ${insertedDocuments.length} documents`,
      count: insertedDocuments.length
    });
  } catch (error) {
    console.error('Error seeding documents:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to seed documents' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    checkEnvironment();

    // Get all documents
    const allDocuments = await db.select().from(documents);

    return NextResponse.json({
      documents: allDocuments,
      count: allDocuments.length
    });
  } catch (error) {
    console.error('Error fetching documents:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch documents' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    checkEnvironment();

    // Delete documents
    await db.delete(documents);

    return NextResponse.json({
      message: 'All documents deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting documents:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete documents' },
      { status: 500 }
    );
  }
}