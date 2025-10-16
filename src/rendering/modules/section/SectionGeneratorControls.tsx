import React from 'react';
import { Box, Button, Stack, TextField } from '@mui/material';

type Props = {
    points: number;
    setPoints: (n: number) => void;
    relaxations: number;
    setRelaxations: (n: number) => void;
    onGenerate: () => void;
    disabled?: boolean;
};

export default function SectionGeneratorControls({
    points,
    setPoints,
    relaxations,
    setRelaxations,
    onGenerate,
    disabled = false,
}: Props) {
    return (
        <Stack spacing={2}>
            <TextField
                label="Points"
                size="small"
                type="number"
                value={points}
                onChange={(e) => {
                    return setPoints(Number(e.target.value));
                }}
            />
            <TextField
                label="Relaxations"
                size="small"
                type="number"
                value={relaxations}
                onChange={(e) => {
                    return setRelaxations(Number(e.target.value));
                }}
            />
            <Box>
                <Button variant="contained" onClick={onGenerate} disabled={disabled}>
                    Generate Inside
                </Button>
            </Box>
        </Stack>
    );
}
