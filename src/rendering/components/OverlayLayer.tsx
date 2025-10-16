import React, { ReactElement } from 'react';
import type { VizPrimitive } from '../visualizers/overlayTypes.js';

/**
 * Render visualization primitives inside existing SVG overlay group.
 *
 * Arguments:
 * - primitives (VizPrimitive[]): ordered primitives describing overlay shapes; example: `[ { kind: 'point', x: 10, y: 20 } ]`.
 *
 * @returns {JSX.Element} Group containing rendered overlay elements. Example: `<OverlayLayer primitives={viz} />` overlays debugging visuals.
 * @example
 * ```tsx
 * <OverlayLayer primitives={primitives} />
 * ```
 */
export const OverlayLayer: React.FC<{ primitives: VizPrimitive[] }> = ({ primitives }) => {
    const elems: ReactElement[] = [];
    primitives.forEach((p, i) => {
        const key = p.id || i.toString();

        switch (p.kind) {
            case `point`:
                elems.push(
                    <circle
                        key={key}
                        cx={p.x}
                        cy={p.y}
                        r={p.r ?? 3}
                        fill={p.color || `orange`}
                        fillOpacity={p.opacity ?? 0.9}
                    />,
                );
                break;
            case `circle`:
                elems.push(
                    <circle
                        key={key}
                        cx={p.x}
                        cy={p.y}
                        r={p.r}
                        stroke={p.stroke || `orange`}
                        strokeWidth={p.strokeWidth || 1}
                        fill={p.fill || `none`}
                        opacity={p.opacity ?? 0.7}
                        strokeDasharray={p.dashed ? `4 4` : undefined}
                    />,
                );
                break;
            case `polyline`:
                elems.push(
                    <polyline
                        key={key}
                        points={p.points.map((pt: { x: number; y: number }) => {
                            return `${pt.x},${pt.y}`;
                        }).join(` `)}
                        fill="none"
                        stroke={p.stroke || `orange`}
                        strokeWidth={p.strokeWidth || 1}
                        opacity={p.opacity ?? 0.7}
                        strokeDasharray={p.dashed ? `4 4` : undefined}
                    />,
                );
                break;
            case `polygon`:
                elems.push(
                    <polygon
                        key={key}
                        points={p.points.map((pt: { x: number; y: number }) => {
                            return `${pt.x},${pt.y}`;
                        }).join(` `)}
                        fill={p.fill || `orange`}
                        fillOpacity={p.fillOpacity ?? 0.15}
                        stroke={p.stroke || `orange`}
                        strokeWidth={p.strokeWidth || 1}
                        opacity={p.opacity ?? 0.9}
                        strokeDasharray={p.dashed ? `4 4` : undefined}
                    />,
                );
                break;
            case `heatmap`: {
                // Render as embedded image using canvas to dataURL (simple approach). Recompute memoized.
                const { width, height, data, x, y, w, h, opacity } = p;
                const url = heatmapToDataUrl(width, height, data);
                elems.push(
                    <image
                        key={key}
                        href={url}
                        x={x}
                        y={y}
                        width={w}
                        height={h}
                        preserveAspectRatio="none"
                        opacity={opacity ?? 0.4}
                        style={{ mixBlendMode: `multiply` }}
                    />,
                );
                break;
            }
        }
    });
    return <g className="modifier-visualization-layer">{elems}</g>;
};

// Simple heat map coloring: blue->cyan->green->yellow->red
const heatColors = [
    [0, 0, 128],
    [0, 128, 255],
    [0, 200, 0],
    [255, 200, 0],
    [255, 0, 0],
];
/**
 * Linear interpolation helper between two numbers.
 *
 * Arguments:
 * - a (number): start value; example: 0.
 * - b (number): end value; example: 10.
 * - t (number): interpolation factor 0..1; example: 0.5.
 *
 * @returns {number} Interpolated value; example: `lerp(0, 10, 0.5)` yields 5.
 * @example
 * ```ts
 * const mid = lerp(5, 15, 0.25);
 * ```
 */
function lerp(a: number, b: number, t: number) {
    return a + (b - a) * t;
}

/**
 * Samples the predefined heat color gradient at a normalized position.
 *
 * Arguments:
 * - t (number): normalized position 0..1; example: 0.3.
 *
 * @returns {number[]} RGB triple for the sampled color; example: `[120, 200, 50]`.
 * @example
 * ```ts
 * const rgb = sampleGradient(0.75);
 * ```
 */
function sampleGradient(t: number) {
    t = Math.min(0.9999, Math.max(0, t));
    const n = heatColors.length - 1;
    const f = t * n;
    const i = Math.floor(f);
    const r = f - i;
    const c1 = heatColors[i];
    const c2 = heatColors[i + 1];
    return [
        Math.round(lerp(c1[0], c2[0], r)),
        Math.round(lerp(c1[1], c2[1], r)),
        Math.round(lerp(c1[2], c2[2], r)),
    ];
}

/**
 * Converts a heatmap float buffer into a PNG data URL for embedding.
 *
 * Arguments:
 * - width (number): heatmap width in pixels; example: 128.
 * - height (number): heatmap height in pixels; example: 128.
 * - data (Float32Array): normalized heat values; example: `new Float32Array([...])`.
 *
 * @returns {string} Data URL encoding the heatmap image; example: `heatmapToDataUrl(64, 64, data)`.
 * @example
 * ```ts
 * const url = heatmapToDataUrl(256, 256, values);
 * ```
 */
function heatmapToDataUrl(width: number, height: number, data: Float32Array) {
    const canvas = document.createElement(`canvas`);
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext(`2d`);

    if (!ctx) {
        return ``;
    }
    const img = ctx.createImageData(width, height);

    for (let i = 0; i < data.length; i++) {
        const v = data[i];
        const [r, g, b] = sampleGradient(v);
        img.data[i * 4] = r;
        img.data[i * 4 + 1] = g;
        img.data[i * 4 + 2] = b;
        img.data[i * 4 + 3] = 200;
    }
    ctx.putImageData(img, 0, 0);
    return canvas.toDataURL();
}
