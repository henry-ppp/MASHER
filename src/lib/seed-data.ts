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
    roles: ['ta']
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
    roles: ['ta']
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
    roles: ['ta']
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
    roles: ['ta']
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
    roles: ['ta']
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

// Course Offerings Data - Generate 40 offerings
export const testOfferings = Array.from({ length: 40 }, (_, index) => ({
  id: uuidv4(),
  courseId: '', // Will be set dynamically
  termId: '', // Will be set dynamically
  section: String(index + 1).padStart(3, '0'), // 001, 002, 003, etc.
  capacity: 100 + Math.floor(Math.random() * 200), // Random capacity between 100-300
  enrolled: 80 + Math.floor(Math.random() * 120), // Random enrollment between 80-200
  isActive: true
}));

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

// TA Requests Data - Generate 40 requests (one per offering)
export const testTARequests = Array.from({ length: 40 }, (_, index) => ({
  id: uuidv4(),
  offeringId: '', // Will be set dynamically
  requestedBy: '', // Will be set dynamically (faculty ID)
  status: index < 30 ? 'submitted' : (index < 35 ? 'draft' : 'filled'), // 30 submitted, 5 draft, 5 filled
  numberOfTAs: 1 + Math.floor(Math.random() * 4), // 1-4 TAs per request
  totalHours: 10 + Math.floor(Math.random() * 30), // 10-40 hours per request
  requiredSkills: [
    ['Java', 'Python', 'Teaching experience'],
    ['Mathematics', 'Calculus', 'Tutoring experience'],
    ['Physics', 'Lab experience'],
    ['Statistics', 'R programming'],
    ['Computer Science', 'Programming'],
    ['Chemistry', 'Lab supervision'],
    ['Biology', 'Lab assistance'],
    ['Economics', 'Statistics']
  ][index % 8],
  requestedAt: new Date('2024-08-15'),
  isDeleted: false
}));

// --- MANUAL REALISTIC TA ASSIGNMENTS ---
// Find user IDs for Alice and Bob
const alice = testUsers.find(u => u.username === 'ta.alice');
const bob = testUsers.find(u => u.username === 'ta.bob');
// Find course and offering IDs for CPSC 110 and CPSC 121
const cpsc110 = testCourses.find(c => c.courseCode === 'CPSC 110');
const cpsc121 = testCourses.find(c => c.courseCode === 'CPSC 121');
const cpsc110OfferingIds = testOfferings.filter(o => o.courseId === cpsc110?.id).slice(0, 3).map(o => o.id);
const cpsc121OfferingId = testOfferings.find(o => o.courseId === cpsc121?.id)?.id;
// Find requests for these offerings
const cpsc110Requests = testTARequests.filter(r => cpsc110OfferingIds.includes(r.offeringId));
const cpsc121Request = testTARequests.find(r => r.offeringId === cpsc121OfferingId);
// Create applications for Alice and Bob for these requests
const aliceApplications = cpsc110Requests.map(r => ({
  id: uuidv4(),
  applicantId: alice?.id,
  cvUrl: 'https://example.com/cv/alice.pdf',
  coverLetter: 'I am Alice and I love teaching CPSC 110.',
  status: 'offered',
  reviewedBy: null,
  reviewedAt: null,
  appliedAt: new Date('2024-08-30')
}));
const bobApplication = {
  id: uuidv4(),
  applicantId: bob?.id,
  cvUrl: 'https://example.com/cv/bob.pdf',
  coverLetter: 'I am Bob and I love teaching CPSC 121.',
  status: 'offered',
  reviewedBy: null,
  reviewedAt: null,
  appliedAt: new Date('2024-08-30')
};
// Create allocations for Alice (heavy workload)
const aliceAllocations = aliceApplications.map((app, i) => ({
  id: uuidv4(),
  applicationId: app.id,
  requestId: cpsc110Requests[i].id,
  assignedHours: 15,
  status: 'accepted',
  assignedBy: '',
  conflictChecked: true,
  assignedAt: new Date('2024-09-05'),
  dutyName: 'Lab Supervision',
  useCourseMeetingTime: true
}));
// Create allocation for Bob (light workload)
const bobAllocation = {
  id: uuidv4(),
  applicationId: bobApplication.id,
  requestId: cpsc121Request?.id,
  assignedHours: 8,
  status: 'accepted',
  assignedBy: '',
  conflictChecked: true,
  assignedAt: new Date('2024-09-05'),
  dutyName: 'Tutorial Support',
  useCourseMeetingTime: true
};
// Add these to the testTAApplications and testTAAllocations arrays
export const testTAApplications = [
  ...aliceApplications,
  bobApplication,
  // ...existing random applications (slice to avoid duplicates)
  ...Array.from({ length: 117 }, (_, index) => ({
    id: uuidv4(),
    applicantId: '', // Will be set dynamically
    cvUrl: `https://example.com/cv/applicant-${index + 3}.pdf`,
    coverLetter: 'Random application',
    status: ['pending', 'interview', 'offered', 'rejected'][index % 4],
    reviewedBy: null,
    reviewedAt: null,
    appliedAt: new Date('2024-08-30')
  }))
];
export const testTAAllocations = [
  ...aliceAllocations,
  bobAllocation,
  // ...existing random allocations (slice to avoid duplicates)
  ...Array.from({ length: 78 }, (_, index) => {
    // Only about 1/9th have conflicts
    let status;
    if (index % 9 === 0) status = 'declined'; // ~1/9th have conflicts
    else if (index % 2 === 0) status = 'accepted';
    else status = 'pending';
    return {
      id: uuidv4(),
      applicationId: '', // Will be set dynamically
      requestId: '', // Will be set dynamically
      assignedHours: 5 + Math.floor(Math.random() * 15),
      status,
      assignedBy: '',
      conflictChecked: status !== 'pending',
      assignedAt: new Date('2024-09-05'),
      dutyName: 'Random Duty',
      useCourseMeetingTime: true
    };
  })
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
    id: 1,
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
    id: 2,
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
    id: 3,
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
    id: 4,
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
  const taUsers = users.filter(user => user.roles.includes('ta'));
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
