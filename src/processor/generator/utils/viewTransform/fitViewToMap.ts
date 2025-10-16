import type { VoronoiMap } from '../../voronoi.js';
import { clampPosition } from './clampPosition.js';
import { computeBounds } from './computeBounds.js';
import type { View } from './types.js';

export function fitViewToMap(map: VoronoiMap | null, viewportRatio = 1): View {
    if (!map) {
        return { x: 0, y: 0, w: 1, h: 1 };
    }
    const safeRatio = viewportRatio > 0 ? viewportRatio : 1;
    const mapRatio = map.width / map.height;

    if (safeRatio >= mapRatio) {
        const height = map.height;
        const width = height * safeRatio;
        const { minX, maxX } = computeBounds(map, width, height);
        const centeredX = (map.width - width) / 2;
        return { x: clampPosition(centeredX, minX, maxX), y: 0, w: width, h: height };
    }

    const width = map.width;
    const height = width / safeRatio;
    const { minY, maxY } = computeBounds(map, width, height);
    const centeredY = (map.height - height) / 2;
    return { x: 0, y: clampPosition(centeredY, minY, maxY), w: width, h: height };
}
