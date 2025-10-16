import React from 'react';

import type { View } from '../../../processor/generator/utils/viewTransform/types.js';
import { zoomViewAt } from '../../../processor/generator/utils/viewTransform/zoomViewAt.js';
import { adjustViewForResize } from '../../../processor/generator/utils/viewTransform/adjustViewForResize.js';
import { clientToWorld as clientToWorldTransform } from '../../../processor/generator/utils/viewTransform/clientToWorld.js';

export interface UseViewParametersOptions {
    voronoiMap: any;
}

export interface UseViewParametersResult {
    svgRef: React.MutableRefObject<SVGSVGElement | null>;
    viewParameters: View;
    setViewParameters: React.Dispatch<React.SetStateAction<View>>;
    clientToWorld: (clientX: number, clientY: number) => { x: number; y: number };
    markViewAdjusted: () => void;
}

/**
 * Manage SVG view box state, zoom gestures and coordinate transforms for the map view.
 *
 * Arguments: options (UseViewParametersOptions) supplies the Voronoi map used for default extents and zoom limits. Example: `useViewParameters({ voronoiMap })`.
 * Returns: UseViewParametersResult offering refs and helpers for view coordination. Example: `const { svgRef, clientToWorld } = useViewParameters({ voronoiMap })`.
 * @example
 * const { svgRef, viewParameters, clientToWorld } = useViewParameters({ voronoiMap });
 */
export function useViewParameters(options: UseViewParametersOptions): UseViewParametersResult {
    const { voronoiMap } = options;
    const svgRef = React.useRef<SVGSVGElement | null>(null);
    const viewAdjustedRef = React.useRef(false);
    const previousMapSizeRef = React.useRef<{ w: number; h: number } | null>(null);
    const initialView: View = React.useMemo(() => {
        if (!voronoiMap) {
            return { x: 0, y: 0, w: 1, h: 1 };
        }
        return { x: 0, y: 0, w: voronoiMap.width, h: voronoiMap.height };
    }, [voronoiMap]);
    const [viewParameters, setViewParameters] = React.useState<View>(initialView);

    React.useEffect(() => {
        const svg = svgRef.current;

        if (!svg || !voronoiMap) {
            return;
        }
        const handleWheel = (event: WheelEvent) => {
            event.preventDefault();

            if (!voronoiMap) {
                return;
            }
            viewAdjustedRef.current = true;
            const rect = svg.getBoundingClientRect();
            setViewParameters(
                (previousView) => {
                    return zoomViewAt(
                        previousView as View,
                        voronoiMap,
                        rect,
                        event.clientX,
                        event.clientY,
                        event.deltaY,
                    ) as View;
                },
            );
        };
        svg.addEventListener(`wheel`, handleWheel, { passive: false });
        return () => {
            return svg.removeEventListener(`wheel`, handleWheel as EventListener);
        };
    }, [voronoiMap, svgRef, setViewParameters]);

    React.useEffect(() => {
        const svg = svgRef.current;

        if (!svg || !voronoiMap) {
            return;
        }
        const rect = svg.getBoundingClientRect();
        const viewportRatio = rect.width > 0 && rect.height > 0 ? rect.width / rect.height : 1;
        const resizedView = adjustViewForResize(
            previousMapSizeRef.current,
            viewParameters,
            voronoiMap,
            viewAdjustedRef.current,
            viewportRatio,
        );

        if (resizedView) {
            setViewParameters(resizedView as View);
            viewAdjustedRef.current = false;
        }
        previousMapSizeRef.current = voronoiMap ? { w: voronoiMap.width, h: voronoiMap.height } : null;
    }, [voronoiMap, viewParameters, setViewParameters]);

    const clientToWorld = React.useCallback(
        (clientX: number, clientY: number) => {
            const svg = svgRef.current;

            if (!svg) {
                return { x: 0, y: 0 };
            }
            const rect = svg.getBoundingClientRect();
            return clientToWorldTransform(viewParameters as View, rect, clientX, clientY);
        },
        [viewParameters],
    );

    const markViewAdjusted = React.useCallback(() => {
        viewAdjustedRef.current = true;
    }, []);

    return {
        svgRef,
        viewParameters,
        setViewParameters,
        clientToWorld,
        markViewAdjusted,
    };
}
