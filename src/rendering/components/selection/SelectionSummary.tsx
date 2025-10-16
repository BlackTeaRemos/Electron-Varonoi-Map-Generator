import React from 'react';
import { Stack, Typography } from '@mui/material';

import Cell from '../../selection/Cell.js';

export interface SelectionSummaryProps {
    selection: Cell | null;
    selectedIndex: number | null;
    selectedSubIndex: number | null;
}

/**
 * Summarizes metrics for the active sector or subcell selection.
 *
 * Arguments:
 * - selection (Cell | null): wrapped selection entity; example: `selectedEntity`.
 * - selectedIndex (number | null): map index of selected cell; example: 3.
 * - selectedSubIndex (number | null): subcell index when applicable; example: 1.
 *
 * @returns {JSX.Element} Typography stack showing site, area, levels, and parent info. Example: `<SelectionSummary selection={selection} selectedIndex={index} selectedSubIndex={subIndex} />`.
 * @example
 * ```tsx
 * <SelectionSummary selection={selection} selectedIndex={selectedIndex} selectedSubIndex={selectedSubIndex} />
 * ```
 */
export default function SelectionSummary({
    selection,
    selectedIndex,
    selectedSubIndex,
}: SelectionSummaryProps) {
    const entity = selection?.entity ?? null;
    const area = selection?.getArea() ?? 0;

    if (!entity) {
        return (
            <Typography color="text.secondary">
                No sector selected. Click a polygon in the map. Alt-click for subcells.
            </Typography>
        );
    }

    const isSubcell = selectedSubIndex != null;
    const parentLevel = isSubcell ? (selection?.parent?.level ?? 0) + 1 : (entity.level ?? 0);

    return (
        <Stack spacing={1}>
            <Typography variant="subtitle1">{isSubcell ? `Sub-sector info` : `Sector info`}</Typography>

            <Typography variant="body2" color="text.secondary">
                Site
            </Typography>
            <Typography>
                ({entity.site.x.toFixed(1)}, {entity.site.y.toFixed(1)})
            </Typography>

            <Typography variant="body2" color="text.secondary">
                Vertices
            </Typography>
            <Typography>{entity.polygon.length}</Typography>

            <Typography variant="body2" color="text.secondary">
                Area
            </Typography>
            <Typography>{area.toFixed(2)}</Typography>

            <Typography variant="body2" color="text.secondary">
                Level
            </Typography>
            <Typography>{parentLevel}</Typography>

            {isSubcell && (
                <>
                    <Typography variant="body2" color="text.secondary">
                        Parent Sector
                    </Typography>
                    <Typography>Sector {selectedIndex}</Typography>
                </>
            )}

            {!isSubcell && (
                <>
                    <Typography variant="body2" color="text.secondary">
                        Has sub-cells
                    </Typography>
                    <Typography>
                        {(entity.subCells?.length ?? 0) ? `${entity.subCells!.length} sub-cells` : `No`}
                    </Typography>
                </>
            )}
        </Stack>
    );
}
