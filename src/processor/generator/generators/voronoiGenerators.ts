import { CellEnrichers } from '../pipeline/cellEnrichers.js';
import { PointModifiers } from '../pipeline/pointModifiers.js';
import { PipelinePresets } from '../pipeline/presets.js';
import { VoronoiPipeline } from '../pipeline/voronoiPipeline.js';
import { GeneratorParams, VoronoiMap } from '../voronoi.js';

/**
 * Enumerates supported Voronoi generator strategies exposed by the UI.
 */
export type GeneratorType = `default` | `heatmap` | `image` | `polygon` | `complex`;

/**
 * Lookup mapping generator types to their underlying pipeline implementations.
 */
const generators: Record<GeneratorType, (params: GeneratorParams, options: any) => VoronoiMap> = {
    default: (params, options) => {
        const config = PipelinePresets.basicRandom(
            params.width,
            params.height,
            params.points,
            params.seed,
        );
        config.relaxations = params.relaxations;
        return VoronoiPipeline.generate(config);
    },
    heatmap: (params, options) => {
        if (!options?.heatmapFn) {
            const config = PipelinePresets.basicRandom(
                params.width,
                params.height,
                params.points,
                params.seed,
            );
            config.relaxations = params.relaxations;
            return VoronoiPipeline.generate(config);
        }
        const config = PipelinePresets.heatmapBased(
            params.width,
            params.height,
            params.points,
            options.heatmapFn,
            params.seed,
        );
        config.relaxations = params.relaxations;
        return VoronoiPipeline.generate(config);
    },
    image: (params, options) => {
        if (!options?.image) {
            const config = PipelinePresets.basicRandom(
                params.width,
                params.height,
                params.points,
                params.seed,
            );
            config.relaxations = params.relaxations;
            return VoronoiPipeline.generate(config);
        }
        const config = PipelinePresets.imageColored(
            params.width,
            params.height,
            params.points,
            options.image,
            params.seed,
        );
        config.relaxations = params.relaxations;
        return VoronoiPipeline.generate(config);
    },
    polygon: (params, options) => {
        if (!options?.influences || !Array.isArray(options.influences)) {
            const config = PipelinePresets.basicRandom(
                params.width,
                params.height,
                params.points,
                params.seed,
            );
            config.relaxations = params.relaxations;
            return VoronoiPipeline.generate(config);
        }
        const config = PipelinePresets.polygonInfluenced(
            params.width,
            params.height,
            params.points,
            options.influences,
            params.seed,
        );
        config.relaxations = params.relaxations;
        return VoronoiPipeline.generate(config);
    },
    complex: (params, options) => {
        const config = {
            width: params.width,
            height: params.height,
            initialPoints: params.points,
            seed: params.seed,
            relaxations: params.relaxations,
            steps: [
                ...(options?.heatmapFn
                    ? [
                        {
                            name: `heatmap_concentration`,
                            type: `point_modifier` as const,
                            func: PointModifiers.heatmap({ heatmapFn: options.heatmapFn }),
                            params: {},
                        },
                    ]
                    : []),
                {
                    name: `natural_jitter`,
                    type: `point_modifier` as const,
                    func: PointModifiers.jitter({ amount: 2 }),
                    params: { amount: 2 },
                },
                ...(options?.influences
                    ? options.influences.map((influence: any, index: number) => {
                        return {
                            name: `polygon_influence_${index}`,
                            type: `point_modifier` as const,
                            func: PointModifiers.polygonInfluence(influence),
                            params: influence,
                        };
                    })
                    : []),
                ...(options?.image
                    ? [
                        {
                            name: `image_coloring`,
                            type: `cell_enricher` as const,
                            func: CellEnrichers.colorFromImage({ image: options.image }),
                            params: { image: options.image },
                        },
                    ]
                    : []),
                {
                    name: `distance_metadata`,
                    type: `cell_enricher` as const,
                    func: CellEnrichers.addMetadata({
                        key: `distanceFromCenter`,
                        valueFn: (cell: any) => {
                            const centerX = params.width / 2;
                            const centerY = params.height / 2;
                            return Math.sqrt((cell.site.x - centerX) ** 2 + (cell.site.y - centerY) ** 2);
                        },
                    }),
                    params: {},
                },
            ],
        };
        return VoronoiPipeline.generate(config);
    },
};

export function generateMap(
    type: GeneratorType,
    params: GeneratorParams,
    heatmapOptions: any,
    imageOptions: any,
    polygonOptions: any,
    complexOptions: any,
): VoronoiMap {
    const options =
        type === `default`
            ? null
            : type === `heatmap`
                ? heatmapOptions
                : type === `image`
                    ? imageOptions
                    : type === `polygon`
                        ? polygonOptions
                        : complexOptions;
    const generatorFn = generators[type];

    if (!generatorFn) {
        throw new Error(`Unknown generator type: ${type}`);
    }
    return generatorFn(params, options);
}
