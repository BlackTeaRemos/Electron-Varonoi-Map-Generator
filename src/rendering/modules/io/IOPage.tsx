import React from 'react';
import PageLayout from '../../paging/PageLayout.js';
import { IOTab } from '.';

/**
 * Presents the IO module page within the standard layout wrapper.
 *
 * Arguments: none. The component is prop-less.
 *
 * @returns {JSX.Element} Layout with IO tab content and title. Example: `<IOPage />` renders the IO workflow in module context.
 * @example
 * ```tsx
 * <IOPage />
 * ```
 */
export default function IOPage() {
    return (
        <PageLayout title="I/O">
            <IOTab />
        </PageLayout>
    );
}
