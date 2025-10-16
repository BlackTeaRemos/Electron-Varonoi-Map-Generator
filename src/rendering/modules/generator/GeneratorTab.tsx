import React from 'react';
import { Stack, Typography, Divider, Box } from '@mui/material';

import { useVoronoi } from '../../store/VoronoiContext.js';
import { StoredPipelineStep } from '../../../processor/generator/pipeline_registry.js';

import PipelineStepsEditor from './components/PipelineStepsEditor.js';
import BasicParameters from './components/BasicParameters.js';
import PresetsPanel from './components/PresetsPanel.js';
import GenerationControls from './components/GenerationControls.js';
import { getPreset } from '../../../processor/generator/presets/index.js';
import { HEAVY_THRESHOLD } from './constants.js';

/**
 * Coordinates Voronoi generator settings, presets, and pipeline editing UI.
 *
 * Arguments: none. The tab derives all state from the Voronoi context.
 *
 * @returns {JSX.Element} Configuration surface for generator parameters and pipeline management. Example: `<GeneratorTab />` inside a page renders the full generator controls.
 * @example
 * ```tsx
 * <GeneratorTab />
 * ```
 */
export default function GeneratorTab() {
    const store = useVoronoi();
    const {
        params,
        setParams,
        regenerate,
        autoGenerate,
        setAutoGenerate,
        estimateComplexity,
        storedSteps,
        setStoredSteps,
        forceRebuildVisibleSteps,
    } = store;
    /**
   * Applies a stored pipeline preset based on a simple identifier.
   *
   * Arguments:
   * - preset (string): preset id such as 'basic'; example: `applyPreset('heatmap')`.
   *
   * @returns {void} Mutates stored pipeline steps via context state; example: selecting the complex preset replaces current steps.
   * @example
   * ```ts
   * applyPreset('polygon');
   * ```
   */
    const applyPreset = (preset: string) => {
        const newStored = getPreset(preset);
        setStoredSteps(newStored);
    };

    // Use numeric complexity provided by the store (memoized)
    const complexity = estimateComplexity as unknown as number;
    React.useEffect(() => {
        if (complexity > HEAVY_THRESHOLD && autoGenerate) {
            setAutoGenerate(false);
        }
    }, [complexity, autoGenerate, setAutoGenerate]);

    return (
        <Stack spacing={2}>
            <Typography variant="h6">Voronoi Pipeline Generator</Typography>

            <Divider />
            <Typography variant="subtitle1">Basic Parameters</Typography>
            <BasicParameters params={params} setParams={setParams} />

            <Divider />
            <Typography variant="subtitle1">Pipeline Configuration</Typography>

            {/* Pipeline Example Presets */}
            <PresetsPanel applyPreset={applyPreset} />

            <PipelineStepsEditor
                steps={storedSteps}
                onChange={(steps) => {
                    return setStoredSteps(steps);
                }}
                autoGenerate={autoGenerate}
                regenerate={regenerate}
                forceRebuildVisibleSteps={forceRebuildVisibleSteps}
            />

            <Divider />
            <Typography variant="subtitle1">Generation Controls</Typography>
            <GenerationControls
                regenerate={regenerate}
                autoGenerate={autoGenerate}
                setAutoGenerate={setAutoGenerate}
                complexity={complexity}
                heavyThreshold={HEAVY_THRESHOLD}
            />
        </Stack>
    );
}
