import { CellEnrichers } from '../pipeline/cellEnrichers.js';
import { PointModifiers } from '../pipeline/pointModifiers.js';
import { VoronoiPipeline } from '../pipeline/voronoiPipeline.js';
import type { Point } from '../voronoi.js';

export function examplePolygonSubdivision() {
    const subdivisionPolygon: Point[] = [
        { x: 200, y: 200 },
        { x: 600, y: 200 },
        { x: 600, y: 400 },
        { x: 200, y: 400 },
    ];

    const config = {
        width: 800,
        height: 600,
        initialPoints: 50,
        seed: `subdivision-example`,
        relaxations: 1,
        steps: [
            {
                name: `polygon_subdivision`,
                type: `point_modifier` as const,
                func: PointModifiers.polygonSubdivision({
                    polygon: subdivisionPolygon,
                    subPoints: 25,
                    subRelaxations: 2,
                }),
                params: {
                    polygon: subdivisionPolygon,
                    subPoints: 25,
                    subRelaxations: 2,
                },
            },
            {
                name: `position_color`,
                type: `cell_enricher` as const,
                func: CellEnrichers.colorFromFunction({
                    colorFn: (x: number, y: number) => {
                        return {
                            r: Math.floor((x / 800) * 255),
                            g: Math.floor((y / 600) * 255),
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
