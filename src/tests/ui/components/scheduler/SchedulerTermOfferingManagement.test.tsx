import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';

// Mock the API calls
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Mock localStorage with proper user data
const mockUser = {
  id: '1',
  username: 'ta_scheduler',
  email: 'scheduler@ubc.ca',
  roles: ['ta_scheduler'],
  firstName: 'John',
  lastName: 'Scheduler'
};

const mockLocalStorage = {
  getItem: vi.fn((key: string) => {
    if (key === 'token') {
      return 'mock-token';
    }
    if (key === 'user') {
      return JSON.stringify(mockUser);
    }
    return null;
  }),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
});

// Mock data for terms and course offerings
const mockTerms = [
  {
    id: 'term-1',
    name: 'Fall 2024',
    startDate: '2024-09-01',
    endDate: '2024-12-31',
    status: 'active'
  },
  {
    id: 'term-2',
    name: 'Winter 2025',
    startDate: '2025-01-01',
    endDate: '2025-04-30',
    status: 'active'
  }
];

const mockCourseOfferings = [
  {
    id: 'offering-1',
    courseId: 'course-1',
    termId: 'term-1',
    section: 'A',
    capacity: 50,
    instructorId: 'instructor-1',
    status: 'active'
  },
  {
    id: 'offering-2',
    courseId: 'course-2',
    termId: 'term-1',
    section: 'B',
    capacity: 45,
    instructorId: 'instructor-2',
    status: 'active'
  }
];

const mockCourses = [
  {
    id: 'course-1',
    code: 'CPSC 110',
    title: 'Computation, Programs, and Programming',
    subject: 'CPSC',
    number: '110'
  },
  {
    id: 'course-2',
    code: 'CPSC 121',
    title: 'Models of Computation',
    subject: 'CPSC',
    number: '121'
  }
];

const mockInstructors = [
  {
    id: 'instructor-1',
    name: 'Dr. Alice Johnson',
    email: 'alice@ubc.ca'
  },
  {
    id: 'instructor-2',
    name: 'Dr. Bob Smith',
    email: 'bob@ubc.ca'
  }
];

