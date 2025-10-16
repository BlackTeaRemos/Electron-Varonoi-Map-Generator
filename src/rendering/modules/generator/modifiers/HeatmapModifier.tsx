import React from 'react';
import {
    Stack,
    Typography,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    TextField,
    FormHelperText,
} from '@mui/material';

/**
 * Configure heatmap presets that drive point density adjustments for generators.
 *
 * Arguments:
 * - localParams (any): modifier configuration state; example: `{ preset: 'center', intensity: 4 }`.
 * - setLocalParams (Function): setter merging updates; example: `(next) => setLocalParams(next)`.
 *
 * @returns {JSX.Element} Form elements for choosing heatmap presets and spot parameters. Example: `<HeatmapModifier localParams={params} setLocalParams={setParams} />`.
 * @example
 * ```tsx
 * <HeatmapModifier localParams={params} setLocalParams={setParams} />
 * ```
 */
const HeatmapModifier: React.FC<{ localParams: any; setLocalParams: (params: any) => void }> = ({
    localParams,
    setLocalParams,
}) => {
    /**
   * Supplies helper descriptions for available heatmap presets.
   *
   * Arguments:
   * - preset (string): preset identifier like 'spots'; example: 'center'.
   *
   * @returns {string} Copy summarizing the preset's effect; example: returns text describing center-weighted heatmap.
   * @example
   * ```ts
   * const description = getPresetDescription('edge');
   * ```
   */
    const getPresetDescription = (preset: string) => {
        switch (preset) {
            case `uniform`:
                return `Applies a uniform heatmap value across the entire map, resulting in consistent intensity everywhere.`;
            case `center`:
                return `Creates higher heatmap values towards the center of the map, decreasing gradually towards the edges. Useful for emphasizing central areas.`;
            case `edge`:
                return `Generates higher values near the map edges and lower values in the center. Ideal for highlighting boundary regions.`;
            case `spots`:
                return `Places random high-intensity spots across the map with decreasing values radiating outward. Creates focal points of interest.`;
            default:
                return ``;
        }
    };

    return (
        <Stack spacing={1}>
            <Typography variant="caption">Heatmap Function</Typography>
            <FormControl size="small">
                <InputLabel>Preset</InputLabel>
                <Select
                    value={localParams.preset || `uniform`}
                    label="Preset"
                    onChange={(e) => {
                        const preset = e.target.value;
                        let heatmapFn: any;

                        switch (preset) {
                            case `uniform`:
                                heatmapFn = () => {
                                    return 1;
                                };
                                break;
                            case `center`:
                                heatmapFn = (x: number, y: number) => {
                                    return Math.max(0.001, 1 - Math.hypot(x - 512, y - 512) / 512);
                                };
                                break;
                            case `edge`:
                                heatmapFn = (x: number, y: number) => {
                                    const d = Math.min(x / 1024, y / 1024, 1 - x / 1024, 1 - y / 1024);
                                    return Math.max(0.001, 1 - d * 8);
                                };
                                break;
                            case `spots`:
                                const spots = Array.from({ length: localParams.spotCount || 3 }, () => {
                                    return {
                                        x: Math.random(),
                                        y: Math.random(),
                                    };
                                });
                                heatmapFn = (x: number, y: number) => {
                                    let v = 0;

                                    for (const s of spots) {
                                        const dx = x / 1024 - s.x,
                                            dy = y / 1024 - s.y;
                                        v += Math.exp(-(dx * dx + dy * dy) * (localParams.intensity || 4) * 4);
                                    }
                                    return v + 0.001;
                                };
                                break;
                        }
                        setLocalParams({ ...localParams, preset, heatmapFn });
                    }}
                    size="small"
                >
                    <MenuItem value="uniform">Uniform</MenuItem>
                    <MenuItem value="center">Center</MenuItem>
                    <MenuItem value="edge">Edge</MenuItem>
                    <MenuItem value="spots">Spots</MenuItem>
                </Select>
                <FormHelperText>{getPresetDescription(localParams.preset || `uniform`)}</FormHelperText>
            </FormControl>
            {localParams.preset === `spots` && (
                <>
                    <TextField
                        size="small"
                        label="Spot Count"
                        type="number"
                        value={localParams.spotCount || 3}
                        onChange={(e) => {
                            return setLocalParams({ ...localParams, spotCount: Number(e.target.value) });
                        }}
                        helperText="Number of random high-intensity spots to generate on the map."
                    />
                    <TextField
                        size="small"
                        label="Intensity"
                        type="number"
                        value={localParams.intensity || 4}
                        onChange={(e) => {
                            return setLocalParams({ ...localParams, intensity: Number(e.target.value) });
                        }}
                        helperText="Controls how sharply the heatmap values decrease from each spot's center."
                    />
                </>
            )}
        </Stack>
    );
};

export default HeatmapModifier;
