import React from 'react';
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Stack,
    TextField,
    Typography,
} from '@mui/material';

import { useVoronoi } from '../../store/VoronoiContext.js';

/**
 * Provides save, load, info, and export controls for Voronoi maps.
 *
 * Arguments: none. The tab reads and mutates context state.
 *
 * @returns {JSX.Element} IO control surface with dialogs and export actions. Example: `<IOTab />` renders within IO pages.
 * @example
 * ```tsx
 * <IOTab />
 * ```
 */
export default function IOTab() {
    const { params, setParams, map, setMapDirect } = useVoronoi();
    const [infoOpen, setInfoOpen] = React.useState(false);
    const [imgWidth, setImgWidth] = React.useState(2048);
    const [imgHeight, setImgHeight] = React.useState(2048);

    const usedSeed = map?.meta?.usedSeed ?? String(params.seed ?? ``);

    /**
   * Serializes current parameters and map into a downloadable JSON file.
   *
   * Arguments: none. Uses context data.
   *
   * @returns {void} Triggers browser download of structured JSON. Example: `saveJson()` after clicking save.
   * @example
   * ```ts
   * saveJson();
   * ```
   */
    const saveJson = () => {
        if (!map) {
            return;
        }
        const payload = {
            version: 1,
            params,
            map,
        };
        const blob = new Blob([JSON.stringify(payload)], { type: `application/json` });
        const a = document.createElement(`a`);
        const fname = `voronoi-map-${usedSeed}-${params.points}pts-${params.width}x${params.height}.json`;
        a.href = URL.createObjectURL(blob);
        a.download = fname;
        a.click();
        URL.revokeObjectURL(a.href);
    };

    /**
   * Loads a JSON file, validates payload, and hydrates params plus map.
   *
   * Arguments:
   * - e (React.ChangeEvent<HTMLInputElement>): file input change event; example: upload input event.
   *
   * @returns {Promise<void>} Resolves once state updates or errors handled. Example: `await onLoadJson(event)` from file input.
   * @example
   * ```ts
   * await onLoadJson(event);
   * ```
   */
    const onLoadJson = async(e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];

        if (!file) {
            return;
        }

        try {
            const text = await file.text();
            const data = JSON.parse(text);

            if (data?.map?.cells && Array.isArray(data.map.cells)) {
                if (data.params) {
                    setParams(data.params);
                }
                setMapDirect(data.map);
            } else {
                console.error(`Invalid map JSON format`);
            }
        } catch(err) {
            console.error(`Failed to load JSON`, err);
        } finally {
            e.target.value = ``;
        }
    };

    /**
   * Builds an SVG representation of the map at a requested pixel size.
   *
   * Arguments:
   * - wPx (number): output width in pixels; example: 2048.
   * - hPx (number): output height in pixels; example: 2048.
   *
   * @returns {string} SVG markup describing polygons, or empty string when map missing. Example: `const svg = buildSvgString(1024, 1024)`.
   * @example
   * ```ts
   * const svg = buildSvgString(512, 512);
   * ```
   */
    const buildSvgString = (wPx: number, hPx: number) => {
        if (!map) {
            return ``;
        }
        const { width, height, cells } = map;
        const polygonStr = cells
      .map((c, idx) => {
          const pts = c.polygon.map((p) => {
              return `${p.x},${p.y}`;
          }).join(` `);
          const fill = `hsl(${(idx * 37) % 360} 50% 20%)`;
          const stroke = `#444`;
          return `<polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="1" />`;
      })
      .join(`\n`);

        const svg =
            `<?xml version="1.0" encoding="UTF-8"?>\n` +
      `<svg xmlns="http://www.w3.org/2000/svg" width="${wPx}" height="${hPx}" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges">\n` +
      `<g>\n${polygonStr}\n</g>\n` +
      `</svg>`;
        return svg;
    };

    /**
   * Exports the map as a PNG by rasterizing generated SVG content.
   *
   * Arguments: none. Uses current export dimension state.
   *
   * @returns {Promise<void>} Resolves once image download is triggered. Example: `await exportPng()` when user clicks export.
   * @example
   * ```ts
   * await exportPng();
   * ```
   */
    const exportPng = async() => {
        if (!map) {
            return;
        }
        const w = Math.max(1, Math.floor(imgWidth));
        const h = Math.max(1, Math.floor(imgHeight));
        const svgString = buildSvgString(w, h);

        if (!svgString) {
            return;
        }

        const svgBlob = new Blob([svgString], { type: `image/svg+xml` });
        const url = URL.createObjectURL(svgBlob);
        const img = new Image();
        await new Promise<void>((resolve, reject) => {
            img.onload = () => {
                return resolve();
            };
            img.onerror = (err) => {
                return reject(err);
            };
            img.src = url;
        });
        const canvas = document.createElement(`canvas`);
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext(`2d`);

        if (!ctx) {
            return;
        }
        ctx.drawImage(img, 0, 0);
        URL.revokeObjectURL(url);

        canvas.toBlob((blob) => {
            if (!blob) {
                return;
            }
            const a = document.createElement(`a`);
            a.href = URL.createObjectURL(blob);
            a.download = `voronoi-map-${usedSeed}-${w}x${h}.png`;
            a.click();
            URL.revokeObjectURL(a.href);
        }, `image/png`);
    };

    return (
        <Stack spacing={2}>
            <Typography variant="h6">I/O</Typography>
            <Stack direction="row" spacing={1}>
                <Button variant="outlined" onClick={() => {
                    return setInfoOpen(true);
                }}>
                    Show Info
                </Button>
                <Button variant="outlined" onClick={saveJson} disabled={!map}>
                    Save JSON
                </Button>
                <Button component="label" variant="outlined">
                    Load JSON
                    <input hidden type="file" accept="application/json,.json" onChange={onLoadJson} />
                </Button>
            </Stack>

            <Typography variant="subtitle1">Export Image (PNG)</Typography>
            <Stack direction="row" spacing={1} alignItems="center">
                <TextField
                    label="Width (px)"
                    type="number"
                    size="small"
                    value={imgWidth}
                    onChange={(e) => {
                        return setImgWidth(Number(e.target.value));
                    }}
                />
                <TextField
                    label="Height (px)"
                    type="number"
                    size="small"
                    value={imgHeight}
                    onChange={(e) => {
                        return setImgHeight(Number(e.target.value));
                    }}
                />
                <Button variant="contained" onClick={exportPng} disabled={!map}>
                    Export PNG
                </Button>
            </Stack>

            <Dialog open={infoOpen} onClose={() => {
                return setInfoOpen(false);
            }} maxWidth="sm" fullWidth>
                <DialogTitle>Current Generation Info</DialogTitle>
                <DialogContent>
                    <Box sx={{ display: `grid`, gridTemplateColumns: `auto 1fr`, gap: 1 }}>
                        <Typography color="text.secondary">Used Seed</Typography>
                        <Typography>{usedSeed}</Typography>
                        <Typography color="text.secondary">Requested Seed</Typography>
                        <Typography>{String(params.seed ?? ``)}</Typography>
                        <Typography color="text.secondary">Size</Typography>
                        <Typography>
                            {params.width} x {params.height}
                        </Typography>
                        <Typography color="text.secondary">Points</Typography>
                        <Typography>{params.points}</Typography>
                        <Typography color="text.secondary">Relaxations</Typography>
                        <Typography>{params.relaxations ?? 0}</Typography>
                        <Typography color="text.secondary">Cells</Typography>
                        <Typography>{map?.cells?.length ?? 0}</Typography>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => {
                        return setInfoOpen(false);
                    }}>Close</Button>
                </DialogActions>
            </Dialog>
        </Stack>
    );
}
