import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useToast } from '@/components/ui/use-toast';
import TARequestForm from '@/components/instructor/TARequestForm';

// Mock the toast hook
vi.mock('@/components/ui/use-toast', () => ({
  useToast: vi.fn(),
}));

// Mock fetch
global.fetch = vi.fn();

describe('TARequestForm', () => {
  const mockToast = {
    toast: vi.fn(),
  };

  const mockOnRequestsChange = vi.fn();

  const mockOfferings = [
    {
      id: 'offering-1',
      section: '001',
      seats: 50,
      status: 'open',
      startDate: '2025-01-06',
      endDate: '2025-04-11',
      syllabusUrl: 'https://example.com/syllabus',
      createdAt: '2025-01-01T00:00:00Z',
      updatedAt: '2025-01-01T00:00:00Z',
      course: {
        id: 'course-1',
        subject: 'COSC',
        number: '322',
        title: 'Software Engineering',
        description: 'Introduction to software engineering principles',
      },
      term: {
        id: 'term-1',
        code: '2025W1',
        name: 'Winter 2025',
        startDate: '2025-01-06',
        endDate: '2025-04-11',
      },
    },
    {
      id: 'offering-2',
      section: '002',
      seats: 30,
      status: 'closed',
      startDate: '2025-01-06',
      endDate: '2025-04-11',
      syllabusUrl: null,
      createdAt: '2025-01-01T00:00:00Z',
      updatedAt: '2025-01-01T00:00:00Z',
      course: {
        id: 'course-2',
        subject: 'COSC',
        number: '304',
        title: 'Databases',
        description: 'Database design and implementation',
      },
      term: {
        id: 'term-1',
        code: '2025W1',
        name: 'Winter 2025',
        startDate: '2025-01-06',
        endDate: '2025-04-11',
      },
    },
  ];

  const mockRequests = [
    {
      id: 'request-1',
      offeringId: 'offering-1',
      status: 'draft',
      numberOfTAs: 2,
      totalHours: 40,
      requiredSkills: ['Python', 'JavaScript'],
      requestedAt: '2025-01-15T10:00:00Z',
      updatedAt: '2025-01-15T10:00:00Z',
      isDeleted: false,
      deletedAt: null,
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    (useToast as any).mockReturnValue(mockToast);
    
    // Mock localStorage
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: vi.fn((key) => {
          if (key === 'token') {
            return 'mock-token';
          }
          return null;
        }),
        setItem: vi.fn(),
        removeItem: vi.fn(),
      },
      writable: true,
    });

    // Mock fetch responses
    (fetch as any)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockOfferings,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockRequests,
      });
  });

  it('renders TA request management interface', async () => {
    render(<TARequestForm onRequestsChange={mockOnRequestsChange} />);

    await waitFor(() => {
      expect(screen.getByText('TA Request Management')).toBeInTheDocument();
      expect(screen.getByText('Manage Teaching Assistant requests for your courses')).toBeInTheDocument();
    });
  });

  it('displays statistics overview cards', async () => {
    render(<TARequestForm onRequestsChange={mockOnRequestsChange} />);

    await waitFor(() => {
      expect(screen.getByText('Active Courses')).toBeInTheDocument();
      expect(screen.getByText('Draft Requests')).toBeInTheDocument();
      expect(screen.getByText('Pending Requests')).toBeInTheDocument();
      expect(screen.getByText('Filled Requests')).toBeInTheDocument();
    });
  });

  it('shows correct statistics counts', async () => {
    render(<TARequestForm onRequestsChange={mockOnRequestsChange} />);

    await waitFor(() => {
      // 1 active course (status: 'open')
      expect(screen.getByText('1')).toBeInTheDocument();
      // 1 draft request
      expect(screen.getByText('1')).toBeInTheDocument();
      // 0 pending requests
      expect(screen.getByText('0')).toBeInTheDocument();
      // 0 filled requests
      expect(screen.getByText('0')).toBeInTheDocument();
    });
  });

  it('displays existing TA requests', async () => {
    render(<TARequestForm onRequestsChange={mockOnRequestsChange} />);

    await waitFor(() => {
      expect(screen.getByText('Your TA Requests')).toBeInTheDocument();
      expect(screen.getByText('COSC 322 - Software Engineering')).toBeInTheDocument();
      expect(screen.getByText('2025W1')).toBeInTheDocument();
      expect(screen.getByText('2 TA(s) • 40 hours')).toBeInTheDocument();
    });
  });

  it('shows request status badges correctly', async () => {
    render(<TARequestForm onRequestsChange={mockOnRequestsChange} />);

    await waitFor(() => {
      expect(screen.getByText('DRAFT')).toBeInTheDocument();
    });
  });

  it('allows expanding request details', async () => {
    render(<TARequestForm onRequestsChange={mockOnRequestsChange} />);

    await waitFor(() => {
      const eyeButton = screen.getByRole('button', { name: /view details/i });
      fireEvent.click(eyeButton);
    });

    await waitFor(() => {
      expect(screen.getByText('Required Skills:')).toBeInTheDocument();
      expect(screen.getByText('Python')).toBeInTheDocument();
      expect(screen.getByText('JavaScript')).toBeInTheDocument();
      expect(screen.getByText('Last Updated:')).toBeInTheDocument();
    });
  });

  it('displays form for new TA request', async () => {
    render(<TARequestForm onRequestsChange={mockOnRequestsChange} />);

    await waitFor(() => {
      expect(screen.getByText('New TA Request')).toBeInTheDocument();
      expect(screen.getByText('Course Offering *')).toBeInTheDocument();
      expect(screen.getByText('Number of TAs Needed *')).toBeInTheDocument();
      expect(screen.getByText('Total Hours Required *')).toBeInTheDocument();
      expect(screen.getByText('Required Skills *')).toBeInTheDocument();
    });
  });

  it('populates course offering dropdown with open courses only', async () => {
    render(<TARequestForm onRequestsChange={mockOnRequestsChange} />);

    await waitFor(() => {
      const offeringSelect = screen.getByRole('combobox');
      fireEvent.click(offeringSelect);
    });

    await waitFor(() => {
      // Should only show the open course
      expect(screen.getByText('COSC 322 - Software Engineering (001) - 2025W1')).toBeInTheDocument();
      // Should not show the closed course
      expect(screen.queryByText('COSC 304 - Databases')).not.toBeInTheDocument();
    });
  });

  it('shows course details when offering is selected', async () => {
    render(<TARequestForm onRequestsChange={mockOnRequestsChange} />);

    await waitFor(() => {
      const offeringSelect = screen.getByRole('combobox');
      fireEvent.click(offeringSelect);
    });

    await waitFor(() => {
      const offeringOption = screen.getByText('COSC 322 - Software Engineering (001) - 2025W1');
      fireEvent.click(offeringOption);
    });

    await waitFor(() => {
      expect(screen.getByText('Course Details:')).toBeInTheDocument();
      expect(screen.getByText('Introduction to software engineering principles')).toBeInTheDocument();
      expect(screen.getByText('Enrollment: 50 students')).toBeInTheDocument();
      expect(screen.getByText('Term: Winter 2025 (2025-01-06 - 2025-04-11)')).toBeInTheDocument();
    });
  });

  it('validates form fields correctly', async () => {
    render(<TARequestForm onRequestsChange={mockOnRequestsChange} />);

    await waitFor(() => {
      const submitButton = screen.getByText('Submit Request');
      fireEvent.click(submitButton);
    });

    await waitFor(() => {
      expect(screen.getByText('Please select a course offering')).toBeInTheDocument();
      expect(screen.getByText('Please add at least one required skill')).toBeInTheDocument();
    });
  });

  it('validates number of TAs range', async () => {
    render(<TARequestForm onRequestsChange={mockOnRequestsChange} />);

    await waitFor(() => {
      const numberOfTAsInput = screen.getByLabelText('Number of TAs Needed *');
      fireEvent.change(numberOfTAsInput, { target: { value: '0' } });
    });

    await waitFor(() => {
      expect(screen.getByText('Number of TAs must be between 1 and 10')).toBeInTheDocument();
    });
  });

  it('validates total hours range', async () => {
    render(<TARequestForm onRequestsChange={mockOnRequestsChange} />);

    await waitFor(() => {
      const totalHoursInput = screen.getByLabelText('Total Hours Required *');
      fireEvent.change(totalHoursInput, { target: { value: '201' } });
    });

    await waitFor(() => {
      expect(screen.getByText('Total hours must be between 1 and 200')).toBeInTheDocument();
    });
  });

  it('allows adding and removing skills', async () => {
    render(<TARequestForm onRequestsChange={mockOnRequestsChange} />);

    await waitFor(() => {
      const skillInput = screen.getByPlaceholderText('e.g., Python, Machine Learning, Statistics');
      const addButton = screen.getByRole('button', { name: /add skill/i });

      // Add a skill
      fireEvent.change(skillInput, { target: { value: 'Python' } });
      fireEvent.click(addButton);
    });

    await waitFor(() => {
      expect(screen.getByText('Python')).toBeInTheDocument();
    });

    // Remove the skill
    const removeButton = screen.getByRole('button', { name: /remove Python/i });
    fireEvent.click(removeButton);

    await waitFor(() => {
      expect(screen.queryByText('Python')).not.toBeInTheDocument();
    });
  });

  it('prevents adding duplicate skills', async () => {
    render(<TARequestForm onRequestsChange={mockOnRequestsChange} />);

    await waitFor(() => {
      const skillInput = screen.getByPlaceholderText('e.g., Python, Machine Learning, Statistics');
      const addButton = screen.getByRole('button', { name: /add skill/i });

      // Add Python twice
      fireEvent.change(skillInput, { target: { value: 'Python' } });
      fireEvent.click(addButton);
      fireEvent.change(skillInput, { target: { value: 'Python' } });
      fireEvent.click(addButton);
    });

    await waitFor(() => {
      expect(screen.getByText('Duplicate skills are not allowed')).toBeInTheDocument();
    });
  });

  it('prevents adding more than 10 skills', async () => {
    render(<TARequestForm onRequestsChange={mockOnRequestsChange} />);

    await waitFor(() => {
      const skillInput = screen.getByPlaceholderText('e.g., Python, Machine Learning, Statistics');
      const addButton = screen.getByRole('button', { name: /add skill/i });

      // Add 11 skills
      for (let i = 1; i <= 11; i++) {
        fireEvent.change(skillInput, { target: { value: `Skill${i}` } });
        fireEvent.click(addButton);
      }
    });

    await waitFor(() => {
      expect(screen.getByText('You can add a maximum of 10 skills')).toBeInTheDocument();
    });
  });

  it('validates skill length', async () => {
    render(<TARequestForm onRequestsChange={mockOnRequestsChange} />);

    await waitFor(() => {
      const skillInput = screen.getByPlaceholderText('e.g., Python, Machine Learning, Statistics');
      const addButton = screen.getByRole('button', { name: /add skill/i });

      // Add a skill that's too long
      const longSkill = 'A'.repeat(51);
      fireEvent.change(skillInput, { target: { value: longSkill } });
      fireEvent.click(addButton);
    });

    await waitFor(() => {
      expect(screen.getByText('Skills must be 50 characters or less')).toBeInTheDocument();
    });
  });

  it('submits form successfully and calls onRequestsChange', async () => {
    (fetch as any)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockOfferings,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockRequests,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          id: 'new-request-1',
          offeringId: 'offering-1',
          status: 'draft',
          numberOfTAs: 1,
          totalHours: 20,
          requiredSkills: ['Python'],
          requestedAt: '2025-01-20T10:00:00Z',
          updatedAt: '2025-01-20T10:00:00Z',
        }),
      });

    render(<TARequestForm onRequestsChange={mockOnRequestsChange} />);

    await waitFor(() => {
      // Select course offering
      const offeringSelect = screen.getByRole('combobox');
      fireEvent.click(offeringSelect);
    });

    await waitFor(() => {
      const offeringOption = screen.getByText('COSC 322 - Software Engineering (001) - 2025W1');
      fireEvent.click(offeringOption);
    });

    await waitFor(() => {
      // Add a skill
      const skillInput = screen.getByPlaceholderText('e.g., Python, Machine Learning, Statistics');
      const addButton = screen.getByRole('button', { name: /add skill/i });
      fireEvent.change(skillInput, { target: { value: 'Python' } });
      fireEvent.click(addButton);
    });

    await waitFor(() => {
      // Submit form
      const submitButton = screen.getByText('Submit Request');
      fireEvent.click(submitButton);
    });

    await waitFor(() => {
      expect(mockToast.toast).toHaveBeenCalledWith({
        title: 'Success',
        description: 'TA request submitted successfully!',
      });
      expect(mockOnRequestsChange).toHaveBeenCalled();
    });
  });

  it('handles submission errors', async () => {
    (fetch as any)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockOfferings,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockRequests,
      })
      .mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'You already have an active request for this course' }),
      });

    render(<TARequestForm onRequestsChange={mockOnRequestsChange} />);

    await waitFor(() => {
      // Fill form and submit
      const offeringSelect = screen.getByRole('combobox');
      fireEvent.click(offeringSelect);
    });

    await waitFor(() => {
      const offeringOption = screen.getByText('COSC 322 - Software Engineering (001) - 2025W1');
      fireEvent.click(offeringOption);
    });

    await waitFor(() => {
      const skillInput = screen.getByPlaceholderText('e.g., Python, Machine Learning, Statistics');
      const addButton = screen.getByRole('button', { name: /add skill/i });
      fireEvent.change(skillInput, { target: { value: 'Python' } });
      fireEvent.click(addButton);
    });

    await waitFor(() => {
      const submitButton = screen.getByText('Submit Request');
      fireEvent.click(submitButton);
    });

    await waitFor(() => {
      expect(mockToast.toast).toHaveBeenCalledWith({
        title: 'Submission Error',
        description: 'You already have an active request for this course',
        variant: 'destructive',
      });
      expect(mockOnRequestsChange).not.toHaveBeenCalled();
    });
  });

  it('allows editing existing requests', async () => {
    render(<TARequestForm onRequestsChange={mockOnRequestsChange} />);

    await waitFor(() => {
      const editButton = screen.getByRole('button', { name: /edit/i });
      fireEvent.click(editButton);
    });

    await waitFor(() => {
      expect(screen.getByText('Edit TA Request')).toBeInTheDocument();
      expect(screen.getByDisplayValue('2')).toBeInTheDocument(); // numberOfTAs
      expect(screen.getByDisplayValue('40')).toBeInTheDocument(); // totalHours
      expect(screen.getByText('Python')).toBeInTheDocument(); // skills
      expect(screen.getByText('JavaScript')).toBeInTheDocument(); // skills
    });
  });

  it('allows cancelling requests and calls onRequestsChange', async () => {
    (fetch as any)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockOfferings,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockRequests,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          ...mockRequests[0],
          status: 'cancelled',
        }),
      });

    render(<TARequestForm onRequestsChange={mockOnRequestsChange} />);

    await waitFor(() => {
      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      fireEvent.click(cancelButton);
    });

    await waitFor(() => {
      expect(mockToast.toast).toHaveBeenCalledWith({
        title: 'Success',
        description: 'Request status updated to cancelled',
      });
      expect(mockOnRequestsChange).toHaveBeenCalled();
    });
  });

  it('allows deleting requests and calls onRequestsChange', async () => {
    (fetch as any)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockOfferings,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockRequests,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ message: 'TA request deleted successfully' }),
      });

    // Mock confirm dialog
    global.confirm = vi.fn(() => true);

    render(<TARequestForm onRequestsChange={mockOnRequestsChange} />);

    await waitFor(() => {
      const deleteButton = screen.getByRole('button', { name: /delete/i });
      fireEvent.click(deleteButton);
    });

    await waitFor(() => {
      expect(global.confirm).toHaveBeenCalledWith('Are you sure you want to delete this TA request? This action cannot be undone.');
      expect(mockToast.toast).toHaveBeenCalledWith({
        title: 'Success',
        description: 'TA request deleted successfully',
      });
      expect(mockOnRequestsChange).toHaveBeenCalled();
    });
  });

  it('shows alert when no open courses available', async () => {
    const noOpenOfferings = mockOfferings.map(off => ({ ...off, status: 'closed' }));
    (fetch as any)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => noOpenOfferings,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockRequests,
      });

    render(<TARequestForm onRequestsChange={mockOnRequestsChange} />);

    await waitFor(() => {
      expect(screen.getByText('No Open Courses:')).toBeInTheDocument();
      expect(screen.getByText(/You don't have any course offerings/)).toBeInTheDocument();
    });
  });

  it('handles network errors gracefully', async () => {
    (fetch as any).mockRejectedValue(new Error('Network error'));

    render(<TARequestForm onRequestsChange={mockOnRequestsChange} />);

    await waitFor(() => {
      expect(mockToast.toast).toHaveBeenCalledWith({
        title: 'Network Error',
        description: 'Failed to load your data. Please check your connection and try again.',
        variant: 'destructive',
      });
    });
  });

  it('resets form correctly', async () => {
    render(<TARequestForm onRequestsChange={mockOnRequestsChange} />);

    await waitFor(() => {
      const resetButton = screen.getByText('Reset Form');
      fireEvent.click(resetButton);
    });

    await waitFor(() => {
      const numberOfTAsInput = screen.getByLabelText('Number of TAs Needed *');
      const totalHoursInput = screen.getByLabelText('Total Hours Required *');
      
      expect(numberOfTAsInput).toHaveValue(1);
      expect(totalHoursInput).toHaveValue(10);
    });
  });

  it('works without onRequestsChange callback', async () => {
    render(<TARequestForm />);

    await waitFor(() => {
      expect(screen.getByText('TA Request Management')).toBeInTheDocument();
    });
  });
}); 