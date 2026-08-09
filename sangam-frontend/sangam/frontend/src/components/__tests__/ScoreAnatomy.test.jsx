import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ScoreAnatomy } from '../ScoreAnatomy';

const components = { reach: 2.19, hazard: 4.0, reopens: 1.2, vulnerability: 1.0, age: 2.41 };

describe('ScoreAnatomy — explainability is the product', () => {
  it('prints the equation so a rank can be reconstructed by hand', () => {
    render(<ScoreAnatomy score={10.8} components={components} weightsVersion="2026-08-01" />);
    const eq = screen.getByText(/^total =/);
    expect(eq.textContent).toContain('reach 2.19');
    expect(eq.textContent).toContain('hazard 4.00');
    expect(eq.textContent).toContain('= 10.80');
  });

  it('stamps the weights version — an old rank stays explainable later', () => {
    render(<ScoreAnatomy score={10.8} components={components} weightsVersion="2026-08-01" />);
    expect(screen.getByText(/weights 2026-08-01/)).toBeInTheDocument();
  });

  it('every segment is keyboard reachable and labelled for screen readers', () => {
    render(<ScoreAnatomy score={10.8} components={components} weightsVersion="v1" />);
    const seg = screen.getByRole('button', { name: /Hazard: 4.00 points/ });
    expect(seg).toBeInTheDocument();
  });

  it('omits zero terms from the bar but still lists them in the legend', () => {
    render(<ScoreAnatomy score={2.19} components={{ ...components, hazard: 0, reopens: 0, vulnerability: 0, age: 0 }} weightsVersion="v1" />);
    expect(screen.queryByRole('button', { name: /Hazard/ })).not.toBeInTheDocument();
    expect(screen.getByText('Hazard')).toBeInTheDocument();
  });

  it('reveals the term explanation on activation', async () => {
    const user = userEvent.setup();
    render(<ScoreAnatomy score={10.8} components={components} weightsVersion="v1" />);
    await user.click(screen.getByRole('button', { name: /Reach/ }));
    expect(screen.getByText(/normalised by ward baseline/i)).toBeInTheDocument();
  });

  it('renders without crashing when components are missing', () => {
    render(<ScoreAnatomy score={0} components={undefined} weightsVersion={undefined} />);
    expect(screen.getByText('—', { exact: false })).toBeInTheDocument();
  });
});
