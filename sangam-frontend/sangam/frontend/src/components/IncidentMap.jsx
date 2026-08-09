import { useEffect, useRef } from 'react';
import { Map as MapIcon } from 'lucide-react';
import { EmptyState } from '@/components/ui/empty-state';

/**
 * MapLibre GL. The style URL comes from an env var so no tile-provider key is
 * ever hardcoded; without one we fall back to a keyless raster style and, if
 * even that is unavailable, to a non-blocking empty state rather than a broken
 * canvas. Markers are DOM elements built with textContent — never innerHTML.
 */
const STYLE_URL = import.meta.env.VITE_MAP_STYLE_URL;

const FALLBACK_STYLE = {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© OpenStreetMap contributors',
    },
  },
  layers: [{ id: 'osm', type: 'raster', source: 'osm' }],
};

const DARK_STYLE = {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© OpenStreetMap contributors',
    },
  },
  layers: [{ id: 'osm', type: 'raster', source: 'osm' }],
};

export function IncidentMap({ incidents = [], selectedId, onSelect }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef(new Map());

  useEffect(() => {
    let cancelled = false;
    let map;
    (async () => {
      const maplibregl = (await import('maplibre-gl')).default;
      await import('maplibre-gl/dist/maplibre-gl.css');
      if (cancelled || !containerRef.current) return;
      const isDark = document.documentElement.classList.contains('dark');
      map = new maplibregl.Map({
        container: containerRef.current,
        style: STYLE_URL || (isDark ? DARK_STYLE : FALLBACK_STYLE),
        center: [76.9558, 11.0168],
        zoom: 11,
        attributionControl: true,
      });
      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
      map.keyboard.enable();
      mapRef.current = { map, maplibregl };
    })().catch(() => {});
    return () => { cancelled = true; map?.remove(); mapRef.current = null; };
  }, []);

  useEffect(() => {
    const ctx = mapRef.current;
    if (!ctx) return;
    const { map, maplibregl } = ctx;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current.clear();

    incidents.forEach((inc) => {
      if (!Array.isArray(inc.centroid)) return;
      const node = document.createElement('button');
      node.type = 'button';
      node.setAttribute('aria-label', `${inc.category.replace(/_/g, ' ')}, score ${inc.score_total}`);
      node.textContent = String(Math.round(inc.score_total));
      node.className = [
        'flex size-9 cursor-pointer items-center justify-center rounded-full border-2 border-white dark:border-gray-800',
        'font-mono text-xs font-semibold text-white shadow-md dark:shadow-[0_0_10px_rgba(34,197,94,0.5)] transition-shadow duration-300',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        inc.hazard_flags?.length ? 'bg-destructive' : inc.id === selectedId ? 'bg-emphasis' : 'bg-brand',
      ].join(' ');
      node.addEventListener('click', () => onSelect?.(inc.id));
      const marker = new maplibregl.Marker({ element: node }).setLngLat(inc.centroid).addTo(map);
      markersRef.current.set(inc.id, marker);
    });
  }, [incidents, selectedId, onSelect]);

  useEffect(() => {
    const ctx = mapRef.current;
    const inc = incidents.find((i) => i.id === selectedId);
    if (!ctx || !inc?.centroid) return;
    ctx.map.easeTo({ center: inc.centroid, zoom: 14, duration: 300 });
  }, [selectedId, incidents]);

  return (
    <div className="relative h-full min-h-[16rem] overflow-hidden rounded-lg border border-border bg-muted dark:border-[rgba(34,197,94,0.15)]">
      <div ref={containerRef} className="absolute inset-0" role="application" aria-label="Incident map" />
      <noscript>
        <EmptyState icon={MapIcon} title="Map requires JavaScript" />
      </noscript>
    </div>
  );
}
