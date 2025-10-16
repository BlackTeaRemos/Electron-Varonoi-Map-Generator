import React from 'react';
import { Box, Button, FormControlLabel, Checkbox, Stack, Typography } from '@mui/material';

import { HEAVY_THRESHOLD as DEFAULT_HEAVY_THRESHOLD } from '../constants.js';

type Props = {
    regenerate: () => void;
    autoGenerate: boolean;
    setAutoGenerate: (v: boolean) => void;
    complexity: number;
    heavyThreshold?: number;
};

export default function GenerationControls({
    regenerate,
    autoGenerate,
    setAutoGenerate,
    complexity,
    heavyThreshold = DEFAULT_HEAVY_THRESHOLD,
}: Props) {
    return (
        <Box>
            <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
                <Button
                    variant="contained"
                    onClick={() => {
                        return regenerate();
                    }}
                    aria-label="Generate new Voronoi map"
                >
                    Generate
                </Button>
                <FormControlLabel
                    control={
                        <Checkbox
                            size="small"
                            checked={autoGenerate}
                            disabled={complexity > heavyThreshold}
                            onChange={(e) => {
                                return setAutoGenerate(e.target.checked);
                            }}
                        />
                    }
                    label="Auto-generate on change"
                />
            </Stack>
            <Box>
                <Typography
                    variant="body2"
                    color={complexity > heavyThreshold ? `warning.main` : `text.secondary`}
                >
                    Estimated complexity: {Math.round(complexity).toLocaleString()}{` `}
                    {complexity > heavyThreshold ? `(high)` : ``}
                </Typography>
            </Box>
        </Box>
    );
}
