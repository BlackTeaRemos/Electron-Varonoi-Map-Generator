import { CellEnrichers } from './pipeline/cellEnrichers.js';
import { PointModifiers } from './pipeline/pointModifiers.js';
import { PipelineStep } from './pipeline/types.js';

export type StepKind = `point_modifier` | `cell_enricher`;

export interface ParamSpec {
    type: `number` | `int` | `enum` | `string` | `polygon` | `image` | `function` | `boolean`;
    min?: number;
    max?: number;
    step?: number;
    values?: string[];
    optional?: boolean;
    description?: string;
}

export interface StepDescriptor<P extends Record<string, any>> {
    id: string; // stable id used for serialization
    label: string; // human readable label
    kind: StepKind; // pipeline stage category
    version: number; // bump when behavior changes incompatible with params
    defaultParams: P; // defaults merged when step created
    schema: Record<keyof P & string, ParamSpec>; // param meta for future dynamic form generation
    build: (params: P) => (any: any, config?: any) => any; // returns runtime function used in pipeline
    estimateCost?: (params: P) => number; // relative cost weight
}

// Heatmap
interface HeatmapParams {
    preset: `uniform` | `center` | `edge` | `spots`;
    spotCount?: number;
    intensity?: number;
}
function makeHeatmapFn(p: HeatmapParams) {
    switch (p.preset) {
        case `center`:
            return (x: number, y: number) => {
                return Math.max(0.001, 1 - Math.hypot(x - 512, y - 512) / 512);
            };
        case `edge`:
            return (x: number, y: number) => {
                const d = Math.min(x / 1024, y / 1024, 1 - x / 1024, 1 - y / 1024);
                return Math.max(0.001, 1 - d * 8);
            };
        case `spots`: {
            const spots = Array.from({ length: p.spotCount ?? 3 }, () => {
                return {
                    x: Math.random(),
                    y: Math.random(),
                };
            });
            const intensity = p.intensity ?? 4;
            return (x: number, y: number) => {
                let v = 0;
                const nx = x / 1024,
                    ny = y / 1024;
                const k = intensity * 4;

                for (const s of spots) {
                    const dx = nx - s.x,
                        dy = ny - s.y;
                    v += Math.exp(-(dx * dx + dy * dy) * k);
                }
                return v + 0.001;
            };
        }
        default:
            return () => {
                return 1;
            };
    }
}

