// Types for visualization primitives used by OverlayLayer

export type PointPrimitive = {
    kind: `point`;
    id?: string;
    x: number;
    y: number;
    r?: number;
    color?: string;
    opacity?: number;
};

export type CirclePrimitive = {
    kind: `circle`;
    id?: string;
    x: number;
    y: number;
    r: number;
    stroke?: string;
    strokeWidth?: number;
    fill?: string;
    dashed?: boolean;
    opacity?: number;
};

export type PolylinePrimitive = {
    kind: `polyline`;
    id?: string;
    points: { x: number; y: number }[];
    stroke?: string;
    strokeWidth?: number;
    dashed?: boolean;
    opacity?: number;
};

export type PolygonPrimitive = {
    kind: `polygon`;
    id?: string;
    points: { x: number; y: number }[];
    fill?: string;
    fillOpacity?: number;
    stroke?: string;
    strokeWidth?: number;
    dashed?: boolean;
    opacity?: number;
};

export type HeatmapPrimitive = {
    kind: `heatmap`;
    id?: string;
    width: number;
    height: number;
    data: Float32Array;
    x: number;
    y: number;
    w: number;
    h: number;
    opacity?: number;
};

export type VizPrimitive =
  | PointPrimitive
  | CirclePrimitive
  | PolylinePrimitive
  | PolygonPrimitive
  | HeatmapPrimitive;

export type { VizPrimitive as OverlayVizPrimitive };
