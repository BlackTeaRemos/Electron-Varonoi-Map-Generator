import { CellEnrichers } from '../pipeline/cellEnrichers.js';
import { PointModifiers } from '../pipeline/pointModifiers.js';
import { VoronoiPipeline } from '../pipeline/voronoiPipeline.js';

export function exampleNestedSubdivision() {
    const config = {
        width: 1000,
        height: 800,
        initialPoints: 30,
        seed: `nested-example`,
        relaxations: 2,
        steps: [
            {
                name: `region1_subdivision`,
                type: `point_modifier` as const,
                func: PointModifiers.polygonSubdivision({
                    polygon: [
                        { x: 100, y: 100 },
                        { x: 400, y: 100 },
                        { x: 400, y: 300 },
                        { x: 100, y: 300 },
                    ],
                    subPoints: 15,
                    subRelaxations: 1,
                }),
                params: {},
            },
            {
                name: `region2_subdivision`,
                type: `point_modifier` as const,
                func: PointModifiers.polygonSubdivision({
                    polygon: [
                        { x: 500, y: 400 },
                        { x: 800, y: 400 },
                        { x: 800, y: 600 },
                        { x: 500, y: 600 },
                    ],
                    subPoints: 20,
                    subRelaxations: 1,
                }),
                params: {},
            },
            {
                name: `final_jitter`,
                type: `point_modifier` as const,
                func: PointModifiers.jitter({ amount: 3 }),
                params: { amount: 3 },
            },
            {
                name: `distance_based_color`,
                type: `cell_enricher` as const,
                func: CellEnrichers.colorFromFunction({
                    colorFn: (x: number, y: number) => {
                        const centerX = 500,
                            centerY = 400;
                        const distance = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
                        const maxDistance = Math.sqrt(500 ** 2 + 400 ** 2);
                        const intensity = distance / maxDistance;
                        return {
                            r: Math.floor(intensity * 255),
                            g: Math.floor((1 - intensity) * 255),
                            b: 128,
                        };
                    },
                }),
                params: {},
            },
        ],
    };

    return VoronoiPipeline.generate(config);
}
