// Utility functions for polygon operations used by processor-level algorithms

export function polygonBBox(points: { x: number; y: number }[]): {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
} {
    let minX = Infinity,
        minY = Infinity,
        maxX = -Infinity,
        maxY = -Infinity;

    for (const p of points) {
        if (p.x < minX) {
            minX = p.x;
        }

        if (p.y < minY) {
            minY = p.y;
        }

        if (p.x > maxX) {
            maxX = p.x;
        }

        if (p.y > maxY) {
            maxY = p.y;
        }
    }
    return { minX, minY, maxX, maxY };
}

export function bboxIntersectsView(
    bbox: { minX: number; minY: number; maxX: number; maxY: number },
    view: { x: number; y: number; w: number; h: number },
): boolean {
    const tolerance = Math.max(view.w, view.h) * 0.05;
    const vx1 = view.x - tolerance;
    const vy1 = view.y - tolerance;
    const vx2 = view.x + view.w + tolerance;
    const vy2 = view.y + view.h + tolerance;
    return !(bbox.maxX < vx1 || bbox.minX > vx2 || bbox.maxY < vy1 || bbox.minY > vy2);
}
