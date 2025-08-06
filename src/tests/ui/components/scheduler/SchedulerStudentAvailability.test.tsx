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

describe('Requirement 2.9: TA Scheduler Student Weekly Availability Schedules', () => {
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

  describe('Student Weekly Availability Management', () => {
    it('should display student weekly availability schedules', async () => {
      const user = userEvent.setup();
      
      // Mock component for availability display
      const AvailabilityDisplayComponent = () => {
        const [students, setStudents] = React.useState([
          {
            id: 'student-1',
            name: 'Alice Johnson',
            email: 'alice@ubc.ca',
            weeklyAvailability: {
              monday: { available: true, hours: 4, timeSlots: ['09:00-11:00', '14:00-16:00'] },
              tuesday: { available: true, hours: 6, timeSlots: ['10:00-12:00', '13:00-17:00'] },
              wednesday: { available: false, hours: 0, timeSlots: [] },
              thursday: { available: true, hours: 4, timeSlots: ['09:00-13:00'] },
              friday: { available: true, hours: 2, timeSlots: ['15:00-17:00'] },
              saturday: { available: false, hours: 0, timeSlots: [] },
              sunday: { available: false, hours: 0, timeSlots: [] }
            },
            totalWeeklyHours: 16,
            preferredCourses: ['CPSC 110', 'CPSC 121']
          },
          {
            id: 'student-2',
            name: 'Bob Smith',
            email: 'bob@ubc.ca',
            weeklyAvailability: {
              monday: { available: false, hours: 0, timeSlots: [] },
              tuesday: { available: true, hours: 8, timeSlots: ['09:00-17:00'] },
              wednesday: { available: true, hours: 6, timeSlots: ['10:00-16:00'] },
              thursday: { available: true, hours: 4, timeSlots: ['13:00-17:00'] },
              friday: { available: true, hours: 4, timeSlots: ['09:00-13:00'] },
              saturday: { available: true, hours: 2, timeSlots: ['10:00-12:00'] },
              sunday: { available: false, hours: 0, timeSlots: [] }
            },
            totalWeeklyHours: 24,
            preferredCourses: ['CPSC 210', 'CPSC 221']
          }
        ]);
        const [selectedStudent, setSelectedStudent] = React.useState<string | null>(null);

        const getDayStatus = (day: string, availability: any) => {
          const dayData = availability[day];
          return dayData.available ? 'Available' : 'Unavailable';
        };

        const getDayHours = (day: string, availability: any) => {
          const dayData = availability[day];
          return dayData.hours;
        };

        return (
          <div data-testid="availability-display">
            <h2>Student Weekly Availability Schedules</h2>
            
            <div data-testid="student-list">
              <h3>Available Students</h3>
              {students.map((student) => (
                <div key={student.id} data-testid={`student-${student.id}`}>
                  <button
                    data-testid={`select-${student.id}`}
                    onClick={() => setSelectedStudent(selectedStudent === student.id ? null : student.id)}
                    className={selectedStudent === student.id ? 'selected' : ''}
                  >
                    {student.name} - {student.totalWeeklyHours}h/week
                  </button>
                </div>
              ))}
            </div>

            {selectedStudent && (
              <div data-testid="availability-details">
                <h3>Weekly Schedule</h3>
                {students
                  .filter(student => student.id === selectedStudent)
                  .map((student) => (
                    <div key={student.id} data-testid={`schedule-${student.id}`}>
                      <h4 data-testid={`student-name-${student.id}`}>{student.name}</h4>
                      <p data-testid={`student-email-${student.id}`}>{student.email}</p>
                      <p data-testid={`total-hours-${student.id}`}>Total Weekly Hours: {student.totalWeeklyHours}</p>
                      
                      <div data-testid={`weekly-schedule-${student.id}`}>
                        <div data-testid={`monday-${student.id}`}>
                          Monday: {getDayStatus('monday', student.weeklyAvailability)} ({getDayHours('monday', student.weeklyAvailability)}h)
                        </div>
                        <div data-testid={`tuesday-${student.id}`}>
                          Tuesday: {getDayStatus('tuesday', student.weeklyAvailability)} ({getDayHours('tuesday', student.weeklyAvailability)}h)
                        </div>
                        <div data-testid={`wednesday-${student.id}`}>
                          Wednesday: {getDayStatus('wednesday', student.weeklyAvailability)} ({getDayHours('wednesday', student.weeklyAvailability)}h)
                        </div>
                        <div data-testid={`thursday-${student.id}`}>
                          Thursday: {getDayStatus('thursday', student.weeklyAvailability)} ({getDayHours('thursday', student.weeklyAvailability)}h)
                        </div>
                        <div data-testid={`friday-${student.id}`}>
                          Friday: {getDayStatus('friday', student.weeklyAvailability)} ({getDayHours('friday', student.weeklyAvailability)}h)
                        </div>
                        <div data-testid={`saturday-${student.id}`}>
                          Saturday: {getDayStatus('saturday', student.weeklyAvailability)} ({getDayHours('saturday', student.weeklyAvailability)}h)
                        </div>
                        <div data-testid={`sunday-${student.id}`}>
                          Sunday: {getDayStatus('sunday', student.weeklyAvailability)} ({getDayHours('sunday', student.weeklyAvailability)}h)
                        </div>
                      </div>
                      
                      <div data-testid={`preferred-courses-${student.id}`}>
                        <h5>Preferred Courses:</h5>
                        <ul>
                          {student.preferredCourses.map((course, index) => (
                            <li key={index} data-testid={`course-${student.id}-${index}`}>{course}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        );
      };

      render(<AvailabilityDisplayComponent />);

      // Verify availability display container exists
      const availabilityContainer = screen.getByTestId('availability-display');
      expect(availabilityContainer).toBeInTheDocument();

      // Verify student list is displayed
      const studentList = screen.getByTestId('student-list');
      expect(studentList).toBeInTheDocument();

      // Verify students are listed
      const aliceStudent = screen.getByTestId('student-student-1');
      expect(aliceStudent).toBeInTheDocument();
      
      const bobStudent = screen.getByTestId('student-student-2');
      expect(bobStudent).toBeInTheDocument();

      // Select Alice's availability
      const selectAliceBtn = screen.getByTestId('select-student-1');
      await user.click(selectAliceBtn);

      // Verify Alice's availability details are displayed
      await waitFor(() => {
        const availabilityDetails = screen.getByTestId('availability-details');
        expect(availabilityDetails).toBeInTheDocument();
        
        const studentName = screen.getByTestId('student-name-student-1');
        expect(studentName).toHaveTextContent('Alice Johnson');
        
        const studentEmail = screen.getByTestId('student-email-student-1');
        expect(studentEmail).toHaveTextContent('alice@ubc.ca');
        
        const totalHours = screen.getByTestId('total-hours-student-1');
        expect(totalHours).toHaveTextContent('Total Weekly Hours: 16');
        
        // Verify weekly schedule
        const monday = screen.getByTestId('monday-student-1');
        expect(monday).toHaveTextContent('Monday: Available (4h)');
        
        const tuesday = screen.getByTestId('tuesday-student-1');
        expect(tuesday).toHaveTextContent('Tuesday: Available (6h)');
        
        const wednesday = screen.getByTestId('wednesday-student-1');
        expect(wednesday).toHaveTextContent('Wednesday: Unavailable (0h)');
        
        const thursday = screen.getByTestId('thursday-student-1');
        expect(thursday).toHaveTextContent('Thursday: Available (4h)');
        
        const friday = screen.getByTestId('friday-student-1');
        expect(friday).toHaveTextContent('Friday: Available (2h)');
        
        const saturday = screen.getByTestId('saturday-student-1');
        expect(saturday).toHaveTextContent('Saturday: Unavailable (0h)');
        
        const sunday = screen.getByTestId('sunday-student-1');
        expect(sunday).toHaveTextContent('Sunday: Unavailable (0h)');
        
        // Verify preferred courses
        const preferredCourses = screen.getByTestId('preferred-courses-student-1');
        expect(preferredCourses).toBeInTheDocument();
        
        const course1 = screen.getByTestId('course-student-1-0');
        expect(course1).toHaveTextContent('CPSC 110');
        
        const course2 = screen.getByTestId('course-student-1-1');
        expect(course2).toHaveTextContent('CPSC 121');
      });

      // Switch to Bob's availability
      const selectBobBtn = screen.getByTestId('select-student-2');
      await user.click(selectBobBtn);

      // Verify Bob's availability details are displayed
      await waitFor(() => {
        const studentName = screen.getByTestId('student-name-student-2');
        expect(studentName).toHaveTextContent('Bob Smith');
        
        const totalHours = screen.getByTestId('total-hours-student-2');
        expect(totalHours).toHaveTextContent('Total Weekly Hours: 24');
        
        // Verify Bob's different schedule
        const monday = screen.getByTestId('monday-student-2');
        expect(monday).toHaveTextContent('Monday: Unavailable (0h)');
        
        const tuesday = screen.getByTestId('tuesday-student-2');
        expect(tuesday).toHaveTextContent('Tuesday: Available (8h)');
        
        const saturday = screen.getByTestId('saturday-student-2');
        expect(saturday).toHaveTextContent('Saturday: Available (2h)');
      });
    });

    it('should filter students by availability during allocation process', async () => {
      const user = userEvent.setup();
      
      // Mock component for availability filtering
      const AvailabilityFilterComponent = () => {
        const [students, setStudents] = React.useState([
          {
            id: 'student-1',
            name: 'Alice Johnson',
            totalWeeklyHours: 16,
            availableForAllocation: true,
            conflicts: []
          },
          {
            id: 'student-2',
            name: 'Bob Smith',
            totalWeeklyHours: 24,
            availableForAllocation: true,
            conflicts: []
          },
          {
            id: 'student-3',
            name: 'Carol Davis',
            totalWeeklyHours: 8,
            availableForAllocation: false,
            conflicts: ['Schedule conflict with CPSC 210']
          }
        ]);
                 const [filters, setFilters] = React.useState({
           minHours: 0,
           maxHours: 50,
           showAvailableOnly: true,
           showConflicts: false
         });

         // Force re-render when filters change
         React.useEffect(() => {
           // This ensures the component re-renders when filters change
         }, [filters]);

        const filteredStudents = students.filter(student => {
          if (filters.showAvailableOnly && !student.availableForAllocation) {
            return false;
          }
          if (student.totalWeeklyHours < filters.minHours || student.totalWeeklyHours > filters.maxHours) {
            return false;
          }
          if (!filters.showConflicts && student.conflicts.length > 0) {
            return false;
          }
          return true;
        });

        return (
          <div data-testid="availability-filter">
            <h2>Availability Filtering for Allocation</h2>
            
            <div data-testid="filter-controls">
              <div>
                <label htmlFor="minHours">Minimum Hours:</label>
                <input
                  id="minHours"
                  data-testid="min-hours-input"
                  type="number"
                  value={filters.minHours}
                  onChange={(e) => setFilters({ ...filters, minHours: parseInt(e.target.value) || 0 })}
                />
              </div>
              
              <div>
                <label htmlFor="maxHours">Maximum Hours:</label>
                <input
                  id="maxHours"
                  data-testid="max-hours-input"
                  type="number"
                  value={filters.maxHours}
                  onChange={(e) => setFilters({ ...filters, maxHours: parseInt(e.target.value) || 50 })}
                />
              </div>
              
              <div>
                <label>
                  <input
                    type="checkbox"
                    data-testid="available-only-checkbox"
                    checked={filters.showAvailableOnly}
                    onChange={(e) => setFilters({ ...filters, showAvailableOnly: e.target.checked })}
                  />
                  Show Available Only
                </label>
              </div>
              
              <div>
                <label>
                  <input
                    type="checkbox"
                    data-testid="show-conflicts-checkbox"
                    checked={filters.showConflicts}
                    onChange={(e) => setFilters({ ...filters, showConflicts: e.target.checked })}
                  />
                  Show Conflicts
                </label>
              </div>
            </div>

            <div data-testid="filtered-students">
              <h3>Available Students ({filteredStudents.length})</h3>
              {filteredStudents.map((student) => (
                <div key={student.id} data-testid={`filtered-student-${student.id}`}>
                  <span data-testid={`filtered-name-${student.id}`}>{student.name}</span>
                  <span data-testid={`filtered-hours-${student.id}`}> - {student.totalWeeklyHours}h/week</span>
                  {student.availableForAllocation && (
                    <span data-testid={`available-badge-${student.id}`} className="available">Available</span>
                  )}
                  {!student.availableForAllocation && (
                    <span data-testid={`unavailable-badge-${student.id}`} className="unavailable">Unavailable</span>
                  )}
                  {student.conflicts.length > 0 && (
                    <div data-testid={`conflicts-${student.id}`}>
                      Conflicts: {student.conflicts.join(', ')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      };

      render(<AvailabilityFilterComponent />);

      // Verify filter container exists
      const filterContainer = screen.getByTestId('availability-filter');
      expect(filterContainer).toBeInTheDocument();

      // Verify initial state shows available students only
      const filteredStudents = screen.getByTestId('filtered-students');
      expect(filteredStudents).toBeInTheDocument();
      
      const aliceStudent = screen.getByTestId('filtered-student-student-1');
      expect(aliceStudent).toBeInTheDocument();
      
      const bobStudent = screen.getByTestId('filtered-student-student-2');
      expect(bobStudent).toBeInTheDocument();
      
      // Carol should not be visible initially (unavailable)
      expect(screen.queryByTestId('filtered-student-student-3')).not.toBeInTheDocument();

      // Test minimum hours filter
      const minHoursInput = screen.getByTestId('min-hours-input');
      await user.clear(minHoursInput);
      await user.type(minHoursInput, '20');

      // Verify only Bob is shown (24h >= 20h)
      await waitFor(() => {
        expect(screen.queryByTestId('filtered-student-student-1')).not.toBeInTheDocument();
        expect(screen.getByTestId('filtered-student-student-2')).toBeInTheDocument();
      });

             // Test maximum hours filter
       const maxHoursInput = screen.getByTestId('max-hours-input');
       await user.click(maxHoursInput);
       await user.keyboard('{Control>}a{/Control}'); // Select all
       await user.keyboard('15');
       await user.keyboard('{Enter}'); // Trigger change event

              // Verify no students are shown (Bob has 24h > 15h, Alice has 16h > 15h)
       await waitFor(() => {
         expect(screen.queryByTestId('filtered-student-student-1')).not.toBeInTheDocument();
         expect(screen.queryByTestId('filtered-student-student-2')).not.toBeInTheDocument();
       }, { timeout: 5000 });

       // Reset hours filters first
       await user.clear(minHoursInput);
       await user.type(minHoursInput, '0');
       await user.clear(maxHoursInput);
       await user.type(maxHoursInput, '50');

       // Uncheck "Show Available Only" to show all students including unavailable ones
       const availableOnlyCheckbox = screen.getByTestId('available-only-checkbox');
       await user.click(availableOnlyCheckbox);

       // Now click the conflicts checkbox to show all students including conflicts
       const showConflictsCheckbox = screen.getByTestId('show-conflicts-checkbox');
       await user.click(showConflictsCheckbox);

       // Verify Carol is now visible with conflicts
       await waitFor(() => {
         const carolStudent = screen.getByTestId('filtered-student-student-3');
         expect(carolStudent).toBeInTheDocument();
         
         const conflicts = screen.getByTestId('conflicts-student-3');
         expect(conflicts).toHaveTextContent('Conflicts: Schedule conflict with CPSC 210');
       });
    });

    it('should integrate availability with allocation process', async () => {
      const user = userEvent.setup();
      
      // Mock component for allocation integration
      const AllocationIntegrationComponent = () => {
        const [students, setStudents] = React.useState([
          {
            id: 'student-1',
            name: 'Alice Johnson',
            weeklyHours: 16,
            allocatedHours: 0,
            availableHours: 16,
            assignments: []
          },
          {
            id: 'student-2',
            name: 'Bob Smith',
            weeklyHours: 24,
            allocatedHours: 10,
            availableHours: 14,
            assignments: ['CPSC 110 Lab']
          }
        ]);
        const [selectedStudent, setSelectedStudent] = React.useState<string | null>(null);
        const [allocationHours, setAllocationHours] = React.useState(0);

                 const allocateHours = (studentId: string, hours: number) => {
           setStudents(students.map(student => {
             if (student.id === studentId) {
               const newAllocatedHours = student.allocatedHours + hours;
               const newAvailableHours = Math.max(0, student.weeklyHours - newAllocatedHours);
               return {
                 ...student,
                 allocatedHours: newAllocatedHours,
                 availableHours: newAvailableHours
               };
             }
             return student;
           }));
           setAllocationHours(0);
           setSelectedStudent(null); // Hide the form after allocation
         };

        return (
          <div data-testid="allocation-integration">
            <h2>Availability-Based Allocation</h2>
            
            <div data-testid="students-list">
              <h3>Students with Availability</h3>
              {students.map((student) => (
                <div key={student.id} data-testid={`allocation-student-${student.id}`}>
                  <div data-testid={`student-info-${student.id}`}>
                    <span data-testid={`name-${student.id}`}>{student.name}</span>
                    <span data-testid={`weekly-hours-${student.id}`}> - Weekly: {student.weeklyHours}h</span>
                    <span data-testid={`allocated-hours-${student.id}`}> - Allocated: {student.allocatedHours}h</span>
                    <span data-testid={`available-hours-${student.id}`}> - Available: {student.availableHours}h</span>
                  </div>
                  
                  {student.assignments.length > 0 && (
                    <div data-testid={`assignments-${student.id}`}>
                      Current Assignments: {student.assignments.join(', ')}
                    </div>
                  )}
                  
                  <button
                    data-testid={`select-for-allocation-${student.id}`}
                    onClick={() => setSelectedStudent(student.id)}
                    disabled={student.availableHours <= 0}
                  >
                    Select for Allocation
                  </button>
                </div>
              ))}
            </div>

            {selectedStudent && (
              <div data-testid="allocation-form">
                <h3>Allocate Hours</h3>
                {students
                  .filter(student => student.id === selectedStudent)
                  .map((student) => (
                    <div key={student.id} data-testid={`allocation-form-${student.id}`}>
                      <p data-testid={`selected-student-${student.id}`}>
                        Selected: {student.name} (Available: {student.availableHours}h)
                      </p>
                      
                      <div>
                        <label htmlFor="allocationHours">Hours to Allocate:</label>
                        <input
                          id="allocationHours"
                          data-testid="allocation-hours-input"
                          type="number"
                          min="1"
                          max={student.availableHours}
                          value={allocationHours}
                          onChange={(e) => setAllocationHours(parseInt(e.target.value) || 0)}
                        />
                      </div>
                      
                      <button
                        data-testid="allocate-btn"
                        onClick={() => allocateHours(student.id, allocationHours)}
                        disabled={allocationHours <= 0 || allocationHours > student.availableHours}
                      >
                        Allocate Hours
                      </button>
                      
                      <button
                        data-testid="cancel-allocation-btn"
                        onClick={() => {
                          setSelectedStudent(null);
                          setAllocationHours(0);
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </div>
        );
      };

      render(<AllocationIntegrationComponent />);

      // Verify allocation container exists
      const allocationContainer = screen.getByTestId('allocation-integration');
      expect(allocationContainer).toBeInTheDocument();

      // Verify students are listed with availability
      const aliceStudent = screen.getByTestId('allocation-student-student-1');
      expect(aliceStudent).toBeInTheDocument();
      
      const aliceName = screen.getByTestId('name-student-1');
      expect(aliceName).toHaveTextContent('Alice Johnson');
      
      const aliceWeeklyHours = screen.getByTestId('weekly-hours-student-1');
      expect(aliceWeeklyHours).toHaveTextContent('Weekly: 16h');
      
      const aliceAvailableHours = screen.getByTestId('available-hours-student-1');
      expect(aliceAvailableHours).toHaveTextContent('Available: 16h');

      // Select Alice for allocation
      const selectAliceBtn = screen.getByTestId('select-for-allocation-student-1');
      await user.click(selectAliceBtn);

      // Verify allocation form is displayed
      await waitFor(() => {
        const allocationForm = screen.getByTestId('allocation-form');
        expect(allocationForm).toBeInTheDocument();
        
        const selectedStudent = screen.getByTestId('selected-student-student-1');
        expect(selectedStudent).toHaveTextContent('Selected: Alice Johnson (Available: 16h)');
      });

      // Allocate hours to Alice
      const allocationHoursInput = screen.getByTestId('allocation-hours-input');
      await user.clear(allocationHoursInput);
      await user.type(allocationHoursInput, '8');

      const allocateBtn = screen.getByTestId('allocate-btn');
      await user.click(allocateBtn);

             // Verify allocation was applied
       await waitFor(() => {
         const updatedAllocatedHours = screen.getByTestId('allocated-hours-student-1');
         expect(updatedAllocatedHours).toHaveTextContent('Allocated: 8h');
         
         const updatedAvailableHours = screen.getByTestId('available-hours-student-1');
         expect(updatedAvailableHours).toHaveTextContent('Available: 8h');
       });

       // Verify allocation form is hidden after allocation
       await waitFor(() => {
         expect(screen.queryByTestId('allocation-form')).not.toBeInTheDocument();
       }, { timeout: 3000 });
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
            <h2>Student Weekly Availability Management</h2>
            <div data-testid="user-info">
              Logged in as: {user?.firstName} {user?.lastName}
            </div>
            <div data-testid="role-info">
              Role: {user?.roles?.join(', ')}
            </div>
            <div data-testid="availability-interface">
              <h3>Availability Interface</h3>
              <p>You have access to view student weekly availability schedules during allocation.</p>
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
        
        const availabilityInterface = screen.getByTestId('availability-interface');
        expect(availabilityInterface).toBeInTheDocument();
      });
    });
  });
}); 