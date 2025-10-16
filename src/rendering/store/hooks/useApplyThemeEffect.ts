import React from 'react';
import { applyThemeToMap } from '../../../processor/generator/themes/coloring.js';
import type { Theme } from '../../../types/theme.js';
import type { VoronoiMap } from '../../../processor/generator/voronoi.js';

/**
 * Side-effect hook that applies the currently selected theme to the supplied map.
 * The hook performs a state update (setMap) when a theme is selected.
 */
export function useApplyThemeEffect(
    currentThemeId: string | null,
    themes: Theme[],
    map: VoronoiMap | null,
    generationColorMode: `relative` | `metadata`,
    setMap: (m: VoronoiMap | null) => void,
) {
    React.useEffect(() => {
        if (!currentThemeId) {
            return;
        }
        const theme = themes.find((t) => {
            return t.id === currentThemeId;
        }) || null;

        if (!theme) {
            return;
        }
        const recolored = applyThemeToMap({ map, theme, generationColorMode });

        if (recolored) {
            setMap(recolored);
        }
    }, [currentThemeId, themes, map, generationColorMode, setMap]);
}
