import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IncidentRow } from '../IncidentRow';

const base = {
  id: 'inc-1', category: 'water_supply', ward_name: 'North Zone',
  ticket_count: 14, distinct_reporters: 14, score_total: 10.8,
  hazard_flags: [], is_linear: false, span_m: 0,
};

describe('IncidentRow — incident collapse is the headline', () => {
  it('leads with tickets collapsed and citizens, not a raw row count', () => {
    render(<ul><IncidentRow incident={base} selected={false} onSelect={() => {}} /></ul>);
    expect(screen.getByText(/14 tickets · 14 citizens/)).toBeInTheDocument();
  });

  it('shows the linear-asset badge with a text label, not colour alone', () => {
    render(<ul><IncidentRow incident={{ ...base, is_linear: true, span_m: 1225 }} selected={false} onSelect={() => {}} /></ul>);
    expect(screen.getByText('1225m')).toBeInTheDocument();
  });

  it('flags hazard with a readable word so colour-blind users are served', () => {
    render(<ul><IncidentRow incident={{ ...base, hazard_flags: ['open_manhole'] }} selected={false} onSelect={() => {}} /></ul>);
    expect(screen.getByText('Hazard')).toBeInTheDocument();
  });

  it('does not flag hazard for non-hazardous signals', () => {
    render(<ul><IncidentRow incident={{ ...base, hazard_flags: ['no_light'] }} selected={false} onSelect={() => {}} /></ul>);
    expect(screen.queryByText('Hazard')).not.toBeInTheDocument();
  });

  it('marks the selected row with aria-current for assistive tech', () => {
    render(<ul><IncidentRow incident={base} selected onSelect={() => {}} /></ul>);
    expect(screen.getByRole('button')).toHaveAttribute('aria-current', 'true');
  });

  it('is operable by keyboard', async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(<ul><IncidentRow incident={base} selected={false} onSelect={onSelect} /></ul>);
    await user.tab();
    await user.keyboard('{Enter}');
    expect(onSelect).toHaveBeenCalledWith('inc-1');
  });
});
