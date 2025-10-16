import React from 'react';
import { Box } from '@mui/material';

import { useVoronoi } from '../store/VoronoiContext.js';
import { OverlayLayer } from './OverlayLayer.js';
import { renderPolygons } from './polygonRenderer.js';
import { computeCellData } from '../../processor/generator/utils/selectors.js';
import { buildDrawItems } from '../../processor/generator/utils/selectors.js';
import { useViewParameters } from './mapView/useViewParameters.js';
import { useMapInteractions } from './mapView/useMapInteractions.js';
import { getVizPrimitives } from '../visualizers/vizPrimitives.js';

/**
 * Interactive SVG viewport embedding Voronoi rendering and interaction handlers.
 *
 * Arguments: none. The component reads and mutates context state.
 * Returns: {JSX.Element} Interactive map region combining polygons and overlays. Example: `<MapView />` inside layout renders the map view.
 * @example
 * ```tsx
 * <MapView />
 * ```
 */
export default function MapView(): React.ReactElement {
    const {
        map: voronoiMap,
        selectedIndex,
        setSelectedIndex,
        getCurrentTheme,
        strokeWidth,
        strokeEnabled,
        polygonOpacity,
        optimizeLayers,
        maxVerticesToDraw,
        minSubcellAreaFraction,
        moveSiteAndRecompute,
        showSites,
        selectedSubIndex,
        setSelectedSubIndex,
        showModifierViz,
    } = useVoronoi();
    const { svgRef, viewParameters, setViewParameters, clientToWorld, markViewAdjusted } =
        useViewParameters({ voronoiMap });

    // Compute cell areas and average for scaling (delegated to helper)
    const cellAreaData = React.useMemo(() => {
        return computeCellData(voronoiMap);
    }, [voronoiMap]);

    const { isPanning, draggingSiteIndex, onMouseDown, onMouseMove, onMouseUp, onMouseLeave } =
        useMapInteractions({
            voronoiMap,
            svgRef,
            viewParameters,
            setViewParameters,
            clientToWorld,
            moveSiteAndRecompute,
            markViewAdjusted,
        });

    const currentTheme = getCurrentTheme();
    const [hoveredCellIndex, setHoveredCellIndex] = React.useState<number | null>(null);

    // clear selection when map changes, but preserve if selected cell still exists
    React.useEffect(() => {
        if (!voronoiMap) {
            setSelectedIndex(null);
            setSelectedSubIndex(null);
            return;
        }

        if (selectedIndex !== null) {
            if (selectedIndex >= voronoiMap.cells.length) {
                setSelectedIndex(null);
                setSelectedSubIndex(null);
            } else if (selectedSubIndex !== null) {
                const voronoiCell = voronoiMap.cells[selectedIndex];

                if (!voronoiCell.subCells || selectedSubIndex >= voronoiCell.subCells.length) {
                    setSelectedSubIndex(null);
                }
            }
        }
    }, [voronoiMap, selectedIndex, selectedSubIndex, setSelectedIndex, setSelectedSubIndex]);

    // Build prioritized draw items by level (delegated to helper)
    const prioritizedDrawItems = React.useMemo(
        () => {
            return buildDrawItems(voronoiMap, selectedIndex);
        },
        [voronoiMap, selectedIndex],
    );

    // Collect modifier visualization primitives (delegated to helper)
    const visualizationPrimitives = React.useMemo(
        () => {
            return getVizPrimitives(voronoiMap, showModifierViz);
        },
        [voronoiMap, showModifierViz],
    );

    const renderedPolygons = React.useMemo(() => {
        if (!voronoiMap) {
            return [] as React.ReactElement[];
        }
        return renderPolygons({
            map: voronoiMap,
            drawItems: prioritizedDrawItems,
            view: viewParameters,
            cellData: cellAreaData,
            strokeWidth,
            strokeEnabled,
            polygonOpacity,
            optimizeLayers,
            maxVerticesToDraw,
            selectedIndex,
            selectedSubIndex,
            currentTheme,
            showSites,
            hoveredCellIndex,
            setSelectedIndex,
            setSelectedSubIndex,
            setHoveredCellIndex,
        });
    }, [
        voronoiMap,
        prioritizedDrawItems,
        viewParameters,
        cellAreaData,
        strokeWidth,
        strokeEnabled,
        polygonOpacity,
        optimizeLayers,
        maxVerticesToDraw,
        selectedIndex,
        selectedSubIndex,
        currentTheme,
        showSites,
        hoveredCellIndex,
    ]);

    return (
        <Box sx={{ height: `100%`, width: `100%`, bgcolor: `background.default` }}>
            <svg
                ref={svgRef}
                width="100%"
                height="100%"
                shapeRendering="crispEdges"
                style={{
                    cursor: draggingSiteIndex !== null ? `grabbing` : isPanning ? `grabbing` : `grab`,
                }}
                onMouseDown={onMouseDown}
                onMouseMove={onMouseMove}
                onMouseUp={onMouseUp}
                onMouseLeave={onMouseLeave}
                onClick={(e) => {
                    if (e.target === svgRef.current) {
                        if (selectedSubIndex !== null) {
                            setSelectedSubIndex(null);
                        } else {
                            setSelectedIndex(null);
                            setSelectedSubIndex(null);
                        }
                    }
                }}
                viewBox={`${viewParameters.x} ${viewParameters.y} ${viewParameters.w} ${viewParameters.h}`}
            >
                {renderedPolygons}
                {showModifierViz && visualizationPrimitives.length > 0 && (
                    <OverlayLayer primitives={visualizationPrimitives} />
                )}
            </svg>
        </Box>
    );
}
