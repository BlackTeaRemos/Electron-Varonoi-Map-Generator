import type { VoronoiMap } from '../../voronoi.js';
import { clampPosition } from './clampPosition.js';
import { computeBounds } from './computeBounds.js';
import type { View } from './types.js';

export function panView(
    startView: View,
    startViewWidth: number,
    startViewHeight: number,
    deltaXPixels: number,
    deltaYPixels: number,
    rect: DOMRect,
    map: VoronoiMap | null,
    viewportRatio: number,
): View {
    const ratio = viewportRatio > 0 ? viewportRatio : startViewWidth / startViewHeight;
    const deltaXWorld = deltaXPixels * (startViewWidth / rect.width);
    const deltaYWorld = deltaYPixels * (startViewWidth / ratio / rect.height);
    const unclampedX = startView.x - deltaXWorld;
    const unclampedY = startView.y - deltaYWorld;
    const { minX, maxX, minY, maxY } = computeBounds(map, startView.w, startView.h);
    const clampedX = clampPosition(unclampedX, minX, maxX);
    const clampedY = clampPosition(unclampedY, minY, maxY);
    return { x: clampedX, y: clampedY, w: startView.w, h: startView.h };
}
