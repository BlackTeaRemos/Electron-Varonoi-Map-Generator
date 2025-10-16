import React from 'react';
import { Box, Typography } from '@mui/material';
import ThemesTab from '../modules/themes/ThemesTab.js';

/**
 * Provides the themes workflow page with its header and tab content.
 *
 * Arguments: none. The component accepts no props.
 *
 * @returns {JSX.Element} Page container with a themes title and embedded tab UI. Example: `<ThemesPage />` renders the theme configuration interface.
 * @example
 * ```tsx
 * <ThemesPage />
 * ```
 */
export default function ThemesPage() {
    return (
        <Box>
            <Typography variant="h6" gutterBottom>
                Themes
            </Typography>
            <ThemesTab />
        </Box>
    );
}
