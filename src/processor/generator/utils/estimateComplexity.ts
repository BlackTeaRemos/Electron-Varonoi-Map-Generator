import type { GeneratorParams } from '../voronoi.js';

/**
 * Estimates a numeric computational complexity score used for UI heuristics.
 * The score is scaled so that the default configuration (2048x2048, 500 points)
 * maps to an appropriate threshold used in the UI.
 */
export function estimateComplexity(params: GeneratorParams): number {
    const { width, height, points } = params;
    const area = width * height;
    const areaFactor = area / (1024 * 1024);
    const complexity = Math.round(points * areaFactor * 200);
    return complexity;
}
