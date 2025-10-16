import React from 'react';
import { Theme, ThemeImpl } from '../../types/theme.js';
import { Cell, VoronoiMap } from '../../processor/generator/voronoi.js';
import { DrawItem } from '../../processor/generator/utils/selectors.js';
import { CellAreaData } from '../../processor/generator/utils/selectors.js';
import type { View } from '../../processor/generator/utils/viewTransform/types.js';
import { polygonBBox, bboxIntersectsView } from '../../processor/generator/utils/polygonUtils.js';

export interface RenderPolygonsParams {
    map: VoronoiMap;
    drawItems: DrawItem[];
    view: View;
    cellData: CellAreaData;
    strokeWidth: number;
    strokeEnabled: boolean;
    polygonOpacity: number;
    optimizeLayers: boolean;
    maxVerticesToDraw: number;
    selectedIndex: number | null;
    selectedSubIndex: number | null;
    currentTheme: Theme | null;
    showSites: boolean;
    hoveredCellIndex: number | null;
    setSelectedIndex: (index: number | null) => void;
    setSelectedSubIndex: (index: number | null) => void;
    setHoveredCellIndex: (index: number | null) => void;
}

/**
 * Determine the fill color for a polygon using the provided theme or fallback color values.
 * @param theme Theme | null - Theme configuration supplying palette information. Example: themeRegistry.get('default').
 * @param colorIndex number - Index used to lookup theme colors for deterministic styling. Example: 12.
 * @param fallbackColor string - Fallback color string when the theme lacks values. Example: '#333333'.
 * @returns string - Resolved color string for polygon fill usage. Example: 'hsl(120 40% 50%)'.
 * @example
 * const resolvedColor = pickThemeColor(activeTheme, 4, '#222222');
 */
function pickThemeColor(theme: Theme | null, colorIndex: number, fallbackColor: string): string {
    if (!theme) {
        return fallbackColor;
    }

    if (typeof (theme as ThemeImpl).assignColor === `function`) {
        return (theme as ThemeImpl).assignColor(colorIndex);
    }

    if (Array.isArray(theme.colors) && theme.colors.length > 0) {
        const safeIndex = Math.abs(colorIndex) % theme.colors.length;
        return theme.colors[safeIndex];
    }
    return fallbackColor;
}

/**
 * Render polygons derived from a voronoi map using configurable styling and selection state awareness.
 * @param params RenderPolygonsParams - Render parameters containing map information and UI state. Example: { map: voronoiMap, drawItems: [] }.
 * @returns React.ReactElement[] - Collection of polygon elements ready for SVG rendering. Example: [<polygon key="cell-1" />].
 * @example
 * const polygonElements = renderPolygons({ map, drawItems, view, cellData, strokeWidth: 1, strokeEnabled: true, polygonOpacity: 0.8, optimizeLayers: false, maxVerticesToDraw: 5000, selectedIndex: null, selectedSubIndex: null, currentTheme: theme, showSites: true, hoveredCellIndex: null, setSelectedIndex, setSelectedSubIndex, setHoveredCellIndex });
 */
