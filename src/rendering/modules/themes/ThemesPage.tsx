import React from 'react';
import PageLayout from '../../paging/PageLayout.js';
import { ThemesTab } from '.';

/**
 * Wraps the themes tab inside the shared page layout component.
 *
 * Arguments: none. The module page does not take props.
 *
 * @returns {JSX.Element} Page layout with title and themes tab. Example: `<ThemesPage />` in a module view renders theme controls.
 * @example
 * ```tsx
 * <ThemesPage />
 * ```
 */
export default function ThemesPage() {
    return (
        <PageLayout title="Themes">
            <ThemesTab />
        </PageLayout>
    );
}
