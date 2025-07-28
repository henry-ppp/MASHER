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
  // 2025 Terms
  {
    id: uuidv4(),
    code: '2025W1',
    name: 'Winter Term 1, 2025',
    startDate: new Date('2025-09-02'),
    endDate: new Date('2025-12-19')
  },
  {
    id: uuidv4(),
    code: '2025W2',
    name: 'Winter Term 2, 2025',
    startDate: new Date('2026-01-05'),
    endDate: new Date('2026-04-24')
  },
  {
    id: uuidv4(),
    code: '2025S1',
    name: 'Summer Term 1, 2025',
    startDate: new Date('2025-05-05'),
    endDate: new Date('2025-06-30')
  },
  {
    id: uuidv4(),
    code: '2025S2',
    name: 'Summer Term 2, 2025',
    startDate: new Date('2025-07-02'),
    endDate: new Date('2025-08-29')
  },
  // 2026 Terms
  {
    id: uuidv4(),
    code: '2026W1',
    name: 'Winter Term 1, 2026',
    startDate: new Date('2026-09-01'),
    endDate: new Date('2026-12-18')
  },
  {
    id: uuidv4(),
    code: '2026W2',
    name: 'Winter Term 2, 2026',
    startDate: new Date('2027-01-04'),
    endDate: new Date('2027-04-23')
  },
  {
    id: uuidv4(),
    code: '2026S1',
    name: 'Summer Term 1, 2026',
    startDate: new Date('2026-05-04'),
    endDate: new Date('2026-06-29')
  },
  {
    id: uuidv4(),
    code: '2026S2',
    name: 'Summer Term 2, 2026',
    startDate: new Date('2026-07-01'),
    endDate: new Date('2026-08-28')
  },
  // 2027 Terms
  {
    id: uuidv4(),
    code: '2027W1',
    name: 'Winter Term 1, 2027',
    startDate: new Date('2027-08-31'),
    endDate: new Date('2027-12-17')
  },
  {
    id: uuidv4(),
    code: '2027W2',
    name: 'Winter Term 2, 2027',
    startDate: new Date('2028-01-03'),
    endDate: new Date('2028-04-21')
  },
  {
    id: uuidv4(),
    code: '2027S1',
    name: 'Summer Term 1, 2027',
    startDate: new Date('2027-05-03'),
    endDate: new Date('2027-06-28')
  },
  {
    id: uuidv4(),
    code: '2027S2',
    name: 'Summer Term 2, 2027',
    startDate: new Date('2027-06-30'),
    endDate: new Date('2027-08-27')
  },
  // 2028 Terms
  {
    id: uuidv4(),
    code: '2028W1',
    name: 'Winter Term 1, 2028',
    startDate: new Date('2028-08-29'),
    endDate: new Date('2028-12-15')
  },
  {
    id: uuidv4(),
    code: '2028W2',
    name: 'Winter Term 2, 2028',
    startDate: new Date('2029-01-02'),
    endDate: new Date('2029-04-20')
  },
  {
    id: uuidv4(),
    code: '2028S1',
    name: 'Summer Term 1, 2028',
    startDate: new Date('2028-05-02'),
    endDate: new Date('2028-06-27')
  },
  {
    id: uuidv4(),
    code: '2028S2',
    name: 'Summer Term 2, 2028',
    startDate: new Date('2028-06-28'),
    endDate: new Date('2028-08-25')
  },
  // 2029 Terms
  {
    id: uuidv4(),
    code: '2029W1',
    name: 'Winter Term 1, 2029',
    startDate: new Date('2029-08-28'),
    endDate: new Date('2029-12-14')
  },
  {
    id: uuidv4(),
    code: '2029W2',
    name: 'Winter Term 2, 2029',
    startDate: new Date('2030-01-01'),
    endDate: new Date('2030-04-19')
  },
  {
    id: uuidv4(),
    code: '2029S1',
    name: 'Summer Term 1, 2029',
    startDate: new Date('2029-05-01'),
    endDate: new Date('2029-06-26')
  },
  {
    id: uuidv4(),
    code: '2029S2',
    name: 'Summer Term 2, 2029',
    startDate: new Date('2029-06-27'),
    endDate: new Date('2029-08-24')
  },
  // 2030 Terms
  {
    id: uuidv4(),
    code: '2030W1',
    name: 'Winter Term 1, 2030',
    startDate: new Date('2030-08-27'),
    endDate: new Date('2030-12-13')
  },
  {
    id: uuidv4(),
    code: '2030W2',
    name: 'Winter Term 2, 2030',
    startDate: new Date('2031-01-01'),
    endDate: new Date('2031-04-18')
  },
  {
    id: uuidv4(),
    code: '2030S1',
    name: 'Summer Term 1, 2030',
    startDate: new Date('2030-04-30'),
    endDate: new Date('2030-06-25')
  },
  {
    id: uuidv4(),
    code: '2030S2',
    name: 'Summer Term 2, 2030',
    startDate: new Date('2030-06-26'),
    endDate: new Date('2030-08-23')
  },
  // 2031 Terms
  {
    id: uuidv4(),
    code: '2031W1',
    name: 'Winter Term 1, 2031',
    startDate: new Date('2031-08-26'),
    endDate: new Date('2031-12-12')
  },
  {
    id: uuidv4(),
    code: '2031W2',
    name: 'Winter Term 2, 2031',
    startDate: new Date('2032-01-01'),
    endDate: new Date('2032-04-16')
  },
  {
    id: uuidv4(),
    code: '2031S1',
    name: 'Summer Term 1, 2031',
    startDate: new Date('2031-04-29'),
    endDate: new Date('2031-06-24')
  },
  {
    id: uuidv4(),
    code: '2031S2',
    name: 'Summer Term 2, 2031',
    startDate: new Date('2031-06-25'),
    endDate: new Date('2031-08-22')
  },
  // 2032 Terms
  {
    id: uuidv4(),
    code: '2032W1',
    name: 'Winter Term 1, 2032',
    startDate: new Date('2032-08-24'),
    endDate: new Date('2032-12-10')
  },
  {
    id: uuidv4(),
    code: '2032W2',
    name: 'Winter Term 2, 2032',
    startDate: new Date('2033-01-01'),
    endDate: new Date('2033-04-15')
  },
  {
    id: uuidv4(),
    code: '2032S1',
    name: 'Summer Term 1, 2032',
    startDate: new Date('2032-04-28'),
    endDate: new Date('2032-06-23')
  },
  {
    id: uuidv4(),
    code: '2032S2',
    name: 'Summer Term 2, 2032',
    startDate: new Date('2032-06-24'),
    endDate: new Date('2032-08-21')
  },
  // 2033 Terms
  {
    id: uuidv4(),
    code: '2033W1',
    name: 'Winter Term 1, 2033',
    startDate: new Date('2033-08-23'),
    endDate: new Date('2033-12-09')
  },
  {
    id: uuidv4(),
    code: '2033W2',
    name: 'Winter Term 2, 2033',
    startDate: new Date('2034-01-01'),
    endDate: new Date('2034-04-14')
  },
  {
    id: uuidv4(),
    code: '2033S1',
    name: 'Summer Term 1, 2033',
    startDate: new Date('2033-04-27'),
    endDate: new Date('2033-06-22')
  },
  {
    id: uuidv4(),
    code: '2033S2',
    name: 'Summer Term 2, 2033',
    startDate: new Date('2033-06-23'),
    endDate: new Date('2033-08-20')
  },
  // 2034 Terms
  {
    id: uuidv4(),
    code: '2034W1',
    name: 'Winter Term 1, 2034',
    startDate: new Date('2034-08-22'),
    endDate: new Date('2034-12-08')
  },
  {
    id: uuidv4(),
    code: '2034W2',
    name: 'Winter Term 2, 2034',
    startDate: new Date('2035-01-01'),
    endDate: new Date('2035-04-13')
  },
  {
    id: uuidv4(),
    code: '2034S1',
    name: 'Summer Term 1, 2034',
    startDate: new Date('2034-04-26'),
    endDate: new Date('2034-06-21')
  },
  {
    id: uuidv4(),
    code: '2034S2',
    name: 'Summer Term 2, 2034',
    startDate: new Date('2034-06-22'),
    endDate: new Date('2034-08-19')
  },
  // 2035 Terms
  {
    id: uuidv4(),
    code: '2035W1',
    name: 'Winter Term 1, 2035',
    startDate: new Date('2035-08-21'),
    endDate: new Date('2035-12-07')
  },
  {
    id: uuidv4(),
    code: '2035W2',
    name: 'Winter Term 2, 2035',
    startDate: new Date('2036-01-01'),
    endDate: new Date('2036-04-12')
  },
  {
    id: uuidv4(),
    code: '2035S1',
    name: 'Summer Term 1, 2035',
    startDate: new Date('2035-04-25'),
    endDate: new Date('2035-06-20')
  },
  {
    id: uuidv4(),
    code: '2035S2',
    name: 'Summer Term 2, 2035',
    startDate: new Date('2035-06-21'),
    endDate: new Date('2035-08-18')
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
    applicantId: '', // Will be set dynamically (TA ID) - Alice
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
    applicantId: '', // Will be set dynamically (TA ID) - Bob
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
    applicantId: '', // Will be set dynamically (TA ID) - Carol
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
    applicantId: '', // Will be set dynamically (TA ID) - David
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
    applicantId: '', // Will be set dynamically (TA ID) - Eve
    // requestId: '', // Will be set dynamically
    cvUrl: 'https://example.com/cv/eve-taylor.pdf',
    coverLetter: 'I have experience with statistics and R programming.',
    status: 'interview',
    reviewedBy: '', // Will be set dynamically
    reviewedAt: new Date('2024-09-03'),
    appliedAt: new Date('2024-08-27')
  }
];

