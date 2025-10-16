import type { StoredPipelineStep } from './storedStep.js';
import { StepRegistry } from './descriptors.js';
import type { PipelineStep } from '../pipeline/types.js';

export function getDescriptor(id: string) {
    return StepRegistry.find((d) => {
        return d.id === id;
    }) || null;
}

export function buildRuntime(steps: StoredPipelineStep[]): PipelineStep[] {
    return steps
    .filter((s) => {
        return s.enabled !== false;
    })
    .map((s, idx) => {
        const desc = getDescriptor(s.id);

        if (!desc) {
            return {
                name: s.name || `unknown_${s.id}_${idx}`,
                type: `point_modifier`,
                func: (x: any) => {
                    return x;
                },
                params: s.params,
            } as PipelineStep;
        }
        const fn = desc.build({ ...desc.defaultParams, ...s.params });
        return {
            name: s.name || desc.label,
            type: desc.kind,
            func: fn,
            params: s.params,
        } as PipelineStep;
    });
}
