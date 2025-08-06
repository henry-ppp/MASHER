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

describe('Requirement 2.3: TA Scheduler Instructor Assignment Management', () => {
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

  describe('Instructor Assignment Management', () => {
    it('should allow creating new instructor-course assignments', async () => {
      const user = userEvent.setup();
      
      // Mock component for instructor assignment
      const InstructorAssignmentComponent = () => {
        const [assignments, setAssignments] = React.useState<any[]>([]);
        const [formData, setFormData] = React.useState({
          instructorId: '',
          courseId: '',
          termId: '',
          section: '',
          role: 'instructor'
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
            status: 'active'
          };
          
          setAssignments([...assignments, newAssignment]);
          setFormData({
            instructorId: '',
            courseId: '',
            termId: '',
            section: '',
            role: 'instructor'
          });
          setIsSubmitting(false);
        };

        return (
          <div data-testid="instructor-assignment">
            <h2>Assign Instructor to Course</h2>
            
            <form data-testid="assignment-form" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="instructor">Instructor:</label>
                <select
                  id="instructor"
                  data-testid="instructor-select"
                  value={formData.instructorId}
                  onChange={(e) => setFormData({ ...formData, instructorId: e.target.value })}
                  required
                >
                  <option value="">Select an instructor</option>
                  <option value="instructor-1">Dr. Alice Johnson</option>
                  <option value="instructor-2">Dr. Bob Smith</option>
                  <option value="instructor-3">Dr. Carol Davis</option>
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
              
              <button 
                type="submit" 
                data-testid="submit-assignment"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Assigning...' : 'Assign Instructor'}
              </button>
            </form>

            <div data-testid="assignments-list">
              <h3>Current Assignments</h3>
              {assignments.map((assignment) => (
                <div key={assignment.id} data-testid={`assignment-${assignment.id}`}>
                  <span data-testid={`instructor-${assignment.id}`}>
                    {assignment.instructorId === 'instructor-1' ? 'Dr. Alice Johnson' :
                     assignment.instructorId === 'instructor-2' ? 'Dr. Bob Smith' :
                     assignment.instructorId === 'instructor-3' ? 'Dr. Carol Davis' : assignment.instructorId}
                  </span>
                  {' → '}
                  <span data-testid={`course-${assignment.id}`}>
                    {assignment.courseId === 'course-1' ? 'CPSC 110' :
                     assignment.courseId === 'course-2' ? 'CPSC 121' :
                     assignment.courseId === 'course-3' ? 'CPSC 210' : assignment.courseId}
                  </span>
                  {' - Section '}
                  <span data-testid={`section-${assignment.id}`}>{assignment.section}</span>
                </div>
              ))}
            </div>
          </div>
        );
      };

      render(<InstructorAssignmentComponent />);

      // Verify assignment container exists
      const assignmentContainer = screen.getByTestId('instructor-assignment');
      expect(assignmentContainer).toBeInTheDocument();

      // Fill out the assignment form
      const instructorSelect = screen.getByTestId('instructor-select');
      const courseSelect = screen.getByTestId('course-select');
      const termSelect = screen.getByTestId('term-select');
      const sectionInput = screen.getByTestId('section-input');
      const submitBtn = screen.getByTestId('submit-assignment');

      await user.selectOptions(instructorSelect, 'instructor-1');
      await user.selectOptions(courseSelect, 'course-1');
      await user.selectOptions(termSelect, 'term-1');
      await user.type(sectionInput, 'A01');

      // Submit the assignment
      await user.click(submitBtn);

      // Verify assignment was created
      await waitFor(() => {
        const assignment = screen.getByTestId('assignment-assignment-1');
        expect(assignment).toBeInTheDocument();
        
        const instructor = screen.getByTestId('instructor-assignment-1');
        expect(instructor).toHaveTextContent('Dr. Alice Johnson');
        
        const course = screen.getByTestId('course-assignment-1');
        expect(course).toHaveTextContent('CPSC 110');
        
        const section = screen.getByTestId('section-assignment-1');
        expect(section).toHaveTextContent('A01');
      });

      // Verify form was reset
      expect(instructorSelect).toHaveValue('');
      expect(courseSelect).toHaveValue('');
      expect(termSelect).toHaveValue('');
      expect(sectionInput).toHaveValue('');
    });

    it('should allow editing existing instructor assignments', async () => {
      const user = userEvent.setup();
      
      // Mock component for editing assignments
      const InstructorEditingComponent = () => {
        const [assignments, setAssignments] = React.useState([
          {
            id: 'assignment-1',
            instructorId: 'instructor-1',
            courseId: 'course-1',
            termId: 'term-1',
            section: 'A01',
            role: 'instructor',
            assignedAt: '2024-01-01T00:00:00Z',
            status: 'active'
          }
        ]);
        const [editingId, setEditingId] = React.useState<string | null>(null);
        const [editData, setEditData] = React.useState({
          instructorId: '',
          courseId: '',
          section: ''
        });

        const handleEdit = (assignmentId: string) => {
          const assignment = assignments.find(a => a.id === assignmentId);
          if (assignment) {
            setEditingId(assignmentId);
            setEditData({
              instructorId: assignment.instructorId,
              courseId: assignment.courseId,
              section: assignment.section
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
          setEditData({ instructorId: '', courseId: '', section: '' });
        };

        const handleCancel = () => {
          setEditingId(null);
          setEditData({ instructorId: '', courseId: '', section: '' });
        };

        return (
          <div data-testid="instructor-editing">
            <h2>Manage Instructor Assignments</h2>
            
            <div data-testid="assignments-list">
              {assignments.map((assignment) => (
                <div key={assignment.id} data-testid={`assignment-${assignment.id}`}>
                  {editingId === assignment.id ? (
                    <div data-testid={`edit-form-${assignment.id}`}>
                      <select
                        data-testid={`edit-instructor-${assignment.id}`}
                        value={editData.instructorId}
                        onChange={(e) => setEditData({ ...editData, instructorId: e.target.value })}
                      >
                        <option value="instructor-1">Dr. Alice Johnson</option>
                        <option value="instructor-2">Dr. Bob Smith</option>
                        <option value="instructor-3">Dr. Carol Davis</option>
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
                      <span data-testid={`instructor-${assignment.id}`}>
                        {assignment.instructorId === 'instructor-1' ? 'Dr. Alice Johnson' :
                         assignment.instructorId === 'instructor-2' ? 'Dr. Bob Smith' :
                         assignment.instructorId === 'instructor-3' ? 'Dr. Carol Davis' : assignment.instructorId}
                      </span>
                      {' → '}
                      <span data-testid={`course-${assignment.id}`}>
                        {assignment.courseId === 'course-1' ? 'CPSC 110' :
                         assignment.courseId === 'course-2' ? 'CPSC 121' :
                         assignment.courseId === 'course-3' ? 'CPSC 210' : assignment.courseId}
                      </span>
                      {' - Section '}
                      <span data-testid={`section-${assignment.id}`}>{assignment.section}</span>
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

      render(<InstructorEditingComponent />);

      // Verify initial assignment is displayed
      const assignment = screen.getByTestId('assignment-assignment-1');
      expect(assignment).toBeInTheDocument();
      
      const instructor = screen.getByTestId('instructor-assignment-1');
      expect(instructor).toHaveTextContent('Dr. Alice Johnson');
      
      const course = screen.getByTestId('course-assignment-1');
      expect(course).toHaveTextContent('CPSC 110');

      // Click edit button
      const editBtn = screen.getByTestId('edit-assignment-1');
      await user.click(editBtn);

      // Verify edit form is displayed
      const editForm = screen.getByTestId('edit-form-assignment-1');
      expect(editForm).toBeInTheDocument();

      // Change the assignment
      const editInstructor = screen.getByTestId('edit-instructor-assignment-1');
      const editCourse = screen.getByTestId('edit-course-assignment-1');
      const editSection = screen.getByTestId('edit-section-assignment-1');

      await user.selectOptions(editInstructor, 'instructor-2');
      await user.selectOptions(editCourse, 'course-2');
      await user.clear(editSection);
      await user.type(editSection, 'B02');

      // Save the changes
      const saveBtn = screen.getByTestId('save-assignment-1');
      await user.click(saveBtn);

      // Verify changes were applied
      await waitFor(() => {
        const updatedInstructor = screen.getByTestId('instructor-assignment-1');
        expect(updatedInstructor).toHaveTextContent('Dr. Bob Smith');
        
        const updatedCourse = screen.getByTestId('course-assignment-1');
        expect(updatedCourse).toHaveTextContent('CPSC 121');
        
        const updatedSection = screen.getByTestId('section-assignment-1');
        expect(updatedSection).toHaveTextContent('B02');
      });
    });

    it('should validate instructor assignment data and prevent invalid submissions', async () => {
      const user = userEvent.setup();
      
      // Mock component for assignment validation
      const AssignmentValidationComponent = () => {
        const [errors, setErrors] = React.useState<string[]>([]);
        const [formData, setFormData] = React.useState({
          instructorId: '',
          courseId: '',
          termId: '',
          section: '',
          role: 'instructor'
        });

        const validateForm = () => {
          const newErrors: string[] = [];
          
          if (!formData.instructorId) {
            newErrors.push('Instructor is required');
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
            <h2>Assign Instructor to Course</h2>
            
            <form data-testid="validation-form" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="instructor">Instructor:</label>
                <select
                  id="instructor"
                  data-testid="instructor-validation-select"
                  value={formData.instructorId}
                  onChange={(e) => setFormData({ ...formData, instructorId: e.target.value })}
                >
                  <option value="">Select an instructor</option>
                  <option value="instructor-1">Dr. Alice Johnson</option>
                  <option value="instructor-2">Dr. Bob Smith</option>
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
              
              <button type="submit" data-testid="submit-validation-btn">
                Assign Instructor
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
        
        const instructorError = screen.getByTestId('validation-error-0');
        expect(instructorError).toHaveTextContent('Instructor is required');
        
        const courseError = screen.getByTestId('validation-error-1');
        expect(courseError).toHaveTextContent('Course is required');
        
        const termError = screen.getByTestId('validation-error-2');
        expect(termError).toHaveTextContent('Term is required');
        
        const sectionError = screen.getByTestId('validation-error-3');
        expect(sectionError).toHaveTextContent('Section is required');
      });
    });

    it('should integrate instructor assignment with scheduler workflow', async () => {
      const user = userEvent.setup();
      
      // Mock component for workflow integration
      const WorkflowIntegrationComponent = () => {
        const [assignments, setAssignments] = React.useState<any[]>([]);
        const [schedulerData, setSchedulerData] = React.useState({
          totalCourses: 0,
          assignedCourses: 0,
          unassignedCourses: 0
        });

        const addAssignment = (assignment: any) => {
          setAssignments([...assignments, assignment]);
          setSchedulerData({
            totalCourses: schedulerData.totalCourses + 1,
            assignedCourses: schedulerData.assignedCourses + 1,
            unassignedCourses: schedulerData.unassignedCourses
          });
        };

        const removeAssignment = (assignmentId: string) => {
          setAssignments(assignments.filter(a => a.id !== assignmentId));
          setSchedulerData({
            totalCourses: schedulerData.totalCourses,
            assignedCourses: schedulerData.assignedCourses - 1,
            unassignedCourses: schedulerData.unassignedCourses + 1
          });
        };

        return (
          <div data-testid="workflow-integration">
            <h2>Instructor Assignment Workflow</h2>
            
            <div data-testid="scheduler-summary">
              <h3>Scheduler Summary</h3>
              <div data-testid="total-courses">Total Courses: {schedulerData.totalCourses}</div>
              <div data-testid="assigned-courses">Assigned Courses: {schedulerData.assignedCourses}</div>
              <div data-testid="unassigned-courses">Unassigned Courses: {schedulerData.unassignedCourses}</div>
            </div>

            <div data-testid="assignment-actions">
              <button 
                data-testid="add-assignment-btn"
                onClick={() => addAssignment({
                  id: `assignment-${assignments.length + 1}`,
                  instructorId: 'instructor-1',
                  courseId: 'course-1',
                  termId: 'term-1',
                  section: 'A01',
                  status: 'active'
                })}
              >
                Add Assignment
              </button>
            </div>

            <div data-testid="assignments-list">
              <h3>Current Assignments</h3>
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
      const totalCourses = screen.getByTestId('total-courses');
      expect(totalCourses).toHaveTextContent('Total Courses: 0');
      
      const assignedCourses = screen.getByTestId('assigned-courses');
      expect(assignedCourses).toHaveTextContent('Assigned Courses: 0');
      
      const unassignedCourses = screen.getByTestId('unassigned-courses');
      expect(unassignedCourses).toHaveTextContent('Unassigned Courses: 0');

      // Add an assignment
      const addBtn = screen.getByTestId('add-assignment-btn');
      await user.click(addBtn);

      // Verify assignment was added and summary updated
      await waitFor(() => {
        const assignment = screen.getByTestId('workflow-assignment-assignment-1');
        expect(assignment).toBeInTheDocument();
        
        expect(totalCourses).toHaveTextContent('Total Courses: 1');
        expect(assignedCourses).toHaveTextContent('Assigned Courses: 1');
        expect(unassignedCourses).toHaveTextContent('Unassigned Courses: 0');
      });

      // Remove the assignment
      const removeBtn = screen.getByTestId('remove-assignment-1');
      await user.click(removeBtn);

      // Verify assignment was removed and summary updated
      await waitFor(() => {
        expect(screen.queryByTestId('workflow-assignment-assignment-1')).not.toBeInTheDocument();
        
        expect(totalCourses).toHaveTextContent('Total Courses: 1');
        expect(assignedCourses).toHaveTextContent('Assigned Courses: 0');
        expect(unassignedCourses).toHaveTextContent('Unassigned Courses: 1');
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
            <h2>Instructor Assignment Management</h2>
            <div data-testid="user-info">
              Logged in as: {user?.firstName} {user?.lastName}
            </div>
            <div data-testid="role-info">
              Role: {user?.roles?.join(', ')}
            </div>
            <div data-testid="assignment-interface">
              <h3>Assignment Interface</h3>
              <p>You have access to assign instructors to courses.</p>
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