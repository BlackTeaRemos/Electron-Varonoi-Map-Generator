import type { Point } from '../voronoi.js';

/**
 * Creates a heatmap-based point modifier.
 * @param params - The parameters for the heatmap modifier.
 * @returns A function that modifies points based on heatmap.
 */
export function heatmap(params: {
    heatmapFn?: (x: number, y: number) => number;
    heatmapGrid?: { data: Float32Array; gridWidth: number; gridHeight: number };
}): (points: Point[], config: any) => Point[] {
    return (points: Point[], config: any) => {
        const { width, height } = config;
        const { heatmapFn, heatmapGrid } = params;

        if (!heatmapFn && !heatmapGrid) {
            return points;
        }

        const modifiedPoints: Point[] = [];

        for (const point of points) {
            let newPoint = { ...point };

            if (heatmapGrid) {
                // Sample from grid and rescale
                const sample = sampleFromGrid(heatmapGrid, point.x / width, point.y / height);
                newPoint.x = sample.x * width;
                newPoint.y = sample.y * height;
            } else if (heatmapFn) {
                // Use rejection sampling
                const sample = sampleByRejection(width, height, heatmapFn, point);
                newPoint = sample;
            }

            modifiedPoints.push(newPoint);
        }

        return modifiedPoints;
    };
}

/**
 * Samples from a grid using CDF.
 * @param grid - The grid data.
 * @param nx - Normalized x.
 * @param ny - Normalized y.
 * @returns The sampled point.
 */
function sampleFromGrid(
    grid: { data: Float32Array; gridWidth: number; gridHeight: number },
    nx: number,
    ny: number,
): Point {
    const { data, gridWidth, gridHeight } = grid;
    const cdf = new Float64Array(data.length);
    let s = 0;

    for (let i = 0; i < data.length; i++) {
        s += Math.max(0, data[i]);
        cdf[i] = s;
    }

    if (s <= 0) {
        return { x: nx, y: ny };
    }

    const r = Math.random() * s;
    let lo = 0,
        hi = cdf.length - 1;

    while (lo < hi) {
        const mid = (lo + hi) >> 1;

        if (cdf[mid] < r) {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    const idx = lo;
    const gx = idx % gridWidth;
    const gy = Math.floor(idx / gridWidth);
    return {
        x: (gx + Math.random()) / gridWidth,
        y: (gy + Math.random()) / gridHeight,
    };
}

/**
 * Samples by rejection.
 * @param width - Width.
 * @param height - Height.
 * @param fn - Heatmap function.
 * @param originalPoint - Original point.
 * @returns The sampled point.
 */
function sampleByRejection(
    width: number,
    height: number,
    fn: (x: number, y: number) => number,
    originalPoint: Point,
): Point {
    let max = 0;

    for (let i = 0; i < 200; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        max = Math.max(max, fn(x, y));
    }
    max = Math.max(max, 1e-6);

    for (let i = 0; i < 2000; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;

        if (Math.random() * max <= fn(x, y)) {
            return { x, y };
        }
    }
    return originalPoint; // fallback
}
