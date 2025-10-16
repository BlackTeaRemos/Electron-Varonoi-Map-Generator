import type { Cell } from '../voronoi.js';

/**
 * Creates a color enricher based on a function.
 * @param params - The parameters for function-based coloring.
 * @returns A function that enriches cells with colors from a function.
 */
export function colorFromFunction(params: {
    colorFn: (x: number, y: number) => { r: number; g: number; b: number; a?: number };
}): (cells: Cell[]) => Cell[] {
    return (cells: Cell[]) => {
        const { colorFn } = params;
        return cells.map((cell) => {
            const c = colorFn(cell.site.x, cell.site.y);
            const color = `rgba(${Math.round(c.r)},${Math.round(c.g)},${Math.round(c.b)},${(c.a ?? 255) / 255})`;
            return { ...cell, color };
        });
    };
}
