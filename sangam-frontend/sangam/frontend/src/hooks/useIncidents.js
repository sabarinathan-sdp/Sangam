import { useCallback, useEffect, useState } from 'react';
import { MOCK_INCIDENTS } from '@/mocks/incidents';

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true';

/**
 * Maps a backend incident into the exact shape src/mocks/incidents.js
 * (the contract) expects. The backend `_incident_to_frontend` emits this
 * shape directly, so this map is a thin passthrough with defensive defaults.
 */
function mapIncident(inc) {
  return {
    id: inc.id,
    category: inc.category,
    ward_id: inc.ward_id ?? null,
    ward_name: inc.ward_name ?? '—',
    centroid: Array.isArray(inc.centroid) ? [inc.centroid[0], inc.centroid[1]] : null,
    ticket_count: inc.ticket_count ?? 0,
    distinct_reporters: inc.distinct_reporters ?? 0,
    hazard_flags: Array.isArray(inc.hazard_flags) ? inc.hazard_flags : [],
    is_linear: !!inc.is_linear,
    span_m: inc.span_m ?? 0,
    cluster_confidence: inc.cluster_confidence ?? 0,
    score_total: inc.score_total ?? 0,
    weights_version: inc.weights_version ?? null,
    score_components: {
      reach: inc.score_components?.reach ?? 0,
      hazard: inc.score_components?.hazard ?? 0,
      reopens: inc.score_components?.reopens ?? 0,
      vulnerability: inc.score_components?.vulnerability ?? 0,
      age: inc.score_components?.age ?? 0,
    },
    first_seen: inc.first_seen,
    last_seen: inc.last_seen,
    tickets: Array.isArray(inc.tickets) && inc.tickets.length ? inc.tickets : [],
  };
}

/**
 * Single data seam. When the FastAPI contract lands, only the fetch branch
 * changes — components never learn where the data came from.
 * Credentials are intentionally NOT sent with mocks, and the real call uses
 * a same-origin relative path so no backend URL is baked into the bundle.
 */
export function useIncidents() {
  const [state, setState] = useState({ data: [], loading: true, error: null });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      if (USE_MOCKS) {
        await new Promise((r) => setTimeout(r, 250));
        setState({ data: MOCK_INCIDENTS, loading: false, error: null });
        return;
      }
      const res = await fetch('/api/incidents', { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      const body = await res.json();
      const incidents = Array.isArray(body.incidents)
        ? body.incidents.map(mapIncident)
        : [];
      setState({ data: incidents, loading: false, error: null });
    } catch (err) {
      setState({ data: [], loading: false, error: err.message ?? 'Could not load incidents' });
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  return { ...state, reload: load };
}
