import { Delaunay } from 'd3-delaunay';
import seedrandom from 'seedrandom';

export type Point = { x: number; y: number };
export type Cell = {
    id?: string;
    site: Point;
    polygon: Point[];
    color?: string;
    subCells?: Cell[];
    level?: number;
    parentCellIndex?: number;
};
export type VoronoiMap = {
    width: number;
    height: number;
    cells: Cell[];
    meta?: { usedSeed: string; mode?: `random` | `manual` | `pipeline` };
};

export type GeneratorParams = {
    width: number;
    height: number;
    points: number;
    seed?: string | number; // -1 means auto-random per generation
    relaxations?: number; // Lloyd relaxations
    generatorType?: `random` | `uniformGrid`;
    cols?: number;
    rows?: number;
};

export function generateVoronoi({
    width,
    height,
    points,
    seed,
    relaxations = 0,
}: GeneratorParams): VoronoiMap {
    const shouldRandomize = seed === -1 || seed === `-1` || seed === undefined;
    const usedSeed = shouldRandomize ? String(Math.random()) : String(seed);
    const rng = seedrandom(usedSeed);
    let pts: number[] = new Array(points * 2).fill(0).map((_, i) => {
        return i % 2 === 0 ? rng() * width : rng() * height;
    });

    const inBounds = (x: number, y: number) => {
        return x >= 0 && y >= 0 && x <= width && y <= height;
    };

    const relax = (coords: number[]) => {
        const delaunay = Delaunay.from(
            { length: coords.length / 2 },
            (_v: unknown, i: number) => {
                return coords[i * 2];
            },
            (_v: unknown, i: number) => {
                return coords[i * 2 + 1];
            },
        );
        const voronoi = delaunay.voronoi([0, 0, width, height]);
        const newPts: number[] = [];

        for (let i = 0; i < coords.length / 2; i++) {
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
            // Clamp to bounds slightly inside to avoid degenerate edges
            cx = Math.min(width - 1e-6, Math.max(1e-6, cx));
            cy = Math.min(height - 1e-6, Math.max(1e-6, cy));
            newPts.push(cx, cy);
        }
        return newPts;
    };

    for (let i = 0; i < relaxations; i++) {
        pts = relax(pts);
    }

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

    for (let i = 0; i < pts.length / 2; i++) {
        const poly = (voronoi.cellPolygon(i) as [number, number][] | null) ?? [];
        const polygon: Point[] = poly
      .filter(([x, y]) => {
          return inBounds(x, y);
      })
      .map(([x, y]) => {
          return { x, y };
      });
        cells.push({ site: { x: pts[i * 2], y: pts[i * 2 + 1] }, polygon, level: 0 });
    }

    return { width, height, cells, meta: { usedSeed, mode: `random` } };
}

/**
 * Create a stable-ish id for a cell from its site and level.
 * This is intentionally simple and deterministic to help preserve colors across regenerations.
 */
export function makeCellId(site: Point, level: number = 0) {
    // Use a compact base36 encoding of coordinates and level
    const sx = Math.round(site.x).toString(36);
    const sy = Math.round(site.y).toString(36);
    const lv = String(level);
    return `${sx}.${sy}.${lv}`;
}

/**
 * Compute a Voronoi diagram from an explicit list of site points.
 *
 * Args:
 * - sites: Array of points {x,y} representing the Voronoi sites (example: [{x:10,y:20}]).
 * - width/height: Bounds of the diagram rectangle.
 * - relaxations: Optional count of Lloyd relaxations to apply to the provided sites.
 * - levels: Optional array of levels for each site, defaults to 0 if not provided.
 *
 * Returns:
 * - VoronoiMap with cells computed for the sites, preserving order of the input sites.
 */
export function generateVoronoiFromSites(
    width: number,
    height: number,
    sites: Point[],
    relaxations: number = 0,
    levels?: number[],
): VoronoiMap {
    // Flatten points to number[] for d3-delaunay
    let pts: number[] = new Array(sites.length * 2).fill(0);

    for (let i = 0; i < sites.length; i++) {
        pts[i * 2] = sites[i].x;
        pts[i * 2 + 1] = sites[i].y;
    }

    const inBounds = (x: number, y: number) => {
        return x >= 0 && y >= 0 && x <= width && y <= height;
    };

    const relax = (coords: number[]) => {
        const delaunay = Delaunay.from(
            { length: coords.length / 2 },
            (_v: unknown, i: number) => {
                return coords[i * 2];
            },
            (_v: unknown, i: number) => {
                return coords[i * 2 + 1];
            },
        );
        const voronoi = delaunay.voronoi([0, 0, width, height]);
        const newPts: number[] = [];

        for (let i = 0; i < coords.length / 2; i++) {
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
            // Clamp slightly inside bounds to avoid degenerate edges
            cx = Math.min(width - 1e-6, Math.max(1e-6, cx));
            cy = Math.min(height - 1e-6, Math.max(1e-6, cy));
            newPts.push(cx, cy);
        }
        return newPts;
    };

    for (let i = 0; i < (relaxations ?? 0); i++) {
        pts = relax(pts);
    }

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

    for (let i = 0; i < pts.length / 2; i++) {
        const poly = (voronoi.cellPolygon(i) as [number, number][] | null) ?? [];
        const polygon: Point[] = poly
      .filter(([x, y]) => {
          return inBounds(x, y);
      })
      .map(([x, y]) => {
          return { x, y };
      });
        cells.push({ site: { x: pts[i * 2], y: pts[i * 2 + 1] }, polygon, level: levels?.[i] ?? 0 });
    }
    return { width, height, cells, meta: { usedSeed: `manual`, mode: `manual` } };
}
