import React from 'react';
import { Box, Typography } from '@mui/material';
import RenderingTab from '../modules/rendering/RenderingTab.js';

/**
 * Presents the rendering section header and its tab-driven content.
 *
 * Arguments: none. Props are not accepted.
 *
 * @returns {JSX.Element} Page block combining the rendering heading with the rendering tab UI. Example: `<RenderingPage />` embeds rendering controls in a page layout.
 * @example
 * ```tsx
 * <RenderingPage />
 * ```
 */
export default function RenderingPage() {
    return (
        <Box>
            <Typography variant="h6" gutterBottom>
                Rendering
            </Typography>
            <RenderingTab />
        </Box>
    );
}
