import type { Point } from '../voronoi.js';

/**
 * Creates a polygon influence modifier.
 * @param params - The parameters for the polygon influence.
 * @returns A function that modifies points based on polygon influence.
 */
export function polygonInfluence(params: {
    polygon: Point[];
    kind: `Concentrate` | `Avoid` | `Align`;
    strength?: number;
}): (points: Point[], config: any) => Point[] {
    return (points: Point[], config: any) => {
        const { polygon, kind, strength = 1 } = params;
        const modifiedPoints: Point[] = [];

        for (const point of points) {
            const newPoint = { ...point };

            if (kind === `Concentrate`) {
                if (pointInPolygon(point, polygon)) {
                    modifiedPoints.push(newPoint);

                    // Add extra points near this one
                    for (let i = 0; i < Math.floor(strength); i++) {
                        const jittered = {
                            x: point.x + (Math.random() - 0.5) * 10,
                            y: point.y + (Math.random() - 0.5) * 10,
                        };

                        if (pointInPolygon(jittered, polygon)) {
                            modifiedPoints.push(jittered);
                        }
                    }
                } else {
                    modifiedPoints.push(newPoint);
                }
            } else if (kind === `Avoid`) {
                if (!pointInPolygon(point, polygon) || Math.random() > strength) {
                    modifiedPoints.push(newPoint);
                }
            } else if (kind === `Align`) {
                if (pointInPolygon(point, polygon)) {
                    const centroid = polygonCentroid(polygon);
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

/**
 * Checks if a point is inside a polygon.
 * @param pt - The point.
 * @param poly - The polygon.
 * @returns True if inside.
 */
function pointInPolygon(pt: Point, poly: Point[]): boolean {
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

/**
 * Calculates the centroid of a polygon.
 * @param poly - The polygon.
 * @returns The centroid point.
 */
function polygonCentroid(poly: Point[]): Point {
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
