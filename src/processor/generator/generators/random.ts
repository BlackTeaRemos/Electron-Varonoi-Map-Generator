import seedrandom from 'seedrandom';
import type { Point } from '../voronoi.js';

/**
 * Generates random points within the given dimensions.
 * @param width - The width of the area.
 * @param height - The height of the area.
 * @param count - The number of points to generate.
 * @param seed - The seed for randomization.
 * @returns An array of random points.
 */
export function random(
    width: number,
    height: number,
    count: number,
    seed?: string | number,
): Point[] {
    const shouldRandomize = seed === -1 || seed === `-1` || seed === undefined;
    const usedSeed = shouldRandomize ? String(Math.random()) : String(seed);
    const rng = seedrandom(usedSeed) as unknown as () => number;

    const points: Point[] = [];

    for (let i = 0; i < count; i++) {
        points.push({
            x: rng() * width,
            y: rng() * height,
        });
    }
    return points;
}
