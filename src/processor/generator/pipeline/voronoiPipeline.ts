import { Delaunay } from 'd3-delaunay';
import type { Point, VoronoiMap, Cell } from '../voronoi.js';
import { ComponentRegistry } from '../registry.js';
import { ComponentLoader } from '../loader.js';
import type { PipelineConfig, PointModifier, CellEnricher } from './types.js';

export class VoronoiPipeline {
    /**
   * Generates a Voronoi map using the provided configuration.
   * @param config - The pipeline configuration.
   * @returns The generated Voronoi map.
   */
    static generate(config: PipelineConfig): VoronoiMap {
    // Load components if not already loaded
        ComponentLoader.load();

        const {
            width,
            height,
            initialPoints,
            seed,
            relaxations = 0,
            generatorType = `random`,
            cols = 20,
            rows = 20,
            steps,
        } = config;

        // Generate initial points using selected generator
        let points: Point[] = [];

        if (generatorType === `uniformGrid`) {
            const uniformGridGenerator = ComponentRegistry.getGenerator(`uniformGrid`);
            points = uniformGridGenerator ? uniformGridGenerator(width, height, cols, rows) : [];
        } else {
            // Default to random generator
            const randomGenerator = ComponentRegistry.getGenerator(`random`);
            points = randomGenerator ? randomGenerator(width, height, initialPoints, seed) : [];
        }

        // Apply point modifiers
        for (const step of steps) {
            if (step.type === `point_modifier`) {
                points = (step.func as PointModifier)(points, { width, height, ...step.params });
            }
        }

        // Apply Lloyd relaxation if requested
        if (relaxations > 0) {
            points = VoronoiPipeline.relaxPoints(points, width, height, relaxations);
        }

        // Generate Voronoi diagram
        const voronoiMap = VoronoiPipeline.createVoronoi(width, height, points);

        // Apply cell enrichers
        let cells = voronoiMap.cells;

        for (const step of steps) {
            if (step.type === `cell_enricher`) {
                cells = (step.func as CellEnricher)(cells, step.params);
            }
        }

        return {
            ...voronoiMap,
            cells,
            meta: { usedSeed: String(seed), mode: `pipeline` },
        };
    }

    private static relaxPoints(
        points: Point[],
        width: number,
        height: number,
        iterations: number,
    ): Point[] {
        let pts = points.map((p) => {
            return [p.x, p.y];
        }).flat();

        for (let iter = 0; iter < iterations; iter++) {
            const delaunay = Delaunay.from(
                { length: pts.length / 2 },
                (_v: unknown, i: number) => {
                    return pts[i * 2];
                },
                (_v: unknown, i: number) => {
                    return pts[i * 2 + 1];
                },
            );
            const voronoi = delaunay.voronoi([0, 0, width, height]);
            const newPts: number[] = [];

            for (let i = 0; i < pts.length / 2; i++) {
                const cell = voronoi.cellPolygon(i) as [number, number][] | null;

                if (!cell) {
                    continue;
                }

                let cx = 0,
                    cy = 0;

                for (const [x, y] of cell) {
                    cx += x;
                    cy += y;
                }
                cx /= cell.length;
                cy /= cell.length;
                cx = Math.min(width - 1e-6, Math.max(1e-6, cx));
                cy = Math.min(height - 1e-6, Math.max(1e-6, cy));
                newPts.push(cx, cy);
            }
            pts = newPts;
        }

        const relaxedPoints: Point[] = [];

        for (let i = 0; i < pts.length; i += 2) {
            relaxedPoints.push({ x: pts[i], y: pts[i + 1] });
        }
        return relaxedPoints;
    }

    private static createVoronoi(width: number, height: number, points: Point[]): VoronoiMap {
        const pts = points.map((p) => {
            return [p.x, p.y];
        }).flat();

        const delaunay = Delaunay.from(
            { length: pts.length / 2 },
            (_v: unknown, i: number) => {
                return pts[i * 2];
            },
            (_v: unknown, i: number) => {
                return pts[i * 2 + 1];
            },
        );
        const voronoi = delaunay.voronoi([0, 0, width, height]);

        const cells: Cell[] = [];
        const inBounds = (x: number, y: number) => {
            return x >= 0 && y >= 0 && x <= width && y <= height;
        };

        for (let i = 0; i < pts.length / 2; i++) {
            const poly = (voronoi.cellPolygon(i) as [number, number][] | null) ?? [];
            const polygon = poly.filter(([x, y]) => {
                return inBounds(x, y);
            }).map(([x, y]) => {
                return { x, y };
            });
            cells.push({
                site: { x: pts[i * 2], y: pts[i * 2 + 1] },
                polygon,
                level: 0,
            });
        }

        return { width, height, cells };
    }
}