export function renderPolygons(params: RenderPolygonsParams): React.ReactElement[] {
    const {
        map: voronoiMap,
        drawItems,
        view: currentView,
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
    } = params;

    let remainingVertexBudgetCount = optimizeLayers ? maxVerticesToDraw : Number.POSITIVE_INFINITY;
    const polygonElements: React.ReactElement[] = [];
    const renderedBaseCellIndexSet = new Set<number>();

    drawItems.forEach((drawItem) => {
        const voronoiCell: Cell = voronoiMap.cells[drawItem.cellIndex];
        const isSelectedBaseCell = selectedIndex === drawItem.cellIndex && drawItem.kind === `cell`;
        const polygonPoints =
            drawItem.kind === `cell`
                ? voronoiCell.polygon
                : (voronoiCell.subCells?.[drawItem.subIndex ?? -1]?.polygon ?? []);

        if (polygonPoints.length === 0) {
            return;
        }

        if (optimizeLayers) {
            const polygonBoundingBox = polygonBBox(polygonPoints);

            if (!bboxIntersectsView(polygonBoundingBox, currentView)) {
                return;
            }

            if (drawItem.kind === `cell`) {
                const vertexCount = polygonPoints.length;

                if (!isSelectedBaseCell && remainingVertexBudgetCount !== Number.POSITIVE_INFINITY) {
                    if (remainingVertexBudgetCount - vertexCount < 0) {
                        return;
                    }
                    remainingVertexBudgetCount = Math.max(0, remainingVertexBudgetCount - vertexCount);
                }
            }
        }

        const voronoiCellIndex = drawItem.cellIndex;
        const voronoiCellArea = cellAreaData.areas[voronoiCellIndex] ?? 0;
        const strokeScaleFactor =
            cellAreaData.averageArea > 0 ? Math.sqrt(voronoiCellArea / cellAreaData.averageArea) : 1;
        const scaledStrokeWidth = strokeWidth * strokeScaleFactor;
        const voronoiCellLinearSize = Math.sqrt(voronoiCellArea);
        let maximumStrokePercentage: number;

        if (voronoiCellLinearSize < 2) {
            maximumStrokePercentage = 0.1;
        } else if (voronoiCellLinearSize < 5) {
            maximumStrokePercentage = 0.15;
        } else if (voronoiCellLinearSize < 10) {
            maximumStrokePercentage = 0.2;
        } else {
            maximumStrokePercentage = 0.3;
        }
        const maximumStrokeWidth = Math.min(
            voronoiCellLinearSize * maximumStrokePercentage,
            scaledStrokeWidth,
        );
        const minimumCellSizeForStrokes = 1.5;
        const effectiveMaximumStrokeWidth =
            voronoiCellLinearSize < minimumCellSizeForStrokes ? 0 : maximumStrokeWidth;
        const selectionStrokeWidth = Math.max(
            Math.min(scaledStrokeWidth * 0.5, effectiveMaximumStrokeWidth),
            0,
        );
        const hoverStrokeWidth = Math.max(
            Math.min(scaledStrokeWidth * 0.35, effectiveMaximumStrokeWidth * 0.7),
            0,
        );
        const activeTheme = currentTheme;

        if (drawItem.kind === `cell`) {
            polygonElements.push(
                <g key={`c-${voronoiCellIndex}`}>
                    <polygon
                        points={polygonPoints.map((point) => {
                            return `${point.x},${point.y}`;
                        }).join(` `)}
                        fill={
                            voronoiCell.color ??
              pickThemeColor(
                  activeTheme,
                  voronoiCellIndex,
                  `hsl(${(voronoiCellIndex * 37) % 360} 50% 20%)`,
              )
                        }
                        fillOpacity={selectedIndex === voronoiCellIndex ? 1 : polygonOpacity}
                        stroke={
                            strokeEnabled
                                ? selectedIndex === voronoiCellIndex
                                    ? `yellow`
                                    : hoveredCellIndex === voronoiCellIndex
                                        ? `white`
                                        : `#444`
                                : `none`
                        }
                        strokeWidth={
                            strokeEnabled
                                ? selectedIndex === voronoiCellIndex
                                    ? selectionStrokeWidth
                                    : hoveredCellIndex === voronoiCellIndex
                                        ? hoverStrokeWidth
                                        : 0
                                : 0
                        }
                        onClick={(event) => {
                            event.stopPropagation();

                            if (selectedIndex === voronoiCellIndex) {
                                setSelectedIndex(null);
                                setSelectedSubIndex(null);
                            } else {
                                setSelectedIndex(voronoiCellIndex);
                                setSelectedSubIndex(null);
                            }
                        }}
                        onMouseEnter={() => {
                            return setHoveredCellIndex(voronoiCellIndex);
                        }}
                        onMouseLeave={() => {
                            return setHoveredCellIndex(null);
                        }}
                        style={{
                            cursor: `pointer`,
                            transition: `stroke 0.2s, stroke-width 0.2s`,
                            pointerEvents: `auto`,
                        }}
                    />
                    {showSites && (
                        <circle
                            cx={voronoiCell.site.x}
                            cy={voronoiCell.site.y}
                            r={Math.max(1.5, Math.min(3.5, Math.sqrt(voronoiCellArea) * 0.02))}
                            fill={selectedIndex === voronoiCellIndex ? `yellow` : `white`}
                            fillOpacity={0.9}
                            stroke="#000"
                            strokeWidth={0.5}
                            style={{ cursor: `pointer` }}
                        />
                    )}
                </g>,
            );
            renderedBaseCellIndexSet.add(voronoiCellIndex);
        } else {
            if (!renderedBaseCellIndexSet.has(voronoiCellIndex)) {
                return;
            }
            const subCellIndex = drawItem.subIndex ?? 0;
            polygonElements.push(
                <polygon
                    key={`s-${voronoiCellIndex}-${subCellIndex}`}
                    points={polygonPoints.map((point) => {
                        return `${point.x},${point.y}`;
                    }).join(` `)}
                    fill={
                        voronoiCell.subCells?.[subCellIndex]?.color ??
            voronoiCell.color ??
            pickThemeColor(
                activeTheme,
                voronoiCellIndex * 100 + subCellIndex,
                `hsl(${(voronoiCellIndex * 37 + subCellIndex * 19) % 360} 50% 30%)`,
            )
                    }
                    fillOpacity={
                        selectedIndex === voronoiCellIndex && selectedSubIndex === subCellIndex
                            ? 1
                            : selectedIndex === voronoiCellIndex
                                ? 1
                                : polygonOpacity
                    }
                    stroke={strokeEnabled ? `#666` : `none`}
                    strokeWidth={strokeEnabled ? hoverStrokeWidth * 0.5 : 0}
                    style={{ pointerEvents: `auto` }}
                    onClick={(event) => {
                        if (event.altKey) {
                            event.stopPropagation();

                            if (selectedIndex === voronoiCellIndex && selectedSubIndex === subCellIndex) {
                                setSelectedSubIndex(null);
                            } else {
                                setSelectedIndex(voronoiCellIndex);
                                setSelectedSubIndex(subCellIndex);
                            }
                        }
                    }}
                />,
            );
        }
    });

    return polygonElements;
}
