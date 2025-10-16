import React from 'react';
import { Box, Typography, Button, Stack } from '@mui/material';
import { useVoronoi } from '../store/VoronoiContext.js';

interface StagePanelProps {
    stage: number;
    setStage: (n: number) => void;
}

/**
 * Displays the stage navigation list and triggers regenerate when re-entering stage one.
 *
 * Arguments:
 * - stage (number): current stage index; example: 2.
 * - setStage (Function): setter advancing stage; example: `(next) => setStage(next)`.
 *
 * @returns {JSX.Element} Button stack describing generator workflow stages. Example: `<StagePanel stage={stage} setStage={setStage} />`.
 * @example
 * ```tsx
 * <StagePanel stage={stage} setStage={setStage} />
 * ```
 */
export default function StagePanel({ stage, setStage }: StagePanelProps) {
    const { regenerate } = useVoronoi();
    return (
        <Box sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
                Generation Stages
            </Typography>
            <Stack spacing={1}>
                <Button
                    variant={stage === 1 ? `contained` : `outlined`}
                    onClick={() => {
                        regenerate();
                        setStage(1);
                    }}
                >
                    Stage 1: Generate Map
                </Button>
                <Button
                    variant={stage === 2 ? `contained` : `outlined`}
                    disabled={stage < 1}
                    onClick={() => {
                        return setStage(2);
                    }}
                >
                    Stage 2: Configure Theme
                </Button>
                <Button
                    variant={stage === 3 ? `contained` : `outlined`}
                    disabled={stage < 2}
                    onClick={() => {
                        return setStage(3);
                    }}
                >
                    Stage 3: Subdivision
                </Button>
                <Button
                    variant={stage === 4 ? `contained` : `outlined`}
                    disabled={stage < 3}
                    onClick={() => {
                        return setStage(4);
                    }}
                >
                    Stage 4: I/O
                </Button>
            </Stack>
        </Box>
    );
}