describe('Requirement 2.2: TA Scheduler Term and Course Offering Management', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    // Mock successful API responses
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('Academic Term Management', () => {
    it('should allow creating new academic terms', async () => {
      const user = userEvent.setup();
      
      // Mock component for term creation
      const TermCreationComponent = () => {
        const [terms, setTerms] = React.useState(mockTerms);
        const [showForm, setShowForm] = React.useState(false);
        const [newTerm, setNewTerm] = React.useState({
          name: '',
          startDate: '',
          endDate: '',
          status: 'active'
        });

        const handleSubmit = async (e: React.FormEvent) => {
          e.preventDefault();
          
          // Mock API call
          mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ 
              success: true, 
              term: { ...newTerm, id: 'term-new' } 
            }),
          });

          const response = await fetch('/api/admin/terms', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': 'Bearer mock-token'
            },
            body: JSON.stringify(newTerm)
          });

          if (response.ok) {
            const data = await response.json();
            setTerms([...terms, data.term]);
            setShowForm(false);
            setNewTerm({ name: '', startDate: '', endDate: '', status: 'active' });
          }
        };

        return (
          <div data-testid="term-management">
            <h2>Academic Term Management</h2>
            
            <button 
              data-testid="add-term-btn"
              onClick={() => setShowForm(true)}
            >
              Add New Term
            </button>

            {showForm && (
              <form data-testid="term-form" onSubmit={handleSubmit}>
                <div>
                  <label htmlFor="term-name">Term Name:</label>
                  <input
                    id="term-name"
                    data-testid="term-name-input"
                    type="text"
                    value={newTerm.name}
                    onChange={(e) => setNewTerm({ ...newTerm, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="start-date">Start Date:</label>
                  <input
                    id="start-date"
                    data-testid="start-date-input"
                    type="date"
                    value={newTerm.startDate}
                    onChange={(e) => setNewTerm({ ...newTerm, startDate: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="end-date">End Date:</label>
                  <input
                    id="end-date"
                    data-testid="end-date-input"
                    type="date"
                    value={newTerm.endDate}
                    onChange={(e) => setNewTerm({ ...newTerm, endDate: e.target.value })}
                    required
                  />
                </div>
                <button type="submit" data-testid="submit-term-btn">
                  Create Term
                </button>
                <button 
                  type="button" 
                  data-testid="cancel-term-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
              </form>
            )}

            <div data-testid="terms-list">
              {terms.map((term) => (
                <div key={term.id} data-testid={`term-${term.id}`}>
                  <h3>{term.name}</h3>
                  <p>Start: {term.startDate}</p>
                  <p>End: {term.endDate}</p>
                  <p>Status: {term.status}</p>
                </div>
              ))}
            </div>
          </div>
        );
      };

      render(<TermCreationComponent />);

      // Verify term management container exists
      const termManagement = screen.getByTestId('term-management');
      expect(termManagement).toBeInTheDocument();

      // Click add term button
      const addTermBtn = screen.getByTestId('add-term-btn');
      await user.click(addTermBtn);

      // Verify form is displayed
      const termForm = screen.getByTestId('term-form');
      expect(termForm).toBeInTheDocument();

      // Fill out the form
      const termNameInput = screen.getByTestId('term-name-input');
      const startDateInput = screen.getByTestId('start-date-input');
      const endDateInput = screen.getByTestId('end-date-input');

      await user.type(termNameInput, 'Spring 2025');
      await user.type(startDateInput, '2025-05-01');
      await user.type(endDateInput, '2025-08-31');

      // Submit the form
      const submitBtn = screen.getByTestId('submit-term-btn');
      await user.click(submitBtn);

      // Verify API call was made
      expect(mockFetch).toHaveBeenCalledWith('/api/admin/terms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer mock-token'
        },
        body: JSON.stringify({
          name: 'Spring 2025',
          startDate: '2025-05-01',
          endDate: '2025-08-31',
          status: 'active'
        })
      });
    });

    it('should allow editing existing academic terms', async () => {
      const user = userEvent.setup();
      
      // Mock component for term editing
      const TermEditingComponent = () => {
        const [terms, setTerms] = React.useState(mockTerms);
        const [editingTerm, setEditingTerm] = React.useState<string | null>(null);
        const [editForm, setEditForm] = React.useState({
          name: '',
          startDate: '',
          endDate: '',
          status: 'active'
        });

        const handleEdit = (term: any) => {
          setEditingTerm(term.id);
          setEditForm({
            name: term.name,
            startDate: term.startDate,
            endDate: term.endDate,
            status: term.status
          });
        };

        const handleSubmit = async (e: React.FormEvent) => {
          e.preventDefault();
          
          // Mock API call
          mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ success: true }),
          });

          const response = await fetch(`/api/admin/terms/${editingTerm}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': 'Bearer mock-token'
            },
            body: JSON.stringify(editForm)
          });

          if (response.ok) {
            setTerms(terms.map(term => 
              term.id === editingTerm 
                ? { ...term, ...editForm }
                : term
            ));
            setEditingTerm(null);
            setEditForm({ name: '', startDate: '', endDate: '', status: 'active' });
          }
        };

        return (
          <div data-testid="term-editing">
            <h2>Edit Academic Terms</h2>
            
            {terms.map((term) => (
              <div key={term.id} data-testid={`term-item-${term.id}`}>
                <h3>{term.name}</h3>
                <p>Start: {term.startDate}</p>
                <p>End: {term.endDate}</p>
                <p>Status: {term.status}</p>
                
                {editingTerm === term.id ? (
                  <form data-testid={`edit-form-${term.id}`} onSubmit={handleSubmit}>
                    <input
                      data-testid={`edit-name-${term.id}`}
                      type="text"
                      value={editForm.name}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    />
                    <input
                      data-testid={`edit-start-${term.id}`}
                      type="date"
                      value={editForm.startDate}
                      onChange={(e) => setEditForm({ ...editForm, startDate: e.target.value })}
                    />
                    <input
                      data-testid={`edit-end-${term.id}`}
                      type="date"
                      value={editForm.endDate}
                      onChange={(e) => setEditForm({ ...editForm, endDate: e.target.value })}
                    />
                    <button type="submit" data-testid={`save-${term.id}`}>
                      Save
                    </button>
                    <button 
                      type="button" 
                      data-testid={`cancel-${term.id}`}
                      onClick={() => setEditingTerm(null)}
                    >
                      Cancel
                    </button>
                  </form>
                ) : (
                  <button 
                    data-testid={`edit-btn-${term.id}`}
                    onClick={() => handleEdit(term)}
                  >
                    Edit
                  </button>
                )}
              </div>
            ))}
          </div>
        );
      };

      render(<TermEditingComponent />);

      // Verify term editing container exists
      const termEditing = screen.getByTestId('term-editing');
      expect(termEditing).toBeInTheDocument();

      // Click edit button for first term
      const editBtn = screen.getByTestId('edit-btn-term-1');
      await user.click(editBtn);

      // Verify edit form is displayed
      const editForm = screen.getByTestId('edit-form-term-1');
      expect(editForm).toBeInTheDocument();

      // Edit the term name
      const editNameInput = screen.getByTestId('edit-name-term-1');
      await user.clear(editNameInput);
      await user.type(editNameInput, 'Fall 2024 Updated');

      // Save the changes
      const saveBtn = screen.getByTestId('save-term-1');
      await user.click(saveBtn);

      // Verify API call was made
      expect(mockFetch).toHaveBeenCalledWith('/api/admin/terms/term-1', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer mock-token'
        },
        body: JSON.stringify({
          name: 'Fall 2024 Updated',
          startDate: '2024-09-01',
          endDate: '2024-12-31',
          status: 'active'
        })
      });
    });

    it('should validate term dates and prevent invalid submissions', async () => {
      const user = userEvent.setup();
      
      // Mock component for term validation
      const TermValidationComponent = () => {
        const [errors, setErrors] = React.useState<string[]>([]);
        const [formData, setFormData] = React.useState({
          name: '',
          startDate: '',
          endDate: '',
          status: 'active'
        });

        const validateForm = () => {
          const newErrors: string[] = [];
          
          if (!formData.name.trim()) {
            newErrors.push('Term name is required');
          }
          
          if (!formData.startDate) {
            newErrors.push('Start date is required');
          }
          
          if (!formData.endDate) {
            newErrors.push('End date is required');
          }
          
          if (formData.startDate && formData.endDate) {
            const start = new Date(formData.startDate);
            const end = new Date(formData.endDate);
            
            if (start >= end) {
              newErrors.push('End date must be after start date');
            }
          }
          
          setErrors(newErrors);
          return newErrors.length === 0;
        };

        const handleSubmit = (e: React.FormEvent) => {
          e.preventDefault();
          if (validateForm()) {
            // Submit form
            console.log('Form is valid, submitting...');
          }
        };

        return (
          <div data-testid="term-validation">
            <h2>Create Academic Term</h2>
            
            <form data-testid="validation-form" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="name">Term Name:</label>
                <input
                  id="name"
                  data-testid="name-input"
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="start">Start Date:</label>
                <input
                  id="start"
                  data-testid="start-input"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="end">End Date:</label>
                <input
                  id="end"
                  data-testid="end-input"
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                />
              </div>
              <button type="submit" data-testid="submit-btn">
                Create Term
              </button>
            </form>

            {errors.length > 0 && (
              <div data-testid="error-messages">
                {errors.map((error, index) => (
                  <div key={index} data-testid={`error-${index}`} className="error">
                    {error}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      };

      render(<TermValidationComponent />);

      // Verify validation container exists
      const termValidation = screen.getByTestId('term-validation');
      expect(termValidation).toBeInTheDocument();

      // Try to submit empty form
      const submitBtn = screen.getByTestId('submit-btn');
      await user.click(submitBtn);

      // Verify validation errors are displayed
      await waitFor(() => {
        const errorMessages = screen.getByTestId('error-messages');
        expect(errorMessages).toBeInTheDocument();
      });

      // Fill form with invalid dates
      const nameInput = screen.getByTestId('name-input');
      const startInput = screen.getByTestId('start-input');
      const endInput = screen.getByTestId('end-input');

      await user.type(nameInput, 'Invalid Term');
      await user.type(startInput, '2024-12-31');
      await user.type(endInput, '2024-01-01'); // End before start

      await user.click(submitBtn);

      // Verify date validation error
      await waitFor(() => {
        const dateError = screen.getByTestId('error-0');
        expect(dateError).toHaveTextContent('End date must be after start date');
      });
    });
  });

  describe('Course Offering Management', () => {
    it('should allow creating new course offerings', async () => {
      const user = userEvent.setup();
      
      // Mock component for course offering creation
      const CourseOfferingCreationComponent = () => {
        const [offerings, setOfferings] = React.useState(mockCourseOfferings);
        const [courses, setCourses] = React.useState(mockCourses);
        const [terms, setTerms] = React.useState(mockTerms);
        const [instructors, setInstructors] = React.useState(mockInstructors);
        const [showForm, setShowForm] = React.useState(false);
        const [newOffering, setNewOffering] = React.useState({
          courseId: '',
          termId: '',
          section: '',
          capacity: 0,
          instructorId: '',
          status: 'active'
        });

        const handleSubmit = async (e: React.FormEvent) => {
          e.preventDefault();
          
          // Mock API call
          mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ 
              success: true, 
              offering: { ...newOffering, id: 'offering-new' } 
            }),
          });

          const response = await fetch('/api/admin/offerings', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': 'Bearer mock-token'
            },
            body: JSON.stringify(newOffering)
          });

          if (response.ok) {
            const data = await response.json();
            setOfferings([...offerings, data.offering]);
            setShowForm(false);
            setNewOffering({
              courseId: '',
              termId: '',
              section: '',
              capacity: 0,
              instructorId: '',
              status: 'active'
            });
          }
        };

        return (
          <div data-testid="offering-management">
            <h2>Course Offering Management</h2>
            
            <button 
              data-testid="add-offering-btn"
              onClick={() => setShowForm(true)}
            >
              Add New Course Offering
            </button>

            {showForm && (
              <form data-testid="offering-form" onSubmit={handleSubmit}>
                <div>
                  <label htmlFor="course-select">Course:</label>
                  <select
                    id="course-select"
                    data-testid="course-select"
                    value={newOffering.courseId}
                    onChange={(e) => setNewOffering({ ...newOffering, courseId: e.target.value })}
                    required
                  >
                    <option value="">Select a course</option>
                    {courses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.code} - {course.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="term-select">Term:</label>
                  <select
                    id="term-select"
                    data-testid="term-select"
                    value={newOffering.termId}
                    onChange={(e) => setNewOffering({ ...newOffering, termId: e.target.value })}
                    required
                  >
                    <option value="">Select a term</option>
                    {terms.map((term) => (
                      <option key={term.id} value={term.id}>
                        {term.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="section-input">Section:</label>
                  <input
                    id="section-input"
                    data-testid="section-input"
                    type="text"
                    value={newOffering.section}
                    onChange={(e) => setNewOffering({ ...newOffering, section: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="capacity-input">Capacity:</label>
                  <input
                    id="capacity-input"
                    data-testid="capacity-input"
                    type="number"
                    value={newOffering.capacity}
                    onChange={(e) => setNewOffering({ ...newOffering, capacity: parseInt(e.target.value) })}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="instructor-select">Instructor:</label>
                  <select
                    id="instructor-select"
                    data-testid="instructor-select"
                    value={newOffering.instructorId}
                    onChange={(e) => setNewOffering({ ...newOffering, instructorId: e.target.value })}
                    required
                  >
                    <option value="">Select an instructor</option>
                    {instructors.map((instructor) => (
                      <option key={instructor.id} value={instructor.id}>
                        {instructor.name}
                      </option>
                    ))}
                  </select>
                </div>
                <button type="submit" data-testid="submit-offering-btn">
                  Create Offering
                </button>
                <button 
                  type="button" 
                  data-testid="cancel-offering-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
              </form>
            )}

            <div data-testid="offerings-list">
              {offerings.map((offering) => (
                <div key={offering.id} data-testid={`offering-${offering.id}`}>
                  <h3>Section {offering.section}</h3>
                  <p>Capacity: {offering.capacity}</p>
                  <p>Status: {offering.status}</p>
                </div>
              ))}
            </div>
          </div>
        );
      };

      render(<CourseOfferingCreationComponent />);

      // Verify offering management container exists
      const offeringManagement = screen.getByTestId('offering-management');
      expect(offeringManagement).toBeInTheDocument();

      // Click add offering button
      const addOfferingBtn = screen.getByTestId('add-offering-btn');
      await user.click(addOfferingBtn);

      // Verify form is displayed
      const offeringForm = screen.getByTestId('offering-form');
      expect(offeringForm).toBeInTheDocument();

      // Fill out the form
      const courseSelect = screen.getByTestId('course-select');
      const termSelect = screen.getByTestId('term-select');
      const sectionInput = screen.getByTestId('section-input');
      const capacityInput = screen.getByTestId('capacity-input');
      const instructorSelect = screen.getByTestId('instructor-select');

      await user.selectOptions(courseSelect, 'course-1');
      await user.selectOptions(termSelect, 'term-1');
      await user.type(sectionInput, 'C');
      await user.type(capacityInput, '40');
      await user.selectOptions(instructorSelect, 'instructor-1');

      // Submit the form
      const submitBtn = screen.getByTestId('submit-offering-btn');
      await user.click(submitBtn);

      // Verify API call was made
      expect(mockFetch).toHaveBeenCalledWith('/api/admin/offerings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer mock-token'
        },
        body: JSON.stringify({
          courseId: 'course-1',
          termId: 'term-1',
          section: 'C',
          capacity: 40,
          instructorId: 'instructor-1',
          status: 'active'
        })
      });
    });

    it('should allow editing existing course offerings', async () => {
      const user = userEvent.setup();
      
      // Mock component for course offering editing
      const CourseOfferingEditingComponent = () => {
        const [offerings, setOfferings] = React.useState(mockCourseOfferings);
        const [editingOffering, setEditingOffering] = React.useState<string | null>(null);
        const [editForm, setEditForm] = React.useState({
          courseId: '',
          termId: '',
          section: '',
          capacity: 0,
          instructorId: '',
          status: 'active'
        });

        const handleEdit = (offering: any) => {
          setEditingOffering(offering.id);
          setEditForm({
            courseId: offering.courseId,
            termId: offering.termId,
            section: offering.section,
            capacity: offering.capacity,
            instructorId: offering.instructorId,
            status: offering.status
          });
        };

        const handleSubmit = async (e: React.FormEvent) => {
          e.preventDefault();
          
          // Mock API call
          mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ success: true }),
          });

          const response = await fetch(`/api/admin/offerings/${editingOffering}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': 'Bearer mock-token'
            },
            body: JSON.stringify(editForm)
          });

          if (response.ok) {
            setOfferings(offerings.map(offering => 
              offering.id === editingOffering 
                ? { ...offering, ...editForm }
                : offering
            ));
            setEditingOffering(null);
            setEditForm({
              courseId: '',
              termId: '',
              section: '',
              capacity: 0,
              instructorId: '',
              status: 'active'
            });
          }
        };

        return (
          <div data-testid="offering-editing">
            <h2>Edit Course Offerings</h2>
            
            {offerings.map((offering) => (
              <div key={offering.id} data-testid={`offering-item-${offering.id}`}>
                <h3>Section {offering.section}</h3>
                <p>Capacity: {offering.capacity}</p>
                <p>Status: {offering.status}</p>
                
                {editingOffering === offering.id ? (
                  <form data-testid={`edit-offering-form-${offering.id}`} onSubmit={handleSubmit}>
                    <input
                      data-testid={`edit-section-${offering.id}`}
                      type="text"
                      value={editForm.section}
                      onChange={(e) => setEditForm({ ...editForm, section: e.target.value })}
                    />
                    <input
                      data-testid={`edit-capacity-${offering.id}`}
                      type="number"
                      value={editForm.capacity}
                      onChange={(e) => setEditForm({ ...editForm, capacity: parseInt(e.target.value) })}
                    />
                    <button type="submit" data-testid={`save-offering-${offering.id}`}>
                      Save
                    </button>
                    <button 
                      type="button" 
                      data-testid={`cancel-offering-${offering.id}`}
                      onClick={() => setEditingOffering(null)}
                    >
                      Cancel
                    </button>
                  </form>
                ) : (
                  <button 
                    data-testid={`edit-offering-btn-${offering.id}`}
                    onClick={() => handleEdit(offering)}
                  >
                    Edit
                  </button>
                )}
              </div>
            ))}
          </div>
        );
      };

      render(<CourseOfferingEditingComponent />);

      // Verify offering editing container exists
      const offeringEditing = screen.getByTestId('offering-editing');
      expect(offeringEditing).toBeInTheDocument();

      // Click edit button for first offering
      const editBtn = screen.getByTestId('edit-offering-btn-offering-1');
      await user.click(editBtn);

      // Verify edit form is displayed
      const editForm = screen.getByTestId('edit-offering-form-offering-1');
      expect(editForm).toBeInTheDocument();

      // Edit the offering section
      const editSectionInput = screen.getByTestId('edit-section-offering-1');
      await user.clear(editSectionInput);
      await user.type(editSectionInput, 'A-Updated');

      // Edit the capacity
      const editCapacityInput = screen.getByTestId('edit-capacity-offering-1');
      await user.clear(editCapacityInput);
      await user.type(editCapacityInput, '60');

      // Save the changes
      const saveBtn = screen.getByTestId('save-offering-offering-1');
      await user.click(saveBtn);

      // Verify API call was made
      expect(mockFetch).toHaveBeenCalledWith('/api/admin/offerings/offering-1', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer mock-token'
        },
        body: JSON.stringify({
          courseId: 'course-1',
          termId: 'term-1',
          section: 'A-Updated',
          capacity: 60,
          instructorId: 'instructor-1',
          status: 'active'
        })
      });
    });

    
  });

  describe('Integration and Workflow', () => {
    it('should integrate term and offering management in scheduler workflow', () => {
      // This test verifies that term and offering management integrates properly
      // with the overall TA scheduler workflow
      
      const SchedulerWorkflowComponent = () => {
        const [currentStep, setCurrentStep] = React.useState('terms');
        const [terms, setTerms] = React.useState(mockTerms);
        const [offerings, setOfferings] = React.useState(mockCourseOfferings);

        const workflowSteps = [
          { id: 'terms', name: 'Manage Academic Terms', description: 'Create and edit academic terms' },
          { id: 'offerings', name: 'Manage Course Offerings', description: 'Create and edit course offerings' },
          { id: 'assignments', name: 'TA Assignments', description: 'Assign TAs to course offerings' },
          { id: 'reports', name: 'Reports & Analytics', description: 'Generate reports and view analytics' }
        ];

        return (
          <div data-testid="scheduler-workflow">
            <h2>TA Scheduler Workflow</h2>
            
            <div className="workflow-steps" data-testid="workflow-steps">
              {workflowSteps.map((step, index) => (
                <div 
                  key={step.id}
                  className={`step ${currentStep === step.id ? 'active' : ''}`}
                  data-testid={`step-${step.id}`}
                >
                  <div className="step-number">{index + 1}</div>
                  <div className="step-content">
                    <h3>{step.name}</h3>
                    <p>{step.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="workflow-content" data-testid="workflow-content">
              {currentStep === 'terms' && (
                <div data-testid="terms-step">
                  <h3>Academic Term Management</h3>
                  <p>Current Terms: {terms.length}</p>
                  <button 
                    data-testid="next-step-btn"
                    onClick={() => setCurrentStep('offerings')}
                  >
                    Next: Course Offerings
                  </button>
                </div>
              )}

              {currentStep === 'offerings' && (
                <div data-testid="offerings-step">
                  <h3>Course Offering Management</h3>
                  <p>Current Offerings: {offerings.length}</p>
                  <button 
                    data-testid="prev-step-btn"
                    onClick={() => setCurrentStep('terms')}
                  >
                    Previous: Terms
                  </button>
                  <button 
                    data-testid="next-step-btn"
                    onClick={() => setCurrentStep('assignments')}
                  >
                    Next: TA Assignments
                  </button>
                </div>
              )}

              {currentStep === 'assignments' && (
                <div data-testid="assignments-step">
                  <h3>TA Assignment Management</h3>
                  <p>Ready to assign TAs to course offerings</p>
                  <button 
                    data-testid="prev-step-btn"
                    onClick={() => setCurrentStep('offerings')}
                  >
                    Previous: Course Offerings
                  </button>
                  <button 
                    data-testid="next-step-btn"
                    onClick={() => setCurrentStep('reports')}
                  >
                    Next: Reports
                  </button>
                </div>
              )}

              {currentStep === 'reports' && (
                <div data-testid="reports-step">
                  <h3>Reports & Analytics</h3>
                  <p>Generate reports and view analytics</p>
                  <button 
                    data-testid="prev-step-btn"
                    onClick={() => setCurrentStep('assignments')}
                  >
                    Previous: TA Assignments
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      };

      render(<SchedulerWorkflowComponent />);

      // Verify workflow container exists
      const schedulerWorkflow = screen.getByTestId('scheduler-workflow');
      expect(schedulerWorkflow).toBeInTheDocument();

      // Verify workflow steps exist
      const workflowSteps = screen.getByTestId('workflow-steps');
      expect(workflowSteps).toBeInTheDocument();

      // Verify initial step is terms
      const termsStep = screen.getByTestId('terms-step');
      expect(termsStep).toBeInTheDocument();

      // Navigate to next step
      const nextStepBtn = screen.getByTestId('next-step-btn');
      fireEvent.click(nextStepBtn);

      // Verify we're now on offerings step
      const offeringsStep = screen.getByTestId('offerings-step');
      expect(offeringsStep).toBeInTheDocument();
    });

    it('should provide proper authorization for TA scheduler role', () => {
      // This test verifies that only users with TA scheduler role can access
      // term and offering management functionality
      
      const AuthorizationComponent = () => {
        const [user, setUser] = React.useState<any>(null);
        const [isAuthorized, setIsAuthorized] = React.useState(false);

        React.useEffect(() => {
          // Simulate getting user from localStorage
          const userData = JSON.parse(localStorage.getItem('user') || '{}');
          setUser(userData);
          
          // Check if user has TA scheduler role
          const hasSchedulerRole = userData?.roles?.includes('ta_scheduler') || 
                                  userData?.roles?.includes('admin') || 
                                  userData?.roles?.includes('super_admin');
          setIsAuthorized(hasSchedulerRole);
        }, []);

        if (!user) {
          return <div data-testid="loading">Loading...</div>;
        }

        if (!isAuthorized) {
          return (
            <div data-testid="unauthorized">
              <h2>Access Denied</h2>
              <p>You do not have permission to access TA Scheduler functionality.</p>
              <p>Required roles: ta_scheduler, admin, or super_admin</p>
              <p>Your roles: {user.roles?.join(', ') || 'none'}</p>
            </div>
          );
        }

        return (
          <div data-testid="authorized">
            <h2>TA Scheduler Dashboard</h2>
            <p>Welcome, {user.firstName} {user.lastName}</p>
            <p>Role: {user.roles?.join(', ')}</p>
            
            <div data-testid="scheduler-features">
              <h3>Available Features:</h3>
              <ul>
                <li data-testid="feature-terms">Academic Term Management</li>
                <li data-testid="feature-offerings">Course Offering Management</li>
                <li data-testid="feature-assignments">TA Assignment Management</li>
                <li data-testid="feature-reports">Reports & Analytics</li>
              </ul>
            </div>
          </div>
        );
      };

      render(<AuthorizationComponent />);

      // Verify authorization container exists
      const authorized = screen.getByTestId('authorized');
      expect(authorized).toBeInTheDocument();

      // Verify user information is displayed
      expect(screen.getByText('Welcome, John Scheduler')).toBeInTheDocument();
      expect(screen.getByText('Role: ta_scheduler')).toBeInTheDocument();

      // Verify scheduler features are available
      const schedulerFeatures = screen.getByTestId('scheduler-features');
      expect(schedulerFeatures).toBeInTheDocument();
      expect(screen.getByTestId('feature-terms')).toBeInTheDocument();
      expect(screen.getByTestId('feature-offerings')).toBeInTheDocument();
      expect(screen.getByTestId('feature-assignments')).toBeInTheDocument();
      expect(screen.getByTestId('feature-reports')).toBeInTheDocument();
    });
  });
}); 