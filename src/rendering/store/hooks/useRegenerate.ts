import React from 'react';
import type { PipelineConfig } from '../../../processor/generator/pipeline/types.js';
import type { StoredPipelineStep } from '../../../processor/generator/pipeline_registry.js';
import { generateFromStoredPipeline } from '../../../processor/generator/utils/mapUtils.js';
import type { VoronoiMap } from '../../../processor/generator/voronoi.js';

/**
 * Returns a stable regenerate callback that builds runtime steps and runs the pipeline.
 */
export function useRegenerate(
    storedSteps: StoredPipelineStep[],
    pipelineConfig: PipelineConfig,
    setMapDirect: (m: VoronoiMap) => void,
) {
    const regenerate = React.useCallback(() => {
        const m = generateFromStoredPipeline(storedSteps, pipelineConfig);
        setMapDirect(m);
    }, [storedSteps, pipelineConfig, setMapDirect]);

    return regenerate;
}
