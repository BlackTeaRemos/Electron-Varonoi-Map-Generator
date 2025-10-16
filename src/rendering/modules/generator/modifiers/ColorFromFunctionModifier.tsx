import React from 'react';
import { Stack, FormControl, InputLabel, Select, MenuItem, FormHelperText } from '@mui/material';

/**
 * Builds UI controls that map positional functions to Voronoi cell colors.
 *
 * Arguments:
 * - localParams (any): current modifier arguments including preset metadata; example: `{ preset: 'gradient' }`.
 * - setLocalParams (Function): updater for localParams; example: `(next) => setLocalParams(next)`.
 *
 * @returns {JSX.Element} Selector for color function presets and contextual descriptions. Example: `<ColorFromFunctionModifier localParams={params} setLocalParams={setParams} />`.
 * @example
 * ```tsx
 * <ColorFromFunctionModifier localParams={params} setLocalParams={setParams} />
 * ```
 */
const ColorFromFunctionModifier: React.FC<{
    localParams: any;
    setLocalParams: (params: any) => void;
}> = ({ localParams, setLocalParams }) => {
    /**
   * Returns descriptive helper text for each preset option.
   *
   * Arguments:
   * - preset (string): preset id specifying color function shape; example: 'radial'.
   *
   * @returns {string} Copy explaining the visual outcome of the preset; example: the radial preset describes center-focused colors.
   * @example
   * ```ts
   * const help = getPresetDescription('random');
   * ```
   */
    const getPresetDescription = (preset: string) => {
        switch (preset) {
            case `gradient`:
                return `Creates a color gradient based on position. Red increases from left to right, green from top to bottom.`;
            case `radial`:
                return `Generates colors radiating from the center. Intensity decreases with distance from center.`;
            case `random`:
                return `Assigns completely random colors to each cell. Creates a chaotic, unpredictable color scheme.`;
            default:
                return ``;
        }
    };

    return (
        <Stack spacing={1}>
            <FormControl size="small">
                <InputLabel>Preset Function</InputLabel>
                <Select
                    value={localParams.preset || `gradient`}
                    label="Preset Function"
                    onChange={(e) => {
                        const preset = e.target.value;
                        let colorFn: any;

                        switch (preset) {
                            case `gradient`:
                                colorFn = (x: number, y: number) => {
                                    return {
                                        r: Math.floor((x / 1024) * 255),
                                        g: Math.floor((y / 1024) * 255),
                                        b: 128,
                                        a: 255,
                                    };
                                };
                                break;
                            case `radial`:
                                colorFn = (x: number, y: number) => {
                                    const centerX = 512,
                                        centerY = 512;
                                    const distance = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
                                    const intensity = Math.max(0, 1 - distance / 512);
                                    return {
                                        r: Math.floor(intensity * 255),
                                        g: Math.floor(intensity * 128),
                                        b: Math.floor(intensity * 64),
                                        a: 255,
                                    };
                                };
                                break;
                            case `random`:
                                colorFn = () => {
                                    return {
                                        r: Math.floor(Math.random() * 255),
                                        g: Math.floor(Math.random() * 255),
                                        b: Math.floor(Math.random() * 255),
                                        a: 255,
                                    };
                                };
                                break;
                        }
                        setLocalParams({ ...localParams, preset, colorFn });
                    }}
                    size="small"
                >
                    <MenuItem value="gradient">Position Gradient</MenuItem>
                    <MenuItem value="radial">Radial Gradient</MenuItem>
                    <MenuItem value="random">Random Colors</MenuItem>
                </Select>
                <FormHelperText>{getPresetDescription(localParams.preset || `gradient`)}</FormHelperText>
            </FormControl>
        </Stack>
    );
};

export default ColorFromFunctionModifier;
