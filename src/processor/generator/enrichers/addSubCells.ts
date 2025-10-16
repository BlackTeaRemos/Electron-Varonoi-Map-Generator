import type { Point, Cell } from '../voronoi.js';
import { Delaunay } from 'd3-delaunay';

/**
 * Creates a sub-cells enricher.
 * @param params - The parameters for adding sub-cells.
 * @returns A function that adds sub-cells to parent cells.
 */
export function addSubCells(params: {
    subPoints: number;
    subRelaxations?: number;
}): (cells: Cell[]) => Cell[] {
    return (cells: Cell[]) => {
        const { subPoints, subRelaxations = 0 } = params;

        return cells.map((cell, index) => {
            const parentPolygon = cell.polygon;

            if (!parentPolygon || parentPolygon.length < 3) {
                return cell;
            }

            // Generate sub-cells within this parent cell
            const subPointsArray = generatePointsInsidePolygonStatic(
                parentPolygon,
                subPoints,
                subRelaxations,
            );

            if (subPointsArray.length === 0) {
                return cell;
            }

            // Create mini Voronoi diagram for sub-cells
            const subCells = createSubCells(subPointsArray, parentPolygon, (cell.level ?? 0) + 1);

            return {
                ...cell,
                subCells,
            };
        });
    };
}

function createSubCells(points: Point[], parentPolygon: Point[], level: number): Cell[] {
    if (points.length < 3) {
        return [];
    }

    // Calculate bounding box of parent polygon
    const minX = Math.min(
        ...parentPolygon.map((p) => {
            return p.x;
        }),
    );
    const minY = Math.min(
        ...parentPolygon.map((p) => {
            return p.y;
        }),
    );
    const maxX = Math.max(
        ...parentPolygon.map((p) => {
            return p.x;
        }),
    );
    const maxY = Math.max(
        ...parentPolygon.map((p) => {
            return p.y;
        }),
    );

    // Convert points to flat array
    const pts = points
    .map((p) => {
        return [p.x, p.y];
    })
    .flat();

    // Create Voronoi diagram
    const delaunay = Delaunay.from(
        { length: pts.length / 2 },
        (_v: unknown, i: number) => {
            return pts[i * 2];
        },
        (_v: unknown, i: number) => {
            return pts[i * 2 + 1];
        },
    );
    const voronoi = delaunay.voronoi([minX, minY, maxX, maxY]);

    const subCells: Cell[] = [];

    for (let i = 0; i < pts.length / 2; i++) {
        const cellPoly = (voronoi.cellPolygon(i) as [number, number][] | null) ?? [];

        if (cellPoly.length < 3) {
            continue;
        }

        // Clip the Voronoi cell to the parent polygon
        const clippedPolygon = clipPolygonToParent(cellPoly, parentPolygon);

        if (clippedPolygon.length < 3) {
            continue;
        }

        const polygon = clippedPolygon.map((point: [number, number]) => {
            return { x: point[0], y: point[1] };
        });

        subCells.push({
            site: { x: pts[i * 2], y: pts[i * 2 + 1] },
            polygon,
            level,
        });
    }

    return subCells;
}
/**
 * Clips a Voronoi cell polygon to its parent polygon using Sutherland–Hodgman.
 * Assumes the parent polygon is a simple, mostly convex polygon (Voronoi cell).
 *
 * @param cellPoly [ [number, number][] ] Subject polygon to be clipped. Example: [[x1,y1],[x2,y2],[x3,y3]]
 * @param parentPoly [Point[]] Clipping polygon (parent cell). Example: [{ x: 0, y: 0 }, { x: 10, y: 0 }, ...]
 * @returns [ [number, number][] ] Clipped polygon or empty array if no overlap. Example: [[x,y], ...]
 * @example
 * // Clip a small triangle to a square parent
 * const clipped = clipPolygonToParent(
 *   [[5,5],[8,5],[8,8]],
 *   [{x:0,y:0},{x:10,y:0},{x:10,y:10},{x:0,y:10}]
 * );
 * // -> non-empty array within the square bounds
 */
