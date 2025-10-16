import React from 'react';
import { Box, Divider, Stack, Typography, TextField, Button } from '@mui/material';

import { useVoronoi } from '../store/VoronoiContext.js';

/**
 * Displays details and basic editing controls for the currently selected sector or subcell.
 *
 * Arguments: none. Component reads state from Voronoi context.
 *
 * @returns {JSX.Element} Panel UI summarizing selection metadata and edit inputs. Example: `<SelectionPanel />` within layout shows selection info.
 * @example
 * ```tsx
 * <SelectionPanel />
 * ```
 */
export default function SelectionPanel() {
    const { selectedEntity, selectedIndex, selectedSubIndex } = useVoronoi();
    const entity = selectedEntity?.entity ?? null;
    const area = selectedEntity ? selectedEntity.getArea() : 0;
    const isSub = selectedEntity?.kind === `subcell`;

    const [colorInput, setColorInput] = React.useState<string>(``);
    const [siteX, setSiteX] = React.useState<string>(``);
    const [siteY, setSiteY] = React.useState<string>(``);

    React.useEffect(() => {
        if (!entity) {
            return;
        }
        setColorInput(entity.color ?? ``);
        setSiteX(entity.site?.x != null ? String(Math.round(entity.site.x)) : ``);
        setSiteY(entity.site?.y != null ? String(Math.round(entity.site.y)) : ``);
    }, [entity?.id]);

    return (
        <Box sx={{ height: `100%`, display: `flex`, flexDirection: `column` }}>
            <Box sx={{ p: 2 }}>
                <Typography variant="h6">Selection</Typography>
            </Box>
            <Divider />
            <Box sx={{ p: 2, overflow: `auto` }}>
                {!entity && (
                    <Typography color="text.secondary">
                        No sector selected. Click a polygon in the map. Alt-click for subcells.
                    </Typography>
                )}
                {entity && (
                    <Stack spacing={1}>
                        <Typography variant="subtitle1">{isSub ? `Sub-sector info` : `Sector info`}</Typography>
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
                        <Typography>
                            {entity.level ?? (isSub ? (selectedEntity.parent?.level ?? 0) + 1 : 0)}
                        </Typography>
                        {isSub && (
                            <>
                                <Typography variant="body2" color="text.secondary">
                                    Parent Sector
                                </Typography>
                                <Typography>Sector {selectedIndex}</Typography>
                            </>
                        )}
                        {!isSub && (
                            <>
                                <Typography variant="body2" color="text.secondary">
                                    Has sub-cells
                                </Typography>
                                <Typography>
                                    {(entity.subCells?.length ?? 0) ? `${entity.subCells!.length} sub-cells` : `No`}
                                </Typography>
                            </>
                        )}

                        <Divider sx={{ my: 1 }} />
                        <Typography variant="subtitle2">Edit</Typography>
                        <Stack direction="row" spacing={1} alignItems="center">
                            <TextField
                                size="small"
                                label="Color"
                                value={colorInput}
                                onChange={(e) => {
                                    return setColorInput(e.target.value);
                                }}
                                sx={{ width: 160 }}
                            />
                            <Button
                                variant="outlined"
                                onClick={() => {
                                    return selectedEntity?.setColor(colorInput);
                                }}
                                disabled={!selectedEntity}
                            >
                                Apply
                            </Button>
                        </Stack>
                        <Stack direction="row" spacing={1} alignItems="center">
                            <TextField
                                size="small"
                                label="X"
                                value={siteX}
                                onChange={(e) => {
                                    return setSiteX(e.target.value);
                                }}
                                sx={{ width: 100 }}
                            />
                            <TextField
                                size="small"
                                label="Y"
                                value={siteY}
                                onChange={(e) => {
                                    return setSiteY(e.target.value);
                                }}
                                sx={{ width: 100 }}
                            />
                            <Button
                                variant="outlined"
                                onClick={() => {
                                    const x = Number(siteX);
                                    const y = Number(siteY);

                                    if (!Number.isFinite(x) || !Number.isFinite(y)) {
                                        return;
                                    }
                                    selectedEntity?.setSite(x, y);
                                }}
                                disabled={!selectedEntity}
                            >
                                Move site
                            </Button>
                        </Stack>
                    </Stack>
                )}
            </Box>
        </Box>
    );
}
