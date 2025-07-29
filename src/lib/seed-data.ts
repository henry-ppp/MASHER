import { hash } from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { createHash, randomBytes } from 'crypto';

// SHA-256 hash function for passwords (matching login system)
function sha256(str: string) {
  return createHash("sha256").update(str).digest("hex");
}

// Test Users Data
export const testUsers = [
  {
    id: uuidv4(),
    ubcEmail: 'admin@ubc.ca',
    username: 'admin',
    legalFirst: 'Admin',
    legalLast: 'User',
    preferredName: 'Admin',
    passwordHash: '',
    phone: '+1-604-555-0100',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
    isVerified: true,
    isDeleted: false,
    roles: ['admin']
  },
  {
    id: uuidv4(),
    ubcEmail: 'sadmin@ubc.ca',
    username: 'sadmin',
    legalFirst: 'Super',
    legalLast: 'Admin',
    preferredName: 'Super Admin',
    passwordHash: '',
    phone: '+1-604-555-0000',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sadmin',
    isVerified: true,
    isDeleted: false,
    roles: ['super_admin']
  },
  {
    id: uuidv4(),
    ubcEmail: 'faculty1@ubc.ca',
    username: 'dr.smith',
    legalFirst: 'Sarah',
    legalLast: 'Smith',
    preferredName: 'Dr. Smith',
    passwordHash: '',
    phone: '+1-604-555-0101',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=faculty1',
    isVerified: true,
    isDeleted: false,
    roles: ['instructor']
  },
  {
    id: uuidv4(),
    ubcEmail: 'faculty2@ubc.ca',
    username: 'dr.johnson',
    legalFirst: 'Michael',
    legalLast: 'Johnson',
    preferredName: 'Dr. Johnson',
    passwordHash: '',
    phone: '+1-604-555-0102',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=faculty2',
    isVerified: true,
    isDeleted: false,
    roles: ['instructor']
  },
  {
    id: uuidv4(),
    ubcEmail: 'faculty3@ubc.ca',
    username: 'dr.wilson',
    legalFirst: 'Emily',
    legalLast: 'Wilson',
    preferredName: 'Dr. Wilson',
    passwordHash: '',
    phone: '+1-604-555-0103',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=faculty3',
    isVerified: true,
    isDeleted: false,
    roles: ['instructor']
  },
  {
    id: uuidv4(),
    ubcEmail: 'ta1@ubc.ca',
    username: 'ta.alice',
    legalFirst: 'Alice',
    legalLast: 'Brown',
    preferredName: 'Alice',
    passwordHash: '',
    phone: '+1-604-555-0104',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ta1',
    isVerified: true,
    isDeleted: false,
    roles: ['grad_student']
  },
  {
    id: uuidv4(),
    ubcEmail: 'ta2@ubc.ca',
    username: 'ta.bob',
    legalFirst: 'Robert',
    legalLast: 'Wilson',
    preferredName: 'Bob',
    passwordHash: '',
    phone: '+1-604-555-0105',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ta2',
    isVerified: true,
    isDeleted: false,
    roles: ['grad_student']
  },
  {
    id: uuidv4(),
    ubcEmail: 'ta3@ubc.ca',
    username: 'ta.carol',
    legalFirst: 'Carol',
    legalLast: 'Davis',
    preferredName: 'Carol',
    passwordHash: '',
    phone: '+1-604-555-0106',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ta3',
    isVerified: true,
    isDeleted: false,
    roles: ['student']
  },
  {
    id: uuidv4(),
    ubcEmail: 'ta4@ubc.ca',
    username: 'ta.david',
    legalFirst: 'David',
    legalLast: 'Miller',
    preferredName: 'David',
    passwordHash: '',
    phone: '+1-604-555-0107',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ta4',
    isVerified: true,
    isDeleted: false,
    roles: ['student']
  },
  {
    id: uuidv4(),
    ubcEmail: 'ta5@ubc.ca',
    username: 'ta.eve',
    legalFirst: 'Eve',
    legalLast: 'Taylor',
    preferredName: 'Eve',
    passwordHash: '',
    phone: '+1-604-555-0108',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ta5',
    isVerified: true,
    isDeleted: false,
    roles: ['grad_student']
  },
  {
    id: uuidv4(),
    ubcEmail: 'student1@ubc.ca',
    username: 'student.frank',
    legalFirst: 'Frank',
    legalLast: 'Anderson',
    preferredName: 'Frank',
    passwordHash: '',
    phone: '+1-604-555-0109',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=student1',
    isVerified: true,
    isDeleted: false,
    roles: ['student']
  },
  {
    id: uuidv4(),
    ubcEmail: 'student2@ubc.ca',
    username: 'student.grace',
    legalFirst: 'Grace',
    legalLast: 'Thomas',
    preferredName: 'Grace',
    passwordHash: '',
    phone: '+1-604-555-0110',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=student2',
    isVerified: true,
    isDeleted: false,
    roles: ['student']
  },
  {
    id: uuidv4(),
    ubcEmail: 'scheduler@ubc.ca',
    username: 'ta.scheduler',
    legalFirst: 'Henry',
    legalLast: 'Clark',
    preferredName: 'Henry',
    passwordHash: '',
    phone: '+1-604-555-0111',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=scheduler',
    isVerified: true,
    isDeleted: false,
    roles: ['ta_scheduler']
  }
];

