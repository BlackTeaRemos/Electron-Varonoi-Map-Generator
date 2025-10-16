import { PipelinePresets } from '../pipeline/presets.js';
import { VoronoiPipeline } from '../pipeline/voronoiPipeline.js';
import type { Point } from '../voronoi.js';

export function examplePolygonInfluences() {
    const centerRect: Point[] = [
        { x: 300, y: 200 },
        { x: 500, y: 200 },
        { x: 500, y: 400 },
        { x: 300, y: 400 },
    ];

    const influences = [
        {
            polygon: centerRect,
            kind: `Concentrate` as const,
            strength: 2,
        },
    ];

    const config = PipelinePresets.polygonInfluenced(800, 600, 100, influences, `polygon-seed`);
    config.relaxations = 1;
    return VoronoiPipeline.generate(config);
}
