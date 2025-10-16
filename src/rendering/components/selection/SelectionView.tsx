import React from 'react';
import { Box, Divider, Stack, TextField, Button, Typography } from '@mui/material';

import { useVoronoi } from '../../store/VoronoiContext.js';
import SelectionSummary from './SelectionSummary.js';

/**
 * Combines selection editing controls with the summary panel for the active entity.
 *
 * Arguments: none. Pulls state from Voronoi context.
 *
 * @returns {JSX.Element} Two-column layout offering edit fields and details. Example: `<SelectionView />` inside layout shows selection UI.
 * @example
 * ```tsx
 * <SelectionView />
 * ```
 */
export default function SelectionView() {
    const { selectedEntity, selectedIndex, selectedSubIndex } = useVoronoi();

    const entity = selectedEntity?.entity ?? null;
    const [colorInput, setColorInput] = React.useState(``);
    const [siteX, setSiteX] = React.useState(``);
    const [siteY, setSiteY] = React.useState(``);

    React.useEffect(() => {
        if (!entity) {
            setColorInput(``);
            setSiteX(``);
            setSiteY(``);
            return;
        }
        setColorInput(entity.color ?? ``);
        setSiteX(entity.site?.x != null ? String(Math.round(entity.site.x)) : ``);
        setSiteY(entity.site?.y != null ? String(Math.round(entity.site.y)) : ``);
    }, [entity?.id]);

    /**
   * Applies the color input value to the selected entity when valid.
   *
   * Arguments: none. Uses local state and context.
   *
   * @returns {void} Updates entity color if possible. Example: `handleApplyColor()` when Apply clicked.
   * @example
   * ```ts
   * handleApplyColor();
   * ```
   */
    const handleApplyColor = React.useCallback(() => {
        if (!selectedEntity || !colorInput) {
            return;
        }
        selectedEntity.setColor(colorInput);
    }, [colorInput, selectedEntity]);

    /**
   * Moves the selected entity site to the coordinates typed by the user.
   *
   * Arguments: none. Reads site inputs and selected entity.
   *
   * @returns {void} Sets new site when numeric inputs are valid. Example: `handleMoveSite()` triggered by Move button.
   * @example
   * ```ts
   * handleMoveSite();
   * ```
   */
    const handleMoveSite = React.useCallback(() => {
        if (!selectedEntity) {
            return;
        }
        const x = Number(siteX);
        const y = Number(siteY);

        if (!Number.isFinite(x) || !Number.isFinite(y)) {
            return;
        }
        selectedEntity.setSite(x, y);
    }, [selectedEntity, siteX, siteY]);

    return (
        <Box sx={{ height: `100%`, display: `flex`, flexDirection: `column` }}>
            <Box sx={{ p: 2 }}>
                <Typography variant="h6">Selection</Typography>
            </Box>
            <Divider />
            <Box sx={{ flex: 1, display: `flex`, overflow: `hidden` }}>
                <Box sx={{ width: 280, p: 2, display: `flex`, flexDirection: `column`, gap: 1 }}>
                    <Typography variant="subtitle2">Edit Properties</Typography>
                    <Stack direction="row" spacing={1} alignItems="center">
                        <TextField
                            size="small"
                            label="Color"
                            value={colorInput}
                            onChange={(e) => {
                                return setColorInput(e.target.value);
                            }}
                            sx={{ flex: 1 }}
                            disabled={!entity}
                        />
                        <Button variant="outlined" onClick={handleApplyColor} disabled={!entity}>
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
                            disabled={!entity}
                        />
                        <TextField
                            size="small"
                            label="Y"
                            value={siteY}
                            onChange={(e) => {
                                return setSiteY(e.target.value);
                            }}
                            sx={{ width: 100 }}
                            disabled={!entity}
                        />
                        <Button variant="outlined" onClick={handleMoveSite} disabled={!entity}>
                            Move
                        </Button>
                    </Stack>
                </Box>
                <Divider orientation="vertical" flexItem />
                <Box sx={{ flex: 1, p: 2, overflow: `auto` }}>
                    <SelectionSummary
                        selection={selectedEntity ?? null}
                        selectedIndex={selectedIndex}
                        selectedSubIndex={selectedSubIndex}
                    />
                </Box>
            </Box>
        </Box>
    );
}
