import { Delaunay } from 'd3-delaunay';

export function lloydRelax(
    coords: number[],
    minX: number,
    minY: number,
    maxX: number,
    maxY: number,
) {
    const delaunay = Delaunay.from(
        { length: coords.length / 2 },
        (_v: unknown, i: number) => {
            return coords[i * 2];
        },
        (_v: unknown, i: number) => {
            return coords[i * 2 + 1];
        },
    );
    const vor = delaunay.voronoi([minX, minY, maxX, maxY]);
    const newPts: number[] = [];

    for (let i = 0; i < coords.length / 2; i++) {
        const poly = vor.cellPolygon(i) as [number, number][] | null;

        if (!poly) {
            continue;
        }
        let cx = 0,
            cy = 0;

        for (const [x, y] of poly) {
            cx += x;
            cy += y;
        }
        cx /= poly.length;
        cy /= poly.length;
        newPts.push(cx, cy);
    }
    return newPts;
}
