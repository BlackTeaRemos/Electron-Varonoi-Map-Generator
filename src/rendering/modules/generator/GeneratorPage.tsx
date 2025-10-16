import React from 'react';
import { Box, Typography } from '@mui/material';
import { GeneratorTab } from '.';
import PageLayout from '../../paging/PageLayout.js';

/**
 * Wraps the generator tab within the shared page layout container.
 *
 * Arguments: none. The module-level page accepts no props.
 *
 * @returns {JSX.Element} Page layout featuring the generator tab configured for module navigation. Example: `<GeneratorPage />` renders inside the tabbed module switcher.
 * @example
 * ```tsx
 * <GeneratorPage />
 * ```
 */
export default function GeneratorPage() {
    return (
        <PageLayout title="Generator">
            <GeneratorTab />
        </PageLayout>
    );
}
