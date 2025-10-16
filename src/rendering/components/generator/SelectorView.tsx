import React from 'react';
import { Box, Stack, Typography } from '@mui/material';

import { useVoronoi } from '../../store/VoronoiContext.js';
import ButtonOption from './ButtonOption.js';
import { useTheme } from '@mui/material/styles';
import { getScrollbarSx } from './scrollbarSx.js';

export interface SelectorViewProps {
    stage: number;
    setStage: (stage: number) => void;
}

/**
 * Determines whether the user can interact with a target stage.
 *
 * Arguments:
 * - currentStage (number): current stage value; example: 1.
 * - targetStage (number): desired stage id; example: 2.
 *
 * @returns {boolean} True if accessible according to workflow order. Example: `canAccessStage(1, 2)` returns true.
 * @example
 * ```ts
 * const allowed = canAccessStage(stage, option.id);
 * ```
 */
function canAccessStage(currentStage: number, targetStage: number): boolean {
    if (targetStage <= 0) {
        return true;
    }
    return currentStage >= targetStage - 1;
}

/**
 * Lists generator workflow stages and handles navigation between them.
 *
 * Arguments:
 * - stage (number): active stage id; example: 1.
 * - setStage (Function): setter updating stage; example: `(next) => setStage(next)`.
 *
 * @returns {JSX.Element} Menu of button options representing generator stages. Example: `<SelectorView stage={stage} setStage={setStage} />`.
 * @example
 * ```tsx
 * <SelectorView stage={stage} setStage={setStage} />
 * ```
 */
export default function SelectorView({ stage, setStage }: SelectorViewProps) {
    const { regenerate } = useVoronoi();

    const options = React.useMemo(
        () => {
            return [
                {
                    id: 0,
                    label: `Overview`,
                    description: `Preview the workflow and kick off generation.`,
                    onClick: () => {
                        return setStage(0);
                    },
                },
                {
                    id: 1,
                    label: `Generate Map`,
                    description: `Create a fresh Voronoi map based on generator settings.`,
                    onClick: () => {
                        regenerate();
                        setStage(1);
                    },
                },
                {
                    id: 2,
                    label: `Configure Theme`,
                    description: `Adjust palettes, styles, and visual appearance.`,
                    onClick: () => {
                        return setStage(2);
                    },
                },
                {
                    id: 3,
                    label: `Subdivision`,
                    description: `Refine cells by applying subdivision modifiers.`,
                    onClick: () => {
                        return setStage(3);
                    },
                },
                {
                    id: 4,
                    label: `Import / Export`,
                    description: `Load inputs or export generated data.`,
                    onClick: () => {
                        return setStage(4);
                    },
                },
            ];
        },
        [regenerate, setStage],
    );

    return (
        <Box sx={{ p: 2, display: `flex`, flexDirection: `column`, height: `100%`, minHeight: 0 }}>
            <Typography variant="h6" gutterBottom>
                Generator Menu
            </Typography>
            <Box
                sx={(theme) => {
                    return {
                        flex: 1,
                        minHeight: 0,
                        overflowY: `auto`,
                        pr: 0.5,
                        ...getScrollbarSx(theme),
                    };
                }}
            >
                <Stack spacing={1.5}>
                    {options.map((option) => {
                        return (
                            <ButtonOption
                                key={option.id}
                                label={option.label}
                                description={option.description}
                                selected={stage === option.id}
                                disabled={!canAccessStage(stage, option.id)}
                                onClick={option.onClick}
                            />
                        );
                    })}
                </Stack>
            </Box>
        </Box>
    );
}
