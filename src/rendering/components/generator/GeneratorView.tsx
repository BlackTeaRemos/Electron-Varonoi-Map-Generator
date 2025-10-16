import React from 'react';
import { Box, Divider } from '@mui/material';

import SelectorView from './SelectorView.js';
import StepView from './StepView.js';

export interface GeneratorViewProps {
    stage: number;
    setStage: (stage: number) => void;
}

/**
 * Arranges the generator workflow UI with step content and selector panel.
 *
 * Arguments:
 * - stage (number): currently active stage; example: 1.
 * - setStage (Function): updates stage state; example: `(next) => setStage(next)`.
 *
 * @returns {JSX.Element} Flex layout wrapping `StepView` and `SelectorView`. Example: `<GeneratorView stage={stage} setStage={setStage} />`.
 * @example
 * ```tsx
 * <GeneratorView stage={stage} setStage={setStage} />
 * ```
 */
export default function GeneratorView({ stage, setStage }: GeneratorViewProps) {
    return (
        <Box
            sx={{
                height: `100%`,
                display: `flex`,
                flexDirection: `row`,
                width: 520,
            }}
        >
            <Box sx={{ flex: 1, minWidth: 0, minHeight: 0, display: `flex`, flexDirection: `column` }}>
                <StepView stage={stage} setStage={setStage} />
            </Box>
            <Divider orientation="vertical" flexItem />
            <Box
                sx={{
                    width: 240,
                    flexShrink: 0,
                    height: `100%`,
                    display: `flex`,
                    flexDirection: `column`,
                    minHeight: 0,
                }}
            >
                <SelectorView stage={stage} setStage={setStage} />
            </Box>
        </Box>
    );
}
