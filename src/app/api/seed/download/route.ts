import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/index";
import { users, terms, courses, courseOfferings, courseMeetings, taRequests, taApplications, taAllocations, instructors, termSchedulers, roles } from "@/db/schema";
import { createHash, randomBytes } from "crypto";
import { eq } from "drizzle-orm";

// Hash function for password (matching the login system)
function sha256(str: string) {
  return createHash("sha256").update(str).digest("hex");
}

export async function POST(request: NextRequest) {
  try {
    // Check if data already exists
    const existingUsers = await db.select().from(users).limit(1);
    if (existingUsers.length > 0) {
      return NextResponse.json(
        { error: "Database already contains data. Please clear it first." },
        { status: 400 }
      );
    }

    // Create test users with SHA-256 password hashes (matching login system)
    const testUsers = [
      {
        ubcEmail: "admin@ubc.ca",
        username: "admin",
        legalFirst: "Admin",
        legalLast: "User",
        preferredName: "Admin",
        passwordHash: (() => {
          const salt = randomBytes(16).toString("hex");
          const hash = sha256(salt + "password123");
          console.log(`Admin password hash: ${salt}:${hash}`);
          return `${salt}:${hash}`;
        })(),
        phone: "604-555-0001",
        isVerified: true,
      },
      {
        ubcEmail: "instructor1@ubc.ca",
        username: "instructor1",
        legalFirst: "John",
        legalLast: "Smith",
        preferredName: "John",
        passwordHash: (() => {
          const salt = randomBytes(16).toString("hex");
          return `${salt}:${sha256(salt + "password123")}`;
        })(),
        phone: "604-555-0002",
        isVerified: true,
      },
      {
        ubcEmail: "instructor2@ubc.ca",
        username: "instructor2",
        legalFirst: "Sarah",
        legalLast: "Johnson",
        preferredName: "Sarah",
        passwordHash: (() => {
          const salt = randomBytes(16).toString("hex");
          return `${salt}:${sha256(salt + "password123")}`;
        })(),
        phone: "604-555-0003",
        isVerified: true,
      },
      {
        ubcEmail: "ta1@ubc.ca",
        username: "ta1",
        legalFirst: "Michael",
        legalLast: "Brown",
        preferredName: "Mike",
        passwordHash: (() => {
          const salt = randomBytes(16).toString("hex");
          return `${salt}:${sha256(salt + "password123")}`;
        })(),
        phone: "604-555-0004",
        isVerified: true,
      },
      {
        ubcEmail: "ta2@ubc.ca",
        username: "ta2",
        legalFirst: "Emily",
        legalLast: "Davis",
        preferredName: "Emily",
        passwordHash: (() => {
          const salt = randomBytes(16).toString("hex");
          return `${salt}:${sha256(salt + "password123")}`;
        })(),
        phone: "604-555-0005",
        isVerified: true,
      },
      {
        ubcEmail: "student1@ubc.ca",
        username: "student1",
        legalFirst: "Alex",
        legalLast: "Wilson",
        preferredName: "Alex",
        passwordHash: (() => {
          const salt = randomBytes(16).toString("hex");
          return `${salt}:${sha256(salt + "password123")}`;
        })(),
        phone: "604-555-0006",
        isVerified: true,
      },
      {
        ubcEmail: "scheduler@ubc.ca",
        username: "scheduler",
        legalFirst: "David",
        legalLast: "Miller",
        preferredName: "David",
        passwordHash: (() => {
          const salt = randomBytes(16).toString("hex");
          return `${salt}:${sha256(salt + "password123")}`;
        })(),
        phone: "604-555-0007",
        isVerified: true,
      },
    ];

    const createdUsers = await db.insert(users).values(testUsers).returning();
    console.log('Created users:', createdUsers.map(u => ({ id: u.id, email: u.ubcEmail })));

    // Create user roles
    const rolesToInsert = [
      { userId: createdUsers[0].id, role: 'admin' as const },           // admin
      { userId: createdUsers[1].id, role: 'instructor' as const },      // instructor1
      { userId: createdUsers[2].id, role: 'instructor' as const },      // instructor2
      { userId: createdUsers[3].id, role: 'ta' as const },              // ta1
      { userId: createdUsers[4].id, role: 'ta' as const },              // ta2
      { userId: createdUsers[5].id, role: 'student' as const },         // student1
      { userId: createdUsers[6].id, role: 'ta_scheduler' as const },    // scheduler
    ];

    try {
      await db.insert(roles).values(rolesToInsert);
      console.log('Successfully created roles for all users');
    } catch (error) {
      console.error('Error creating roles:', error);
      throw error;
    }

    // Create academic terms
    const testTerms = [
      {
        code: "2024W1",
        name: "Winter 2024",
        startDate: new Date("2024-01-01"),
        endDate: new Date("2024-04-30"),
        applicationDeadline: null
      },
      {
        code: "2024S1",
        name: "Summer 2024",
        startDate: new Date("2024-05-01"),
        endDate: new Date("2024-08-31"),
        applicationDeadline: null
      },
      {
        code: "2024W2",
        name: "Winter 2025",
        startDate: new Date("2025-01-01"),
        endDate: new Date("2025-04-30"),
        applicationDeadline: null
      },
    ];

    const createdTerms = await db.insert(terms).values(testTerms).returning();

    // Create courses
    const testCourses = [
      { subject: "COSC", number: "322", title: "Software Engineering", description: "Software development methodologies and practices" },
      { subject: "COSC", number: "304", title: "Database Systems", description: "Database design and management" },
      { subject: "COSC", number: "310", title: "Algorithms", description: "Algorithm design and analysis" },
      { subject: "COSC", number: "121", title: "Programming I", description: "Introduction to programming" },
      { subject: "COSC", number: "221", title: "Programming II", description: "Advanced programming concepts" },
      { subject: "MATH", number: "200", title: "Calculus", description: "Differential and integral calculus" },
      { subject: "MATH", number: "221", title: "Linear Algebra", description: "Linear algebra and applications" },
      { subject: "STAT", number: "200", title: "Statistics", description: "Introduction to statistics" },
      { subject: "STAT", number: "302", title: "Probability", description: "Probability theory" },
      { subject: "PHYS", number: "101", title: "Physics I", description: "Mechanics and thermodynamics" },
      { subject: "CHEM", number: "111", title: "Chemistry I", description: "General chemistry" },
      { subject: "BIOL", number: "112", title: "Biology I", description: "Cell biology and genetics" },
      { subject: "ENGL", number: "110", title: "Academic Writing", description: "Academic writing and research" },
      { subject: "ECON", number: "101", title: "Microeconomics", description: "Principles of microeconomics" },
      { subject: "PSYC", number: "101", title: "Psychology", description: "Introduction to psychology" },
    ];

    const createdCourses = await db.insert(courses).values(testCourses).returning();

    // Create course offerings
    const testOfferings = [];
    for (const term of createdTerms) {
      for (const course of createdCourses.slice(0, 5)) { // 5 courses per term
        testOfferings.push({
          courseId: course.id,
          termId: term.id,
          section: "001",
          seats: 30,
          status: "open",
          startDate: term.startDate,
          endDate: term.endDate,
        });
      }
    }

    const createdOfferings = await db.insert(courseOfferings).values(testOfferings).returning();

    // Create course meetings
    const testMeetings = [];
    for (const offering of createdOfferings) {
      testMeetings.push({
        offeringId: offering.id,
        dayOfWeek: 1, // Monday
        startTime: "09:00:00",
        endTime: "10:30:00",
      });
      testMeetings.push({
        offeringId: offering.id,
        dayOfWeek: 3, // Wednesday
        startTime: "14:00:00",
        endTime: "15:30:00",
      });
    }

    await db.insert(courseMeetings).values(testMeetings);

    // Create instructors
    const testInstructors = [];
    for (let i = 0; i < Math.min(createdOfferings.length, 3); i++) {
      testInstructors.push({
        userId: createdUsers[1].id, // instructor1
        courseOfferingId: createdOfferings[i].id,
        name: "John Smith",
      });
    }
    for (let i = 3; i < Math.min(createdOfferings.length, 6); i++) {
      testInstructors.push({
        userId: createdUsers[2].id, // instructor2
        courseOfferingId: createdOfferings[i].id,
        name: "Sarah Johnson",
      });
    }

    await db.insert(instructors).values(testInstructors);

    // Create term schedulers
    const testSchedulers = createdTerms.map(term => ({
      termId: term.id,
      userId: createdUsers[6].id, // scheduler
    }));

    await db.insert(termSchedulers).values(testSchedulers);

    // Create TA requests
    const testRequests = [];
    for (let i = 0; i < Math.min(createdOfferings.length, 5); i++) {
      testRequests.push({
        offeringId: createdOfferings[i].id,
        requestedBy: createdUsers[1].id, // instructor1
        status: "submitted",
        numberOfTAs: 2,
        totalHours: 80,
        requiredSkills: ["Programming", "Teaching"],
      });
    }

    const createdRequests = await db.insert(taRequests).values(testRequests).returning();

    // Create TA applications
    const testApplications = [];
    for (const request of createdRequests) {
      testApplications.push({
        applicantId: createdUsers[3].id, // ta1
        requestId: request.id,
        cvUrl: "https://example.com/cv1.pdf",
        coverLetter: "I am excited to apply for this TA position...",
        status: "pending",
      });
      testApplications.push({
        applicantId: createdUsers[4].id, // ta2
        requestId: request.id,
        cvUrl: "https://example.com/cv2.pdf",
        coverLetter: "I have experience in teaching and programming...",
        status: "interview",
      });
    }

    const createdApplications = await db.insert(taApplications).values(testApplications).returning();

    // Create TA allocations
    const testAllocations = [];
    for (let i = 0; i < Math.min(createdApplications.length, 3); i++) {
      testAllocations.push({
        applicationId: createdApplications[i].id,
        assignedHours: 40,
        status: "accepted",
        assignedBy: createdUsers[6].id, // scheduler
        conflictChecked: true,
      });
    }

    await db.insert(taAllocations).values(testAllocations);

    // Get statistics
    const userCount = await db.select().from(users);
    const termCount = await db.select().from(terms);
    const courseCount = await db.select().from(courses);
    const offeringCount = await db.select().from(courseOfferings);
    const meetingCount = await db.select().from(courseMeetings);
    const requestCount = await db.select().from(taRequests);
    const applicationCount = await db.select().from(taApplications);
    const allocationCount = await db.select().from(taAllocations);

    // Test: Verify admin user can be found and password is correct
    const adminUser = await db.query.users.findFirst({
      where: eq(users.ubcEmail, "admin@ubc.ca")
    });
    
    if (adminUser) {
      console.log('Admin user found:', { 
        id: adminUser.id, 
        email: adminUser.ubcEmail,
        isVerified: adminUser.isVerified,
        passwordHashLength: adminUser.passwordHash?.length 
      });
      
      // Test password verification
      const [salt, storedHash] = adminUser.passwordHash.split(':');
      const testPasswordHash = sha256(salt + "password123");
      console.log('Password verification test:', {
        salt: salt?.substring(0, 8) + '...',
        storedHash: storedHash?.substring(0, 8) + '...',
        testHash: testPasswordHash?.substring(0, 8) + '...',
        matches: testPasswordHash === storedHash
      });
    } else {
      console.log('Admin user NOT found in database');
    }

    return NextResponse.json({
      message: "Database seeded successfully!",
      data: {
        users: userCount.length,
        terms: termCount.length,
        courses: courseCount.length,
        offerings: offeringCount.length,
        meetings: meetingCount.length,
        requests: requestCount.length,
        applications: applicationCount.length,
        allocations: allocationCount.length,
      },
    });
  } catch (error) {
    console.error("Error seeding database:", error);
    return NextResponse.json(
      { error: "Failed to seed database" },
      { status: 500 }
    );
  }
}