import type { Point } from '../voronoi.js';

/**
 * Creates a jitter modifier.
 * @param params - The parameters for jitter.
 * @returns A function that adds random jitter to points.
 */
export function jitter(params: { amount?: number }): (points: Point[]) => Point[] {
    return (points: Point[]) => {
        const amount = params.amount ?? 5;
        return points.map((point) => {
            return {
                x: point.x + (Math.random() - 0.5) * amount,
                y: point.y + (Math.random() - 0.5) * amount,
            };
        });
    };
}
