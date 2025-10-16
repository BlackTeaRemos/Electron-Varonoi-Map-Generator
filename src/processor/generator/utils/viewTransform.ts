import { VoronoiMap } from '../voronoi.js';

export type View = { x: number; y: number; w: number; h: number };

export function computeBounds(map: VoronoiMap | null, width: number, height: number) {
    if (!map) {
        return { minX: 0, maxX: 0, minY: 0, maxY: 0 };
    }
    const minX = Math.min(0, map.width - width);
    const maxX = Math.max(0, map.width - width);
    const minY = Math.min(0, map.height - height);
    const maxY = Math.max(0, map.height - height);
    return { minX, maxX, minY, maxY };
}
