import { VoronoiMap, Point, generateVoronoiFromSites } from '../voronoi.js';
import { buildRuntime } from '../pipeline_registry.js';
import type { PipelineConfig } from '../pipeline/types.js';
import type { StoredPipelineStep } from '../pipeline_registry.js';
import { VoronoiPipeline } from '../pipeline/voronoiPipeline.js';

/**
 * Recompute a Voronoi map using the existing site coordinates (no relaxation).
 * Returns a newly generated VoronoiMap instance.
 */
export function recomputeFromSites(map: VoronoiMap): VoronoiMap {
    const sites: Point[] = map.cells.map((c) => {
        return { x: c.site.x, y: c.site.y };
    });
    const levels: number[] = map.cells.map((c) => {
        return c.level ?? 0;
    });
    return generateVoronoiFromSites(map.width, map.height, sites, 0, levels);
}

/**
 * Move a site to a new position and recompute the diagram from the resulting site list.
 * Does not modify the supplied map in-place; returns a new VoronoiMap.
 */
export function moveSiteAndRecompute(
    map: VoronoiMap,
    index: number,
    x: number,
    y: number,
): VoronoiMap {
    if (index < 0 || index >= map.cells.length) {
        return map;
    }

    const clampedX = Math.min(map.width, Math.max(0, x));
    const clampedY = Math.min(map.height, Math.max(0, y));

    const sites: Point[] = map.cells.map((c, i) => {
        return i === index ? { x: clampedX, y: clampedY } : { x: c.site.x, y: c.site.y };
    },
    );
    const levels: number[] = map.cells.map((c) => {
        return c.level ?? 0;
    });

    return generateVoronoiFromSites(map.width, map.height, sites, 0, levels);
}

/**
 * Generate a Voronoi map from stored pipeline descriptors and the serializable pipeline config.
 * This composes runtime steps from the registry and runs the pipeline generator.
 */
export function generateFromStoredPipeline(
    storedSteps: StoredPipelineStep[],
    pipelineConfig: PipelineConfig,
): VoronoiMap {
    const runtimeSteps = buildRuntime(storedSteps);
    const runConfig: PipelineConfig = { ...pipelineConfig, steps: runtimeSteps };
    return VoronoiPipeline.generate(runConfig);
}
