import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IncidentList } from '../IncidentList';

const inc = (over = {}) => ({
  id: 'a', category: 'sewage', ward_name: 'North', ticket_count: 3,
  distinct_reporters: 3, score_total: 5, hazard_flags: [], is_linear: false, ...over,
});

describe('IncidentList — states', () => {
  it('reserves layout space while loading instead of shifting content', () => {
    const { container } = render(<IncidentList incidents={[]} loading />);
    expect(container.querySelector('[aria-busy="true"]')).toBeInTheDocument();
  });

  it('offers a retry path on error rather than a dead end', async () => {
    const onRetry = vi.fn();
    const user = userEvent.setup();
    render(<IncidentList incidents={[]} loading={false} error="Network down" onRetry={onRetry} />);
    await user.click(screen.getByRole('button', { name: /try again/i }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('explains the empty state in pipeline terms', () => {
    render(<IncidentList incidents={[]} loading={false} error={null} />);
    expect(screen.getByText(/Upload a ticket CSV/)).toBeInTheDocument();
  });

  it('renders one row per incident under a labelled list', () => {
    render(<IncidentList incidents={[inc(), inc({ id: 'b' })]} loading={false} error={null} onSelect={() => {}} />);
    expect(screen.getByRole('list', { name: /ranked by priority/i })).toBeInTheDocument();
    expect(screen.getAllByRole('button')).toHaveLength(2);
  });
});
