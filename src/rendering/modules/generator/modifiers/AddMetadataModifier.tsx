import React from 'react';
import {
    Stack,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    FormHelperText,
} from '@mui/material';

/**
 * Renders controls for configuring metadata enrichment parameters within the pipeline modifier.
 *
 * Arguments:
 * - localParams (any): current modifier parameter object; example: `{ key: 'distance', valueType: 'distance' }`.
 * - setLocalParams (Function): setter to update localParams; example: `(next) => setLocalParams(next)`.
 *
 * @returns {JSX.Element} Form elements allowing metadata key and value function selection. Example: `<AddMetadataModifier localParams={params} setLocalParams={setParams} />`.
 * @example
 * ```tsx
 * <AddMetadataModifier localParams={params} setLocalParams={setParams} />
 * ```
 */
const AddMetadataModifier: React.FC<{
    localParams: any;
    setLocalParams: (params: any) => void;
}> = ({ localParams, setLocalParams }) => {
    /**
   * Provides helper copy describing behavior for each metadata value type option.
   *
   * Arguments:
   * - valueType (string): identifier for the metadata computation; example: 'distance'.
   *
   * @returns {string} User-facing description of the chosen value type; example: returns copy explaining distance calculation.
   * @example
   * ```ts
   * const caption = getValueTypeDescription('area');
   * ```
   */
    const getValueTypeDescription = (valueType: string) => {
        switch (valueType) {
            case `distance`:
                return `Calculates the distance from each cell's center to the map center. Useful for radial effects.`;
            case `area`:
                return `Computes the area of each cell based on its polygon. Larger cells have higher values.`;
            case `position`:
                return `Stores the x,y coordinates of each cell's center point. Provides spatial positioning data.`;
            default:
                return ``;
        }
    };

    return (
        <Stack spacing={1}>
            <TextField
                size="small"
                label="Key"
                value={localParams.key || `customData`}
                onChange={(e) => {
                    return setLocalParams({ ...localParams, key: e.target.value });
                }}
                helperText="The metadata key to add to each cell. This will be used to store the calculated value."
            />
            <FormControl size="small">
                <InputLabel>Value Function</InputLabel>
                <Select
                    value={localParams.valueType || `distance`}
                    label="Value Function"
                    onChange={(e) => {
                        const valueType = e.target.value;
                        let valueFn: any;

                        switch (valueType) {
                            case `distance`:
                                valueFn = (cell: any) => {
                                    const centerX = 512,
                                        centerY = 512;
                                    return Math.sqrt((cell.site.x - centerX) ** 2 + (cell.site.y - centerY) ** 2);
                                };
                                break;
                            case `area`:
                                valueFn = (cell: any) => {
                                    return (cell.polygon ? cell.polygon.length : 0);
                                };
                                break;
                            case `position`:
                                valueFn = (cell: any) => {
                                    return { x: cell.site.x, y: cell.site.y };
                                };
                                break;
                        }
                        setLocalParams({ ...localParams, valueType, valueFn });
                    }}
                    size="small"
                >
                    <MenuItem value="distance">Distance from Center</MenuItem>
                    <MenuItem value="area">Cell Area</MenuItem>
                    <MenuItem value="position">Position</MenuItem>
                </Select>
                <FormHelperText>
                    {getValueTypeDescription(localParams.valueType || `distance`)}
                </FormHelperText>
            </FormControl>
        </Stack>
    );
};

export default AddMetadataModifier;
