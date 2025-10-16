import React from 'react';
import PageLayout from '../../paging/PageLayout.js';
import SectionGeneratorTab from './SectionGeneratorTab.js';

/**
 * Provides the section generator module page wrapped by the shared layout.
 *
 * Arguments: none. The component does not receive props.
 *
 * @returns {JSX.Element} Layout container with section generator tab. Example: `<SectionPage />` renders section configuration content.
 * @example
 * ```tsx
 * <SectionPage />
 * ```
 */
export default function SectionPage() {
    return (
        <PageLayout title="Section Generator">
            <SectionGeneratorTab />
        </PageLayout>
    );
}
