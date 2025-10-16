import React from 'react';
import { Box, Button, Stack } from '@mui/material';

import { useVoronoi } from '../store/VoronoiContext.js';

import PaginationControls from '../paging/PaginationControls.js';
import { getScrollbarSx } from './generator/scrollbarSx.js';
import SectionPage from '../pages/SectionPage.js';
import RenderingPage from '../pages/RenderingPage.js';
import GeneratorPage from '../pages/GeneratorPage.js';
import ThemesPage from '../pages/ThemesPage.js';
import IOPage from '../pages/IOPage.js';
import LandingPage from '../pages/LandingPage.js';

/**
 * Hosts the stage-based settings pages and optional rendering preview toggle.
 *
 * Arguments:
 * - stage (number): current workflow stage index; example: 2.
 * - setStage (Function): setter moving to other stages; example: `(next) => setStage(next)`.
 *
 * @returns {JSX.Element} Panel combining navigation controls and active settings page. Example: `<SettingsPanel stage={1} setStage={setStage} />`.
 * @example
 * ```tsx
 * <SettingsPanel stage={stage} setStage={setStage} />
 * ```
 */
export default function SettingsPanel({
    stage,
    setStage,
}: {
    stage: number;
    setStage: (n: number) => void;
}) {
    const { regenerate } = useVoronoi();
    const [showRendering, setShowRendering] = React.useState(false);

    const handleStart = () => {
    // Start generation: move to generator stage and trigger a regenerate
        regenerate();
    // Parent will keep stage state; we can't set it here so rely on StagePanel to be used normally.
    };

    /**
   * Maps the current stage state to its corresponding page component.
   *
   * Arguments: none. Uses stage and showRendering state.
   *
   * @returns {JSX.Element} Page component matching active stage. Example: `renderPageForStage()` returns `<GeneratorPage />` when stage is 1.
   * @example
   * ```tsx
   * const page = renderPageForStage();
   * ```
   */
    const renderPageForStage = () => {
        if (showRendering) {
            return <RenderingPage />;
        }

        switch (stage) {
            case 1:
                return <GeneratorPage />;
            case 2:
                return <ThemesPage />;
            case 3:
                return <SectionPage />;
            case 4:
                return <IOPage />;
            default:
                return <LandingPage onStart={handleStart} />;
        }
    };

    return (
        <Box sx={{ height: `100%`, display: `flex`, flexDirection: `column` }}>
            <Stack direction="row" spacing={1} sx={{ p: 1, alignItems: `center` }}>
                <PaginationControls stage={stage} setStage={setStage} />
                <Box sx={{ flex: 1 }} />
                <Button
                    size="small"
                    variant={showRendering ? `contained` : `outlined`}
                    onClick={() => {
                        return setShowRendering(!showRendering);
                    }}
                >
                    Rendering
                </Button>
            </Stack>
            <Box
                sx={(theme) => {
                    return {
                        p: 2,
                        overflowY: `auto`,
                        flex: 1,
                        minHeight: 0,
                        ...getScrollbarSx(theme),
                    };
                }}
            >
                {renderPageForStage()}
            </Box>
        </Box>
    );
}
