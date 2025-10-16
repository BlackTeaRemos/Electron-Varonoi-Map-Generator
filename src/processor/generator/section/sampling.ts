import type { Point } from '../voronoi.js';
import { boundingBoxFromPolygon, pointInPolygon } from './geometry.js';

export function rejectionSampleInPolygon(
    poly: Point[],
    points: number,
    rng: () => number = Math.random,
): number[] {
    const { minX, minY, maxX, maxY } = boundingBoxFromPolygon(poly);
    const pts: number[] = [];

    while (pts.length < points * 2) {
        const x = minX + rng() * (maxX - minX);
        const y = minY + rng() * (maxY - minY);

        if (pointInPolygon(x, y, poly)) {
            pts.push(x, y);
        }
    }

    return pts;
}
