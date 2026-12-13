import { render, screen } from '@testing-library/react';
import { Display } from './Display';

describe('Display', () => {
  it('shows the expression and the number', () => {
    render(<Display expression="200 + 15 =" value="215" error={null} isBusy={false} />);

    expect(screen.getByTestId('expression')).toHaveTextContent('200 + 15 =');
    expect(screen.getByRole('status')).toHaveTextContent('215');
  });

  it('announces the number politely to screen readers', () => {
    render(<Display expression="" value="42" error={null} isBusy={false} />);
    expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite');
  });

  it('shows an error as an alert instead of the number', () => {
    render(<Display expression="" value="0" error="Can't divide by zero" isBusy={false} />);

    expect(screen.getByRole('alert')).toHaveTextContent("Can't divide by zero");
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('marks itself busy while calculating', () => {
    const { container } = render(<Display expression="2 +" value="3" error={null} isBusy />);

    expect(container.firstChild).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText('Calculating…')).toBeInTheDocument();
  });
});
