import { render, screen, fireEvent } from '@testing-library/react';
import ApplicationStatusTable from '@/components/student/ApplicationStatusTable';

describe('ApplicationStatusTable', () => {
  it('renders assigned and pending applications', () => {
    render(<ApplicationStatusTable onSelectTerm={() => {}} />);
    expect(screen.getByText('2025W1')).toBeInTheDocument();
    expect(screen.getByText('2025W2')).toBeInTheDocument();
    expect(screen.getByText('Application pending review')).toBeInTheDocument();
  });

  it('shows assignment summary modal when small view button is clicked', () => {
    render(<ApplicationStatusTable onSelectTerm={() => {}} />);
    const viewButtons = screen.getAllByText('View');
    fireEvent.click(viewButtons[0]);
    expect(screen.getByText('TA Assignment Summary')).toBeInTheDocument();
    expect(screen.getByText('Course Code:')).toBeInTheDocument();
    expect(screen.getByText('Section:')).toBeInTheDocument();
    expect(screen.getByText('Duty:')).toBeInTheDocument();
    expect(screen.getByText('Close')).toBeInTheDocument();
  });

  it('calls onSelectTerm when View Application button is clicked', () => {
    const onSelectTerm = vi.fn();
    render(<ApplicationStatusTable onSelectTerm={onSelectTerm} />);
    const viewAppButton = screen.getByText('View Application');
    fireEvent.click(viewAppButton);
    expect(onSelectTerm).toHaveBeenCalled();
  });
}); 