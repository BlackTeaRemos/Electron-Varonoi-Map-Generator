import React from 'react';
import { Box, Typography } from '@mui/material';
import SectionGeneratorTab from '../modules/section/SectionGeneratorTab.js';

/**
 * Displays the section generator page scaffold and embeds the section tab controls.
 *
 * Arguments: none. This page renders without props.
 *
 * @returns {JSX.Element} React node pairing the section heading with its tab content. Example: `<SectionPage />` lays out the section generation workflow.
 * @example
 * ```tsx
 * <SectionPage />
 * ```
 */
export default function SectionPage() {
    return (
        <Box>
            <Typography variant="h6" gutterBottom>
                Section Generator
            </Typography>
            <SectionGeneratorTab />
        </Box>
    );
}
