import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import CourseMeetingTable from '../../components/admin/sections/tables/CourseMeetingTable';

describe('CourseMeetingTable', () => {
  it('renders without crashing', () => {
    render(
      <CourseMeetingTable
        meetings={[]}
        offerings={[]}
        onAdd={() => {}}
        onEdit={() => {}}
        onDelete={() => {}}
      />
    );
    expect(screen.getByRole('table')).toBeInTheDocument();
  });
}); 