import { VoronoiMap } from '../voronoi.js';
import { Theme } from '../../../types/theme.js';

interface BuildUpdatedMapOptions {
    previousMap: VoronoiMap | null;
    newMap: VoronoiMap;
    generationColorMode: `relative` | `metadata`;
    theme: Theme | null;
    preserveColors: boolean;
}

export function buildUpdatedMap({
    previousMap,
    newMap,
    generationColorMode,
    theme,
    preserveColors,
}: BuildUpdatedMapOptions): VoronoiMap {
    const prevColorById: Record<string, string> = {};

    if (previousMap?.cells) {
        for (const cell of previousMap.cells) {
            if (cell.id && cell.color) {
                prevColorById[cell.id] = cell.color;
            }
        }
    }

    const dist2 = (a: { x: number; y: number }, b: { x: number; y: number }) => {
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        return dx * dx + dy * dy;
    };

    const outCells = newMap.cells.map((cell, index) => {
        const nextCell: any = { ...cell };

        if (!nextCell.id) {
            const level = nextCell.level ?? 0;
            nextCell.id = `${Math.round(nextCell.site.x).toString(36)}.${Math.round(nextCell.site.y).toString(36)}.${level}`;
        }

        if (preserveColors && nextCell.id && prevColorById[nextCell.id]) {
            nextCell.color = prevColorById[nextCell.id];
        } else if (!preserveColors) {
            delete nextCell.color;
            delete nextCell.colorFixed;
        }

        return nextCell as typeof cell;
    });

    if (preserveColors && previousMap?.cells) {
        const prevSites = previousMap.cells.map((cell) => {
            return {
                id: cell.id,
                color: cell.color,
                site: cell.site,
            };
        });

        for (const cell of outCells) {
            if (!cell.color) {
                if (cell.id && prevColorById[cell.id]) {
                    cell.color = prevColorById[cell.id];
                    continue;
                }

                let bestSite: { id?: string; color?: string; site?: any } | null = null;
                let bestDistance = Infinity;

                for (const candidate of prevSites) {
                    if (!candidate.color) {
                        continue;
                    }
                    const distance = dist2(cell.site, candidate.site);

                    if (distance < bestDistance) {
                        bestDistance = distance;
                        bestSite = candidate;
                    }
                }

                if (bestSite?.color) {
                    cell.color = bestSite.color;
                }
            }
        }
    }

    for (let i = 0; i < outCells.length; i++) {
        const cell: any = outCells[i];

        if (!cell.color) {
            if (generationColorMode === `relative`) {
                cell.color = `hsl(${(i * 37) % 360} 50% 30%)`;
                cell.colorFixed = true;
            } else if (theme?.colors?.length) {
                const indexInTheme = i % theme.colors.length;
                cell.color = theme.colors[indexInTheme];
                cell.colorFixed = true;
            } else {
                cell.color = `hsl(${(i * 37) % 360} 50% 30%)`;
                cell.colorFixed = true;
            }
        }
    }

    return { ...newMap, cells: outCells };
}

interface ApplyThemeOptions {
    map: VoronoiMap | null;
    theme: Theme | null;
    generationColorMode: `relative` | `metadata`;
}

export function applyThemeToMap({
    map,
    theme,
    generationColorMode,
}: ApplyThemeOptions): VoronoiMap | null {
    if (!map || !theme?.colors?.length) {
        return null;
    }

    const paletteSize = theme.colors.length;
    const hashId = (id: any, fallback: number) => {
        if (!id) {
            return Math.abs(fallback);
        }
        const str = String(id);
        const hashed = Array.from(str).reduce(
            (acc: number, ch: string) => {
                return (acc * 31 + ch.charCodeAt(0)) | 0;
            },
            0,
        );
        return Math.abs(hashed);
    };

    const recolorCell = (cell: any, idx: number) => {
        if (cell.colorFixed && generationColorMode === `relative`) {
            return cell;
        }
        const baseId =
            cell.id ??
      `${Math.round(cell.site.x).toString(36)}.${Math.round(cell.site.y).toString(36)}.${cell.level ?? 0}`;
        const colorIndex = hashId(baseId, idx) % paletteSize;
        const color = theme.colors[colorIndex];
        let subCells = cell.subCells;

        if (subCells && Array.isArray(subCells)) {
            subCells = subCells.map((subCell: any, subIdx: number) => {
                if (subCell.colorFixed) {
                    return subCell;
                }
                const subId =
                    subCell.id ??
          `${Math.round(subCell.site.x).toString(36)}.${Math.round(subCell.site.y).toString(36)}.${subCell.level ?? (cell.level ?? 0) + 1}`;
                const subColorIndex = hashId(subId, subIdx) % paletteSize;
                return { ...subCell, color: theme.colors[subColorIndex], id: subCell.id ?? subId };
            });
        }

        return { ...cell, color, subCells, id: cell.id ?? baseId };
    };

    const newCells = map.cells.map((cell, idx) => {
        return recolorCell(cell, idx);
    });
    return { ...map, cells: newCells };
}
