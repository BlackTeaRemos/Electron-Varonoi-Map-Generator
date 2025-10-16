import { Delaunay } from 'd3-delaunay';
import type { Point, Cell } from '../voronoi.js';
import type { CellEnricher } from './types.js';
import { PointModifiers } from './pointModifiers.js';

export class CellEnrichers {
    static colorFromImage(params: {
        image: { width: number; height: number; data: Uint8ClampedArray };
    }): CellEnricher {
        return (cells: Cell[]) => {
            const { image } = params;
            return cells.map((cell) => {
                const color = CellEnrichers.sampleImage(image, cell.site.x, cell.site.y);
                return { ...cell, color };
            });
        };
    }

    static colorFromFunction(params: {
        colorFn: (x: number, y: number) => { r: number; g: number; b: number; a?: number };
    }): CellEnricher {
        return (cells: Cell[]) => {
            const { colorFn } = params;
            return cells.map((cell) => {
                const c = colorFn(cell.site.x, cell.site.y);
                const color = `rgba(${Math.round(c.r)},${Math.round(c.g)},${Math.round(c.b)},${(c.a ?? 255) / 255})`;
                return { ...cell, color };
            });
        };
    }

    private static sampleImage(
        image: { width: number; height: number; data: Uint8ClampedArray },
        x: number,
        y: number,
    ): string {
        const ix = Math.min(image.width - 1, Math.max(0, Math.floor(x)));
        const iy = Math.min(image.height - 1, Math.max(0, Math.floor(y)));
        const idx = (iy * image.width + ix) * 4;
        const r = image.data[idx];
        const g = image.data[idx + 1];
        const b = image.data[idx + 2];
        const a = image.data[idx + 3];
        return `rgba(${r},${g},${b},${a / 255})`;
    }

    static addSubCells(params: { subPoints: number; subRelaxations?: number }): CellEnricher {
        return (cells: Cell[]) => {
            const { subPoints, subRelaxations = 0 } = params;

            return cells.map((cell, index) => {
                const parentPolygon = cell.polygon;

                if (!parentPolygon || parentPolygon.length < 3) {
                    return cell;
                }

                // Generate sub-cells within this parent cell
                const subPointsArray = PointModifiers.generatePointsInsidePolygonStatic(
                    parentPolygon,
                    subPoints,
                    subRelaxations,
                );

                if (subPointsArray.length === 0) {
                    return cell;
                }

                // Create mini Voronoi diagram for sub-cells
                const subCells = CellEnrichers.createSubCells(
                    subPointsArray,
                    parentPolygon,
                    (cell.level ?? 0) + 1,
                );

                return {
                    ...cell,
                    subCells,
                };
            });
        };
    }

