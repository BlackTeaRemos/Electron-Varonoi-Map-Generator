import React from 'react';
import type { VoronoiMap, Point } from '../../../processor/generator/voronoi.js';
import { generateSubcells } from '../../../processor/generator/section/generateSubcells.js';

type UseSectionGeneratorArgs = {
    map: VoronoiMap | null;
    selectedIndex: number | null;
    setMapDirect: (m: VoronoiMap) => void;
    setSelectedIndex: (i: number | null) => void;
    setSelectedSubIndex: (i: number | null) => void;
    getCurrentTheme: () => any;
};

export function useSectionGenerator({
    map,
    selectedIndex,
    setMapDirect,
    setSelectedIndex,
    setSelectedSubIndex,
    getCurrentTheme,
}: UseSectionGeneratorArgs) {
    const generateInsidePolygon = React.useCallback(
        (points: number, relaxations: number, rng: () => number = Math.random) => {
            if (map == null || selectedIndex == null) {
                return;
            }

            const cell = map.cells[selectedIndex];
            const poly = cell.polygon;

            if (!poly || poly.length < 3) {
                return;
            }

            const promoted = generateSubcells(poly, cell.level, points, relaxations, rng);

            if (promoted.length === 0) {
                return;
            }

            const baseCells = map.cells.filter(
                (c, idx) => {
                    return c.parentCellIndex == null || c.parentCellIndex !== selectedIndex;
                },
            );
            const before = baseCells.slice(0, selectedIndex + 1);
            const after = baseCells.slice(selectedIndex + 1);

            const parentColor = map.cells[selectedIndex].color;
            const theme = getCurrentTheme();
            const fallbackColor = parentColor ?? (theme ? theme.assignColor(selectedIndex) : undefined);

            const promotedWithMeta = promoted.map((sc) => {
                const lv = sc.level ?? 1;
                const id = `${Math.round(sc.site.x).toString(36)}.${Math.round(sc.site.y).toString(36)}.${lv}`;
                const color = fallbackColor;
                return { ...sc, parentCellIndex: selectedIndex, color, id };
            });

            const newCells = [...before, ...promotedWithMeta, ...after];
            const newMap = { ...map, cells: newCells } as VoronoiMap;
            setMapDirect(newMap);
            setSelectedIndex(selectedIndex);
            setSelectedSubIndex(null);
        },
        [map, selectedIndex, setMapDirect, setSelectedIndex, setSelectedSubIndex, getCurrentTheme],
    );

    return { generateInsidePolygon };
}
