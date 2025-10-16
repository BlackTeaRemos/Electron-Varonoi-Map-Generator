import React from 'react';
import { Stack, Typography } from '@mui/material';

import { useVoronoi } from '../../store/VoronoiContext.js';
import { useSectionGenerator } from './useSectionGenerator.js';
import SectionGeneratorControls from './SectionGeneratorControls.js';

/**
 * Generates nested Voronoi subcells for the selected sector using rejection sampling.
 *
 * Arguments: none. The tab reads and mutates context state.
 *
 * @returns {JSX.Element} Section generator control panel with inputs and trigger button. Example: `<SectionGeneratorTab />` inside the module renders nested generation controls.
 * @example
 * ```tsx
 * <SectionGeneratorTab />
 * ```
 */
export default function SectionGeneratorTab() {
    const {
        map,
        setMapDirect,
        selectedIndex,
        setSelectedIndex,
        setSelectedSubIndex,
        getCurrentTheme,
    } = useVoronoi();
    const [points, setPoints] = React.useState(50);
    const [relaxations, setRelaxations] = React.useState(0);
    const currentTheme = getCurrentTheme();

    React.useEffect(() => {
    // ensure initial color choice from theme
    }, [currentTheme]);

    /**
   * Produces subcells inside the selected polygon and promotes them into the map.
   *
   * Arguments: none. Uses current map, selection, and stateful inputs.
   *
   * @returns {void} Updates map cells with generated subcells; example: `generateInsidePolygon()` when clicking generate.
   * @example
   * ```ts
   * generateInsidePolygon();
   * ```
   */
    const { generateInsidePolygon } = useSectionGenerator({
        map,
        selectedIndex,
        setMapDirect,
        setSelectedIndex,
        setSelectedSubIndex,
        getCurrentTheme,
    });

    const onGenerate = React.useCallback(() => {
        generateInsidePolygon(points, relaxations);
    }, [generateInsidePolygon, points, relaxations]);

    return (
        <Stack spacing={2}>
            <Typography variant="h6">Section Generator</Typography>
            <Typography variant="body2" color="text.secondary">
                Split the selected sector into a nested Voronoi.
            </Typography>
            <SectionGeneratorControls
                points={points}
                setPoints={setPoints}
                relaxations={relaxations}
                setRelaxations={setRelaxations}
                onGenerate={onGenerate}
                disabled={map == null || selectedIndex == null}
            />
        </Stack>
    );
}
