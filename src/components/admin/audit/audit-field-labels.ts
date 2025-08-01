// Audit field label mappings for converting technical field paths to user-friendly labels
export const AUDIT_FIELD_LABELS: Record<string, string> = {
  // Core audit fields
  'tableName': 'Table Name',
  'action': 'Action',
  'actor': 'Actor',
  'role': 'Role',
  'target': 'Target',
  'timestamp': 'Timestamp',
  'beforeState': 'Before State',
  'afterState': 'After State',
  
  // AfterState fields
  'afterState.result': 'Result',
  'afterState.target': 'Target',
  'afterState.duration': 'Duration (ms)',
  'afterState.operation': 'Operation',
  'afterState.timestamp': 'Event Timestamp',
  
  // AdditionalDetails fields
  'afterState.additionalDetails.rememberMe': 'Remember Me',
  'afterState.additionalDetails.loginMethod': 'Login Method',
  'afterState.additionalDetails.userRoles': 'User Roles',
  'afterState.additionalDetails.userRoles.0': 'User Role',
  'afterState.additionalDetails.userRoles.1': 'User Role',
  'afterState.additionalDetails.userRoles.2': 'User Role',
  'afterState.additionalDetails.userRoles.3': 'User Role',
  'afterState.additionalDetails.userRoles.4': 'User Role',
  'afterState.additionalDetails.userRoles.5': 'User Role',
  
  // ClientInfo fields
  'afterState.additionalDetails.clientInfo.ip': 'IP Address',
  'afterState.additionalDetails.clientInfo.timestamp': 'Client Timestamp',
  'afterState.additionalDetails.clientInfo.userAgent': 'User Agent',
  
  // Course specific fields
  'afterState.additionalDetails.subject': 'Subject',
  'afterState.additionalDetails.number': 'Course Number',
  'afterState.additionalDetails.title': 'Course Title',
  'afterState.additionalDetails.description': 'Description',
  'afterState.additionalDetails.courseCode': 'Course Code',
  'afterState.additionalDetails.courseId': 'Course ID',
  
  // Course Offering specific fields
  'afterState.additionalDetails.termId': 'Term ID',
  'afterState.additionalDetails.section': 'Section',
  'afterState.additionalDetails.seats': 'Seats',
  'afterState.additionalDetails.status': 'Status',
  'afterState.additionalDetails.startDate': 'Start Date',
  'afterState.additionalDetails.endDate': 'End Date',
  'afterState.additionalDetails.syllabusUrl': 'Syllabus URL',
  'afterState.additionalDetails.offeringId': 'Offering ID',
  
  // TA Application specific fields
  'afterState.additionalDetails.applicantName': 'Applicant Name',
  'afterState.additionalDetails.preferredTerms': 'Preferred Terms',
  'afterState.additionalDetails.preferredTerms.0': 'Preferred Term',
  'afterState.additionalDetails.preferredTerms.1': 'Preferred Term',
  'afterState.additionalDetails.preferredTerms.2': 'Preferred Term',
  'afterState.additionalDetails.studentNumber': 'Student Number',
  'afterState.additionalDetails.major': 'Major',
  'afterState.additionalDetails.programLevel': 'Program Level',
  'afterState.additionalDetails.yearStanding': 'Year Standing',
  'afterState.additionalDetails.gpa': 'GPA',
  'afterState.additionalDetails.percentage': 'Percentage',
  'afterState.additionalDetails.department': 'Department',
  'afterState.additionalDetails.taSummary': 'TA Summary',
  'afterState.additionalDetails.qualifications': 'Qualifications',
  'afterState.additionalDetails.qualifications.0': 'Qualification',
  'afterState.additionalDetails.qualifications.1': 'Qualification',
  'afterState.additionalDetails.qualifications.2': 'Qualification',
  'afterState.additionalDetails.skills': 'Skills',
  'afterState.additionalDetails.skills.0': 'Skill',
  'afterState.additionalDetails.skills.1': 'Skill',
  'afterState.additionalDetails.skills.2': 'Skill',
  'afterState.additionalDetails.relevantCourses': 'Relevant Courses',
  'afterState.additionalDetails.relevantCourses.0': 'Relevant Course',
  'afterState.additionalDetails.relevantCourses.1': 'Relevant Course',
  'afterState.additionalDetails.relevantCourses.2': 'Relevant Course',
  'afterState.additionalDetails.coursePriorities': 'Course Priorities',
  'afterState.additionalDetails.coursePriorities.0': 'Course Priority',
  'afterState.additionalDetails.coursePriorities.1': 'Course Priority',
  'afterState.additionalDetails.coursePriorities.2': 'Course Priority',
  'afterState.additionalDetails.preferredCourses': 'Preferred Courses',
  'afterState.additionalDetails.preferredCourses.0': 'Preferred Course',
  'afterState.additionalDetails.preferredCourses.1': 'Preferred Course',
  'afterState.additionalDetails.preferredCourses.2': 'Preferred Course',
  'afterState.additionalDetails.preferredDomains': 'Preferred Domains',
  'afterState.additionalDetails.preferredDomains.0': 'Preferred Domain',
  'afterState.additionalDetails.preferredDomains.1': 'Preferred Domain',
  'afterState.additionalDetails.preferredDomains.2': 'Preferred Domain',
  'afterState.additionalDetails.courseDisplayNames': 'Course Display Names',
  'afterState.additionalDetails.courseDisplayNames.0': 'Course Display Name',
  'afterState.additionalDetails.courseDisplayNames.1': 'Course Display Name',
  'afterState.additionalDetails.courseDisplayNames.2': 'Course Display Name',
  'afterState.additionalDetails.teachingExperience': 'Teaching Experience',
  'afterState.additionalDetails.hasAvailability': 'Has Availability',
  'afterState.additionalDetails.isUpdate': 'Is Update',
  'afterState.additionalDetails.operation': 'Operation',
  'afterState.additionalDetails.submittedAt': 'Submitted At',
  'afterState.additionalDetails.applicationId': 'Application ID',
  
  // Shared assignment fields (used by both TA and Instructor assignments)
  'afterState.additionalDetails.taName': 'TA Name',
  'afterState.additionalDetails.instructorName': 'Instructor Name',
  'afterState.additionalDetails.taUserId': 'TA User ID',
  'afterState.additionalDetails.instructorUserId': 'Instructor User ID',
  'afterState.additionalDetails.instructorEmail': 'Instructor Email',
  'afterState.additionalDetails.courseNumber': 'Course Number',
  'afterState.additionalDetails.courseTitle': 'Course Title',
  'afterState.additionalDetails.instructorId': 'Instructor ID',
  'afterState.additionalDetails.termCode': 'Term Code',
  'afterState.additionalDetails.termName': 'Term Name',
  'afterState.additionalDetails.allocationId': 'Allocation ID',
  'afterState.additionalDetails.assignmentId': 'Assignment ID',
  'afterState.additionalDetails.dutyName': 'Duty Name',
  'afterState.additionalDetails.assignedHours': 'Assigned Hours',
  'afterState.additionalDetails.error': 'Error',
  'afterState.additionalDetails.assignmentCount': 'Assignment Count',
  'afterState.additionalDetails.firstAssignment': 'First Assignment',
  'afterState.additionalDetails.firstAssignment.dutyName': 'First Assignment Duty',
  'afterState.additionalDetails.firstAssignment.hoursPerWeek': 'First Assignment Hours',
  
  // Additional state fields that might appear in additionalDetails
  'afterState.additionalDetails.afterState': 'After State',
  'afterState.additionalDetails.beforeState': 'Before State',
  
  // Instructor removal specific fields
  'afterState.additionalDetails.removedInstructorName': 'Removed Instructor',
  'afterState.additionalDetails.removedInstructorEmail': 'Removed Instructor Email',
};

/**
 * Get a user-friendly label for a technical field path
 * @param fieldPath - The technical field path (e.g., 'afterState.additionalDetails.taName')
 * @returns The user-friendly label (e.g., 'TA Name') or the original field path if no mapping exists
 */
export function getFieldLabel(fieldPath: string): string {
  return AUDIT_FIELD_LABELS[fieldPath] || fieldPath;
} 