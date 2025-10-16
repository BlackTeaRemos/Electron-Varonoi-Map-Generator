import type { VoronoiMap } from '../../processor/generator/voronoi.js';
import type { CellKind } from '../selection/Cell.js';
import Cell from '../selection/Cell.js';
import type { Point } from '../../processor/generator/voronoi.js';
import { computePolygonArea } from '../../processor/generator/utils/selectors.js';

/**
 * Create a selection wrapper for a selected cell/subcell. Returns null when selection is invalid.
 */
export function createSelectedEntity(options: {
    map: VoronoiMap | null;
    selectedIndex: number | null;
    selectedSubIndex: number | null;
    setMap: React.Dispatch<React.SetStateAction<VoronoiMap | null>>;
    moveSiteAndRecompute: (index: number, x: number, y: number) => void;
}) {
    const { map, selectedIndex, selectedSubIndex, setMap, moveSiteAndRecompute } = options;

    if (!map || selectedIndex == null) {
        return null;
    }

    const cell = map.cells[selectedIndex];
    const subCells = Array.isArray(cell?.subCells) ? cell.subCells : [];
    const isSub =
        selectedSubIndex != null && selectedSubIndex >= 0 && selectedSubIndex < subCells.length;
    const kind: CellKind = isSub ? `subcell` : `cell`;

    return new Cell({
        kind,
        cellIndex: selectedIndex,
        subIndex: isSub ? (selectedSubIndex as number) : null,
        getMap: () => {
            return map;
        },
        setMap,
        computeArea: computePolygonArea,
        moveSiteAndRecompute,
    });
}
