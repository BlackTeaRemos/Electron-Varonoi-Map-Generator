import React from 'react';
import {
    Stack,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    TextField,
    FormHelperText,
} from '@mui/material';

/**
 * Allows users to tune polygon-based influence over Voronoi point placement.
 *
 * Arguments:
 * - localParams (any): current modifier state including polygon vertices; example: `{ kind: 'Concentrate', strength: 2 }`.
 * - setLocalParams (Function): setter updating modifier configuration; example: `(next) => setLocalParams(next)`.
 *
 * @returns {JSX.Element} Controls for kind, strength, and polygon coordinates. Example: `<PolygonInfluenceModifier localParams={params} setLocalParams={setParams} />`.
 * @example
 * ```tsx
 * <PolygonInfluenceModifier localParams={params} setLocalParams={setParams} />
 * ```
 */
const PolygonInfluenceModifier: React.FC<{
    localParams: any;
    setLocalParams: (params: any) => void;
}> = ({ localParams, setLocalParams }) => {
    /**
   * Explains what each influence kind does to point distribution.
   *
   * Arguments:
   * - kind (string): influence mode such as 'Avoid'; example: 'Align'.
   *
   * @returns {string} Helper text describing behavior of that mode; example: Align describes boundary following.
   * @example
   * ```ts
   * const description = getKindDescription('Concentrate');
   * ```
   */
    const getKindDescription = (kind: string) => {
        switch (kind) {
            case `Concentrate`:
                return `Pulls points towards the polygon area, creating denser distributions inside the shape.`;
            case `Avoid`:
                return `Pushes points away from the polygon area, creating sparser distributions inside the shape.`;
            case `Align`:
                return `Aligns points along the polygon boundaries, creating patterns that follow the shape's edges.`;
            default:
                return ``;
        }
    };

    return (
        <Stack spacing={1}>
            <FormControl size="small">
                <InputLabel>Kind</InputLabel>
                <Select
                    value={localParams.kind || `Concentrate`}
                    label="Kind"
                    onChange={(e) => {
                        return setLocalParams({ ...localParams, kind: e.target.value });
                    }}
                    size="small"
                >
                    <MenuItem value="Concentrate">Concentrate</MenuItem>
                    <MenuItem value="Avoid">Avoid</MenuItem>
                    <MenuItem value="Align">Align</MenuItem>
                </Select>
                <FormHelperText>{getKindDescription(localParams.kind || `Concentrate`)}</FormHelperText>
            </FormControl>
            <TextField
                size="small"
                label="Strength"
                type="number"
                value={localParams.strength || 1}
                onChange={(e) => {
                    return setLocalParams({ ...localParams, strength: Number(e.target.value) });
                }}
                helperText="The strength of the influence effect. Higher values have more impact on point distribution."
            />
            <TextField
                size="small"
                label="Polygon Points (x,y;x,y;...)"
                value={
                    localParams.polygon?.map((p: any) => {
                        return `${Math.round(p.x)},${Math.round(p.y)}`;
                    }).join(`;`) ||
          ``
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
                helperText="Define the polygon shape by entering at least 3 points as x,y coordinates separated by semicolons. This shape will influence point distribution."
            />
        </Stack>
    );
};

export default PolygonInfluenceModifier;
