import type { VoronoiMap } from '../../processor/generator/voronoi.js';
import type { VizPrimitive } from './overlayTypes.js';

/**
 * Create a small set of visualization primitives for overlays.
 * This is intentionally conservative: only a handful of primitives are produced
 * to avoid heavy rendering when maps are large.
 */
export function getVizPrimitives(map: VoronoiMap | null, enabled: boolean): VizPrimitive[] {
    if (!enabled || !map) {
        return [];
    }

    const primitives: VizPrimitive[] = [];
    const maxPoints = Math.min(100, map.cells.length);

    // Add point primitives for a limited subset of sites (evenly sampled)
    const step = Math.max(1, Math.floor(map.cells.length / maxPoints));

    for (let i = 0; i < map.cells.length; i += step) {
        const c = map.cells[i];

        if (!c || !c.site) {
            continue;
        }

        primitives.push({
            kind: `point`,
            id: c.id ?? `site-${i}`,
            x: c.site.x,
            y: c.site.y,
            r: 2,
            color: c.color ?? `#f0a`,
            opacity: 0.9,
        });
    }

    // Optionally add a highlight circle for the first cell to make overlays visible
    if (map.cells.length > 0) {
        const first = map.cells[0];
        primitives.push({
            kind: `circle`,
            id: `highlight-0`,
            x: first.site.x,
            y: first.site.y,
            r: 24,
            stroke: `orange`,
            strokeWidth: 1,
            fill: `none`,
            opacity: 0.6,
        });
    }

    return primitives;
}
