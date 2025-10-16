import type { PipelineConfig, PipelineStep } from './types.js';
import type { Point } from '../voronoi.js';
import { PointModifiers } from './pointModifiers.js';
import { CellEnrichers } from './cellEnrichers.js';

export class PipelinePresets {
    static basicRandom(
        width: number,
        height: number,
        points: number,
        seed?: string | number,
    ): PipelineConfig {
        return {
            width,
            height,
            initialPoints: points,
            seed,
            steps: [],
        };
    }

    static heatmapBased(
        width: number,
        height: number,
        points: number,
        heatmapFn: (x: number, y: number) => number,
        seed?: string | number,
    ): PipelineConfig {
        return {
            width,
            height,
            initialPoints: points,
            seed,
            steps: [
                {
                    name: `heatmap_modifier`,
                    type: `point_modifier`,
                    func: PointModifiers.heatmap({ heatmapFn }),
                    params: { heatmapFn },
                },
            ],
        };
    }

    static imageColored(
        width: number,
        height: number,
        points: number,
        image: { width: number; height: number; data: Uint8ClampedArray },
        seed?: string | number,
    ): PipelineConfig {
        return {
            width,
            height,
            initialPoints: points,
            seed,
            steps: [
                {
                    name: `image_color_enricher`,
                    type: `cell_enricher`,
                    func: CellEnrichers.colorFromImage({ image }),
                    params: { image },
                },
            ],
        };
    }

    static polygonInfluenced(
        width: number,
        height: number,
        points: number,
        influences: Array<{
            polygon: Point[];
            kind: `Concentrate` | `Avoid` | `Align`;
            strength?: number;
        }>,
        seed?: string | number,
    ): PipelineConfig {
        const steps: PipelineStep[] = influences.map((influence, index) => {
            return {
                name: `polygon_influence_${index}`,
                type: `point_modifier`,
                func: PointModifiers.polygonInfluence(influence),
                params: influence,
            };
        });

        return {
            width,
            height,
            initialPoints: points,
            seed,
            steps,
        };
    }
}
