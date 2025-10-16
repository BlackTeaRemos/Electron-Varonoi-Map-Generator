import React from 'react';
import { Box, Button, Stack } from '@mui/material';
import { getScrollbarSx } from './scrollbarSx.js';

import { useVoronoi } from '../../store/VoronoiContext.js';
import PaginationControls from '../../paging/PaginationControls.js';
import LandingPage from '../../pages/LandingPage.js';
import GeneratorPage from '../../modules/generator/GeneratorPage.js';
import ThemesPage from '../../modules/themes/ThemesPage.js';
import SectionPage from '../../modules/section/SectionPage.js';
import IOPage from '../../modules/io/IOPage.js';
import RenderingPage from '../../modules/rendering/RenderingPage.js';

export interface StepViewProps {
    stage: number;
    setStage: (stage: number) => void;
}

/**
 * Renders the primary generator step content area with optional rendering preview.
 *
 * Arguments:
 * - stage (number): active workflow stage; example: 1.
 * - setStage (Function): setter transitioning stage; example: `(next) => setStage(next)`.
 *
 * @returns {JSX.Element} Content container switching between pages based on stage. Example: `<StepView stage={stage} setStage={setStage} />`.
 * @example
 * ```tsx
 * <StepView stage={stage} setStage={setStage} />
 * ```
 */
export default function StepView({ stage, setStage }: StepViewProps) {
    const { regenerate } = useVoronoi();
    const [showRendering, setShowRendering] = React.useState(false);

    /**
   * Starts the generation workflow by regenerating and advancing to stage one.
   *
   * Arguments: none. Uses context and props.
   *
   * @returns {void} Triggers regenerate and updates stage. Example: `handleStart()` invoked from landing page.
   * @example
   * ```ts
   * handleStart();
   * ```
   */
    const handleStart = React.useCallback(() => {
        regenerate();
        setStage(1);
    }, [regenerate, setStage]);

    /**
   * Memoizes the current page content based on stage and rendering toggle.
   *
   * Arguments: none. Relies on stage, showRendering, and handleStart.
   *
   * @returns {JSX.Element} Component for the active stage. Example: returns `<ThemesPage />` when stage equals 2.
   * @example
   * ```ts
   * const content = React.useMemo(...);
   * ```
   */
    const content = React.useMemo(() => {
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
    }, [handleStart, showRendering, stage]);

    return (
        <Box sx={{ flex: 1, display: `flex`, flexDirection: `column`, minHeight: 0 }}>
            <Stack
                direction="row"
                spacing={1}
                sx={{ p: 1.5, alignItems: `center`, borderTop: 1, borderColor: `divider`, borderBottom: 1 }}
            >
                <Button
                    size="small"
                    variant={showRendering ? `contained` : `outlined`}
                    onClick={() => {
                        return setShowRendering((value) => {
                            return !value;
                        });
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
                {content}
            </Box>
        </Box>
    );
}
