import React from 'react';
import {
    Button,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    Stack,
    Typography,
} from '@mui/material';

import {
    StoredPipelineStep,
    getDescriptor,
    StepRegistry,
} from '../../../../processor/generator/pipeline_registry.js';

import StoredPipelineStepEditor from './StoredPipelineStepEditor.js';

/**
 * Manages pipeline step collection editing, auto-generation, and rebuild actions.
 *
 * Arguments:
 * - steps (StoredPipelineStep[]): current stored pipeline descriptors; example: `[{ id: 'heatmap', params: {}, enabled: true, name: 'preset' }]`.
 * - onChange ((steps: StoredPipelineStep[]) => void): updater invoked with modified steps; example: `(next) => setStoredSteps(next)`.
 * - autoGenerate (boolean): flag enabling automatic regeneration upon change; example: `true`.
 * - regenerate (() => void): callback to rebuild Voronoi output; example: `() => regenerate()`.
 * - forceRebuildVisibleSteps (() => void): resets geometry and colors from scratch; example: `() => forceRebuildVisibleSteps()`.
 *
 * @returns {JSX.Element} Editor UI listing steps and providing add/remove interactions. Example: `<PipelineStepsEditor steps={storedSteps} onChange={setStoredSteps} autoGenerate regenerate={regenerate} forceRebuildVisibleSteps={forceRebuildVisibleSteps} />`.
 * @example
 * ```tsx
 * <PipelineStepsEditor
 *   steps={storedSteps}
 *   onChange={setStoredSteps}
 *   autoGenerate={autoGenerate}
 *   regenerate={regenerate}
 *   forceRebuildVisibleSteps={forceRebuildVisibleSteps}
 * />
 * ```
 */
export default function PipelineStepsEditor({
    steps,
    onChange,
    autoGenerate,
    regenerate,
    forceRebuildVisibleSteps,
}: {
    steps: StoredPipelineStep[];
    onChange: (steps: StoredPipelineStep[]) => void;
    autoGenerate: boolean;
    regenerate: () => void;
    forceRebuildVisibleSteps: () => void;
}) {
    const [selectedStepId, setSelectedStepId] = React.useState<string>(`heatmap`);

    /**
   * Adds a new step using registry metadata for default params and labeling.
   *
   * Arguments:
   * - kind ('point_modifier' | 'cell_enricher'): describes step category; example: `'point_modifier'`.
   * - id (string): registry identifier to instantiate; example: `'heatmap'`.
   *
   * @returns {void} Extends the stored steps array with a new step; example: `addStep('point_modifier', 'jitter')` appends jitter.
   * @example
   * ```ts
   * addStep('cell_enricher', 'addMetadata');
   * ```
   */
    const addStep = (kind: `point_modifier` | `cell_enricher`, id: string) => {
        const desc = getDescriptor(id);

        if (!desc) {
            return;
        }
        const baseParams = { ...desc.defaultParams };
        const newStep: StoredPipelineStep = {
            id,
            params: baseParams,
            enabled: true,
            name: `${id}_${steps.length + 1}`,
        };
        onChange([...steps, newStep]);
    };

    /**
   * Removes a pipeline step at a given index.
   *
   * Arguments:
   * - index (number): position of the step to remove; example: `0`.
   *
   * @returns {void} Emits a shortened steps array without the targeted entry; example: `removeStep(2)` removes the third step.
   * @example
   * ```ts
   * removeStep(1);
   * ```
   */
    const removeStep = (index: number) => {
        onChange(steps.filter((_, i) => {
            return i !== index;
        }));
    };

    /**
   * Updates a step with partial properties while preserving remaining fields.
   *
   * Arguments:
   * - index (number): position to update; example: `0`.
   * - updates (Partial<StoredPipelineStep>): new values to merge; example: `{ enabled: false }`.
   *
   * @returns {void} Emits a steps array with the specified entry patched; example: `updateStep(0, { name: 'heatmap_main' })` renames the first step.
   * @example
   * ```ts
   * updateStep(2, { enabled: false });
   * ```
   */
    const updateStep = (index: number, updates: Partial<StoredPipelineStep>) => {
        const newSteps = [...steps];
        newSteps[index] = { ...newSteps[index], ...updates };
        onChange(newSteps);
    };

    const didMountRef = React.useRef(false);
    React.useEffect(() => {
        if (!autoGenerate) {
            return;
        }

        if (didMountRef.current) {
            regenerate();
        } else {
            didMountRef.current = true;
        }
    }, [steps, autoGenerate, regenerate]);

    return (
        <Stack spacing={1}>
            <Typography variant="subtitle2">Add Pipeline Step</Typography>
            <Stack spacing={0.5}>
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                    <FormControl size="small" sx={{ minWidth: 240 }}>
                        <InputLabel id="add-step-select-label">Step Type</InputLabel>
                        <Select
                            labelId="add-step-select-label"
                            label="Step Type"
                            value={selectedStepId}
                            onChange={(e) => {
                                return setSelectedStepId(e.target.value);
                            }}
                        >
                            <MenuItem disabled value="__pm_hdr">
                                -- Point Modifiers --
                            </MenuItem>
                            {StepRegistry.filter((s) => {
                                return s.kind === `point_modifier`;
                            }).map((s) => {
                                return (
                                    <MenuItem key={s.id} value={s.id}>
                                        {s.label}
                                    </MenuItem>
                                );
                            })}
                            <MenuItem disabled value="__ce_hdr">
                                -- Cell Enrichers --
                            </MenuItem>
                            {StepRegistry.filter((s) => {
                                return s.kind === `cell_enricher`;
                            }).map((s) => {
                                return (
                                    <MenuItem key={s.id} value={s.id}>
                                        {s.label}
                                    </MenuItem>
                                );
                            })}
                        </Select>
                    </FormControl>
                    <Button
                        size="small"
                        variant="contained"
                        onClick={() => {
                            const desc = getDescriptor(selectedStepId);

                            if (!desc) {
                                return;
                            }
                            addStep(desc.kind, desc.id);
                        }}
                    >
                        Add
                    </Button>
                </Stack>
                {(() => {
                    const descriptor = getDescriptor(selectedStepId);

                    if (!descriptor) {
                        return (
                            <Typography variant="caption" color="text.secondary">
                                Select a step to see description.
                            </Typography>
                        );
                    }
                    const paramList = Object.entries(descriptor.schema)
            .map(([key, schema]) => {
                return `${key}${schema.optional ? `?` : ``}`;
            })
            .join(`, `);
                    return (
                        <Typography variant="caption" color="text.secondary" sx={{ wordBreak: `break-word` }}>
                            {descriptor.label} ({descriptor.kind.replace(`_`, ` `)}) params: {paramList}
                        </Typography>
                    );
                })()}
            </Stack>
            <Stack direction="row" spacing={1} alignItems="center">
                <Button size="small" variant="outlined" color="error" onClick={forceRebuildVisibleSteps}>
                    Clear All & Rebuild
                </Button>
                <Typography variant="caption" color="text.secondary">
                    Clears all steps and rebuilds geometry & colors from scratch.
                </Typography>
            </Stack>
            {steps.length === 0 && (
                <Typography variant="caption" color="text.secondary">
                    No pipeline steps added. Click buttons above to add modifiers and enrichers.
                </Typography>
            )}
            {steps.map((step, index) => {
                return (
                    <StoredPipelineStepEditor
                        key={index}
                        step={step}
                        onUpdate={(updates) => {
                            return updateStep(index, updates);
                        }}
                        onRemove={() => {
                            return removeStep(index);
                        }}
                    />
                );
            })}
        </Stack>
    );
}
