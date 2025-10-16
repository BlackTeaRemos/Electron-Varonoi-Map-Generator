import React from 'react';
import { Box, Typography } from '@mui/material';
import GeneratorTab from '../modules/generator/GeneratorTab.js';

/**
 * Shows the generator page header and embeds the generator tab content.
 *
 * Arguments: none. This component renders without props.
 *
 * @returns {JSX.Element} React node with the generator heading and tab view. Example: `<GeneratorPage />` displays the generator workflow page.
 * @example
 * ```tsx
 * <GeneratorPage />
 * ```
 */
export default function GeneratorPage() {
    return (
        <Box>
            <Typography variant="h6" gutterBottom>
                Generator
            </Typography>
            <GeneratorTab />
        </Box>
    );
}
