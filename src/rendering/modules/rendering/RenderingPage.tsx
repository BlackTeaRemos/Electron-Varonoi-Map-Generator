import React from 'react';
import PageLayout from '../../paging/PageLayout.js';
import { RenderingTab } from '.';

/**
 * Provides the rendering module page wrapped in shared layout.
 *
 * Arguments: none. This component has no props.
 *
 * @returns {JSX.Element} Layout component containing rendering tab. Example: `<RenderingPage />` shows rendering controls in module context.
 * @example
 * ```tsx
 * <RenderingPage />
 * ```
 */
export default function RenderingPage() {
    return (
        <PageLayout title="Rendering">
            <RenderingTab />
        </PageLayout>
    );
}
