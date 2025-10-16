import type { Point } from '../voronoi.js';

/**
 * Generates points in a uniform grid.
 * @param width - The width of the area.
 * @param height - The height of the area.
 * @param cols - The number of columns.
 * @param rows - The number of rows.
 * @returns An array of grid points.
 */
export function uniformGrid(width: number, height: number, cols: number, rows: number): Point[] {
    const points: Point[] = [];
    const dx = width / (cols - 1);
    const dy = height / (rows - 1);

    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
            points.push({
                x: j * dx,
                y: i * dy,
            });
        }
    }
    return points;
}
