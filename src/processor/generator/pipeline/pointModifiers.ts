import { Delaunay } from 'd3-delaunay';
import type { Point } from '../voronoi.js';
import type { PointModifier } from './types.js';

export class PointModifiers {
    static heatmap(params: {
        heatmapFn?: (x: number, y: number) => number;
        heatmapGrid?: { data: Float32Array; gridWidth: number; gridHeight: number };
    }): PointModifier {
        return (points: Point[], config: any) => {
            const { width, height } = config;
            const { heatmapFn, heatmapGrid } = params;

            if (!heatmapFn && !heatmapGrid) {
                return points;
            }

            const modifiedPoints: Point[] = [];

            for (const point of points) {
                let newPoint = { ...point };

                if (heatmapGrid) {
                    // Sample from grid and rescale
                    const sample = PointModifiers.sampleFromGrid(
                        heatmapGrid,
                        point.x / width,
                        point.y / height,
                    );
                    newPoint.x = sample.x * width;
                    newPoint.y = sample.y * height;
                } else if (heatmapFn) {
                    // Use rejection sampling
                    const sample = PointModifiers.sampleByRejection(width, height, heatmapFn, point);
                    newPoint = sample;
                }

                modifiedPoints.push(newPoint);
            }

            return modifiedPoints;
        };
    }

    private static sampleFromGrid(
        grid: { data: Float32Array; gridWidth: number; gridHeight: number },
        nx: number,
        ny: number,
    ): Point {
        const { data, gridWidth, gridHeight } = grid;
        const cdf = new Float64Array(data.length);
        let s = 0;

        for (let i = 0; i < data.length; i++) {
            s += Math.max(0, data[i]);
            cdf[i] = s;
        }

        if (s <= 0) {
            return { x: nx, y: ny };
        }

        const r = Math.random() * s;
        let lo = 0,
            hi = cdf.length - 1;

        while (lo < hi) {
            const mid = (lo + hi) >> 1;

            if (cdf[mid] < r) {
                lo = mid + 1;
            } else {
                hi = mid;
            }
        }
        const idx = lo;
        const gx = idx % gridWidth;
        const gy = Math.floor(idx / gridWidth);
        return {
            x: (gx + Math.random()) / gridWidth,
            y: (gy + Math.random()) / gridHeight,
        };
    }

    private static sampleByRejection(
        width: number,
        height: number,
        fn: (x: number, y: number) => number,
        originalPoint: Point,
    ): Point {
        let max = 0;

        for (let i = 0; i < 200; i++) {
            const x = Math.random() * width;
            const y = Math.random() * height;
            max = Math.max(max, fn(x, y));
        }
        max = Math.max(max, 1e-6);

        for (let i = 0; i < 2000; i++) {
            const x = Math.random() * width;
            const y = Math.random() * height;

            if (Math.random() * max <= fn(x, y)) {
                return { x, y };
            }
        }
        return originalPoint; // fallback
    }

    static polygonInfluence(params: {
        polygon: Point[];
        kind: `Concentrate` | `Avoid` | `Align`;
        strength?: number;
    }): PointModifier {
        return (points: Point[], config: any) => {
            const { polygon, kind, strength = 1 } = params;
            const modifiedPoints: Point[] = [];

            for (const point of points) {
                const newPoint = { ...point };

                if (kind === `Concentrate`) {
                    if (PointModifiers.pointInPolygon(point, polygon)) {
                        modifiedPoints.push(newPoint);

                        // Add extra points near this one
                        for (let i = 0; i < Math.floor(strength); i++) {
                            const jittered = {
                                x: point.x + (Math.random() - 0.5) * 10,
                                y: point.y + (Math.random() - 0.5) * 10,
                            };

                            if (PointModifiers.pointInPolygon(jittered, polygon)) {
                                modifiedPoints.push(jittered);
                            }
                        }
                    } else {
                        modifiedPoints.push(newPoint);
                    }
                } else if (kind === `Avoid`) {
                    if (!PointModifiers.pointInPolygon(point, polygon) || Math.random() > strength) {
                        modifiedPoints.push(newPoint);
                    }
                } else if (kind === `Align`) {
                    if (PointModifiers.pointInPolygon(point, polygon)) {
                        const centroid = PointModifiers.polygonCentroid(polygon);
                        const t = strength * 0.1;
                        newPoint.x = point.x * (1 - t) + centroid.x * t;
                        newPoint.y = point.y * (1 - t) + centroid.y * t;
                    }
                    modifiedPoints.push(newPoint);
                }
            }

            return modifiedPoints;
        };
    }

    private static pointInPolygon(pt: Point, poly: Point[]): boolean {
        let inside = false;

        for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
            const xi = poly[i].x,
                yi = poly[i].y;
            const xj = poly[j].x,
                yj = poly[j].y;
            const intersect =
                yi > pt.y !== yj > pt.y && pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi + 1e-12) + xi;

            if (intersect) {
                inside = !inside;
            }
        }
        return inside;
    }

    private static polygonCentroid(poly: Point[]): Point {
        let x = 0,
            y = 0,
            a = 0;

        for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
            const p1 = poly[j],
                p2 = poly[i];
            const f = p1.x * p2.y - p2.x * p1.y;
            a += f;
            x += (p1.x + p2.x) * f;
            y += (p1.y + p2.y) * f;
        }
        a *= 0.5;

        if (Math.abs(a) < 1e-9) {
            return { x: poly[0].x, y: poly[0].y };
        }
        return { x: x / (6 * a), y: y / (6 * a) };
    }

    static polygonSubdivision(params: {
        polygon: Point[];
        subPoints: number;
        subRelaxations?: number;
    }): PointModifier {
        return (points: Point[], config: any) => {
            const { polygon, subPoints, subRelaxations = 0 } = params;

            if (!polygon || polygon.length < 3) {
                return points;
            }

            // Generate additional points inside the polygon
            const newPoints = PointModifiers.generatePointsInsidePolygonStatic(
                polygon,
                subPoints,
                subRelaxations,
            );

            // Add the new points to existing points
            return [...points, ...newPoints];
        };
    }

    static generatePointsInsidePolygonStatic(
        polygon: Point[],
        numPoints: number,
        relaxations: number = 0,
    ): Point[] {
    // Calculate bounding box
        const minX = Math.min(...polygon.map((p) => {
            return p.x;
        }));
        const minY = Math.min(...polygon.map((p) => {
            return p.y;
        }));
        const maxX = Math.max(...polygon.map((p) => {
            return p.x;
        }));
        const maxY = Math.max(...polygon.map((p) => {
            return p.y;
        }));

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
            const relaxedPts = PointModifiers.relaxPointsInBoundsStatic(
                pts,
                [minX, minY, maxX, maxY],
                relaxations,
            );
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

    static jitter(params: { amount?: number }): PointModifier {
        return (points: Point[]) => {
            const amount = params.amount ?? 5;
            return points.map((point) => {
                return {
                    x: point.x + (Math.random() - 0.5) * amount,
                    y: point.y + (Math.random() - 0.5) * amount,
                };
            });
        };
    }

    static relaxPointsInBoundsStatic(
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
}
