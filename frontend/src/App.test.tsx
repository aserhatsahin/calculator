import { render, screen } from '@testing-library/react';
import { App } from './App';

describe('App', () => {
  it('renders the calculator page', () => {
    render(<App />);
    expect(screen.getByRole('main')).toBeInTheDocument();
  });
});
