import React from 'react';
import { Stack, TextField } from '@mui/material';

/**
 * Configures subdivision density and polygon boundary for polygon subdivision modifier.
 *
 * Arguments:
 * - localParams (any): current modifier config; example: `{ subPoints: 10 }`.
 * - setLocalParams (Function): setter for localParams; example: `(next) => setLocalParams(next)`.
 *
 * @returns {JSX.Element} Form fields for sub-point density, relaxation, and polygon coordinates. Example: `<PolygonSubdivisionModifier localParams={params} setLocalParams={setParams} />`.
 * @example
 * ```tsx
 * <PolygonSubdivisionModifier localParams={params} setLocalParams={setParams} />
 * ```
 */
const PolygonSubdivisionModifier: React.FC<{
    localParams: any;
    setLocalParams: (params: any) => void;
}> = ({ localParams, setLocalParams }) => {
    return (
        <Stack spacing={1}>
            <TextField
                size="small"
                label="Sub Points"
                type="number"
                value={localParams.subPoints || 20}
                onChange={(e) => {
                    return setLocalParams({ ...localParams, subPoints: Number(e.target.value) });
                }}
                helperText="Number of sub-points to add within the polygon area. Higher values create more detailed subdivisions."
            />
            <TextField
                size="small"
                label="Sub Relaxations"
                type="number"
                value={localParams.subRelaxations || 1}
                onChange={(e) => {
                    return setLocalParams({ ...localParams, subRelaxations: Number(e.target.value) });
                }}
                helperText="Number of relaxation iterations to apply to sub-points. Helps distribute points more evenly within the polygon."
            />
            <TextField
                size="small"
                label="Polygon Points (x,y;x,y;...)"
                value={
                    localParams.polygon
            ?.map((p: any) => {
                return `${Math.round(p.x)},${Math.round(p.y)}`;
            })
            .join(`;`) || ``
                }
                onChange={(e) => {
                    const txt = e.target.value;
                    const poly = txt
            .split(`;`)
            .map((s) => {
                return s.trim();
            })
            .filter(Boolean)
            .map((pair) => {
                const [xs, ys] = pair.split(`,`);
                return { x: Number(xs) || 0, y: Number(ys) || 0 };
            })
            .filter((p) => {
                return !isNaN(p.x) && !isNaN(p.y);
            });
                    setLocalParams({
                        ...localParams,
                        polygon: poly.length >= 3 ? poly : localParams.polygon,
                    });
                }}
                multiline
                helperText="Define the polygon boundary by entering at least 3 points as x,y coordinates. Subdivisions will be generated inside this shape."
            />
        </Stack>
    );
};

export default PolygonSubdivisionModifier;