export const StepRegistry: StepDescriptor<any>[] = [
    {
        id: `heatmap`,
        label: `Heatmap Distribution`,
        kind: `point_modifier`,
        version: 1,
        defaultParams: { preset: `uniform`, spotCount: 3, intensity: 4 } as HeatmapParams,
        schema: {
            preset: {
                type: `enum`,
                values: [`uniform`, `center`, `edge`, `spots`],
                description: `Spatial weighting preset`,
            },
            spotCount: {
                type: `int`,
                min: 1,
                max: 50,
                optional: true,
                description: `Number of hotspot centers (spots mode)`,
            },
            intensity: {
                type: `number`,
                min: 0.1,
                max: 50,
                step: 0.1,
                optional: true,
                description: `Hotspot intensity (spots mode)`,
            },
        },
        build: (p: HeatmapParams) => {
            return PointModifiers.heatmap({ heatmapFn: makeHeatmapFn(p) });
        },
        estimateCost: (p: HeatmapParams) => {
            return (p.preset === `spots` ? 1.3 : 1.0);
        },
    },
    {
        id: `polygonInfluence`,
        label: `Polygon Influence`,
        kind: `point_modifier`,
        version: 1,
        defaultParams: {
            polygon: [
                { x: 100, y: 100 },
                { x: 300, y: 100 },
                { x: 200, y: 300 },
            ],
            kind: `Concentrate`,
            strength: 1,
        },
        schema: {
            polygon: { type: `polygon`, description: `List of vertices` },
            kind: { type: `enum`, values: [`Concentrate`, `Avoid`, `Align`] },
            strength: { type: `number`, min: 0, max: 10, step: 0.1 },
        },
        build: (p: any) => {
            return PointModifiers.polygonInfluence(p);
        },
    },
    {
        id: `jitter`,
        label: `Jitter`,
        kind: `point_modifier`,
        version: 1,
        defaultParams: { amount: 5 },
        schema: {
            amount: {
                type: `number`,
                min: 0,
                max: 200,
                step: 1,
                description: `Random displacement amplitude`,
            },
        },
        build: (p: any) => {
            return PointModifiers.jitter(p);
        },
    },
    {
        id: `polygonSubdivision`,
        label: `Polygon Subdivision`,
        kind: `point_modifier`,
        version: 1,
        defaultParams: {
            polygon: [
                { x: 50, y: 50 },
                { x: 350, y: 50 },
                { x: 200, y: 250 },
            ],
            subPoints: 20,
            subRelaxations: 1,
        },
        schema: {
            polygon: { type: `polygon` },
            subPoints: { type: `int`, min: 1, max: 1000 },
            subRelaxations: { type: `int`, min: 0, max: 20 },
        },
        build: (p: any) => {
            return PointModifiers.polygonSubdivision(p);
        },
    },
    {
        id: `colorFromFunction`,
        label: `Function Color`,
        kind: `cell_enricher`,
        version: 1,
        defaultParams: { preset: `gradient` },
        schema: { preset: { type: `enum`, values: [`gradient`, `radial`, `random`] } },
        build: (p: any) => {
            // interpret preset -> colorFn
            let colorFn: any;

            switch (p.preset) {
                case `radial`:
                    colorFn = (x: number, y: number) => {
                        const cx = 512,
                            cy = 512;
                        const d = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
                        const t = Math.max(0, 1 - d / 512);
                        return { r: t * 255, g: t * 128, b: t * 64, a: 255 };
                    };
                    break;
                case `random`:
                    colorFn = () => {
                        return {
                            r: Math.random() * 255,
                            g: Math.random() * 255,
                            b: Math.random() * 255,
                            a: 255,
                        };
                    };
                    break;
                default:
                    colorFn = (x: number, y: number) => {
                        return {
                            r: (x / 1024) * 255,
                            g: (y / 1024) * 255,
                            b: 128,
                            a: 255,
                        };
                    };
            }
            return CellEnrichers.colorFromFunction({ colorFn });
        },
    },
    {
        id: `addMetadata`,
        label: `Add Metadata`,
        kind: `cell_enricher`,
        version: 1,
        defaultParams: { valueType: `distance`, key: `metric` },
        schema: {
            key: { type: `string` },
            valueType: { type: `enum`, values: [`distance`, `area`, `position`] },
        },
        build: (p: any) => {
            let valueFn: any;

            switch (p.valueType) {
                case `area`:
                    valueFn = (cell: any) => {
                        return (cell.polygon ? cell.polygon.length : 0);
                    };
                    break;
                case `position`:
                    valueFn = (cell: any) => {
                        return { x: cell.site.x, y: cell.site.y };
                    };
                    break;
                default:
                    valueFn = (cell: any) => {
                        const cx = 512,
                            cy = 512;
                        return Math.sqrt((cell.site.x - cx) ** 2 + (cell.site.y - cy) ** 2);
                    };
            }
            return CellEnrichers.addMetadata({ key: p.key, valueFn });
        },
    },
    {
        id: `addSubCells`,
        label: `Add Sub-cells`,
        kind: `cell_enricher`,
        version: 1,
        defaultParams: { subPoints: 10, subRelaxations: 0 },
        schema: {
            subPoints: { type: `int`, min: 1, max: 500 },
            subRelaxations: { type: `int`, min: 0, max: 20 },
        },
        build: (p: any) => {
            return CellEnrichers.addSubCells({ subPoints: p.subPoints, subRelaxations: p.subRelaxations });
        },
    },
];

export * from './pipeline_registry/index.js';
