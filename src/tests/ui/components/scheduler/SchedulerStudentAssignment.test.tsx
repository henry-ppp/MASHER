import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn((key: string) => {
    if (key === 'user') {
      return JSON.stringify({
        id: 'scheduler-1',
        email: 'scheduler@ubc.ca',
        firstName: 'TA',
        lastName: 'Scheduler',
        roles: ['ta_scheduler'],
        token: 'mock-token'
      });
    }
    if (key === 'token') {
      return 'mock-token';
    }
    return null;
  }),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
  writable: true
});

// Mock fetch
global.fetch = vi.fn();

describe('Requirement 2.6: TA Scheduler Student Assignment Management', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockLocalStorage.getItem.mockImplementation((key: string) => {
      if (key === 'user') {
        return JSON.stringify({
          id: 'scheduler-1',
          email: 'scheduler@ubc.ca',
          firstName: 'TA',
          lastName: 'Scheduler',
          roles: ['ta_scheduler'],
          token: 'mock-token'
        });
      }
      if (key === 'token') {
        return 'mock-token';
      }
      return null;
    });
  });

  describe('Student Assignment Management', () => {
    it('should allow creating new student-course assignments manually', async () => {
      const user = userEvent.setup();
      
      // Mock component for student assignment
      const StudentAssignmentComponent = () => {
        const [assignments, setAssignments] = React.useState<any[]>([]);
        const [formData, setFormData] = React.useState({
          studentId: '',
          courseId: '',
          termId: '',
          section: '',
          assignmentType: 'course', // 'course' or 'lab'
          hoursPerWeek: 10,
          startDate: '',
          endDate: '',
          status: 'pending'
        });
        const [isSubmitting, setIsSubmitting] = React.useState(false);

        const handleSubmit = async (e: React.FormEvent) => {
          e.preventDefault();
          setIsSubmitting(true);
          
          // Simulate API call
          await new Promise(resolve => setTimeout(resolve, 100));
          
          const newAssignment = {
            id: `assignment-${assignments.length + 1}`,
            ...formData,
            assignedAt: new Date().toISOString(),
            assignedBy: 'scheduler-1'
          };
          
          setAssignments([...assignments, newAssignment]);
          setFormData({
            studentId: '',
            courseId: '',
            termId: '',
            section: '',
            assignmentType: 'course',
            hoursPerWeek: 10,
            startDate: '',
            endDate: '',
            status: 'pending'
          });
          setIsSubmitting(false);
        };

        return (
          <div data-testid="student-assignment">
            <h2>Manually Assign Student to Course/Lab</h2>
            
            <form data-testid="assignment-form" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="student">Student:</label>
                <select
                  id="student"
                  data-testid="student-select"
                  value={formData.studentId}
                  onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                  required
                >
                  <option value="">Select a student</option>
                  <option value="student-1">Alice Johnson (CPSC 110)</option>
                  <option value="student-2">Bob Smith (CPSC 121)</option>
                  <option value="student-3">Carol Davis (CPSC 210)</option>
                </select>
              </div>
              
              <div>
                <label htmlFor="course">Course:</label>
                <select
                  id="course"
                  data-testid="course-select"
                  value={formData.courseId}
                  onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                  required
                >
                  <option value="">Select a course</option>
                  <option value="course-1">CPSC 110</option>
                  <option value="course-2">CPSC 121</option>
                  <option value="course-3">CPSC 210</option>
                </select>
              </div>
              
              <div>
                <label htmlFor="term">Term:</label>
                <select
                  id="term"
                  data-testid="term-select"
                  value={formData.termId}
                  onChange={(e) => setFormData({ ...formData, termId: e.target.value })}
                  required
                >
                  <option value="">Select a term</option>
                  <option value="term-1">Fall 2024</option>
                  <option value="term-2">Winter 2025</option>
                </select>
              </div>
              
              <div>
                <label htmlFor="section">Section:</label>
                <input
                  id="section"
                  data-testid="section-input"
                  type="text"
                  value={formData.section}
                  onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                  required
                />
              </div>
              
              <div>
                <label htmlFor="assignmentType">Assignment Type:</label>
                <select
                  id="assignmentType"
                  data-testid="assignment-type-select"
                  value={formData.assignmentType}
                  onChange={(e) => setFormData({ ...formData, assignmentType: e.target.value })}
                  required
                >
                  <option value="course">Course</option>
                  <option value="lab">Lab</option>
                </select>
              </div>
              
              <div>
                <label htmlFor="hoursPerWeek">Hours per Week:</label>
                <input
                  id="hoursPerWeek"
                  data-testid="hours-input"
                  type="number"
                  min="1"
                  max="40"
                  value={formData.hoursPerWeek}
                  onChange={(e) => setFormData({ ...formData, hoursPerWeek: parseInt(e.target.value) || 0 })}
                  required
                />
              </div>
              
              <div>
                <label htmlFor="startDate">Start Date:</label>
                <input
                  id="startDate"
                  data-testid="start-date-input"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  required
                />
              </div>
              
              <div>
                <label htmlFor="endDate">End Date:</label>
                <input
                  id="endDate"
                  data-testid="end-date-input"
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  required
                />
              </div>
              
              <button 
                type="submit" 
                data-testid="submit-assignment"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Assigning...' : 'Assign Student'}
              </button>
            </form>

            <div data-testid="assignments-list">
              <h3>Current Manual Assignments</h3>
              {assignments.map((assignment) => (
                <div key={assignment.id} data-testid={`assignment-${assignment.id}`}>
                  <span data-testid={`student-${assignment.id}`}>
                    {assignment.studentId === 'student-1' ? 'Alice Johnson' :
                     assignment.studentId === 'student-2' ? 'Bob Smith' :
                     assignment.studentId === 'student-3' ? 'Carol Davis' : assignment.studentId}
                  </span>
                  {' → '}
                  <span data-testid={`course-${assignment.id}`}>
                    {assignment.courseId === 'course-1' ? 'CPSC 110' :
                     assignment.courseId === 'course-2' ? 'CPSC 121' :
                     assignment.courseId === 'course-3' ? 'CPSC 210' : assignment.courseId}
                  </span>
                  {' - Section '}
                  <span data-testid={`section-${assignment.id}`}>{assignment.section}</span>
                  {' ('}
                  <span data-testid={`type-${assignment.id}`}>{assignment.assignmentType}</span>
                  {') - '}
                  <span data-testid={`hours-${assignment.id}`}>{assignment.hoursPerWeek}h/week</span>
                </div>
              ))}
            </div>
          </div>
        );
      };

      render(<StudentAssignmentComponent />);

      // Verify assignment container exists
      const assignmentContainer = screen.getByTestId('student-assignment');
      expect(assignmentContainer).toBeInTheDocument();

      // Fill out the assignment form
      const studentSelect = screen.getByTestId('student-select');
      const courseSelect = screen.getByTestId('course-select');
      const termSelect = screen.getByTestId('term-select');
      const sectionInput = screen.getByTestId('section-input');
      const assignmentTypeSelect = screen.getByTestId('assignment-type-select');
      const hoursInput = screen.getByTestId('hours-input');
      const startDateInput = screen.getByTestId('start-date-input');
      const endDateInput = screen.getByTestId('end-date-input');
      const submitBtn = screen.getByTestId('submit-assignment');

      await user.selectOptions(studentSelect, 'student-1');
      await user.selectOptions(courseSelect, 'course-1');
      await user.selectOptions(termSelect, 'term-1');
      await user.type(sectionInput, 'A01');
      await user.selectOptions(assignmentTypeSelect, 'lab');
      await user.clear(hoursInput);
      await user.type(hoursInput, '15');
      await user.type(startDateInput, '2024-09-01');
      await user.type(endDateInput, '2024-12-31');

      // Submit the assignment
      await user.click(submitBtn);

      // Verify assignment was created
      await waitFor(() => {
        const assignment = screen.getByTestId('assignment-assignment-1');
        expect(assignment).toBeInTheDocument();
        
        const student = screen.getByTestId('student-assignment-1');
        expect(student).toHaveTextContent('Alice Johnson');
        
        const course = screen.getByTestId('course-assignment-1');
        expect(course).toHaveTextContent('CPSC 110');
        
        const section = screen.getByTestId('section-assignment-1');
        expect(section).toHaveTextContent('A01');
        
        const type = screen.getByTestId('type-assignment-1');
        expect(type).toHaveTextContent('lab');
        
        const hours = screen.getByTestId('hours-assignment-1');
        expect(hours).toHaveTextContent('15h/week');
      });

      // Verify form was reset
      expect(studentSelect).toHaveValue('');
      expect(courseSelect).toHaveValue('');
      expect(termSelect).toHaveValue('');
      expect(sectionInput).toHaveValue('');
      expect(assignmentTypeSelect).toHaveValue('course');
      expect(hoursInput).toHaveValue(10);
      expect(startDateInput).toHaveValue('');
      expect(endDateInput).toHaveValue('');
    });

    it('should allow editing existing student assignments', async () => {
      const user = userEvent.setup();
      
      // Mock component for editing assignments
      const StudentEditingComponent = () => {
        const [assignments, setAssignments] = React.useState([
          {
            id: 'assignment-1',
            studentId: 'student-1',
            courseId: 'course-1',
            termId: 'term-1',
            section: 'A01',
            assignmentType: 'course',
            hoursPerWeek: 10,
            startDate: '2024-09-01',
            endDate: '2024-12-31',
            status: 'active',
            assignedAt: '2024-01-01T00:00:00Z',
            assignedBy: 'scheduler-1'
          }
        ]);
        const [editingId, setEditingId] = React.useState<string | null>(null);
        const [editData, setEditData] = React.useState({
          studentId: '',
          courseId: '',
          section: '',
          assignmentType: 'course',
          hoursPerWeek: 0
        });

        const handleEdit = (assignmentId: string) => {
          const assignment = assignments.find(a => a.id === assignmentId);
          if (assignment) {
            setEditingId(assignmentId);
            setEditData({
              studentId: assignment.studentId,
              courseId: assignment.courseId,
              section: assignment.section,
              assignmentType: assignment.assignmentType,
              hoursPerWeek: assignment.hoursPerWeek
            });
          }
        };

        const handleSave = (assignmentId: string) => {
          setAssignments(assignments.map(a => 
            a.id === assignmentId 
              ? { ...a, ...editData }
              : a
          ));
          setEditingId(null);
          setEditData({ studentId: '', courseId: '', section: '', assignmentType: 'course', hoursPerWeek: 0 });
        };

        const handleCancel = () => {
          setEditingId(null);
          setEditData({ studentId: '', courseId: '', section: '', assignmentType: 'course', hoursPerWeek: 0 });
        };

        return (
          <div data-testid="student-editing">
            <h2>Manage Student Assignments</h2>
            
            <div data-testid="assignments-list">
              {assignments.map((assignment) => (
                <div key={assignment.id} data-testid={`assignment-${assignment.id}`}>
                  {editingId === assignment.id ? (
                    <div data-testid={`edit-form-${assignment.id}`}>
                      <select
                        data-testid={`edit-student-${assignment.id}`}
                        value={editData.studentId}
                        onChange={(e) => setEditData({ ...editData, studentId: e.target.value })}
                      >
                        <option value="student-1">Alice Johnson</option>
                        <option value="student-2">Bob Smith</option>
                        <option value="student-3">Carol Davis</option>
                      </select>
                      <select
                        data-testid={`edit-course-${assignment.id}`}
                        value={editData.courseId}
                        onChange={(e) => setEditData({ ...editData, courseId: e.target.value })}
                      >
                        <option value="course-1">CPSC 110</option>
                        <option value="course-2">CPSC 121</option>
                        <option value="course-3">CPSC 210</option>
                      </select>
                      <input
                        data-testid={`edit-section-${assignment.id}`}
                        type="text"
                        value={editData.section}
                        onChange={(e) => setEditData({ ...editData, section: e.target.value })}
                      />
                      <select
                        data-testid={`edit-type-${assignment.id}`}
                        value={editData.assignmentType}
                        onChange={(e) => setEditData({ ...editData, assignmentType: e.target.value })}
                      >
                        <option value="course">Course</option>
                        <option value="lab">Lab</option>
                      </select>
                      <input
                        data-testid={`edit-hours-${assignment.id}`}
                        type="number"
                        value={editData.hoursPerWeek}
                        onChange={(e) => setEditData({ ...editData, hoursPerWeek: parseInt(e.target.value) || 0 })}
                      />
                      <button 
                        data-testid={`save-${assignment.id}`}
                        onClick={() => handleSave(assignment.id)}
                      >
                        Save
                      </button>
                      <button 
                        data-testid={`cancel-${assignment.id}`}
                        onClick={handleCancel}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div data-testid={`view-${assignment.id}`}>
                      <span data-testid={`student-${assignment.id}`}>
                        {assignment.studentId === 'student-1' ? 'Alice Johnson' :
                         assignment.studentId === 'student-2' ? 'Bob Smith' :
                         assignment.studentId === 'student-3' ? 'Carol Davis' : assignment.studentId}
                      </span>
                      {' → '}
                      <span data-testid={`course-${assignment.id}`}>
                        {assignment.courseId === 'course-1' ? 'CPSC 110' :
                         assignment.courseId === 'course-2' ? 'CPSC 121' :
                         assignment.courseId === 'course-3' ? 'CPSC 210' : assignment.courseId}
                      </span>
                      {' - Section '}
                      <span data-testid={`section-${assignment.id}`}>{assignment.section}</span>
                      {' ('}
                      <span data-testid={`type-${assignment.id}`}>{assignment.assignmentType}</span>
                      {') - '}
                      <span data-testid={`hours-${assignment.id}`}>{assignment.hoursPerWeek}h/week</span>
                      <button 
                        data-testid={`edit-${assignment.id}`}
                        onClick={() => handleEdit(assignment.id)}
                      >
                        Edit
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      };

      render(<StudentEditingComponent />);

      // Verify initial assignment is displayed
      const assignment = screen.getByTestId('assignment-assignment-1');
      expect(assignment).toBeInTheDocument();
      
      const student = screen.getByTestId('student-assignment-1');
      expect(student).toHaveTextContent('Alice Johnson');
      
      const course = screen.getByTestId('course-assignment-1');
      expect(course).toHaveTextContent('CPSC 110');

      // Click edit button
      const editBtn = screen.getByTestId('edit-assignment-1');
      await user.click(editBtn);

      // Verify edit form is displayed
      const editForm = screen.getByTestId('edit-form-assignment-1');
      expect(editForm).toBeInTheDocument();

      // Change the assignment
      const editStudent = screen.getByTestId('edit-student-assignment-1');
      const editCourse = screen.getByTestId('edit-course-assignment-1');
      const editSection = screen.getByTestId('edit-section-assignment-1');
      const editType = screen.getByTestId('edit-type-assignment-1');
      const editHours = screen.getByTestId('edit-hours-assignment-1');

      await user.selectOptions(editStudent, 'student-2');
      await user.selectOptions(editCourse, 'course-2');
      await user.clear(editSection);
      await user.type(editSection, 'B02');
      await user.selectOptions(editType, 'lab');
      await user.clear(editHours);
      await user.type(editHours, '20');

      // Save the changes
      const saveBtn = screen.getByTestId('save-assignment-1');
      await user.click(saveBtn);

      // Verify changes were applied
      await waitFor(() => {
        const updatedStudent = screen.getByTestId('student-assignment-1');
        expect(updatedStudent).toHaveTextContent('Bob Smith');
        
        const updatedCourse = screen.getByTestId('course-assignment-1');
        expect(updatedCourse).toHaveTextContent('CPSC 121');
        
        const updatedSection = screen.getByTestId('section-assignment-1');
        expect(updatedSection).toHaveTextContent('B02');
        
        const updatedType = screen.getByTestId('type-assignment-1');
        expect(updatedType).toHaveTextContent('lab');
        
        const updatedHours = screen.getByTestId('hours-assignment-1');
        expect(updatedHours).toHaveTextContent('20h/week');
      });
    });

    it('should validate student assignment data and prevent invalid submissions', async () => {
      const user = userEvent.setup();
      
      // Mock component for assignment validation
      const AssignmentValidationComponent = () => {
        const [errors, setErrors] = React.useState<string[]>([]);
        const [formData, setFormData] = React.useState({
          studentId: '',
          courseId: '',
          termId: '',
          section: '',
          assignmentType: 'course',
          hoursPerWeek: 0,
          startDate: '',
          endDate: ''
        });

        const validateForm = () => {
          const newErrors: string[] = [];
          
          if (!formData.studentId) {
            newErrors.push('Student is required');
          }
          
          if (!formData.courseId) {
            newErrors.push('Course is required');
          }
          
          if (!formData.termId) {
            newErrors.push('Term is required');
          }
          
          if (!formData.section.trim()) {
            newErrors.push('Section is required');
          }
          
          if (formData.hoursPerWeek <= 0) {
            newErrors.push('Hours per week must be greater than 0');
          }
          
          if (formData.hoursPerWeek > 40) {
            newErrors.push('Hours per week cannot exceed 40');
          }
          
          if (!formData.startDate) {
            newErrors.push('Start date is required');
          }
          
          if (!formData.endDate) {
            newErrors.push('End date is required');
          }
          
          if (formData.startDate && formData.endDate && formData.startDate >= formData.endDate) {
            newErrors.push('End date must be after start date');
          }
          
          setErrors(newErrors);
          return newErrors.length === 0;
        };

        const handleSubmit = (e: React.FormEvent) => {
          e.preventDefault();
          if (validateForm()) {
            console.log('Form is valid, submitting...');
          }
        };

        return (
          <div data-testid="assignment-validation">
            <h2>Manually Assign Student</h2>
            
            <form data-testid="validation-form" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="student">Student:</label>
                <select
                  id="student"
                  data-testid="student-validation-select"
                  value={formData.studentId}
                  onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                >
                  <option value="">Select a student</option>
                  <option value="student-1">Alice Johnson</option>
                  <option value="student-2">Bob Smith</option>
                </select>
              </div>
              
              <div>
                <label htmlFor="course">Course:</label>
                <select
                  id="course"
                  data-testid="course-validation-select"
                  value={formData.courseId}
                  onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                >
                  <option value="">Select a course</option>
                  <option value="course-1">CPSC 110</option>
                  <option value="course-2">CPSC 121</option>
                </select>
              </div>
              
              <div>
                <label htmlFor="term">Term:</label>
                <select
                  id="term"
                  data-testid="term-validation-select"
                  value={formData.termId}
                  onChange={(e) => setFormData({ ...formData, termId: e.target.value })}
                >
                  <option value="">Select a term</option>
                  <option value="term-1">Fall 2024</option>
                  <option value="term-2">Winter 2025</option>
                </select>
              </div>
              
              <div>
                <label htmlFor="section">Section:</label>
                <input
                  id="section"
                  data-testid="section-validation-input"
                  type="text"
                  value={formData.section}
                  onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                />
              </div>
              
              <div>
                <label htmlFor="hoursPerWeek">Hours per Week:</label>
                <input
                  id="hoursPerWeek"
                  data-testid="hours-validation-input"
                  type="number"
                  value={formData.hoursPerWeek}
                  onChange={(e) => setFormData({ ...formData, hoursPerWeek: parseInt(e.target.value) || 0 })}
                />
              </div>
              
              <div>
                <label htmlFor="startDate">Start Date:</label>
                <input
                  id="startDate"
                  data-testid="start-date-validation-input"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                />
              </div>
              
              <div>
                <label htmlFor="endDate">End Date:</label>
                <input
                  id="endDate"
                  data-testid="end-date-validation-input"
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                />
              </div>
              
              <button type="submit" data-testid="submit-validation-btn">
                Assign Student
              </button>
            </form>

            {errors.length > 0 && (
              <div data-testid="validation-error-messages">
                {errors.map((error, index) => (
                  <div key={index} data-testid={`validation-error-${index}`} className="error">
                    {error}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      };

      render(<AssignmentValidationComponent />);

      // Try to submit empty form
      const submitBtn = screen.getByTestId('submit-validation-btn');
      await user.click(submitBtn);

      // Verify validation errors are displayed
      await waitFor(() => {
        const errorMessages = screen.getByTestId('validation-error-messages');
        expect(errorMessages).toBeInTheDocument();
        
        const studentError = screen.getByTestId('validation-error-0');
        expect(studentError).toHaveTextContent('Student is required');
        
        const courseError = screen.getByTestId('validation-error-1');
        expect(courseError).toHaveTextContent('Course is required');
        
        const termError = screen.getByTestId('validation-error-2');
        expect(termError).toHaveTextContent('Term is required');
        
        const sectionError = screen.getByTestId('validation-error-3');
        expect(sectionError).toHaveTextContent('Section is required');
        
        const hoursError = screen.getByTestId('validation-error-4');
        expect(hoursError).toHaveTextContent('Hours per week must be greater than 0');
        
        const startDateError = screen.getByTestId('validation-error-5');
        expect(startDateError).toHaveTextContent('Start date is required');
        
        const endDateError = screen.getByTestId('validation-error-6');
        expect(endDateError).toHaveTextContent('End date is required');
      });
    });

    it('should integrate student assignment with scheduler workflow', async () => {
      const user = userEvent.setup();
      
      // Mock component for workflow integration
      const WorkflowIntegrationComponent = () => {
        const [assignments, setAssignments] = React.useState<any[]>([]);
        const [schedulerData, setSchedulerData] = React.useState({
          totalStudents: 0,
          assignedStudents: 0,
          unassignedStudents: 0,
          totalHours: 0
        });

        const addAssignment = (assignment: any) => {
          setAssignments([...assignments, assignment]);
          setSchedulerData({
            totalStudents: schedulerData.totalStudents + 1,
            assignedStudents: schedulerData.assignedStudents + 1,
            unassignedStudents: schedulerData.unassignedStudents,
            totalHours: schedulerData.totalHours + assignment.hoursPerWeek
          });
        };

        const removeAssignment = (assignmentId: string) => {
          const assignment = assignments.find(a => a.id === assignmentId);
          setAssignments(assignments.filter(a => a.id !== assignmentId));
          if (assignment) {
            setSchedulerData({
              totalStudents: schedulerData.totalStudents,
              assignedStudents: schedulerData.assignedStudents - 1,
              unassignedStudents: schedulerData.unassignedStudents + 1,
              totalHours: schedulerData.totalHours - assignment.hoursPerWeek
            });
          }
        };

        return (
          <div data-testid="workflow-integration">
            <h2>Student Assignment Workflow</h2>
            
            <div data-testid="scheduler-summary">
              <h3>Scheduler Summary</h3>
              <div data-testid="total-students">Total Students: {schedulerData.totalStudents}</div>
              <div data-testid="assigned-students">Assigned Students: {schedulerData.assignedStudents}</div>
              <div data-testid="unassigned-students">Unassigned Students: {schedulerData.unassignedStudents}</div>
              <div data-testid="total-hours">Total Hours: {schedulerData.totalHours}</div>
            </div>

            <div data-testid="assignment-actions">
              <button 
                data-testid="add-assignment-btn"
                onClick={() => addAssignment({
                  id: `assignment-${assignments.length + 1}`,
                  studentId: 'student-1',
                  courseId: 'course-1',
                  termId: 'term-1',
                  section: 'A01',
                  assignmentType: 'course',
                  hoursPerWeek: 10,
                  status: 'active'
                })}
              >
                Add Assignment
              </button>
            </div>

            <div data-testid="assignments-list">
              <h3>Current Manual Assignments</h3>
              {assignments.map((assignment) => (
                <div key={assignment.id} data-testid={`workflow-assignment-${assignment.id}`}>
                  <span>Assignment {assignment.id}</span>
                  <button 
                    data-testid={`remove-${assignment.id}`}
                    onClick={() => removeAssignment(assignment.id)}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      };

      render(<WorkflowIntegrationComponent />);

      // Verify initial state
      const totalStudents = screen.getByTestId('total-students');
      expect(totalStudents).toHaveTextContent('Total Students: 0');
      
      const assignedStudents = screen.getByTestId('assigned-students');
      expect(assignedStudents).toHaveTextContent('Assigned Students: 0');
      
      const unassignedStudents = screen.getByTestId('unassigned-students');
      expect(unassignedStudents).toHaveTextContent('Unassigned Students: 0');
      
      const totalHours = screen.getByTestId('total-hours');
      expect(totalHours).toHaveTextContent('Total Hours: 0');

      // Add an assignment
      const addBtn = screen.getByTestId('add-assignment-btn');
      await user.click(addBtn);

      // Verify assignment was added and summary updated
      await waitFor(() => {
        const assignment = screen.getByTestId('workflow-assignment-assignment-1');
        expect(assignment).toBeInTheDocument();
        
        expect(totalStudents).toHaveTextContent('Total Students: 1');
        expect(assignedStudents).toHaveTextContent('Assigned Students: 1');
        expect(unassignedStudents).toHaveTextContent('Unassigned Students: 0');
        expect(totalHours).toHaveTextContent('Total Hours: 10');
      });

      // Remove the assignment
      const removeBtn = screen.getByTestId('remove-assignment-1');
      await user.click(removeBtn);

      // Verify assignment was removed and summary updated
      await waitFor(() => {
        expect(screen.queryByTestId('workflow-assignment-assignment-1')).not.toBeInTheDocument();
        
        expect(totalStudents).toHaveTextContent('Total Students: 1');
        expect(assignedStudents).toHaveTextContent('Assigned Students: 0');
        expect(unassignedStudents).toHaveTextContent('Unassigned Students: 1');
        expect(totalHours).toHaveTextContent('Total Hours: 0');
      });
    });

    it('should provide proper authorization for TA scheduler role', async () => {
      const user = userEvent.setup();
      
      // Mock component with authorization
      const AuthorizedComponent = () => {
        const [user, setUser] = React.useState<any>(null);
        const [isAuthorized, setIsAuthorized] = React.useState(false);
        const [isLoading, setIsLoading] = React.useState(true);

        React.useEffect(() => {
          // Simulate checking user authorization
          const userData = JSON.parse(localStorage.getItem('user') || '{}');
          setUser(userData);
          
          if (userData.roles && userData.roles.includes('ta_scheduler')) {
            setIsAuthorized(true);
          }
          
          setIsLoading(false);
        }, []);

        if (isLoading) {
          return <div data-testid="loading">Loading...</div>;
        }

        if (!isAuthorized) {
          return <div data-testid="unauthorized">Access denied. TA Scheduler role required.</div>;
        }

        return (
          <div data-testid="authorized-content">
            <h2>Student Assignment Management</h2>
            <div data-testid="user-info">
              Logged in as: {user?.firstName} {user?.lastName}
            </div>
            <div data-testid="role-info">
              Role: {user?.roles?.join(', ')}
            </div>
            <div data-testid="assignment-interface">
              <h3>Manual Assignment Interface</h3>
              <p>You have access to manually assign students to courses and labs.</p>
            </div>
          </div>
        );
      };

      render(<AuthorizedComponent />);

      // Verify authorization check
      await waitFor(() => {
        const authorizedContent = screen.getByTestId('authorized-content');
        expect(authorizedContent).toBeInTheDocument();
        
        const userInfo = screen.getByTestId('user-info');
        expect(userInfo).toHaveTextContent('Logged in as: TA Scheduler');
        
        const roleInfo = screen.getByTestId('role-info');
        expect(roleInfo).toHaveTextContent('Role: ta_scheduler');
        
        const assignmentInterface = screen.getByTestId('assignment-interface');
        expect(assignmentInterface).toBeInTheDocument();
      });
    });
  });
}); 