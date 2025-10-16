# Voronoi Generator Pipeline

A modular pipeline system for generating Voronoi diagrams with customizable processing steps.

## Overview

The Voronoi Pipeline replaces the previous separate generator files (`voronoi_heatmap.ts`, `voronoi_image.ts`, `voronoi_polygon.ts`) with a unified, extensible system where you can chain multiple processing functions to affect the generation process.

## Key Concepts

### Pipeline Steps
- **Point Modifiers**: Functions that modify the positions of Voronoi sites before diagram generation
- **Cell Enrichers**: Functions that add data (colors, metadata) to cells after diagram generation

### Pipeline Flow
1. Generate initial points (random, grid, etc.)
2. Apply point modifiers in sequence
3. Apply Lloyd relaxation (optional)
4. Generate Voronoi diagram
5. Apply cell enrichers in sequence

## Basic Usage

```typescript
import { VoronoiPipeline, PipelinePresets } from './voronoi_pipeline';

// Simple random generation
const config = PipelinePresets.basicRandom(800, 600, 100, 'my-seed');
const voronoiMap = VoronoiPipeline.generate(config);
```

## Pipeline Functions

### Point Modifiers

#### Heatmap Sampling
Concentrate or avoid points based on a weight function or grid.

```typescript
import { PointModifiers } from './voronoi_pipeline';

const heatmapStep = {
    name: 'heatmap_modifier',
    type: 'point_modifier' as const,
    func: PointModifiers.heatmap({
        heatmapFn: (x, y) => {
            // Return weight between 0-1
            const centerX = 400, centerY = 300;
            const distance = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
            return Math.max(0, 1 - distance / 300);
        }
    }),
    params: {}
};
```

#### Polygon Influences
Apply concentration, avoidance, or alignment effects within polygon regions.

```typescript
const polygonStep = {
    name: 'polygon_influence',
    type: 'point_modifier' as const,
    func: PointModifiers.polygonInfluence({
        polygon: [
            { x: 300, y: 200 },
            { x: 500, y: 200 },
            { x: 500, y: 400 },
            { x: 300, y: 400 }
        ],
        kind: 'Concentrate',
        strength: 2
    }),
    params: {}
};
```

#### Jitter
Add random displacement to points for natural variation.

```typescript
const jitterStep = {
    name: 'jitter',
    type: 'point_modifier' as const,
    func: PointModifiers.jitter({ amount: 5 }),
    params: { amount: 5 }
};
```

### Cell Enrichers

#### Image-based Coloring
Sample colors from an image at each cell's site position.

```typescript
import { CellEnrichers } from './voronoi_pipeline';

const colorStep = {
    name: 'image_color',
    type: 'cell_enricher' as const,
    func: CellEnrichers.colorFromImage({
        image: {
            width: 800,
            height: 600,
            data: imageData // Uint8ClampedArray with RGBA values
        }
    }),
    params: {}
};
```

#### Function-based Coloring
Generate colors using a custom function.

```typescript
const colorStep = {
    name: 'function_color',
    type: 'cell_enricher' as const,
    func: CellEnrichers.colorFromFunction({
        colorFn: (x, y) => ({
            r: Math.floor((x / width) * 255),
            g: Math.floor((y / height) * 255),
            b: 128,
            a: 255
        })
    }),
    params: {}
};
```

#### Custom Metadata
Add arbitrary data to cells.

```typescript
const metadataStep = {
    name: 'custom_data',
    type: 'cell_enricher' as const,
    func: CellEnrichers.addMetadata({
        key: 'distanceFromCenter',
        valueFn: (cell) => {
            const centerX = width / 2, centerY = height / 2;
            return Math.sqrt((cell.site.x - centerX) ** 2 + (cell.site.y - centerY) ** 2);
        }
    }),
    params: {}
};
```

## Complex Pipeline Example

