import React from 'react';
import {
    Button,
    Checkbox,
    Chip,
    FormControlLabel,
    IconButton,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { Delete, Edit } from '@mui/icons-material';

import {
    StoredPipelineStep,
    getDescriptor,
} from '../../../../processor/generator/pipeline_registry.js';

import HeatmapModifier from '../modifiers/HeatmapModifier.js';
import PolygonInfluenceModifier from '../modifiers/PolygonInfluenceModifier.js';
import JitterModifier from '../modifiers/JitterModifier.js';
import PolygonSubdivisionModifier from '../modifiers/PolygonSubdivisionModifier.js';
import ColorFromImageModifier from '../modifiers/ColorFromImageModifier.js';
import ColorFromFunctionModifier from '../modifiers/ColorFromFunctionModifier.js';
import AddMetadataModifier from '../modifiers/AddMetadataModifier.js';
import AddSubCellsModifier from '../modifiers/AddSubCellsModifier.js';

/**
 * Edits a single stored pipeline step including metadata, enabled state, and parameters.
 *
 * Arguments:
 * - step (StoredPipelineStep): step model being edited; example: `{ id: 'heatmap', params: {}, enabled: true, name: 'heatmap_1' }`.
 * - onUpdate ((updates: Partial<StoredPipelineStep>) => void): partial updater invoked with step changes; example: `(updates) => updateStep(index, updates)`.
 * - onRemove (() => void): callback removing the step from the parent list; example: `() => removeStep(index)`.
 *
 * @returns {JSX.Element} Interactive editor block for a pipeline step. Example: `<StoredPipelineStepEditor step={step} onUpdate={...} onRemove={...} />`.
 * @example
 * ```tsx
 * <StoredPipelineStepEditor step={step} onUpdate={setStep} onRemove={handleRemove} />
 * ```
 */
export default function StoredPipelineStepEditor({
    step,
    onUpdate,
    onRemove,
}: {
    step: StoredPipelineStep;
    onUpdate: (updates: Partial<StoredPipelineStep>) => void;
    onRemove: () => void;
}) {
    const [expanded, setExpanded] = React.useState(false);
    const descriptor = getDescriptor(step.id);
    const [localParams, setLocalParams] = React.useState<any>(step.params);

    React.useEffect(() => {
        setLocalParams(step.params);
    }, [step.params]);

    /**
   * Commits local parameter edits back to the parent step state.
   *
   * Arguments: none. Uses localParams state.
   *
   * @returns {void} Passes merged params to onUpdate; example: calling after param tweaks synchronizes the store.
   * @example
   * ```ts
   * applyChanges();
   * ```
   */
    const applyChanges = () => {
        onUpdate({ params: localParams });
    };

    /**
   * Derives the modifier component key from the step identifier.
   *
   * Arguments: none. Uses the current step props.
   *
   * @returns {string} Modifier id string used to select an editor component; example: returns `'heatmap'` for a heatmap step.
   * @example
   * ```ts
   * const modifierKey = getModifierType();
   * ```
   */
    const getModifierType = () => {
        return step.id;
    };

    /**
   * Chooses and renders modifier-specific parameter controls.
   *
   * Arguments: none. Relies on the current step id and localParams state.
   *
   * @returns {JSX.Element} Modifier configuration UI or fallback messaging; example: calling displays HeatmapModifier when id is `'heatmap'`.
   * @example
   * ```tsx
   * const panel = renderParameterControls();
   * ```
   */
    const renderParameterControls = () => {
        const modifierType = getModifierType();

        const modifierComponents: Record<
            string,
            React.ComponentType<{ localParams: any; setLocalParams: (params: any) => void }>
        > = {
            heatmap: HeatmapModifier,
            polygonInfluence: PolygonInfluenceModifier,
            jitter: JitterModifier,
            polygonSubdivision: PolygonSubdivisionModifier,
            colorFromImage: ColorFromImageModifier,
            colorFromFunction: ColorFromFunctionModifier,
            addMetadata: AddMetadataModifier,
            addSubCells: AddSubCellsModifier,
        };
        const Component = modifierComponents[modifierType];
        return Component ? (
            <Component localParams={localParams} setLocalParams={setLocalParams} />
        ) : (
            <Typography variant="caption">
                Advanced configuration not available for this step type.
            </Typography>
        );
    };

    return (
        <Stack spacing={0.5} sx={{ p: 1, border: `1px solid #444`, borderRadius: 1 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Typography variant="subtitle2">{step.name || descriptor?.label || step.id}</Typography>
                <Stack direction="row" spacing={0.5}>
                    <IconButton size="small" onClick={() => {
                        return setExpanded(!expanded);
                    }}>
                        <Edit fontSize="small" />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={onRemove}>
                        <Delete fontSize="small" />
                    </IconButton>
                </Stack>
            </Stack>
            <Chip
                label={descriptor?.kind === `point_modifier` ? `Point Modifier` : `Cell Enricher`}
                size="small"
                color={descriptor?.kind === `point_modifier` ? `primary` : `secondary`}
            />
            {expanded && (
                <Stack spacing={1} sx={{ mt: 1 }}>
                    <TextField
                        size="small"
                        label="Name"
                        value={step.name || ``}
                        onChange={(e) => {
                            return onUpdate({ name: e.target.value });
                        }}
                    />
                    <FormControlLabel
                        control={
                            <Checkbox
                                size="small"
                                checked={step.enabled !== false}
                                onChange={(e) => {
                                    return onUpdate({ enabled: e.target.checked });
                                }}
                            />
                        }
                        label="Enabled"
                    />
                    {renderParameterControls()}
                    <Button size="small" variant="contained" onClick={applyChanges}>
                        Apply Changes
                    </Button>
                </Stack>
            )}
        </Stack>
    );
}
