import { render, screen, fireEvent } from '@testing-library/react';
import AssignmentSummaryModal from '@/components/student/AssignmentSummaryModal';

describe('AssignmentSummaryModal', () => {
  const assignment = {
    courseCode: 'COM 348',
    section: 'LLC',
    duty: 'Course Support / Marking',
    daysMet: 'Tuesday',
    time: '12:00 PM – 2:00 PM',
    hoursPerWeek: 2,
    additionalTasks: 'Lab Prep',
  };

  it('renders assignment summary when open', () => {
    render(<AssignmentSummaryModal isOpen={true} onClose={() => {}} assignment={assignment} />);
    expect(screen.getByText('TA Assignment Summary')).toBeInTheDocument();
    expect(screen.getByText('COM 348')).toBeInTheDocument();
    expect(screen.getByText('LLC')).toBeInTheDocument();
    expect(screen.getByText('Course Support / Marking')).toBeInTheDocument();
    expect(screen.getByText('Tuesday')).toBeInTheDocument();
    expect(screen.getByText('12:00 PM – 2:00 PM')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('Lab Prep')).toBeInTheDocument();
  });

  it('does not render when isOpen is false', () => {
    render(<AssignmentSummaryModal isOpen={false} onClose={() => {}} assignment={assignment} />);
    expect(screen.queryByText('TA Assignment Summary')).not.toBeInTheDocument();
  });

  it('calls onClose when Close button is clicked', () => {
    const onClose = vi.fn();
    render(<AssignmentSummaryModal isOpen={true} onClose={onClose} assignment={assignment} />);
    fireEvent.click(screen.getByText('Close'));
    expect(onClose).toHaveBeenCalled();
  });
}); 