    private static createSubCells(points: Point[], parentPolygon: Point[], level: number): Cell[] {
        if (points.length < 3) {
            return [];
        }

        // Calculate bounding box of parent polygon
        const minX = Math.min(...parentPolygon.map((p) => {
            return p.x;
        }));
        const minY = Math.min(...parentPolygon.map((p) => {
            return p.y;
        }));
        const maxX = Math.max(...parentPolygon.map((p) => {
            return p.x;
        }));
        const maxY = Math.max(...parentPolygon.map((p) => {
            return p.y;
        }));

        // Convert points to flat array
        const pts = points.map((p) => {
            return [p.x, p.y];
        }).flat();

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
            const clippedPolygon = CellEnrichers.clipPolygonToParent(cellPoly, parentPolygon);

            if (clippedPolygon.length < 3) {
                continue;
            }

            const polygon = clippedPolygon.map((point: [number, number]) => {
                return {
                    x: point[0],
                    y: point[1],
                };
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
   * Works reliably when the clipping polygon (parent) is convex. Parent Voronoi cells are convex.
   *
   * @param cellPoly - Subject polygon to be clipped. Example: [[x1,y1],[x2,y2],[x3,y3]]
   * @param parentPoly - Clipping polygon (parent cell). Example: [{ x: 0, y: 0 }, { x: 10, y: 0 }, ...]
   * @returns Clipped polygon or empty array if no overlap. Example: [[x,y], ...]
   * @example
   * // Clip a small triangle to a square parent
   * const clipped = CellEnrichers['clipPolygonToParent'](
   *   [[5,5],[8,5],[8,8]],
   *   [{x:0,y:0},{x:10,y:0},{x:10,y:10},{x:0,y:10}]
   * );
   * // -> non-empty array within the square bounds
   */
    private static clipPolygonToParent(
        cellPoly: [number, number][],
        parentPoly: Point[],
    ): [number, number][] {
        const clipPoly: [number, number][] = parentPoly.map((p) => {
            return [p.x, p.y];
        });

        if (cellPoly.length < 3 || clipPoly.length < 3) {
            return [];
        }

        const EPS = 1e-9;

        // Compute signed area to determine orientation (CCW positive)
        const signedArea = (poly: [number, number][]): number => {
            let a = 0;

            for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
                const [x1, y1] = poly[j];
                const [x2, y2] = poly[i];
                a += x1 * y2 - x2 * y1;
            }
            return a * 0.5;
        };
        const ccw = signedArea(clipPoly) >= 0;

        // Point inside half-plane defined by edge a->b
        const isInside = (p: [number, number], a: [number, number], b: [number, number]): boolean => {
            const cross = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
            return ccw ? cross >= -EPS : cross <= EPS;
        };

        // Intersection of segment s->e with infinite line a->b
        const intersection = (
            s: [number, number],
            e: [number, number],
            a: [number, number],
            b: [number, number],
        ): [number, number] => {
            const sx = s[0],
                sy = s[1];
            const ex = e[0],
                ey = e[1];
            const ax = a[0],
                ay = a[1];
            const bx = b[0],
                by = b[1];

            const dxSE = ex - sx,
                dySE = ey - sy;
            const dxAB = bx - ax,
                dyAB = by - ay;

            const den = dxSE * dyAB - dySE * dxAB;

            if (Math.abs(den) < EPS) {
                // Parallel; return midpoint to keep polygon reasonable
                return [(sx + ex) * 0.5, (sy + ey) * 0.5];
            }
            const t = ((ax - sx) * dyAB - (ay - sy) * dxAB) / den;
            const tt = Math.min(1, Math.max(0, t));
            return [sx + tt * dxSE, sy + tt * dySE];
        };

        let outputList: [number, number][] = cellPoly.slice();

        for (let i = 0; i < clipPoly.length; i++) {
            const a = clipPoly[i];
            const b = clipPoly[(i + 1) % clipPoly.length];

            const inputList = outputList;
            outputList = [];

            if (inputList.length === 0) {
                break;
            }

            let s = inputList[inputList.length - 1];

            for (const e of inputList) {
                const eInside = isInside(e, a, b);
                const sInside = isInside(s, a, b);

                if (eInside) {
                    if (!sInside) {
                        outputList.push(intersection(s, e, a, b));
                    }
                    outputList.push(e);
                } else if (sInside) {
                    outputList.push(intersection(s, e, a, b));
                }
                s = e;
            }
        }

        // Remove near-duplicate adjacent vertices and closed-loop duplicate
        const cleaned: [number, number][] = [];

        for (let i = 0; i < outputList.length; i++) {
            const p = outputList[i];
            const prev = cleaned[cleaned.length - 1];

            if (!prev || Math.hypot(p[0] - prev[0], p[1] - prev[1]) > 1e-7) {
                cleaned.push(p);
            }
        }

        if (cleaned.length >= 2) {
            const first = cleaned[0];
            const last = cleaned[cleaned.length - 1];

            if (Math.hypot(first[0] - last[0], first[1] - last[1]) <= 1e-7) {
                cleaned.pop();
            }
        }

        return cleaned.length >= 3 ? cleaned : [];
    }

    static addMetadata(params: { key: string; valueFn: (cell: Cell) => any }): CellEnricher {
        return (cells: Cell[]) => {
            const { key, valueFn } = params;
            return cells.map((cell) => {
                return {
                    ...cell,
                    [key]: valueFn(cell),
                };
            });
        };
    }
}
