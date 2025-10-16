import React from 'react';

import { panView } from '../../../processor/generator/utils/viewTransform/panView.js';
import type { View } from '../../../processor/generator/utils/viewTransform/types.js';

export interface UseMapInteractionsOptions {
    voronoiMap: any;
    svgRef: React.MutableRefObject<SVGSVGElement | null>;
    viewParameters: View;
    setViewParameters: React.Dispatch<React.SetStateAction<View>>;
    clientToWorld: (clientX: number, clientY: number) => { x: number; y: number };
    moveSiteAndRecompute: (siteIndex: number, x: number, y: number) => void;
    markViewAdjusted: () => void;
}

export interface UseMapInteractionsResult {
    isPanning: boolean;
    draggingSiteIndex: number | null;
    onMouseDown: (event: React.MouseEvent<SVGSVGElement>) => void;
    onMouseMove: (event: React.MouseEvent<SVGSVGElement>) => void;
    onMouseUp: (event: React.MouseEvent<SVGSVGElement>) => void;
    onMouseLeave: () => void;
}

/**
 * Provide mouse interaction handlers for panning and drag operations on the map view.
 *
 * Arguments: options (UseMapInteractionsOptions) bundles refs, helpers and data callbacks required for pointer gestures. Example: `useMapInteractions({ voronoiMap, svgRef, viewParameters, setViewParameters, clientToWorld, moveSiteAndRecompute, markViewAdjusted })`.
 * Returns: UseMapInteractionsResult containing booleans and handler callbacks wired into the SVG element. Example: `const { onMouseDown, onMouseMove } = useMapInteractions(opts)`.
 * @example
 * const interaction = useMapInteractions({ voronoiMap, svgRef, viewParameters, setViewParameters, clientToWorld, moveSiteAndRecompute, markViewAdjusted });
 */
export function useMapInteractions(options: UseMapInteractionsOptions): UseMapInteractionsResult {
    const {
        voronoiMap,
        svgRef,
        viewParameters,
        setViewParameters,
        clientToWorld,
        moveSiteAndRecompute,
        markViewAdjusted,
    } = options;
    const [isPanning, setIsPanning] = React.useState(false);
    const [draggingSiteIndex, setDraggingSiteIndex] = React.useState<number | null>(null);
    const panRef = React.useRef({
        startClientX: 0,
        startClientY: 0,
        startViewX: 0,
        startViewY: 0,
        startViewW: 1,
        startViewH: 1,
    });
    const viewSnapshotRef = React.useRef<View>(viewParameters);

    React.useEffect(() => {
        viewSnapshotRef.current = viewParameters;
    }, [viewParameters]);

    const onMouseDown = React.useCallback(
        (event: React.MouseEvent<SVGSVGElement>) => {
            if (event.button === 1) {
                event.preventDefault();
                const svg = svgRef.current;

                if (!svg) {
                    return;
                }
                markViewAdjusted();
                const currentView = viewSnapshotRef.current;
                panRef.current = {
                    startClientX: event.clientX,
                    startClientY: event.clientY,
                    startViewX: currentView.x,
                    startViewY: currentView.y,
                    startViewW: currentView.w,
                    startViewH: currentView.h,
                };
                setIsPanning(true);
            }
        },
        [markViewAdjusted, svgRef],
    );

    const onMouseMove = React.useCallback(
        (event: React.MouseEvent<SVGSVGElement>) => {
            const svg = svgRef.current;

            if (!svg || !voronoiMap) {
                return;
            }

            if (draggingSiteIndex !== null) {
                event.preventDefault();
                const world = clientToWorld(event.clientX, event.clientY);
                moveSiteAndRecompute(draggingSiteIndex, world.x, world.y);
                return;
            }

            if (!isPanning) {
                return;
            }
            event.preventDefault();
            const rect = svg.getBoundingClientRect();
            const viewportRatio = rect.width > 0 && rect.height > 0 ? rect.width / rect.height : 1;
            const dxPixels = event.clientX - panRef.current.startClientX;
            const dyPixels = event.clientY - panRef.current.startClientY;
            setViewParameters(
                panView(
                    {
                        x: panRef.current.startViewX,
                        y: panRef.current.startViewY,
                        w: panRef.current.startViewW,
                        h: panRef.current.startViewH,
                    } as View,
                    panRef.current.startViewW,
                    panRef.current.startViewH,
                    dxPixels,
                    dyPixels,
                    rect,
                    voronoiMap,
                    viewportRatio,
                ) as View,
            );
        },
        [
            clientToWorld,
            draggingSiteIndex,
            isPanning,
            moveSiteAndRecompute,
            setViewParameters,
            voronoiMap,
        ],
    );

    const onMouseUp = React.useCallback(
        (event: React.MouseEvent<SVGSVGElement>) => {
            if (isPanning && event.button === 1) {
                event.preventDefault();
                setIsPanning(false);
            }

            if (draggingSiteIndex !== null && event.button === 0) {
                event.preventDefault();
                setDraggingSiteIndex(null);
            }
        },
        [draggingSiteIndex, isPanning],
    );

    const onMouseLeave = React.useCallback(() => {
        setIsPanning(false);
        setDraggingSiteIndex(null);
    }, []);

    return {
        isPanning,
        draggingSiteIndex,
        onMouseDown,
        onMouseMove,
        onMouseUp,
        onMouseLeave,
    };
}
