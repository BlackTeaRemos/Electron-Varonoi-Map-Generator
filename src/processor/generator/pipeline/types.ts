import type { Point, Cell, VoronoiMap } from '../voronoi.js';

// Pipeline function types
export type PointModifier = (points: Point[], params: any) => Point[];
export type CellEnricher = (cells: Cell[], params: any) => Cell[];

// Pipeline step definition (runtime only; UI should store serializable form elsewhere and build these)
export interface PipelineStep {
    name: string;
    type: `point_modifier` | `cell_enricher`;
    func: PointModifier | CellEnricher;
    params: any;
}

// Pipeline configuration
export interface PipelineConfig {
    width: number;
    height: number;
    initialPoints: number;
    seed?: string | number;
    relaxations?: number;
    generatorType?: `random` | `uniformGrid`;
    cols?: number;
    rows?: number;
    steps: PipelineStep[];
}

export type { Point, Cell, VoronoiMap };
