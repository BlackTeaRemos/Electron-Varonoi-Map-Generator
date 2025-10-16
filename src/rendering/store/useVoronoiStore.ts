import React from 'react';

import type { GeneratorParams, VoronoiMap, Point } from '../../processor/generator/voronoi.js';
import { computePolygonArea } from '../../processor/generator/utils/selectors.js';
import { Theme } from '../../types/theme.js';
import Cell, { CellKind } from '../selection/Cell.js';

import { StoredPipelineStep } from '../../processor/generator/pipeline_registry.js';
import { useThemeActions } from './hooks/useThemeActions.js';
import { buildUpdatedMap } from '../../processor/generator/themes/coloring.js';
import { PipelineConfig, PipelineStep } from '../../processor/generator/pipeline/types.js';
import { useRegenerate } from './hooks/useRegenerate.js';
import { useMapActions } from './hooks/useMapActions.js';
import { useApplyThemeEffect } from './hooks/useApplyThemeEffect.js';
import { createSelectedEntity } from './selectionFactory.js';
import { estimateComplexity as estimateComplexityUtil } from '../../processor/generator/utils/estimateComplexity.js';

/**
 * Encapsulates Voronoi generator state, pipeline configuration, themes, and rendering options.
 *
 * Arguments: none. Hook uses internal React state and context consumers call it within provider.
 *
 * @returns {Readonly<{
 *   params: GeneratorParams;
 *   setParams: (patch: Partial<GeneratorParams>) => void;
 *   map: VoronoiMap | null;
 *   regenerate: () => void;
 *   pipelineConfig: PipelineConfig;
 *   setPipelineConfig: React.Dispatch<React.SetStateAction<PipelineConfig>>;
 *   storedSteps: StoredPipelineStep[];
 *   setStoredSteps: React.Dispatch<React.SetStateAction<StoredPipelineStep[]>>;
 *   ...
 * }>} Object containing state slices and actions used across the rendering app.
 * Example: `const store = useVoronoiStore(); store.regenerate();`.
 * @example
 * ```ts
 * const {
 *   params,
 *   setParams,
 *   regenerate,
 *   map,
 * } = useVoronoiStore();
 * ```
 */
