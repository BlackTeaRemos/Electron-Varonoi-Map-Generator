// Pure selectors and utility helpers for Voronoi map analysis (moved out of rendering).

import { VoronoiMap } from '../voronoi.js';

/**
 * Computes polygon area using the shoelace formula for planar coordinates.
 *
 * Arguments:
 * - points (Array<{ x: number; y: number }>): ordered polygon vertices; example: `[{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }]`.
 *
 * @returns {number} Non-negative polygon area; example: `0.5` for a right triangle.
 */
export function computePolygonArea(points: { x: number; y: number }[]): number {
    let area = 0;
    const n = points.length;

    for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        area += points[i].x * points[j].y;
        area -= points[j].x * points[i].y;
    }
    return Math.abs(area) / 2;
}

/**
 * Derives per-cell areas and the overall average for analysis.
 *
 * Arguments:
 * - map (VoronoiMap | null): current Voronoi output or null; example: `state.map` from store.
 *
 * @returns {{ areas: number[]; averageArea: number }} Area list and mean value; example: `{ areas: [1, 2], averageArea: 1.5 }`.
 */
export type CellAreaData = { areas: number[]; averageArea: number };

export function getCellData(map: VoronoiMap | null): CellAreaData {
    if (!map) {
        return { areas: [] as number[], averageArea: 0 };
    }
    const areas = map.cells.map((cell) => {
        return computePolygonArea(cell.polygon);
    });
    const averageArea = areas.length > 0 ? areas.reduce((s, a) => {
        return s + a;
    }, 0) / areas.length : 0;
    return { areas, averageArea };
}

/**
 * Represents a renderable item with ordering metadata for staged drawing.
 */
export type DrawItem = {
    kind: `cell` | `subcell`;
    cellIndex: number;
    subIndex?: number;
    level: number;
};

/**
 * Builds prioritized draw items sorted by hierarchy level and current selection.
 *
 * Arguments:
 * - map (VoronoiMap | null): source Voronoi map, null returns empty list; example: `map` from store.
 * - selectedIndex (number | null): selected cell index or null; example: `selectedCellIndex` from UI state.
 *
 * @returns {DrawItem[]} Ordered items to feed the renderer; example: `[{ kind: 'cell', cellIndex: 0, level: 0 }]`.
 */
export function getDrawItems(map: VoronoiMap | null, selectedIndex: number | null): DrawItem[] {
    if (!map) {
        return [];
    }

    const items: DrawItem[] = [];

    for (let i = 0; i < map.cells.length; i++) {
        const cell = map.cells[i];
        items.push({ kind: `cell`, cellIndex: i, level: cell.level ?? 0 });

        if (cell.subCells && cell.subCells.length > 0) {
            for (let s = 0; s < cell.subCells.length; s++) {
                items.push({ kind: `subcell`, cellIndex: i, subIndex: s, level: (cell.level ?? 0) + 1 });
            }
        }
    }

    items.sort((a, b) => {
        if (a.level !== b.level) {
            return a.level - b.level;
        }
        const aSel = a.kind === `cell` && selectedIndex === a.cellIndex ? 1 : 0;
        const bSel = b.kind === `cell` && selectedIndex === b.cellIndex ? 1 : 0;
        return aSel - bSel;
    });

    return items;
}

// Backwards-compatible aliases expected by rendering layer
export { getCellData as computeCellData };
export { getDrawItems as buildDrawItems };
