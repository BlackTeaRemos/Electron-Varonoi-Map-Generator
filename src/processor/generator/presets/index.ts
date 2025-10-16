import type { StoredPipelineStep } from '../pipeline_registry.js';
import presets from './presets.json';

export function getPreset(name: string): StoredPipelineStep[] {
    const raw = (presets as Record<string, unknown>)[name];

    if (!raw) {
        return [];
    }
    return raw as StoredPipelineStep[];
}

export const presetNames = Object.keys(presets as Record<string, unknown>);
