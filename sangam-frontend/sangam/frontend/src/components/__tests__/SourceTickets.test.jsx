import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SourceTickets } from '../SourceTickets';

const tickets = [
  { id: 't1', source_ref: 'CBE/2026/44121', text: 'water pipe leaking on trunk road', lang: 'en', landmark_text: 'clock tower', geo_confidence: 0.88 },
  { id: 't2', source_ref: 'CBE/2026/44139', text: 'thanni pipe udanju', lang: 'thanglish', landmark_text: '', geo_confidence: 0.41 },
];

describe('SourceTickets — traceability behind consolidation', () => {
  it('is collapsed by default and announces its state', () => {
    render(<SourceTickets tickets={tickets} total={2} />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
  });

  it('reveals the evidence trail on expand', async () => {
    const user = userEvent.setup();
    render(<SourceTickets tickets={tickets} total={2} />);
    await user.click(screen.getByRole('button', { name: /Source tickets/ }));
    expect(screen.getByText('CBE/2026/44121')).toBeInTheDocument();
    expect(screen.getByText(/water pipe leaking/)).toBeInTheDocument();
  });

  it('surfaces low geocoding confidence rather than hiding it', async () => {
    const user = userEvent.setup();
    render(<SourceTickets tickets={tickets} total={2} />);
    await user.click(screen.getByRole('button', { name: /Source tickets/ }));
    expect(screen.getByText(/Low geo 41%/)).toBeInTheDocument();
  });

  it('labels the language of each ticket for code-mixed input', async () => {
    const user = userEvent.setup();
    render(<SourceTickets tickets={tickets} total={2} />);
    await user.click(screen.getByRole('button', { name: /Source tickets/ }));
    expect(screen.getByText('Thanglish')).toBeInTheDocument();
  });

  it('reports how many tickets are not shown in the preview', async () => {
    const user = userEvent.setup();
    render(<SourceTickets tickets={tickets} total={14} />);
    await user.click(screen.getByRole('button', { name: /Source tickets \(14\)/ }));
    expect(screen.getByText(/12 further tickets not shown/)).toBeInTheDocument();
  });

  it('escapes markup in citizen-supplied text instead of executing it', async () => {
    const user = userEvent.setup();
    const evil = [{ id: 'x', source_ref: 'R1', text: '<img src=x onerror=alert(1)> pothole', lang: 'en', landmark_text: '', geo_confidence: 0.9 }];
    const { container } = render(<SourceTickets tickets={evil} total={1} />);
    await user.click(screen.getByRole('button', { name: /Source tickets/ }));
    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByText(/onerror=alert\(1\)/)).toBeInTheDocument();
  });
});
