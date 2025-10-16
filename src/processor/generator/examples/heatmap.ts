import { PipelinePresets } from '../pipeline/presets.js';
import { VoronoiPipeline } from '../pipeline/voronoiPipeline.js';

export function exampleHeatmap() {
    const heatmapFn = (x: number, y: number) => {
        const centerX = 400;
        const centerY = 300;
        const distance = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
        return Math.max(0, 1 - distance / 300);
    };

    const config = PipelinePresets.heatmapBased(800, 600, 100, heatmapFn, `heatmap-seed`);
    config.relaxations = 2;
    return VoronoiPipeline.generate(config);
}
