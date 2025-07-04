import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { courses, courseOfferings, terms, instructors, users } from '@/db/schema';
import { eq, and, desc } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const subject = searchParams.get('subject');

    // Get all courses
    const allCourses = await db.select().from(courses);
    
    // Get all course offerings
    const allOfferings = await db
      .select()
      .from(courseOfferings)
      .where(eq(courseOfferings.isDeleted, false));

    // Get all terms
    const allTerms = await db.select().from(terms);

    // Get all instructors
    const allInstructors = await db.select().from(instructors);

    // Get all users
    const allUsers = await db.select().from(users);

    // Filter courses by subject if specified
    let filteredCourses = allCourses;
    if (subject) {
      filteredCourses = allCourses.filter(course => course.subject === subject.toUpperCase());
    }

    // Build the response
    const coursesData = filteredCourses.map(course => {
      // Find offerings for this course
      const courseOfferings = allOfferings.filter(offering => offering.courseId === course.id);
      
      // Process each offering
      const processedOfferings = courseOfferings.map(offering => {
        // Find term for this offering
        const term = allTerms.find(t => t.id === offering.termId);
        
        // Find instructors for this offering
        const offeringInstructors = allInstructors.filter(instructor => 
          instructor.courseOfferingId === offering.id
        );
        
        // Process instructors
        const processedInstructors = offeringInstructors.map(instructor => {
          const user = allUsers.find(u => u.id === instructor.userId);
          return {
            id: instructor.id,
            name: instructor.name,
            user: user ? {
              id: user.id,
              email: user.ubcEmail,
              firstName: user.legalFirst,
              lastName: user.legalLast
            } : null
          };
        });

        return {
          id: offering.id,
          section: offering.section,
          seats: offering.seats,
          status: offering.status,
          startDate: offering.startDate,
          endDate: offering.endDate,
          term: term ? {
            id: term.id,
            code: term.code,
            name: term.name,
            startDate: term.startDate,
            endDate: term.endDate
          } : null,
          instructors: processedInstructors
        };
      });

      // Calculate totals
      const totalSeats = processedOfferings.reduce((sum, offering) => sum + (offering.seats || 0), 0);
      const totalEnrolled = processedOfferings.reduce((sum, offering) => sum + Math.floor((offering.seats || 0) * 0.8), 0); // Mock 80% enrollment
      
      // Determine difficulty based on course number
      let difficulty = 'Beginner';
      if (parseInt(course.number) >= 300) {
        difficulty = 'Advanced';
      } else if (parseInt(course.number) >= 200) {
        difficulty = 'Intermediate';
      }

      // Determine category based on subject and number
      let category = 'General';
      if (course.subject === 'CPSC') {
        if (parseInt(course.number) <= 200) category = 'Programming';
        else if (parseInt(course.number) <= 400) category = 'Software Engineering';
        else category = 'Advanced Computing';
      } else if (course.subject === 'MATH') {
        if (parseInt(course.number) <= 200) category = 'Calculus';
        else if (parseInt(course.number) <= 300) category = 'Algebra';
        else category = 'Analysis';
      } else if (course.subject === 'PHYS') {
        if (parseInt(course.number) <= 200) category = 'Mechanics';
        else if (parseInt(course.number) <= 300) category = 'Electromagnetism';
        else category = 'Quantum';
      } else if (course.subject === 'STAT') {
        if (parseInt(course.number) <= 200) category = 'Descriptive';
        else if (parseInt(course.number) <= 300) category = 'Inferential';
        else category = 'Machine Learning';
      }

      // Get skills for this course
      const skills = getSkillsForCourse(course.subject, course.number, category);

      return {
        id: course.id,
        subject: course.subject,
        number: course.number,
        title: course.title,
        description: course.description,
        difficulty,
        category,
        credits: parseInt(course.number) >= 400 ? 4 : 3,
        skills,
        offerings: processedOfferings,
        totalSeats,
        totalEnrolled,
        availableSeats: totalSeats - totalEnrolled
      };
    });

    return NextResponse.json(coursesData);
  } catch (error) {
    console.error('Error fetching courses:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

function getSkillsForCourse(subject: string, number: string, category: string): string[] {
  const skillMap: Record<string, Record<string, string[]>> = {
    'CPSC': {
      'Programming': ['Python', 'Algorithms', 'Problem Solving', 'Logic'],
      'Software Engineering': ['Java', 'Data Structures', 'Software Design', 'Testing'],
      'Advanced Computing': ['Database Systems', 'Networks', 'Security', 'Distributed Systems']
    },
    'MATH': {
      'Calculus': ['Limits', 'Derivatives', 'Integration', 'Applications'],
      'Algebra': ['Vectors', 'Matrices', 'Linear Transformations', 'Eigenvalues'],
      'Analysis': ['Proofs', 'Sequences', 'Series', 'Continuity']
    },
    'PHYS': {
      'Mechanics': ['Kinematics', 'Dynamics', 'Energy', 'Momentum'],
      'Electromagnetism': ['Electric Fields', 'Magnetic Fields', 'Maxwell\'s Equations'],
      'Quantum': ['Wave Functions', 'Schrödinger Equation', 'Quantum States']
    },
    'STAT': {
      'Descriptive': ['Data Analysis', 'Probability', 'Visualization', 'Hypothesis Testing'],
      'Inferential': ['Confidence Intervals', 'Hypothesis Testing', 'P-values'],
      'Machine Learning': ['Supervised Learning', 'Unsupervised Learning', 'Classification']
    }
  };

  return skillMap[subject]?.[category] || ['Problem Solving', 'Critical Thinking', 'Analysis'];
}

export async function POST(request: Request) {
  try {
    const { courses } = await request.json();
    
    // Add your filter logic here
    // For example, query the database with the selected courses
    
    return NextResponse.json({ success: true, filteredCourses: courses });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to apply filters' },
      { status: 500 }
    );
  }
} 