import type { VoronoiMap, Point } from '../voronoi.js';
import { Delaunay } from 'd3-delaunay';
import { rejectionSampleInPolygon } from './sampling.js';
import { lloydRelax } from './relax.js';
import { intersectAndPickLargest } from './clip.js';

/**
 * Generate promoted subcells inside a parent polygon from random sampling.
 * Returns an array of cell-like objects with site, polygon, and level properties.
 */
export function generateSubcells(
    parentPolygon: Point[],
    parentLevel: number | undefined,
    points: number,
    relaxations: number,
    rng: () => number = Math.random,
) {
    const pts = rejectionSampleInPolygon(parentPolygon, points, rng);
    let working = pts;

    const bounds = [
        Math.min(...parentPolygon.map((p) => {
            return p.x;
        })),
        Math.min(...parentPolygon.map((p) => {
            return p.y;
        })),
        Math.max(...parentPolygon.map((p) => {
            return p.x;
        })),
        Math.max(...parentPolygon.map((p) => {
            return p.y;
        })),
    ];

    for (let r = 0; r < relaxations; r++) {
        working = lloydRelax(working, bounds[0], bounds[1], bounds[2], bounds[3]);
    }

    // build voronoi
    const delaunay = Delaunay.from(
        { length: working.length / 2 },
        (_v: unknown, i: number) => {
            return working[i * 2];
        },
        (_v: unknown, i: number) => {
            return working[i * 2 + 1];
        },
    );
    const vor = delaunay.voronoi(bounds as [number, number, number, number]);

    const clipPoly = [parentPolygon.map((p) => {
        return [p.x, p.y] as [number, number];
    })];

    const promoted: Array<{ site: Point; polygon: Point[]; level?: number }> = [];

    for (let i = 0; i < working.length / 2; i++) {
        const cellPoly = (vor.cellPolygon(i) as [number, number][] | null) ?? [];

        if (cellPoly.length < 3) {
            continue;
        }
        const subject = [cellPoly.map(([x, y]) => {
            return [x, y] as [number, number];
        })];
        const best = intersectAndPickLargest(clipPoly, subject);

        if (!best || best.length < 3) {
            continue;
        }
        const polygon = best.map(([x, y]) => {
            return { x, y } as Point;
        });
        promoted.push({
            site: { x: working[i * 2], y: working[i * 2 + 1] },
            polygon,
            level: (parentLevel ?? 0) + 1,
        });
    }

    return promoted;
}
