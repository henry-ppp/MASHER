import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import CourseMeetingForm from '../../components/admin/sections/forms/CourseMeetingForm';

describe('CourseMeetingForm', () => {
  it('renders without crashing', () => {
    render(
      <CourseMeetingForm
        offerings={[]}
        onSubmit={() => {}}
        onCancel={() => {}}
      />
    );
    expect(screen.getByLabelText('Course Offering')).toBeInTheDocument();
    expect(screen.getByLabelText('Day of Week')).toBeInTheDocument();
    expect(screen.getByLabelText('Start Time')).toBeInTheDocument();
    expect(screen.getByLabelText('End Time')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add Meeting' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
  });
}); 