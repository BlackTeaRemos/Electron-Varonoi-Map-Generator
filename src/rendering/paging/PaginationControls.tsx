import React from 'react';
import { Box, IconButton, Typography, Button, Stack } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { usePaging } from './usePaging.js';

/**
 * Renders simple previous/next controls for the staged generator workflow.
 *
 * Arguments:
 * - stage (number): current stage index; example: 2.
 * - setStage (Function): setter to change stage; example: `(next) => setStage(next)`.
 *
 * @returns {JSX.Element} Control bar displaying current page label and navigation arrows. Example: `<PaginationControls stage={stage} setStage={setStage} />`.
 * @example
 * ```tsx
 * <PaginationControls stage={stage} setStage={setStage} />
 * ```
 */
export default function PaginationControls({
    stage,
    setStage,
}: {
    stage: number;
    setStage: (n: number) => void;
}) {
    const { pages, currentIndex, canPrev, canNext, goPrev, goNext, goTo } = usePaging(
        stage,
        setStage,
    );

    return (
        <Box sx={{ display: `flex`, alignItems: `center`, gap: 1 }}>
            <IconButton size="small" onClick={goPrev} disabled={!canPrev} aria-label="Previous page">
                <ChevronLeftIcon />
            </IconButton>
            <Typography variant="body2" sx={{ minWidth: 120 }}>
                {pages[currentIndex]?.label}
            </Typography>
            <IconButton size="small" onClick={goNext} disabled={!canNext} aria-label="Next page">
                <ChevronRightIcon />
            </IconButton>
        </Box>
    );
}
