import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../src/App';

describe('App (WI-001)', () => {
  it('renders application shell without crashing', () => {
    render(<App />);
    expect(screen.getByText(/EventPulse/i)).toBeInTheDocument();
  });
});
