// Explicit shared types for generator pipeline components

/** Generic generator function type. */
export type GeneratorFn = (...args: any[]) => any;

/** Generic modifier function type. */
export type ModifierFn = (...args: any[]) => any;

/** Generic enricher function type. */
export type EnricherFn = (...args: any[]) => any;

/** Helper: keyed module exports. */
export type ModuleMap<T> = Record<string, T>;