```typescript
const complexConfig = {
    width: 800,
    height: 600,
    initialPoints: 100,
    seed: 'complex-example',
    relaxations: 2,
    steps: [
        // Concentrate points in center
        {
            name: 'center_concentration',
            type: 'point_modifier' as const,
            func: PointModifiers.heatmap({
                heatmapFn: (x, y) => {
                    const centerX = 400, centerY = 300;
                    const dist = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
                    return Math.max(0.1, 1 - dist / 400);
                }
            }),
            params: {}
        },
        // Add natural variation
        {
            name: 'natural_variation',
            type: 'point_modifier' as const,
            func: PointModifiers.jitter({ amount: 3 }),
            params: { amount: 3 }
        },
        // Color based on position
        {
            name: 'position_color',
            type: 'cell_enricher' as const,
            func: CellEnrichers.colorFromFunction({
                colorFn: (x, y) => ({
                    r: Math.floor((x / 800) * 255),
                    g: Math.floor((y / 600) * 255),
                    b: 128
                })
            }),
            params: {}
        },
        // Add distance metadata
        {
            name: 'distance_data',
            type: 'cell_enricher' as const,
            func: CellEnrichers.addMetadata({
                key: 'distanceFromCenter',
                valueFn: (cell) => {
                    const centerX = 400, centerY = 300;
                    return Math.sqrt((cell.site.x - centerX) ** 2 + (cell.site.y - centerY) ** 2);
                }
            }),
            params: {}
        }
    ]
};

const voronoiMap = VoronoiPipeline.generate(complexConfig);
```

## Preset Configurations

The system includes preset configurations for common use cases:

```typescript
// Basic random
const basic = PipelinePresets.basicRandom(800, 600, 100, 'seed');

// Heatmap-based
const heatmap = PipelinePresets.heatmapBased(800, 600, 100, heatmapFn, 'seed');

// Image-colored
const imageColored = PipelinePresets.imageColored(800, 600, 100, image, 'seed');

// Polygon-influenced
const polygonInfluenced = PipelinePresets.polygonInfluenced(800, 600, 100, influences, 'seed');
```

## Creating Custom Functions

You can create custom point modifiers and cell enrichers:

```typescript
// Custom point modifier
function customPointModifier(params: any): PointModifier {
    return (points: Point[], config: any) => {
        // Your custom logic here
        return modifiedPoints;
    };
}

// Custom cell enricher
function customCellEnricher(params: any): CellEnricher {
    return (cells: Cell[], params: any) => {
        // Your custom logic here
        return enrichedCells;
    };
}
```

## Migration from Old System

### Old: voronoi_heatmap.ts
```typescript
// Before
const map = generateVoronoiHeatmap({
    width: 800,
    height: 600,
    points: 100,
    heatmapFn: myHeatmap,
    seed: 'seed'
});

// After
const config = PipelinePresets.heatmapBased(800, 600, 100, myHeatmap, 'seed');
const map = VoronoiPipeline.generate(config);
```

### Old: voronoi_image.ts
```typescript
// Before
const map = generateVoronoiFromImage({
    width: 800,
    height: 600,
    points: 100,
    image: myImage,
    seed: 'seed'
});

// After
const config = PipelinePresets.imageColored(800, 600, 100, myImage, 'seed');
const map = VoronoiPipeline.generate(config);
```

### Old: voronoi_polygon.ts
```typescript
// Before
const map = generateVoronoiWithPolygons({
    width: 800,
    height: 600,
    points: 100,
    influences: myInfluences,
    seed: 'seed'
});

// After
const config = PipelinePresets.polygonInfluenced(800, 600, 100, myInfluences, 'seed');
const map = VoronoiPipeline.generate(config);
```

## Benefits

1. **Modular**: Mix and match different effects
2. **Extensible**: Easy to add new processing functions
3. **Composable**: Chain multiple effects in sequence
4. **Reusable**: Functions can be reused across different pipelines
5. **Maintainable**: Single codebase instead of multiple files
6. **Flexible**: Support for custom functions and complex workflows