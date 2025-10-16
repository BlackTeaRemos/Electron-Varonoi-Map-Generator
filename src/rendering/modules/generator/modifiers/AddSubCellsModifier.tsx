import React from 'react';
import { Stack, TextField } from '@mui/material';

/**
 * Presents controls for configuring sub-cell generation options used by the modifier.
 *
 * Arguments:
 * - localParams (any): current modifier configuration object; example: `{ subPoints: 5 }`.
 * - setLocalParams (Function): callback updating localParams; example: `(next) => setLocalParams(next)`.
 *
 * @returns {JSX.Element} Input fields for sub-point count and relaxation iterations. Example: `<AddSubCellsModifier localParams={params} setLocalParams={setParams} />`.
 * @example
 * ```tsx
 * <AddSubCellsModifier localParams={params} setLocalParams={setParams} />
 * ```
 */
const AddSubCellsModifier: React.FC<{
    localParams: any;
    setLocalParams: (params: any) => void;
}> = ({ localParams, setLocalParams }) => {
    return (
        <Stack spacing={1}>
            <TextField
                size="small"
                label="Sub Points"
                type="number"
                value={localParams.subPoints || 10}
                onChange={(e) => {
                    return setLocalParams({ ...localParams, subPoints: Number(e.target.value) });
                }}
                helperText="Number of sub-points to add within each cell. Higher values create more detailed subdivisions."
            />
            <TextField
                size="small"
                label="Sub Relaxations"
                type="number"
                value={localParams.subRelaxations || 0}
                onChange={(e) => {
                    return setLocalParams({ ...localParams, subRelaxations: Number(e.target.value) });
                }}
                helperText="Number of relaxation iterations to apply to sub-points. Helps distribute points more evenly."
            />
        </Stack>
    );
};

export default AddSubCellsModifier;
