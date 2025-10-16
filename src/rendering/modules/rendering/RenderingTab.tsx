import React from 'react';
import { Box, Typography, Slider, FormControlLabel, Switch, Divider } from '@mui/material';
import { FormControl, InputLabel, Select, MenuItem } from '@mui/material';

import { useVoronoi } from '../../store/VoronoiContext.js';

/**
 * Exposes rendering configuration controls for map styling and optimization.
 *
 * Arguments: none. All state derives from context hooks.
 *
 * @returns {JSX.Element} Settings panel adjusting opacity, strokes, overlays, and limits. Example: `<RenderingTab />` within a page renders these controls.
 * @example
 * ```tsx
 * <RenderingTab />
 * ```
 */
export default function RenderingTab() {
    const {
        params,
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
    } = useVoronoi();
    // No changes required; always accessible

    // Rendering settings state (showGrid remains local)
    const [showGrid, setShowGrid] = React.useState(false);

    return (
        <Box>
            <Typography variant="h6" gutterBottom>
                Rendering Settings
            </Typography>

            {/* Polygon Opacity */}
            <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" gutterBottom>
                    Polygon Opacity: {Math.round(polygonOpacity * 100)}%
                </Typography>
                <Slider
                    value={polygonOpacity}
                    onChange={(_, value) => {
                        return setPolygonOpacity(value as number);
                    }}
                    min={0.1}
                    max={1.0}
                    step={0.1}
                    marks
                    valueLabelDisplay="auto"
                />
            </Box>

            {/* Stroke Width */}
            <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" gutterBottom>
                    Stroke Width: {strokeWidth}px
                </Typography>
                <Slider
                    value={strokeWidth}
                    onChange={(_, value) => {
                        return setStrokeWidth(value as number);
                    }}
                    min={0.5}
                    max={5}
                    step={0.5}
                    marks
                    valueLabelDisplay="auto"
                />
            </Box>

            {/* Stroke Enabled */}
            <Box sx={{ mb: 3 }}>
                <FormControlLabel
                    control={
                        <Switch checked={strokeEnabled} onChange={(e) => {
                            return setStrokeEnabled(e.target.checked);
                        }} />
                    }
                    label="Enable Stroke"
                />
            </Box>

            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle1" gutterBottom>
                Optimization
            </Typography>
            <FormControlLabel
                control={
                    <Switch checked={optimizeLayers} onChange={(e) => {
                        return setOptimizeLayers(e.target.checked);
                    }} />
                }
                label="Enable Layer Optimization"
            />
            <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" gutterBottom>
                    Max Vertices To Draw: {maxVerticesToDraw}
                </Typography>
                <Slider
                    value={maxVerticesToDraw}
                    onChange={(_, v) => {
                        return setMaxVerticesToDraw(v as number);
                    }}
                    min={1000}
                    max={50000}
                    step={500}
                />
            </Box>
            <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" gutterBottom>
                    Min Subcell Area Fraction: {Math.round(minSubcellAreaFraction * 100)}%
                </Typography>
                <Slider
                    value={minSubcellAreaFraction}
                    onChange={(_, v) => {
                        return setMinSubcellAreaFraction(v as number);
                    }}
                    min={0.01}
                    max={0.5}
                    step={0.01}
                />
            </Box>

            {/* Display Options */}
            <Typography variant="subtitle1" gutterBottom>
                Display Options
            </Typography>

            <FormControlLabel
                control={<Switch checked={showGrid} onChange={(e) => {
                    return setShowGrid(e.target.checked);
                }} />}
                label="Show Grid"
            />

            <FormControlLabel
                control={<Switch checked={showSites} onChange={(e) => {
                    return setShowSites(e.target.checked);
                }} />}
                label="Show Voronoi Sites"
            />

            <FormControlLabel
                control={
                    <Switch
                        checked={showModifierViz}
                        onChange={(e) => {
                            return setShowModifierViz(e.target.checked);
                        }}
                    />
                }
                label="Show Modifier Overlays"
            />

            {/* Map Dimensions Info */}
            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle1" gutterBottom>
                Map Information
            </Typography>
            <Typography variant="body2">Width: {params.width}px</Typography>
            <Typography variant="body2">Height: {params.height}px</Typography>
            <Typography variant="body2">Points: {params.points}</Typography>
            <Typography variant="body2">Relaxations: {params.relaxations ?? 0}</Typography>
        </Box>
    );
}
