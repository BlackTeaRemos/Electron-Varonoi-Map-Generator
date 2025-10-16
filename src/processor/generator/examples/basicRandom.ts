import { PipelinePresets } from '../pipeline/presets.js';
import { VoronoiPipeline } from '../pipeline/voronoiPipeline.js';

export function exampleBasicRandom() {
    const config = PipelinePresets.basicRandom(800, 600, 100, `seed123`);
    return VoronoiPipeline.generate(config);
}
