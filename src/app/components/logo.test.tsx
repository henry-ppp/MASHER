import { render, screen } from '@testing-library/react';
import Logo from './logo';

describe('Logo', () => {
    it('renders the MASHER text', () => {
        render(<Logo />);
        expect(screen.getByText('MASHER')).toBeInTheDocument();
    });

    it('renders the UBC badge', () => {
        render(<Logo />);
        expect(screen.getByText('UBC')).toBeInTheDocument();
    });

    it('links back to home page', () => {
        render(<Logo />);
        const link = screen.getByRole('link');
        expect(link).toHaveAttribute('href', '/');
    });
});
