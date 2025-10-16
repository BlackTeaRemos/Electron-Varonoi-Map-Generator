import React from 'react';
import { TextField } from '@mui/material';

/**
 * Adjusts random displacement intensity for the jitter point modifier.
 *
 * Arguments:
 * - localParams (any): current jitter configuration; example: `{ amount: 5 }`.
 * - setLocalParams (Function): updater merging new jitter amount; example: `(next) => setLocalParams(next)`.
 *
 * @returns {JSX.Element} Numeric input controlling jitter amount in pixels. Example: `<JitterModifier localParams={params} setLocalParams={setParams} />`.
 * @example
 * ```tsx
 * <JitterModifier localParams={params} setLocalParams={setParams} />
 * ```
 */
const JitterModifier: React.FC<{ localParams: any; setLocalParams: (params: any) => void }> = ({
    localParams,
    setLocalParams,
}) => {
    return (
        <TextField
            size="small"
            label="Amount"
            type="number"
            value={localParams.amount || 5}
            onChange={(e) => {
                return setLocalParams({ ...localParams, amount: Number(e.target.value) });
            }}
            helperText="The amount of random displacement to apply to each point. Higher values create more scattered distributions."
        />
    );
};

export default JitterModifier;
