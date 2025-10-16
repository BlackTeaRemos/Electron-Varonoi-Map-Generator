import type { Cell } from '../voronoi.js';

/**
 * Creates a color enricher based on image data.
 * @param params - The parameters for image-based coloring.
 * @returns A function that enriches cells with colors from an image.
 */
export function colorFromImage(params: {
    image: { width: number; height: number; data: Uint8ClampedArray };
}): (cells: Cell[]) => Cell[] {
    return (cells: Cell[]) => {
        const { image } = params;
        return cells.map((cell) => {
            const color = sampleImage(image, cell.site.x, cell.site.y);
            return { ...cell, color };
        });
    };
}

function sampleImage(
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
