import { Delaunay } from 'd3-delaunay';
import type { Point } from '../voronoi.js';

/**
 * Creates a polygon subdivision modifier.
 * @param params - The parameters for polygon subdivision.
 * @returns A function that adds points inside polygons.
 */
export function polygonSubdivision(params: {
    polygon: Point[];
    subPoints: number;
    subRelaxations?: number;
}): (points: Point[], config: any) => Point[] {
    return (points: Point[], config: any) => {
        const { polygon, subPoints, subRelaxations = 0 } = params;

        if (!polygon || polygon.length < 3) {
            return points;
        }

        // Generate additional points inside the polygon
        const newPoints = generatePointsInsidePolygonStatic(polygon, subPoints, subRelaxations);

        // Add the new points to existing points
        return [...points, ...newPoints];
    };
}

/**
 * Generates points inside a polygon.
 * @param polygon - The polygon.
 * @param numPoints - Number of points.
 * @param relaxations - Number of relaxations.
 * @returns Array of points.
 */
function generatePointsInsidePolygonStatic(
    polygon: Point[],
    numPoints: number,
    relaxations: number = 0,
): Point[] {
    // Calculate bounding box
    const minX = Math.min(
        ...polygon.map((point) => {
            return point.x;
        }),
    );
    const minY = Math.min(
        ...polygon.map((point) => {
            return point.y;
        }),
    );
    const maxX = Math.max(
        ...polygon.map((point) => {
            return point.x;
        }),
    );
    const maxY = Math.max(
        ...polygon.map((point) => {
            return point.y;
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
    const polygonVertices: number[] = [];
    let attempts = 0;
    const maxAttempts = numPoints * 100; // Prevent infinite loops

    while (polygonVertices.length < numPoints * 2 && attempts < maxAttempts) {
        const x = minX + Math.random() * (maxX - minX);
        const y = minY + Math.random() * (maxY - minY);

        if (isInsidePolygon(x, y)) {
            polygonVertices.push(x, y);
        }
        attempts++;
    }

    // Apply Lloyd relaxation if requested
    if (relaxations > 0 && polygonVertices.length >= 6) {
    // Need at least 3 points
        const relaxedPts = relaxPointsInBoundsStatic(polygonVertices, [minX, minY, maxX, maxY], relaxations);
        polygonVertices.length = 0; // Clear array
        polygonVertices.push(...relaxedPts); // Add relaxed points
    }

    // Convert back to Point array
    const result: Point[] = [];

    for (let i = 0; i < polygonVertices.length; i += 2) {
        result.push({ x: polygonVertices[i], y: polygonVertices[i + 1] });
    }

    return result;
}

/**
 * Relaxes points in bounds.
 * @param pts - Points array.
 * @param bounds - Bounds.
 * @param iterations - Iterations.
 * @returns Relaxed points.
 */
function relaxPointsInBoundsStatic(
    pts: number[],
    bounds: [number, number, number, number],
    iterations: number,
): number[] {
    const [minX, minY, maxX, maxY] = bounds;
    let currentPoints = [...pts];

    for (let iter = 0; iter < iterations; iter++) {
        const delaunay = Delaunay.from(
            { length: currentPoints.length / 2 },
            (_vertexX: unknown, i: number) => {
                return currentPoints[i * 2];
            },
            (_vertexY: unknown, i: number) => {
                return currentPoints[i * 2 + 1];
            },
        );
        const voronoi = delaunay.voronoi([minX, minY, maxX, maxY]);
        const newPoints: number[] = [];

        for (let i = 0; i < currentPoints.length / 2; i++) {
            const cell = voronoi.cellPolygon(i) as [number, number][] | null;

            if (!cell) {
                continue;
            }

            let coordinateX = 0,
                coordinateY = 0;

            for (const [x, y] of cell) {
                coordinateX += x;
                coordinateY += y;
            }
            coordinateX /= cell.length;
            coordinateY /= cell.length;

            // Clamp to bounds
            coordinateX = Math.min(maxX - 1e-6, Math.max(minX + 1e-6, coordinateX));
            coordinateY = Math.min(maxY - 1e-6, Math.max(minY + 1e-6, coordinateY));

            newPoints.push(coordinateX, coordinateY);
        }

        currentPoints = newPoints;
    }

    return currentPoints;
}
