import React from 'react';
import { useVoronoiStore as createStore } from './useVoronoiStore.js';

/**
 * Represents the full Voronoi store contract exposed through context.
 */
type VoronoiStoreContextValue = ReturnType<typeof createStore>;

/**
 * Context reference holding the Voronoi store instance.
 */
const VoronoiContext = React.createContext<VoronoiStoreContextValue | null>(null);

/**
 * Provides the Voronoi store to descendant components.
 *
 * Arguments:
 * - children (React.ReactNode): subtree requiring access; example: `<App />`.
 *
 * @returns {React.ReactElement} Provider element wrapping the children; example: `<VoronoiProvider>{children}</VoronoiProvider>`.
 * @example
 * ```tsx
 * <VoronoiProvider>
 *   <App />
 * </VoronoiProvider>
 * ```
 */
export function VoronoiProvider({ children }: { children: React.ReactNode }): React.ReactElement {
    const store = createStore();
    return <VoronoiContext.Provider value={store}>{children}</VoronoiContext.Provider>;
}

/**
 * Accesses the Voronoi store inside rendering components.
 *
 * Arguments: none. Must be invoked within `<VoronoiProvider>`.
 *
 * @returns {VoronoiStoreContextValue} Fully typed Voronoi store; example: `const { map } = useVoronoi();`.
 * @example
 * ```tsx
 * const { map } = useVoronoi();
 * ```
 */
export function useVoronoi(): VoronoiStoreContextValue {
    const contextValue = React.useContext(VoronoiContext);

    if (!contextValue) {
        throw new Error(`useVoronoi must be used within VoronoiProvider`);
    }
    return contextValue;
}