// Application Data - One-to-one relationship with taApplications
export const testApplicationData = [
  {
    id: uuidv4(),
    taApplicationId: '', // Will be set dynamically - Alice's application
    termId: '', // Will be set dynamically
    
    // Basic Information (only what's not in users table)
    studentNumber: '12345678',
    
    // Academic Profile
    programLevel: 'graduate',
    yearStanding: '2nd year',
    major: 'Computer Science',
    gpa: 3.85,
    percentage: 85.50,
    department: 'Computer Science',
    
    // Domain & Course Preferences
    preferredDomains: ['computer-science', 'mathematics'],
    preferredTerms: ['2025W1'], // Single term - matches termId
    preferredCourses: [], // Will be set dynamically
    coursePriorities: ['1', '2'],
    courseDisplayNames: ['CPSC 110', 'CPSC 121'],
    
    // Previous Experience
    taSummary: 'I have experience as a TA for CPSC 110 and CPSC 121. I enjoy helping students understand programming concepts and have received positive feedback from both students and instructors.',
    skills: ['Java', 'Python', 'Teaching', 'Problem Solving'],
    qualifications: ['MSc Computer Science', 'Teaching Assistant Certificate'],
    relevantCourses: ['CPSC 110', 'CPSC 121', 'CPSC 210'],
    teachingExperience: '2 years as TA for introductory programming courses',
    
    // Metadata
    status: 'submitted',
    createdAt: new Date('2024-08-30'),
    updatedAt: new Date('2024-08-30'),
    submittedAt: new Date('2024-08-30')
  },
  {
    id: uuidv4(),
    taApplicationId: '', // Will be set dynamically - Bob's application
    termId: '', // Will be set dynamically
    
    // Basic Information
    studentNumber: '23456789',
    
    // Academic Profile
    programLevel: 'undergraduate',
    yearStanding: '3rd year',
    major: 'Mathematics',
    gpa: 3.92,
    percentage: 92.00,
    department: 'Mathematics',
    
    // Domain & Course Preferences
    preferredDomains: ['mathematics', 'statistics'],
    preferredTerms: ['2025W1'], // Single term - matches termId
    preferredCourses: [], // Will be set dynamically
    coursePriorities: ['1', '2'],
    courseDisplayNames: ['MATH 100', 'MATH 101'],
    
    // Previous Experience
    taSummary: 'I have tutored mathematics for 2 years and have a strong understanding of calculus concepts. I enjoy explaining complex mathematical ideas in simple terms.',
    skills: ['Calculus', 'Linear Algebra', 'Tutoring', 'Problem Solving'],
    qualifications: ['BSc Mathematics', 'Tutoring Certificate'],
    relevantCourses: ['MATH 100', 'MATH 101', 'MATH 200'],
    teachingExperience: '2 years as private tutor for calculus students',
    
    // Metadata
    status: 'submitted',
    createdAt: new Date('2024-08-28'),
    updatedAt: new Date('2024-09-01'),
    submittedAt: new Date('2024-08-28')
  },
  {
    id: uuidv4(),
    taApplicationId: '', // Will be set dynamically - Carol's application
    termId: '', // Will be set dynamically
    
    // Basic Information
    studentNumber: '34567890',
    
    // Academic Profile
    programLevel: 'graduate',
    yearStanding: '1st year',
    major: 'Computer Science',
    gpa: 3.78,
    percentage: 78.00,
    department: 'Computer Science',
    
    // Domain & Course Preferences
    preferredDomains: ['computer-science'],
    preferredTerms: ['2025W1'], // Single term - matches termId
    preferredCourses: [], // Will be set dynamically
    coursePriorities: ['1'],
    courseDisplayNames: ['CPSC 110'],
    
    // Previous Experience
    taSummary: 'I have experience with Python programming and have helped classmates with programming assignments. I am patient and good at explaining technical concepts.',
    skills: ['Python', 'JavaScript', 'Teaching', 'Communication'],
    qualifications: ['MSc Computer Science'],
    relevantCourses: ['CPSC 110', 'CPSC 121'],
    teachingExperience: '1 year as peer tutor for programming courses',
    
    // Metadata
    status: 'submitted',
    createdAt: new Date('2024-08-29'),
    updatedAt: new Date('2024-09-02'),
    submittedAt: new Date('2024-08-29')
  },
  {
    id: uuidv4(),
    taApplicationId: '', // Will be set dynamically - David's application
    termId: '', // Will be set dynamically
    
    // Basic Information
    studentNumber: '45678901',
    
    // Academic Profile
    programLevel: 'undergraduate',
    yearStanding: '4th year',
    major: 'Physics',
    gpa: 3.65,
    percentage: 65.00,
    department: 'Physics',
    
    // Domain & Course Preferences
    preferredDomains: ['physics'],
    preferredTerms: ['2025W1'], // Single term - matches termId
    preferredCourses: [], // Will be set dynamically
    coursePriorities: ['1', '2'],
    courseDisplayNames: ['PHYS 101', 'PHYS 102'],
    
    // Previous Experience
    taSummary: 'I have worked as a lab assistant for physics courses and have experience with experimental setups and data analysis.',
    skills: ['Physics', 'Lab Experience', 'Data Analysis', 'Teaching'],
    qualifications: ['BSc Physics', 'Lab Assistant Certificate'],
    relevantCourses: ['PHYS 101', 'PHYS 102'],
    teachingExperience: '1 year as lab assistant for physics courses',
    
    // Metadata
    status: 'draft',
    createdAt: new Date('2024-08-31'),
    updatedAt: new Date('2024-08-31'),
    submittedAt: null
  },
  {
    id: uuidv4(),
    taApplicationId: '', // Will be set dynamically - Eve's application
    termId: '', // Will be set dynamically
    
    // Basic Information
    studentNumber: '56789012',
    
    // Academic Profile
    programLevel: 'graduate',
    yearStanding: '2nd year',
    major: 'Statistics',
    gpa: 3.88,
    percentage: 88.00,
    department: 'Statistics',
    
    // Domain & Course Preferences
    preferredDomains: ['statistics', 'mathematics'],
    preferredTerms: ['2025W1'], // Single term - matches termId
    preferredCourses: [], // Will be set dynamically
    coursePriorities: ['1', '2'],
    courseDisplayNames: ['STAT 200', 'STAT 251'],
    
    // Previous Experience
    taSummary: 'I have experience with statistical analysis and R programming. I have helped students understand statistical concepts and data analysis techniques.',
    skills: ['Statistics', 'R Programming', 'Data Analysis', 'Teaching'],
    qualifications: ['MSc Statistics', 'R Programming Certificate'],
    relevantCourses: ['STAT 200', 'STAT 251'],
    teachingExperience: '1 year as TA for statistics courses',
    
    // Metadata
    status: 'submitted',
    createdAt: new Date('2024-08-27'),
    updatedAt: new Date('2024-09-03'),
    submittedAt: new Date('2024-08-27')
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
  // Alice's 24/7 availability blocks
  {
    id: uuidv4(),
    // applicationId: '', // Will be set dynamically - Alice's application
    dayOfWeek: 1, // Monday
    startTime: '00:00',
    endTime: '23:59'
  },
  {
    id: uuidv4(),
    // applicationId: '', // Will be set dynamically - Alice's application
    dayOfWeek: 2, // Tuesday
    startTime: '00:00',
    endTime: '23:59'
  },
  {
    id: uuidv4(),
    // applicationId: '', // Will be set dynamically - Alice's application
    dayOfWeek: 3, // Wednesday
    startTime: '00:00',
    endTime: '23:59'
  },
  {
    id: uuidv4(),
    // applicationId: '', // Will be set dynamically - Alice's application
    dayOfWeek: 4, // Thursday
    startTime: '00:00',
    endTime: '23:59'
  },
  {
    id: uuidv4(),
    // applicationId: '', // Will be set dynamically - Alice's application
    dayOfWeek: 5, // Friday
    startTime: '00:00',
    endTime: '23:59'
  },
  {
    id: uuidv4(),
    // applicationId: '', // Will be set dynamically - Alice's application
    dayOfWeek: 6, // Saturday
    startTime: '00:00',
    endTime: '23:59'
  },
  {
    id: uuidv4(),
    // applicationId: '', // Will be set dynamically - Alice's application
    dayOfWeek: 0, // Sunday
    startTime: '00:00',
    endTime: '23:59'
  },
  // Other TAs' availability blocks (original ones)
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
    id: 1,
    actorId: '', // Will be set dynamically
    tableName: 'ta_requests',
    rowPk: '', // Will be set dynamically
    operation: 'INSERT',
    beforeState: null,
    afterState: { status: 'submitted', numberOfTAs: 3 },
    occurredAt: new Date('2024-08-15')
  },
  {
    id: 2,
    actorId: '', // Will be set dynamically
    tableName: 'ta_applications',
    rowPk: '', // Will be set dynamically
    operation: 'INSERT',
    beforeState: null,
    afterState: { status: 'pending' },
    occurredAt: new Date('2024-08-30')
  },
  {
    id: 3,
    actorId: '', // Will be set dynamically
    tableName: 'ta_allocations',
    rowPk: '', // Will be set dynamically
    operation: 'UPDATE',
    beforeState: { status: 'pending' },
    afterState: { status: 'accepted' },
    occurredAt: new Date('2024-09-05')
  },
  {
    id: 4,
    actorId: '', // Will be set dynamically
    tableName: 'users',
    rowPk: '', // Will be set dynamically
    operation: 'UPDATE',
    beforeState: { isVerified: false },
    afterState: { isVerified: true },
    occurredAt: new Date('2024-08-01')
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
  auditLogs: any[],
  applicationData: any[]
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

  // Link applicationData to applications and terms
  const linkedApplicationData = applicationData.map((appData, index) => {
    // Find the 2025W1 term for all TAs since they all prefer 2025W1
    const term2025W1 = terms.find(term => term.code === '2025W1');
    const termId = term2025W1?.id || terms[index % terms.length].id;
    
    return {
      ...appData,
      taApplicationId: linkedApplications[index % linkedApplications.length].id,
      termId: termId
    };
  });

  // Link allocations to applications, requests, and schedulers
  const schedulerUsers = users.filter(user => user.roles.includes('ta_scheduler'));
  const linkedAllocations = allocations.map((allocation, index) => ({
    ...allocation,
    applicationId: linkedApplications[index % linkedApplications.length].id,
    requestId: linkedApplications[index % linkedApplications.length].requestId || linkedRequests[index % linkedRequests.length].id,
    assignedBy: schedulerUsers[index % schedulerUsers.length].id
  }));

  // Link availability blocks to applications
  const linkedAvailabilityBlocks = availabilityBlocks.map((block, index) => {
    // First 7 blocks (Alice's 24/7 availability) go to Alice's application
    if (index < 7) {
      return {
        ...block,
        applicationId: linkedApplications[0].id // Alice's application
      };
    }
    // Remaining blocks go to other TAs in rotation
    const taIndex = (index - 7) % (linkedApplications.length - 1) + 1; // Skip Alice, start from Bob
    return {
      ...block,
      applicationId: linkedApplications[taIndex].id
    };
  });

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
    linkedApplicationData,
    linkedAllocations,
    linkedAvailabilityBlocks,
    linkedDocuments,
    linkedFeedback,
    linkedNotificationPreferences,
    linkedNotifications,
    linkedAuditLogs
  };
}
