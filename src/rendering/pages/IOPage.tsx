import React from 'react';
import { Box, Typography } from '@mui/material';
import IOTab from '../modules/io/IOTab.js';

/**
 * Builds the IO page that introduces the section and renders the IO tab view.
 *
 * Arguments: none. This component does not accept props.
 *
 * @returns {JSX.Element} React node containing the IO heading and associated tab content. Example: renders the IO workflow section within a page layout.
 * @example
 * ```tsx
 * <IOPage />
 * ```
 */
export default function IOPage() {
    return (
        <Box>
            <Typography variant="h6" gutterBottom>
                Input / Output
            </Typography>
            <IOTab />
        </Box>
    );
}
