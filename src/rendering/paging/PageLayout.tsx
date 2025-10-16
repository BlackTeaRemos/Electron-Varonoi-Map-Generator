import React from 'react';
import { Box, Typography } from '@mui/material';

/**
 * Provides a lightweight page scaffold with optional title styling.
 *
 * Arguments:
 * - title (string | undefined): optional heading text; example: 'Generator'.
 * - children (React.ReactNode): page body content; example: `<GeneratorTab />`.
 *
 * @returns {JSX.Element} Box wrapper outputting heading and content. Example: `<PageLayout title="IO"><IOTab /></PageLayout>`.
 * @example
 * ```tsx
 * <PageLayout title="Generator">
 *   <GeneratorTab />
 * </PageLayout>
 * ```
 */
export default function PageLayout({
    title,
    children,
}: {
    title?: string;
    children: React.ReactNode;
}) {
    return (
        <Box>
            {title && (
                <Typography variant="h6" gutterBottom>
                    {title}
                </Typography>
            )}
            <Box>{children}</Box>
        </Box>
    );
}
