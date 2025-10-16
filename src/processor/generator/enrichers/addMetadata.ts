import type { Cell } from '../voronoi.js';

/**
 * Creates a metadata enricher.
 * @param params - The parameters for adding metadata.
 * @returns A function that adds metadata to cells.
 */
export function addMetadata(params: {
    key: string;
    valueFn: (cell: Cell) => unknown;
}): (cells: Cell[]) => Cell[] {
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
