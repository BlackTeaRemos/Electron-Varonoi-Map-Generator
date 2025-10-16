import React from 'react';
import { Box, Typography, Button, Stack } from '@mui/material';

/**
 * Renders the welcome landing page with quick-start actions.
 *
 * Arguments:
 * - onStart (Function | undefined): optional callback fired when the user wants to begin; example: `() => navigate('/generator')`.
 *
 * @returns {JSX.Element} Introductory page section offering navigation to the generator flow. Example: `<LandingPage onStart={() => setShowGenerator(true)} />`.
 * @example
 * ```tsx
 * <LandingPage onStart={() => console.log('Begin')} />
 * ```
 */
export default function LandingPage({ onStart }: { onStart?: () => void }) {
    return (
        <Box>
            <Typography variant="h6" gutterBottom>
                Welcome
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Welcome to the Tactical Map Generator. Use the Generation Stages to step through the
                workflow: Generate → Configure Theme → Subdivision → I/O.
            </Typography>
            <Stack direction="row" spacing={1}>
                <Button variant="contained" onClick={() => {
                    return onStart && onStart();
                }}>
                    Start Generation
                </Button>
                <Button variant="outlined" onClick={() => {
                    return onStart && onStart();
                }}>
                    Use Preset
                </Button>
            </Stack>
        </Box>
    );
}