function clipPolygonToParent(
    cellPoly: [number, number][],
    parentPoly: Point[],
): [number, number][] {
    if (cellPoly.length < 3 || parentPoly.length < 3) {
        return [];
    }

    // Convert parent polygon to tuple array for math convenience
    const clipPoly: [number, number][] = parentPoly.map((p) => {
        return [p.x, p.y];
    });

    const EPS = 1e-9;

    // Compute signed area to determine orientation (CCW positive)
    const signedArea = (poly: [number, number][]): number => {
        let a = 0;

        for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
            a += poly[j][0] * poly[i][1] - poly[i][0] * poly[j][1];
        }
        return a * 0.5;
    };

    // Cross product helper
    const cross = (ax: number, ay: number, bx: number, by: number): number => {
        return ax * by - ay * bx;
    };

    // Determine expected inside half-plane based on clip polygon orientation
    const orientationSign = Math.sign(signedArea(clipPoly)) || 1; // Default to CCW if degenerate

    // Point is inside the half-plane defined by edge a->b
    const isInside = (p: [number, number], a: [number, number], b: [number, number]): boolean => {
        const val = cross(b[0] - a[0], b[1] - a[1], p[0] - a[0], p[1] - a[1]);
        // For CCW clip, inside is left-of-edge; for CW, right-of-edge
        return orientationSign >= 0 ? val >= -EPS : val <= EPS;
    };

    // Intersection of segment p1->p2 with infinite line a->b
    const intersection = (
        p1: [number, number],
        p2: [number, number],
        a: [number, number],
        b: [number, number],
    ): [number, number] | null => {
        const rx = p2[0] - p1[0];
        const ry = p2[1] - p1[1];
        const sx = b[0] - a[0];
        const sy = b[1] - a[1];
        const denom = cross(rx, ry, sx, sy);

        if (Math.abs(denom) < EPS) {
            // Parallel or nearly parallel; no robust single intersection
            return null;
        }
        const t = cross(a[0] - p1[0], a[1] - p1[1], sx, sy) / denom;
        return [p1[0] + t * rx, p1[1] + t * ry];
    };

    // Sutherland–Hodgman polygon clipping
    let outputList: [number, number][] = cellPoly.slice();

    for (let i = 0; i < clipPoly.length; i++) {
        const a = clipPoly[i];
        const b = clipPoly[(i + 1) % clipPoly.length];

        const inputList = outputList;
        outputList = [];

        if (inputList.length === 0) {
            break;
        }

        let s = inputList[inputList.length - 1]; // Start with last point as S

        for (const e of inputList) {
            const eInside = isInside(e, a, b);
            const sInside = isInside(s, a, b);

            if (eInside) {
                if (!sInside) {
                    const iPt = intersection(s, e, a, b);

                    if (iPt) {
                        outputList.push(iPt);
                    }
                }
                outputList.push(e);
            } else if (sInside) {
                const iPt = intersection(s, e, a, b);

                if (iPt) {
                    outputList.push(iPt);
                }
            }
            s = e;
        }

        // Remove near-duplicate consecutive points to keep polygon clean
        if (outputList.length > 1) {
            const dedup: [number, number][] = [];
            let prev = outputList[outputList.length - 1];

            for (const p of outputList) {
                const dx = p[0] - prev[0];
                const dy = p[1] - prev[1];

                if (dx * dx + dy * dy > 1e-16) {
                    dedup.push(p);
                    prev = p;
                }
            }
            outputList = dedup;
        }
    }

    // Ensure we return a valid polygon
    if (outputList.length < 3) {
        return [];
    }

    return outputList;
}

function generatePointsInsidePolygonStatic(
    polygon: Point[],
    numPoints: number,
    relaxations: number = 0,
): Point[] {
    // Calculate bounding box
    const minX = Math.min(
        ...polygon.map((p) => {
            return p.x;
        }),
    );
    const minY = Math.min(
        ...polygon.map((p) => {
            return p.y;
        }),
    );
    const maxX = Math.max(
        ...polygon.map((p) => {
            return p.x;
        }),
    );
    const maxY = Math.max(
        ...polygon.map((p) => {
            return p.y;
        }),
    );

    // Point-in-polygon test using ray casting
    const isInsidePolygon = (x: number, y: number): boolean => {
        let inside = false;

        for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
            const xi = polygon[i].x,
                yi = polygon[i].y;
            const xj = polygon[j].x,
                yj = polygon[j].y;
            const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-12) + xi;

            if (intersect) {
                inside = !inside;
            }
        }
        return inside;
    };

    // Generate points using rejection sampling
    const pts: number[] = [];
    let attempts = 0;
    const maxAttempts = numPoints * 100; // Prevent infinite loops

    while (pts.length < numPoints * 2 && attempts < maxAttempts) {
        const x = minX + Math.random() * (maxX - minX);
        const y = minY + Math.random() * (maxY - minY);

        if (isInsidePolygon(x, y)) {
            pts.push(x, y);
        }
        attempts++;
    }

    // Apply Lloyd relaxation if requested
    if (relaxations > 0 && pts.length >= 6) {
    // Need at least 3 points
        const relaxedPts = relaxPointsInBoundsStatic(pts, [minX, minY, maxX, maxY], relaxations);
        pts.length = 0; // Clear array
        pts.push(...relaxedPts); // Add relaxed points
    }

    // Convert back to Point array
    const result: Point[] = [];

    for (let i = 0; i < pts.length; i += 2) {
        result.push({ x: pts[i], y: pts[i + 1] });
    }

    return result;
}

function relaxPointsInBoundsStatic(
    pts: number[],
    bounds: [number, number, number, number],
    iterations: number,
): number[] {
    const [minX, minY, maxX, maxY] = bounds;
    let currentPts = [...pts];

    for (let iter = 0; iter < iterations; iter++) {
        const delaunay = Delaunay.from(
            { length: currentPts.length / 2 },
            (_v: unknown, i: number) => {
                return currentPts[i * 2];
            },
            (_v: unknown, i: number) => {
                return currentPts[i * 2 + 1];
            },
        );
        const voronoi = delaunay.voronoi([minX, minY, maxX, maxY]);
        const newPts: number[] = [];

        for (let i = 0; i < currentPts.length / 2; i++) {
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

            // Clamp to bounds
            cx = Math.min(maxX - 1e-6, Math.max(minX + 1e-6, cx));
            cy = Math.min(maxY - 1e-6, Math.max(minY + 1e-6, cy));

            newPts.push(cx, cy);
        }

        currentPts = newPts;
    }

    return currentPts;
}
