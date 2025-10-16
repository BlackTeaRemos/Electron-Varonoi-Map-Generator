import { PipelineConfig } from '../pipeline/types.js';

export function createCustomPipeline(): PipelineConfig {
    return {
        width: 1000,
        height: 800,
        initialPoints: 150,
        seed: `custom-pipeline`,
        relaxations: 3,
        steps: [],
    };
}