export function useVoronoiStore() {
    const [params, setParamsState] = React.useState<GeneratorParams>({
        width: 2048,
        height: 2048,
        points: 500,
        relaxations: 1,
        seed: `default`,
        generatorType: `random`,
        cols: 20,
        rows: 20,
    });
    const [map, setMap] = React.useState<VoronoiMap | null>(null);
    const [selectedIndex, setSelectedIndex] = React.useState<number | null>(null);
    const [selectedSubIndex, setSelectedSubIndex] = React.useState<number | null>(null);

    // Debug: trace selection changes for investigation of unexpected regenerations
    React.useEffect(() => {
        try {
            console.debug(`[voronoi-store] selectedIndex changed =>`, {
                selectedIndex,
                selectedSubIndex,
            });
        } catch(e) {
            /* ignore in environments without console */
        }
    }, [selectedIndex, selectedSubIndex]);
    const [themes, setThemes] = React.useState<Theme[]>([]);
    const [currentThemeId, setCurrentThemeId] = React.useState<string | null>(null);
    const [autoGenerate, setAutoGenerate] = React.useState<boolean>(true);
    const { addTheme, removeTheme, updateTheme, getCurrentTheme } = useThemeActions({
        themes,
        setThemes,
        currentThemeId,
        setCurrentThemeId,
    });
    // Pipeline configuration for generating Voronoi maps
    const [pipelineConfig, setPipelineConfig] = React.useState<PipelineConfig>({
        width: 2048,
        height: 2048,
        initialPoints: 500,
        seed: `default`,
        relaxations: 1,
        generatorType: `random`,
        cols: 20,
        rows: 20,
        steps: [], // runtime steps (legacy) will be derived from storedSteps
    });
    // New: serializable steps backing; UI edits this and regenerate builds runtime steps
    const [storedSteps, setStoredSteps] = React.useState<StoredPipelineStep[]>([]);
    // Rendering settings
    const [strokeWidth, setStrokeWidth] = React.useState<number>(1);
    const [polygonOpacity, setPolygonOpacity] = React.useState<number>(1.0);
    const [strokeEnabled, setStrokeEnabled] = React.useState<boolean>(true);
    // Color mode used when generating a new map: 'relative' produces deterministic HSL relative colors,
    // 'metadata' assigns colors directly into cell metadata via theme assignments.
    const [generationColorMode, setGenerationColorMode] = React.useState<`relative` | `metadata`>(
        `relative`,
    );
    // Optimization & layering settings
    const [optimizeLayers, setOptimizeLayers] = React.useState<boolean>(true);
    // Budget in number of polygon vertices to draw at once
    const [maxVerticesToDraw, setMaxVerticesToDraw] = React.useState<number>(10000);
    // Minimum fraction of parent cell area for subcells to be considered drawable
    const [minSubcellAreaFraction, setMinSubcellAreaFraction] = React.useState<number>(0.05);
    // Rendering: show/hide site dots (draggable handles)
    const [showSites, setShowSites] = React.useState<boolean>(true);
    // Visualization: show/hide modifier parameter overlays
    const [showModifierViz, setShowModifierViz] = React.useState<boolean>(true);

    // selectedEntity is defined later after moveSiteAndRecompute to avoid forward reference issues

    /**
   * Applies partial generator parameter updates and syncs pipeline config.
   *
   * Arguments:
   * - patch (Partial<GeneratorParams>): subset of parameter fields; example: `{ points: 1000 }`.
   *
   * @returns {void} Updates params and related pipeline config state; example: `setParams({ width: 1024 })`.
   * @example
   * ```ts
   * setParams({ points: 750 });
   * ```
   */
    const setParams = (patch: Partial<GeneratorParams>) => {
        return setParamsState((prev) => {
            const newParams = { ...prev, ...patch };
            // Sync pipeline config with params
            setPipelineConfig((prevConfig) => {
                return {
                    ...prevConfig,
                    width: newParams.width,
                    height: newParams.height,
                    initialPoints: newParams.points,
                    seed: newParams.seed,
                    relaxations: newParams.relaxations,
                    generatorType: newParams.generatorType,
                    cols: newParams.cols,
                    rows: newParams.rows,
                };
            });
            return newParams;
        });
    };

    /**
   * Sets the Voronoi map while optionally preserving existing colors.
   *
   * Arguments:
   * - newMap (VoronoiMap): freshly generated map; example: result of pipeline generate.
   * - options ({ preserveColors?: boolean } | undefined): color preservation flag; example: `{ preserveColors: false }`.
   *
   * @returns {void} Updates map state with color reconciliation. Example: `setMapDirect(map, { preserveColors: true })`.
   * @example
   * ```ts
   * setMapDirect(generatedMap, { preserveColors: false });
   * ```
   */
    const setMapDirect = React.useCallback(
        (newMap: VoronoiMap, options?: { preserveColors?: boolean }) => {
            const preserve = options?.preserveColors !== false;
            const theme = getCurrentTheme();
            setMap((previousMap) => {
                return buildUpdatedMap({
                    previousMap,
                    newMap,
                    generationColorMode,
                    theme,
                    preserveColors: preserve,
                });
            },
            );
        },
        [setMap, generationColorMode, getCurrentTheme],
    );

    /**
   * Rebuilds the Voronoi map using stored pipeline steps and pipeline config.
   *
   * Arguments: none. Uses storedSteps and pipelineConfig state.
   *
   * @returns {void} Generates a new map and updates the store; example: `regenerate()` triggered by UI.
   * @example
   * ```ts
   * regenerate();
   * ```
   */
    // Delegate regenerate implementation to a small hook
    const regenerate = useRegenerate(storedSteps, pipelineConfig, setMapDirect);

    /**
   * Recomputes the Voronoi map using current site positions without relaxation.
   *
   * Arguments: none. Uses existing map state.
   *
   * @returns {void} Generates a new map from current sites or no-ops when map missing. Example: `recomputeFromCurrentSites()` after batch moves.
   * @example
   * ```ts
   * recomputeFromCurrentSites();
   * ```
   */
    /**
   * Moves a site to new coordinates and regenerates the map once without relaxation.
   *
   * Arguments:
   * - index (number): site index to move; example: 5.
   * - x (number): new x coordinate; example: 120.
   * - y (number): new y coordinate; example: 240.
   *
   * @returns {void} Updates map with repositioned site; example: `moveSiteAndRecompute(0, 512, 512)`.
   * @example
   * ```ts
   * moveSiteAndRecompute(3, 100, 200);
   * ```
   */
    // Use centralized map action hooks to keep the store tidy
    const { recomputeFromCurrentSites, moveSite, forceRebuildVisibleSteps } = useMapActions(
        map,
        pipelineConfig,
        storedSteps,
        setMapDirect,
    );

    /**
   * Provides a selection wrapper exposing helper methods for the current cell or subcell.
   *
   * Arguments: none. Derived from map and selection indices.
   *
   * @returns {Cell | null} Wrapper instance or null if nothing selected. Example: `const entity = selectedEntity; entity?.setColor('#ff0');`.
   * @example
   * ```ts
   * const entity = selectedEntity;
   * entity?.setSite(100, 120);
   * ```
   */
    const selectedEntity = React.useMemo(
        () => {
            return createSelectedEntity({
                map,
                selectedIndex,
                selectedSubIndex,
                setMap,
                moveSiteAndRecompute: moveSite,
            });
        },
        [map, selectedIndex, selectedSubIndex, setMap, moveSite],
    );

    /**
   * Provides a qualitative complexity estimate based on density.
   *
   * Arguments: none. Uses params state.
   *
   * @returns {string} One of 'Low', 'Medium', or 'High'. Example: `const complexity = estimateComplexity();`.
   * @example
   * ```ts
   * const level = estimateComplexity();
   * ```
   */
    const estimateComplexity = React.useMemo(() => {
        return estimateComplexityUtil(params);
    }, [params]);

    // Force rebuild geometry ignoring any preserved colors; rebuild runtime steps from current storedSteps
    /**
   * Rebuilds geometry without preserving colors, forcing a full refresh.
   *
   * Arguments: none. Uses storedSteps and pipelineConfig state.
   *
   * @returns {void} Generates map and discards prior color assignments. Example: `forceRebuildVisibleSteps()` after major pipeline change.
   * @example
   * ```ts
   * forceRebuildVisibleSteps();
   * ```
   */
    // forceRebuildVisibleSteps provided by useMapActions as forceRebuildVisibleSteps

    // Delegate theme application to a small effect hook
    useApplyThemeEffect(currentThemeId, themes, map, generationColorMode, setMap);

    return {
        params,
        setParams,
        map,
        regenerate,
        pipelineConfig,
        setPipelineConfig,
        storedSteps,
        setStoredSteps,
        selectedIndex,
        setSelectedIndex,
        selectedSubIndex,
        setSelectedSubIndex,
        themes,
        currentThemeId,
        setCurrentThemeId,
        addTheme,
        removeTheme,
        updateTheme,
        getCurrentTheme,
        autoGenerate,
        setAutoGenerate,
        estimateComplexity,
        setMapDirect,
        recomputeFromCurrentSites,
        moveSite,
        // Backwards-compatible alias for store consumers that expect this name
        moveSiteAndRecompute: moveSite,
        // Generation color mode controls how new map colors are assigned
        generationColorMode,
        setGenerationColorMode,
        strokeWidth,
        setStrokeWidth,
        polygonOpacity,
        setPolygonOpacity,
        strokeEnabled,
        setStrokeEnabled,
        optimizeLayers,
        setOptimizeLayers,
        maxVerticesToDraw,
        setMaxVerticesToDraw,
        minSubcellAreaFraction,
        setMinSubcellAreaFraction,
        showSites,
        setShowSites,
        showModifierViz,
        setShowModifierViz,
        forceRebuildVisibleSteps,
        selectedEntity,
    } as const;
}
