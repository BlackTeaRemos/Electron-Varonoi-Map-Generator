// Loader to initialize and load components into the registry
import { ComponentRegistry } from './registry.js';
import type { GeneratorFn, ModifierFn, EnricherFn, ModuleMap } from './types.js';

import * as generators from './generators/index.js';
import * as modifiers from './modifiers/index.js';
import * as enrichers from './enrichers/index.js';

export class ComponentLoader {
    /**
   * Loads all components from the modules into the registry.
   */
    static load(): void {
    // Load generators
        (Object.keys(generators) as Array<keyof typeof generators>).forEach((key) => {
            const candidate = generators[key] as unknown;

            if (typeof candidate === `function`) {
                ComponentRegistry.registerGenerator(String(key), candidate as GeneratorFn);
            }
        });

        // Load modifiers
        (Object.keys(modifiers) as Array<keyof typeof modifiers>).forEach((key) => {
            const candidate = modifiers[key] as unknown;

            if (typeof candidate === `function`) {
                ComponentRegistry.registerModifier(String(key), candidate as ModifierFn);
            }
        });

        // Load enrichers
        (Object.keys(enrichers) as Array<keyof typeof enrichers>).forEach((key) => {
            const candidate = enrichers[key] as unknown;

            if (typeof candidate === `function`) {
                ComponentRegistry.registerEnricher(String(key), candidate as EnricherFn);
            }
        });
    }
}
