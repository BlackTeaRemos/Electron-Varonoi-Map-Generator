import type { VoronoiMap } from '../../voronoi.js';
import { clampPosition } from './clampPosition.js';
import { computeBounds } from './computeBounds.js';
import { fitViewToMap } from './fitViewToMap.js';
import type { View } from './types.js';

export function adjustViewForResize(
    previousMapSize: { w: number; h: number } | null,
    currentView: View,
    map: VoronoiMap | null,
    viewAdjustedFlag: boolean,
    viewportRatio = 1,
): View | null {
    if (!map) {
        return null;
    }

    const isInitialLoad =
        currentView.w === 1 && currentView.h === 1 && currentView.x === 0 && currentView.y === 0;
    const dimensionsChanged =
        !previousMapSize ||
    Math.abs(previousMapSize.w - map.width) > 1 ||
    Math.abs(previousMapSize.h - map.height) > 1;

    if (isInitialLoad || (dimensionsChanged && !viewAdjustedFlag)) {
        return fitViewToMap(map, viewportRatio);
    }

    if (dimensionsChanged && viewAdjustedFlag && previousMapSize) {
        const scaleWidth = map.width / previousMapSize.w;
        const scaleHeight = map.height / previousMapSize.h;
        const centerX = currentView.x + currentView.w / 2;
        const centerY = currentView.y + currentView.h / 2;
        const relativeCenterX = previousMapSize.w > 0 ? centerX / previousMapSize.w : 0.5;
        const relativeCenterY = previousMapSize.h > 0 ? centerY / previousMapSize.h : 0.5;
        let nextWidth = currentView.w * scaleWidth;
        let nextHeight = currentView.h * scaleHeight;

        const safeRatio = viewportRatio > 0 ? viewportRatio : nextWidth / nextHeight;
        const widthFromHeight = nextHeight * safeRatio;
        const heightFromWidth = nextWidth / safeRatio;

        if (widthFromHeight > nextWidth) {
            nextWidth = widthFromHeight;
        } else {
            nextHeight = heightFromWidth;
        }

        const newCenterX = relativeCenterX * map.width;
        const newCenterY = relativeCenterY * map.height;
        const unclampedX = newCenterX - nextWidth / 2;
        const unclampedY = newCenterY - nextHeight / 2;
        const { minX, maxX, minY, maxY } = computeBounds(map, nextWidth, nextHeight);
        const clampedX = clampPosition(unclampedX, minX, maxX);
        const clampedY = clampPosition(unclampedY, minY, maxY);
        return { x: clampedX, y: clampedY, w: nextWidth, h: nextHeight };
    }

    return null;
}
