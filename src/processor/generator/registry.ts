// Registry for managing generators, modifiers, and enrichers
import type { GeneratorFn, ModifierFn, EnricherFn } from './types.js';

export class ComponentRegistry {
    private static generators: Map<string, GeneratorFn> = new Map();
    private static modifiers: Map<string, ModifierFn> = new Map();
    private static enrichers: Map<string, EnricherFn> = new Map();

    /**
   * Registers a generator function by name.
   * @param name - The name of the generator.
   * @param generator - The generator function.
   */
    static registerGenerator(name: string, generator: GeneratorFn): void {
        this.generators.set(name, generator);
    }

    /**
   * Retrieves a generator function by name.
   * @param name - The name of the generator.
   * @returns The generator function or undefined if not found.
   */
    static getGenerator(name: string): GeneratorFn | undefined {
        return this.generators.get(name);
    }

    /**
   * Registers a modifier function by name.
   * @param name - The name of the modifier.
   * @param modifier - The modifier function.
   */
    static registerModifier(name: string, modifier: ModifierFn): void {
        this.modifiers.set(name, modifier);
    }

    /**
   * Retrieves a modifier function by name.
   * @param name - The name of the modifier.
   * @returns The modifier function or undefined if not found.
   */
    static getModifier(name: string): ModifierFn | undefined {
        return this.modifiers.get(name);
    }

    /**
   * Registers an enricher function by name.
   * @param name - The name of the enricher.
   * @param enricher - The enricher function.
   */
    static registerEnricher(name: string, enricher: EnricherFn): void {
        this.enrichers.set(name, enricher);
    }

    /**
   * Retrieves an enricher function by name.
   * @param name - The name of the enricher.
   * @returns The enricher function or undefined if not found.
   */
    static getEnricher(name: string): EnricherFn | undefined {
        return this.enrichers.get(name);
    }
}