// Academic Terms Data
export const testTerms = [
  // 2024-25 Session
  {
    id: uuidv4(),
    code: '2024-25-W1',
    name: 'Winter Term 1, 2024-25 Session',
    startDate: new Date('2024-09-02'),
    endDate: new Date('2024-12-19'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2024-25-W2',
    name: 'Winter Term 2, 2024-25 Session',
    startDate: new Date('2025-01-05'),
    endDate: new Date('2025-04-24'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2024-25-S1',
    name: 'Summer Term 1, 2024-25 Session',
    startDate: new Date('2025-05-05'),
    endDate: new Date('2025-06-30'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2024-25-S2',
    name: 'Summer Term 2, 2024-25 Session',
    startDate: new Date('2025-07-02'),
    endDate: new Date('2025-08-29'),
    applicationDeadline: null
  },
  // 2025-26 Session
  {
    id: uuidv4(),
    code: '2025-26-W1',
    name: 'Winter Term 1, 2025-26 Session',
    startDate: new Date('2025-09-01'),
    endDate: new Date('2025-12-18'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2025-26-W2',
    name: 'Winter Term 2, 2025-26 Session',
    startDate: new Date('2026-01-04'),
    endDate: new Date('2026-04-23'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2025-26-S1',
    name: 'Summer Term 1, 2025-26 Session',
    startDate: new Date('2026-05-04'),
    endDate: new Date('2026-06-29'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2025-26-S2',
    name: 'Summer Term 2, 2025-26 Session',
    startDate: new Date('2026-07-01'),
    endDate: new Date('2026-08-28'),
    applicationDeadline: null
  },
  // 2026-27 Session
  {
    id: uuidv4(),
    code: '2026-27-W1',
    name: 'Winter Term 1, 2026-27 Session',
    startDate: new Date('2026-08-31'),
    endDate: new Date('2026-12-17'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2026-27-W2',
    name: 'Winter Term 2, 2026-27 Session',
    startDate: new Date('2027-01-03'),
    endDate: new Date('2027-04-21'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2026-27-S1',
    name: 'Summer Term 1, 2026-27 Session',
    startDate: new Date('2027-05-03'),
    endDate: new Date('2027-06-28'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2026-27-S2',
    name: 'Summer Term 2, 2026-27 Session',
    startDate: new Date('2027-06-30'),
    endDate: new Date('2027-08-27'),
    applicationDeadline: null
  },
  // 2027-28 Session
  {
    id: uuidv4(),
    code: '2027-28-W1',
    name: 'Winter Term 1, 2027-28 Session',
    startDate: new Date('2027-08-29'),
    endDate: new Date('2027-12-15'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2027-28-W2',
    name: 'Winter Term 2, 2027-28 Session',
    startDate: new Date('2028-01-02'),
    endDate: new Date('2028-04-20'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2027-28-S1',
    name: 'Summer Term 1, 2027-28 Session',
    startDate: new Date('2028-05-02'),
    endDate: new Date('2028-06-27'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2027-28-S2',
    name: 'Summer Term 2, 2027-28 Session',
    startDate: new Date('2028-06-28'),
    endDate: new Date('2028-08-25'),
    applicationDeadline: null
  },
  // 2028-29 Session
  {
    id: uuidv4(),
    code: '2028-29-W1',
    name: 'Winter Term 1, 2028-29 Session',
    startDate: new Date('2028-09-03'),
    endDate: new Date('2028-12-20'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2028-29-W2',
    name: 'Winter Term 2, 2028-29 Session',
    startDate: new Date('2029-01-07'),
    endDate: new Date('2029-04-26'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2028-29-S1',
    name: 'Summer Term 1, 2028-29 Session',
    startDate: new Date('2029-05-07'),
    endDate: new Date('2029-07-02'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2028-29-S2',
    name: 'Summer Term 2, 2028-29 Session',
    startDate: new Date('2029-07-03'),
    endDate: new Date('2029-08-30'),
    applicationDeadline: null
  },
  // 2029-30 Session
  {
    id: uuidv4(),
    code: '2029-30-W1',
    name: 'Winter Term 1, 2029-30 Session',
    startDate: new Date('2029-09-02'),
    endDate: new Date('2029-12-19'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2029-30-W2',
    name: 'Winter Term 2, 2029-30 Session',
    startDate: new Date('2030-01-06'),
    endDate: new Date('2030-04-25'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2029-30-S1',
    name: 'Summer Term 1, 2029-30 Session',
    startDate: new Date('2030-05-06'),
    endDate: new Date('2030-07-01'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2029-30-S2',
    name: 'Summer Term 2, 2029-30 Session',
    startDate: new Date('2030-07-02'),
    endDate: new Date('2030-08-29'),
    applicationDeadline: null
  },
  // 2030-31 Session
  {
    id: uuidv4(),
    code: '2030-31-W1',
    name: 'Winter Term 1, 2030-31 Session',
    startDate: new Date('2030-09-01'),
    endDate: new Date('2030-12-18'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2030-31-W2',
    name: 'Winter Term 2, 2030-31 Session',
    startDate: new Date('2031-01-05'),
    endDate: new Date('2031-04-24'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2030-31-S1',
    name: 'Summer Term 1, 2030-31 Session',
    startDate: new Date('2031-05-05'),
    endDate: new Date('2031-06-30'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2030-31-S2',
    name: 'Summer Term 2, 2030-31 Session',
    startDate: new Date('2031-07-01'),
    endDate: new Date('2031-08-28'),
    applicationDeadline: null
  },
  // 2031-32 Session
  {
    id: uuidv4(),
    code: '2031-32-W1',
    name: 'Winter Term 1, 2031-32 Session',
    startDate: new Date('2031-08-31'),
    endDate: new Date('2031-12-17'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2031-32-W2',
    name: 'Winter Term 2, 2031-32 Session',
    startDate: new Date('2032-01-04'),
    endDate: new Date('2032-04-23'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2031-32-S1',
    name: 'Summer Term 1, 2031-32 Session',
    startDate: new Date('2032-05-03'),
    endDate: new Date('2032-06-28'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2031-32-S2',
    name: 'Summer Term 2, 2031-32 Session',
    startDate: new Date('2032-06-29'),
    endDate: new Date('2032-08-26'),
    applicationDeadline: null
  },
  // 2032-33 Session
  {
    id: uuidv4(),
    code: '2032-33-W1',
    name: 'Winter Term 1, 2032-33 Session',
    startDate: new Date('2032-08-30'),
    endDate: new Date('2032-12-16'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2032-33-W2',
    name: 'Winter Term 2, 2032-33 Session',
    startDate: new Date('2033-01-03'),
    endDate: new Date('2033-04-22'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2032-33-S1',
    name: 'Summer Term 1, 2032-33 Session',
    startDate: new Date('2033-05-02'),
    endDate: new Date('2033-06-27'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2032-33-S2',
    name: 'Summer Term 2, 2032-33 Session',
    startDate: new Date('2033-06-28'),
    endDate: new Date('2033-08-25'),
    applicationDeadline: null
  },
  // 2033-34 Session
  {
    id: uuidv4(),
    code: '2033-34-W1',
    name: 'Winter Term 1, 2033-34 Session',
    startDate: new Date('2033-08-29'),
    endDate: new Date('2033-12-15'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2033-34-W2',
    name: 'Winter Term 2, 2033-34 Session',
    startDate: new Date('2034-01-02'),
    endDate: new Date('2034-04-21'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2033-34-S1',
    name: 'Summer Term 1, 2033-34 Session',
    startDate: new Date('2034-05-01'),
    endDate: new Date('2034-06-26'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2033-34-S2',
    name: 'Summer Term 2, 2033-34 Session',
    startDate: new Date('2034-06-27'),
    endDate: new Date('2034-08-24'),
    applicationDeadline: null
  },
  // 2034-35 Session
  {
    id: uuidv4(),
    code: '2034-35-W1',
    name: 'Winter Term 1, 2034-35 Session',
    startDate: new Date('2034-08-28'),
    endDate: new Date('2034-12-14'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2034-35-W2',
    name: 'Winter Term 2, 2034-35 Session',
    startDate: new Date('2035-01-01'),
    endDate: new Date('2035-04-20'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2034-35-S1',
    name: 'Summer Term 1, 2034-35 Session',
    startDate: new Date('2035-04-30'),
    endDate: new Date('2035-06-25'),
    applicationDeadline: null
  },
  {
    id: uuidv4(),
    code: '2034-35-S2',
    name: 'Summer Term 2, 2034-35 Session',
    startDate: new Date('2035-06-26'),
    endDate: new Date('2035-08-23'),
    applicationDeadline: null
  }
];

// Courses Data
export const testCourses = [
  {
    id: uuidv4(),
    courseCode: 'CPSC 110',
    courseName: 'Computation, Programs, and Programming',
    description: 'Fundamental program and computation structures. Introductory programming skills.',
    department: 'Computer Science',
    credits: 4,
    isActive: true
  },
  {
    id: uuidv4(),
    courseCode: 'CPSC 121',
    courseName: 'Models of Computation',
    description: 'Mathematical and logical foundations of computing.',
    department: 'Computer Science',
    credits: 4,
    isActive: true
  },
  {
    id: uuidv4(),
    courseCode: 'CPSC 210',
    courseName: 'Software Construction',
    description: 'Object-oriented design and programming.',
    department: 'Computer Science',
    credits: 4,
    isActive: true
  },
  {
    id: uuidv4(),
    courseCode: 'CPSC 221',
    courseName: 'Basic Algorithms and Data Structures',
    description: 'Design and analysis of basic algorithms and data structures.',
    department: 'Computer Science',
    credits: 4,
    isActive: true
  },
  {
    id: uuidv4(),
    courseCode: 'CPSC 310',
    courseName: 'Introduction to Software Engineering',
    description: 'Software engineering principles and practices.',
    department: 'Computer Science',
    credits: 4,
    isActive: true
  },
  {
    id: uuidv4(),
    courseCode: 'CPSC 320',
    courseName: 'Intermediate Algorithm Design and Analysis',
    description: 'Advanced algorithm design and analysis techniques.',
    department: 'Computer Science',
    credits: 4,
    isActive: true
  },
  {
    id: uuidv4(),
    courseCode: 'MATH 100',
    courseName: 'Differential Calculus with Applications to Physical Sciences and Engineering',
    description: 'Differential calculus with applications.',
    department: 'Mathematics',
    credits: 3,
    isActive: true
  },
  {
    id: uuidv4(),
    courseCode: 'MATH 101',
    courseName: 'Integral Calculus with Applications to Physical Sciences and Engineering',
    description: 'Integral calculus with applications.',
    department: 'Mathematics',
    credits: 3,
    isActive: true
  },
  {
    id: uuidv4(),
    courseCode: 'MATH 200',
    courseName: 'Calculus III',
    description: 'Multivariable calculus and vector calculus.',
    department: 'Mathematics',
    credits: 3,
    isActive: true
  },
  {
    id: uuidv4(),
    courseCode: 'PHYS 101',
    courseName: 'Energy and Waves',
    description: 'Introduction to physics concepts.',
    department: 'Physics',
    credits: 3,
    isActive: true
  },
  {
    id: uuidv4(),
    courseCode: 'PHYS 102',
    courseName: 'Electricity and Magnetism',
    description: 'Electricity, magnetism, and electromagnetic waves.',
    department: 'Physics',
    credits: 3,
    isActive: true
  },
  {
    id: uuidv4(),
    courseCode: 'STAT 200',
    courseName: 'Elementary Statistics for Applications',
    description: 'Basic statistical concepts and methods.',
    department: 'Statistics',
    credits: 3,
    isActive: true
  },
  {
    id: uuidv4(),
    courseCode: 'STAT 251',
    courseName: 'Introduction to Mathematical Statistics',
    description: 'Mathematical foundations of statistics.',
    department: 'Statistics',
    credits: 3,
    isActive: true
  }
];

// Course Offerings Data
export const testOfferings = [
  {
    id: uuidv4(),
    courseId: '', // Will be set dynamically
    termId: '', // Will be set dynamically
    section: '001',
    capacity: 200,
    enrolled: 180,
    isActive: true
  },
  {
    id: uuidv4(),
    courseId: '', // Will be set dynamically
    termId: '', // Will be set dynamically
    section: '002',
    capacity: 200,
    enrolled: 175,
    isActive: true
  },
  {
    id: uuidv4(),
    courseId: '', // Will be set dynamically
    termId: '', // Will be set dynamically
    section: '001',
    capacity: 150,
    enrolled: 120,
    isActive: true
  },
  {
    id: uuidv4(),
    courseId: '', // Will be set dynamically
    termId: '', // Will be set dynamically
    section: '001',
    capacity: 180,
    enrolled: 160,
    isActive: true
  },
  {
    id: uuidv4(),
    courseId: '', // Will be set dynamically
    termId: '', // Will be set dynamically
    section: '001',
    capacity: 120,
    enrolled: 95,
    isActive: true
  },
  {
    id: uuidv4(),
    courseId: '', // Will be set dynamically
    termId: '', // Will be set dynamically
    section: '001',
    capacity: 100,
    enrolled: 85,
    isActive: true
  }
];

// Course Meetings Data
export const testMeetings = [
  {
    id: uuidv4(),
    offeringId: '', // Will be set dynamically
    meetingType: 'lecture',
    dayOfWeek: 'monday',
    startTime: '10:00',
    endTime: '11:00',
    room: 'HENN 201',
    building: 'Hennings Building',
    isActive: true
  },
  {
    id: uuidv4(),
    offeringId: '', // Will be set dynamically
    meetingType: 'tutorial',
    dayOfWeek: 'wednesday',
    startTime: '14:00',
    endTime: '15:00',
    room: 'ICICS 021',
    building: 'ICICS Building',
    isActive: true
  },
  {
    id: uuidv4(),
    offeringId: '', // Will be set dynamically
    meetingType: 'lab',
    dayOfWeek: 'friday',
    startTime: '13:00',
    endTime: '15:00',
    room: 'ICICS 005',
    building: 'ICICS Building',
    isActive: true
  }
];

// TA Requests Data
export const testTARequests = [
  {
    id: uuidv4(),
    offeringId: '', // Will be set dynamically
    requestedBy: '', // Will be set dynamically (faculty ID)
    status: 'submitted',
    numberOfTAs: 3,
    totalHours: 30,
    requiredSkills: ['Java', 'Python', 'Teaching experience'],
    requestedAt: new Date('2024-08-15'),
    isDeleted: false
  },
  {
    id: uuidv4(),
    offeringId: '', // Will be set dynamically
    requestedBy: '', // Will be set dynamically (faculty ID)
    status: 'submitted',
    numberOfTAs: 2,
    totalHours: 20,
    requiredSkills: ['Mathematics', 'Calculus', 'Tutoring experience'],
    requestedAt: new Date('2024-08-20'),
    isDeleted: false
  },
  {
    id: uuidv4(),
    offeringId: '', // Will be set dynamically
    requestedBy: '', // Will be set dynamically (faculty ID)
    status: 'draft',
    numberOfTAs: 1,
    totalHours: 10,
    requiredSkills: ['Physics', 'Lab experience'],
    requestedAt: new Date('2024-08-25'),
    isDeleted: false
  },
  {
    id: uuidv4(),
    offeringId: '', // Will be set dynamically
    requestedBy: '', // Will be set dynamically (faculty ID)
    status: 'submitted',
    numberOfTAs: 2,
    totalHours: 16,
    requiredSkills: ['Statistics', 'R programming'],
    requestedAt: new Date('2024-08-18'),
    isDeleted: false
  }
];

// TA Applications Data
export const testTAApplications = [
  {
    id: uuidv4(),
    applicantId: '', // Will be set dynamically (TA ID)
    // requestId: '', // Will be set dynamically
    cvUrl: 'https://example.com/cv/alice-brown.pdf',
    coverLetter: 'I have strong programming skills and experience with Java. I would love to help students learn.',
    status: 'pending',
    reviewedBy: null,
    reviewedAt: null,
    appliedAt: new Date('2024-08-30')
  },
  {
    id: uuidv4(),
    applicantId: '', // Will be set dynamically (TA ID)
    // requestId: '', // Will be set dynamically
    cvUrl: 'https://example.com/cv/bob-wilson.pdf',
    coverLetter: 'I have a strong mathematics background and experience teaching calculus.',
    status: 'interview',
    reviewedBy: '', // Will be set dynamically
    reviewedAt: new Date('2024-09-01'),
    appliedAt: new Date('2024-08-28')
  },
  {
    id: uuidv4(),
    applicantId: '', // Will be set dynamically (TA ID)
    // requestId: '', // Will be set dynamically
    cvUrl: 'https://example.com/cv/carol-davis.pdf',
    coverLetter: 'I have experience with Python and enjoy helping students understand programming concepts.',
    status: 'offered',
    reviewedBy: '', // Will be set dynamically
    reviewedAt: new Date('2024-09-02'),
    appliedAt: new Date('2024-08-29')
  },
  {
    id: uuidv4(),
    applicantId: '', // Will be set dynamically (TA ID)
    // requestId: '', // Will be set dynamically
    cvUrl: 'https://example.com/cv/david-miller.pdf',
    coverLetter: 'I have a strong background in physics and lab experience.',
    status: 'pending',
    reviewedBy: null,
    reviewedAt: null,
    appliedAt: new Date('2024-08-31')
  },
  {
    id: uuidv4(),
    applicantId: '', // Will be set dynamically (TA ID)
    // requestId: '', // Will be set dynamically
    cvUrl: 'https://example.com/cv/eve-taylor.pdf',
    coverLetter: 'I have experience with statistics and R programming.',
    status: 'interview',
    reviewedBy: '', // Will be set dynamically
    reviewedAt: new Date('2024-09-03'),
    appliedAt: new Date('2024-08-27')
  }
];

// TA Allocations Data
export const testTAAllocations = [
  {
    id: uuidv4(),
    applicationId: '', // Will be set dynamically
    requestId: '', // Will be set dynamically
    assignedHours: 10,
    status: 'accepted',
    assignedBy: '', // Will be set dynamically (scheduler ID)
    conflictChecked: true,
    assignedAt: new Date('2024-09-05'),
    dutyName: 'Lab Supervision', // Example duty
    useCourseMeetingTime: true,
  },
  {
    id: uuidv4(),
    applicationId: '', // Will be set dynamically
    requestId: '', // Will be set dynamically
    assignedHours: 2,
    status: 'accepted',
    assignedBy: '', // Will be set dynamically (scheduler ID)
    conflictChecked: true,
    assignedAt: new Date('2024-09-06'),
    dutyName: 'Marking',
    useCourseMeetingTime: false,
  },
  {
    id: uuidv4(),
    applicationId: '', // Will be set dynamically
    requestId: '', // Will be set dynamically
    assignedHours: 6,
    status: 'pending',
    assignedBy: '', // Will be set dynamically (scheduler ID)
    conflictChecked: false,
    assignedAt: new Date('2024-09-07'),
    dutyName: 'Tutorial Support',
    useCourseMeetingTime: true,
  },
  {
    id: uuidv4(),
    applicationId: '', // Will be set dynamically
    requestId: '', // Will be set dynamically
    assignedHours: 2,
    status: 'accepted',
    assignedBy: '', // Will be set dynamically (scheduler ID)
    conflictChecked: true,
    assignedAt: new Date('2024-09-08'),
    dutyName: 'Office Hours support',
    useCourseMeetingTime: false,
  }
];

// Availability Blocks Data
export const testAvailabilityBlocks = [
  {
    id: uuidv4(),
    // applicationId: '', // Will be set dynamically
    dayOfWeek: 1, // Monday
    startTime: '09:00',
    endTime: '12:00'
  },
  {
    id: uuidv4(),
    // applicationId: '', // Will be set dynamically
    dayOfWeek: 1, // Monday
    startTime: '14:00',
    endTime: '17:00'
  },
  {
    id: uuidv4(),
    // applicationId: '', // Will be set dynamically
    dayOfWeek: 2, // Tuesday
    startTime: '10:00',
    endTime: '15:00'
  },
  {
    id: uuidv4(),
    // applicationId: '', // Will be set dynamically
    dayOfWeek: 3, // Wednesday
    startTime: '13:00',
    endTime: '16:00'
  },
  {
    id: uuidv4(),
    // applicationId: '', // Will be set dynamically
    dayOfWeek: 4, // Thursday
    startTime: '09:00',
    endTime: '11:00'
  },
  {
    id: uuidv4(),
    // applicationId: '', // Will be set dynamically
    dayOfWeek: 4, // Thursday
    startTime: '14:00',
    endTime: '18:00'
  },
  {
    id: uuidv4(),
    // applicationId: '', // Will be set dynamically
    dayOfWeek: 5, // Friday
    startTime: '10:00',
    endTime: '14:00'
  }
];

// Documents Data
export const testDocuments = [
  {
    id: uuidv4(),
    uploadedBy: '', // Will be set dynamically
    relatedEntity: 'ta_application',
    entityId: '', // Will be set dynamically
    fileName: 'alice-brown-cv.pdf',
    mimeType: 'application/pdf',
    fileSize: 245760, // 240KB
    storageUrl: 'https://storage.example.com/documents/alice-brown-cv.pdf',
    version: 1,
    isCurrent: true,
    uploadedAt: new Date('2024-08-30')
  },
  {
    id: uuidv4(),
    uploadedBy: '', // Will be set dynamically
    relatedEntity: 'ta_application',
    entityId: '', // Will be set dynamically
    fileName: 'bob-wilson-cv.pdf',
    mimeType: 'application/pdf',
    fileSize: 307200, // 300KB
    storageUrl: 'https://storage.example.com/documents/bob-wilson-cv.pdf',
    version: 1,
    isCurrent: true,
    uploadedAt: new Date('2024-08-28')
  },
  {
    id: uuidv4(),
    uploadedBy: '', // Will be set dynamically
    relatedEntity: 'course_offering',
    entityId: '', // Will be set dynamically
    fileName: 'cpsc110-syllabus.pdf',
    mimeType: 'application/pdf',
    fileSize: 512000, // 500KB
    storageUrl: 'https://storage.example.com/documents/cpsc110-syllabus.pdf',
    version: 1,
    isCurrent: true,
    uploadedAt: new Date('2024-08-15')
  },
  {
    id: uuidv4(),
    uploadedBy: '', // Will be set dynamically
    relatedEntity: 'course_offering',
    entityId: '', // Will be set dynamically
    fileName: 'math100-syllabus.pdf',
    mimeType: 'application/pdf',
    fileSize: 358400, // 350KB
    storageUrl: 'https://storage.example.com/documents/math100-syllabus.pdf',
    version: 1,
    isCurrent: true,
    uploadedAt: new Date('2024-08-16')
  }
];

// Feedback Data
export const testFeedback = [
  {
    id: uuidv4(),
    allocationId: '', // Will be set dynamically
    filledBy: '', // Will be set dynamically
    rating: 'excellent',
    comments: 'Alice was an excellent TA. She was very helpful and knowledgeable.',
    createdAt: new Date('2024-12-15')
  },
  {
    id: uuidv4(),
    allocationId: '', // Will be set dynamically
    filledBy: '', // Will be set dynamically
    rating: 'very_good',
    comments: 'Bob was very good at explaining complex concepts clearly.',
    createdAt: new Date('2024-12-16')
  },
  {
    id: uuidv4(),
    allocationId: '', // Will be set dynamically
    filledBy: '', // Will be set dynamically
    rating: 'good',
    comments: 'Carol was good at helping students with their assignments.',
    createdAt: new Date('2024-12-17')
  }
];

// Notification Preferences Data
export const testNotificationPreferences = [
  {
    userId: '', // Will be set dynamically
    channel: 'email',
    isEnabled: true
  },
  {
    userId: '', // Will be set dynamically
    channel: 'in_app',
    isEnabled: true
  },
  {
    userId: '', // Will be set dynamically
    channel: 'sms',
    isEnabled: false
  },
  {
    userId: '', // Will be set dynamically
    channel: 'push',
    isEnabled: true
  }
];

// Notifications Data
export const testNotifications = [
  {
    id: uuidv4(),
    recipientId: '', // Will be set dynamically
    channel: 'email',
    title: 'TA Application Received',
    body: 'Your TA application for CPSC 110 has been received and is under review.',
    isRead: false,
    createdAt: new Date('2024-08-30')
  },
  {
    id: uuidv4(),
    recipientId: '', // Will be set dynamically
    channel: 'in_app',
    title: 'TA Assignment Confirmed',
    body: 'You have been assigned as a TA for CPSC 110 with 10 hours per week.',
    isRead: true,
    createdAt: new Date('2024-09-05')
  },
  {
    id: uuidv4(),
    recipientId: '', // Will be set dynamically
    channel: 'email',
    title: 'New TA Request',
    body: 'A new TA request has been submitted for MATH 100. Please review.',
    isRead: false,
    createdAt: new Date('2024-08-20')
  },
  {
    id: uuidv4(),
    recipientId: '', // Will be set dynamically
    channel: 'in_app',
    title: 'Feedback Received',
    body: 'You have received new feedback for your TA work in CPSC 110.',
    isRead: false,
    createdAt: new Date('2024-12-15')
  }
];

// Audit Logs Data
export const testAuditLogs = [
  {
    actorId: '', // Will be set dynamically
    tableName: 'ta_requests',
    rowPk: '', // Will be set dynamically
    action: 'CREATE',
    beforeState: null,
    afterState: { status: 'submitted', numberOfTAs: 3 },
    timestamp: new Date('2024-08-15'),
    actor: 'scheduler@ubc.ca',
    role: 'ta scheduler',
    target: 'ta_request'
  },
  {
    actorId: '', // Will be set dynamically
    tableName: 'ta_applications',
    rowPk: '', // Will be set dynamically
    action: 'CREATE',
    beforeState: null,
    afterState: { status: 'pending' },
    timestamp: new Date('2024-08-30'),
    actor: 'student@ubc.ca',
    role: 'student',
    target: 'ta_application'
  },
  {
    actorId: '', // Will be set dynamically
    tableName: 'ta_allocations',
    rowPk: '', // Will be set dynamically
    action: 'UPDATE',
    beforeState: { status: 'pending' },
    afterState: { status: 'accepted' },
    timestamp: new Date('2024-09-05'),
    actor: 'scheduler@ubc.ca',
    role: 'ta scheduler',
    target: 'ta_allocation'
  },
  {
    actorId: '', // Will be set dynamically
    tableName: 'users',
    rowPk: '', // Will be set dynamically
    action: 'UPDATE',
    beforeState: { isVerified: false },
    afterState: { isVerified: true },
    timestamp: new Date('2024-08-01'),
    actor: 'admin@ubc.ca',
    role: 'admin',
    target: 'user_verification'
  }
];

// Helper function to hash passwords
export async function hashPasswords() {
  const hashedUsers = await Promise.all(
    testUsers.map(async (user) => {
      const salt = randomBytes(16).toString("hex");
      return {
        ...user,
        passwordHash: `${salt}:${sha256(salt + "password123")}`
      };
    })
  );
  return hashedUsers;
}

// Helper function to link related data
export function linkRelatedData(
  users: any[],
  terms: any[],
  courses: any[],
  offerings: any[],
  meetings: any[],
  requests: any[],
  applications: any[],
  allocations: any[],
  availabilityBlocks: any[],
  documents: any[],
  feedback: any[],
  notificationPreferences: any[],
  notifications: any[],
  auditLogs: any[]
) {
  // Link offerings to courses and terms
  const linkedOfferings = offerings.map((offering, index) => ({
    ...offering,
    courseId: courses[index % courses.length].id,
    termId: terms[index % terms.length].id
  }));

  // Link meetings to offerings
  const linkedMeetings = meetings.map((meeting, index) => ({
    ...meeting,
    offeringId: linkedOfferings[index % linkedOfferings.length].id
  }));

  // Link requests to offerings and faculty
  const facultyUsers = users.filter(user => user.roles.includes('instructor'));
  const linkedRequests = requests.map((request, index) => ({
    ...request,
    offeringId: linkedOfferings[index % linkedOfferings.length].id,
    requestedBy: facultyUsers[index % facultyUsers.length].id
  }));

  // Link applications to requests and TAs
  const taUsers = users.filter(user => user.roles.includes('student') || user.roles.includes('grad_student'));
  const linkedApplications = applications.map((application, index) => ({
    ...application,
    // requestId: linkedRequests[index % linkedRequests.length].id, // REMOVE
    applicantId: taUsers[index % taUsers.length].id
  }));

  // Link allocations to applications, requests, and schedulers
  const schedulerUsers = users.filter(user => user.roles.includes('ta_scheduler'));
  const linkedAllocations = allocations.map((allocation, index) => ({
    ...allocation,
    applicationId: linkedApplications[index % linkedApplications.length].id,
    requestId: linkedApplications[index % linkedApplications.length].requestId || linkedRequests[index % linkedRequests.length].id,
    assignedBy: schedulerUsers[index % schedulerUsers.length].id
  }));

  // Link availability blocks to users
  const linkedAvailabilityBlocks = availabilityBlocks.map((block, index) => ({
    ...block,
    // applicationId: users[index % users.length].id // REMOVE
  }));

  // Link documents to users and entities
  const linkedDocuments = documents.map((doc, index) => ({
    ...doc,
    uploadedBy: users[index % users.length].id,
    entityId: linkedApplications[index % linkedApplications.length]?.id || linkedOfferings[index % linkedOfferings.length].id
  }));

  // Link feedback to allocations and users
  const linkedFeedback = feedback.map((fb, index) => ({
    ...fb,
    allocationId: linkedAllocations[index % linkedAllocations.length].id,
    filledBy: facultyUsers[index % facultyUsers.length].id
  }));

  // Link notification preferences to users
  const linkedNotificationPreferences = notificationPreferences.map((pref, index) => ({
    ...pref,
    userId: users[index % users.length].id
  }));

  // Link notifications to users
  const linkedNotifications = notifications.map((notif, index) => ({
    ...notif,
    recipientId: users[index % users.length].id
  }));

  // Link audit logs to users and entities
  const linkedAuditLogs = auditLogs.map((log, index) => ({
    ...log,
    actorId: users[index % users.length].id,
    rowPk: linkedRequests[index % linkedRequests.length]?.id || linkedApplications[index % linkedApplications.length]?.id || users[index % users.length].id
  }));

  return {
    linkedOfferings,
    linkedMeetings,
    linkedRequests,
    linkedApplications,
    linkedAllocations,
    linkedAvailabilityBlocks,
    linkedDocuments,
    linkedFeedback,
    linkedNotificationPreferences,
    linkedNotifications,
    linkedAuditLogs
  };
}
