import { CellEnrichers } from '../pipeline/cellEnrichers.js';
import { PointModifiers } from '../pipeline/pointModifiers.js';
import { VoronoiPipeline } from '../pipeline/voronoiPipeline.js';

export function exampleComplexPipeline() {
    const config = {
        width: 800,
        height: 600,
        initialPoints: 80,
        seed: `complex-seed`,
        relaxations: 2,
        steps: [
            {
                name: `heatmap_concentration`,
                type: `point_modifier` as const,
                func: PointModifiers.heatmap({
                    heatmapFn: (x: number, y: number) => {
                        const centerX = 400,
                            centerY = 300;
                        const dist = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
                        return Math.max(0.1, 1 - dist / 400);
                    },
                }),
                params: {},
            },
            {
                name: `natural_jitter`,
                type: `point_modifier` as const,
                func: PointModifiers.jitter({ amount: 3 }),
                params: { amount: 3 },
            },
            {
                name: `position_based_color`,
                type: `cell_enricher` as const,
                func: CellEnrichers.colorFromFunction({
                    colorFn: (x: number, y: number) => {
                        return {
                            r: Math.floor((x / 800) * 255),
                            g: Math.floor((y / 600) * 255),
                            b: 128,
                            a: 255,
                        };
                    },
                }),
                params: {},
            },
            {
                name: `distance_metadata`,
                type: `cell_enricher` as const,
                func: CellEnrichers.addMetadata({
                    key: `distanceFromCenter`,
                    valueFn: (cell: any) => {
                        const centerX = 400,
                            centerY = 300;
                        return Math.sqrt((cell.site.x - centerX) ** 2 + (cell.site.y - centerY) ** 2);
                    },
                }),
                params: {},
            },
        ],
    };

    return VoronoiPipeline.generate(config);
}
