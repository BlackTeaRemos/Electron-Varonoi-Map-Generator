import type { Point } from '../voronoi.js';

export function boundingBoxFromPolygon(poly: Point[]) {
    const xs = poly.map((p) => {
        return p.x;
    });
    const ys = poly.map((p) => {
        return p.y;
    });
    return {
        minX: Math.min(...xs),
        minY: Math.min(...ys),
        maxX: Math.max(...xs),
        maxY: Math.max(...ys),
    };
}

export function pointInPolygon(x: number, y: number, poly: Point[]) {
    let c = false;

    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const xi = poly[i].x,
            yi = poly[i].y;
        const xj = poly[j].x,
            yj = poly[j].y;
        const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-12) + xi;

        if (intersect) {
            c = !c;
        }
    }

    return c;
}

export function polygonAreaFromRing(ring: [number, number][]) {
    let a = 0;

    for (let k = 0; k < ring.length; k++) {
        const [x1, y1] = ring[k];
        const [x2, y2] = ring[(k + 1) % ring.length];
        a += x1 * y2 - x2 * y1;
    }

    return Math.abs(a) / 2;
}
