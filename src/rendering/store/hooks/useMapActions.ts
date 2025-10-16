import React from 'react';
import type { VoronoiMap } from '../../../processor/generator/voronoi.js';
import type { PipelineConfig } from '../../../processor/generator/pipeline/types.js';
import type { StoredPipelineStep } from '../../../processor/generator/pipeline_registry.js';
import {
    recomputeFromSites,
    moveSiteAndRecompute,
    generateFromStoredPipeline,
} from '../../../processor/generator/utils/mapUtils.js';

/**
 * Encapsulates map-related action callbacks. All returned functions are stable via useCallback.
 */
export function useMapActions(
    map: VoronoiMap | null,
    pipelineConfig: PipelineConfig,
    storedSteps: StoredPipelineStep[],
    setMapDirect: (m: VoronoiMap, options?: { preserveColors?: boolean }) => void,
) {
    const recomputeFromCurrentSites = React.useCallback(() => {
        if (!map) {
            return;
        }
        const newMap = recomputeFromSites(map);
        setMapDirect(newMap);
    }, [map, setMapDirect]);

    const moveSite = React.useCallback(
        (index: number, x: number, y: number) => {
            if (!map) {
                return;
            }
            const newMap = moveSiteAndRecompute(map, index, x, y);
            setMapDirect(newMap);
        },
        [map, setMapDirect],
    );

    const forceRebuildVisibleSteps = React.useCallback(() => {
        const m = generateFromStoredPipeline(storedSteps, pipelineConfig);
        setMapDirect(m, { preserveColors: false });
    }, [storedSteps, pipelineConfig, setMapDirect]);

    return { recomputeFromCurrentSites, moveSite, forceRebuildVisibleSteps } as const;
}
