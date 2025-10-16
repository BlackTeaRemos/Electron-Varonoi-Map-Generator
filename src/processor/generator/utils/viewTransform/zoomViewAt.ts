import type { VoronoiMap } from '../../voronoi.js';
import { clampPosition } from './clampPosition.js';
import { computeBounds } from './computeBounds.js';
import { viewportRatio } from './viewportRatio.js';
import type { View } from './types.js';

export function zoomViewAt(
    previousView: View,
    map: VoronoiMap | null,
    rect: DOMRect,
    clientX: number,
    clientY: number,
    deltaY: number,
): View {
    const normalizedX = (clientX - rect.left) / rect.width;
    const normalizedY = (clientY - rect.top) / rect.height;
    const zoomFactor = deltaY < 0 ? 0.9 : 1.1;
    const ratio = viewportRatio(rect);

    const maxWidthCandidate = map ? Math.max(map.width, map.height * ratio) : previousView.w;
    const minWidthCandidate = Math.max(0.001, (map?.height ?? 1) * ratio * 1e-6);
    const nextWidth = Math.max(
        minWidthCandidate,
        Math.min(maxWidthCandidate, previousView.w * zoomFactor),
    );
    const nextHeight = nextWidth / ratio;

    const worldCursorX = previousView.x + normalizedX * previousView.w;
    const worldCursorY = previousView.y + normalizedY * previousView.h;
    const unclampedX = worldCursorX - normalizedX * nextWidth;
    const unclampedY = worldCursorY - normalizedY * nextHeight;

    const { minX, maxX, minY, maxY } = computeBounds(map, nextWidth, nextHeight);
    const clampedX = clampPosition(unclampedX, minX, maxX);
    const clampedY = clampPosition(unclampedY, minY, maxY);
    return { x: clampedX, y: clampedY, w: nextWidth, h: nextHeight };
}
