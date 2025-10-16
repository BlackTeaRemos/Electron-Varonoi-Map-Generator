import React from 'react';
import { VoronoiMap, Point } from '../../processor/generator/voronoi.js';

export type CellKind = `cell` | `subcell`; // Renamed from SelectionKind

/**
 * Cell wraps a currently selected Voronoi cell or subcell and exposes
 * convenience methods to read and mutate it via the owning store.
 *
 * It is a thin façade: it does not own state. All reads go through getMap(), and
 * all writes go through setMap() or moveSiteAndRecompute(). A new instance should
 * be created whenever selection indices or the map change.
 */
export class Cell {
    // Renamed from SelectedEntity
    public readonly kind: CellKind; // 'cell' or 'subcell'
    public readonly cellIndex: number; // index of the base cell in map.cells
    public readonly subIndex: number | null; // subcell index if kind === 'subcell'

    private readonly _getMap: () => VoronoiMap | null; // getter for latest map
    private readonly _setMap: React.Dispatch<React.SetStateAction<VoronoiMap | null>>; // react setter
    private readonly _computeArea: (points: Point[]) => number; // polygon area util
    private readonly _moveSiteAndRecompute: (index: number, x: number, y: number) => void; // base site mover

    /**
   * Create a selection wrapper for the provided indices.
   *
   * Args:
   * - kind: 'cell' | 'subcell' (example: 'cell')
   * - cellIndex: number, index in map.cells (example: 12)
   * - subIndex: number | null, index in subCells if subcell (example: 3)
   * - getMap: () => VoronoiMap | null, returns latest map
   * - setMap: React setState for map, to apply in-place updates
   * - computeArea: (Point[]) => number, polygon area via shoelace
   * - moveSiteAndRecompute: (index,x,y) => void, for moving base sites
   */
    constructor(params: {
    // Updated to use CellKind
        kind: CellKind; // Updated to use CellKind
        cellIndex: number;
        subIndex: number | null;
        getMap: () => VoronoiMap | null;
        setMap: React.Dispatch<React.SetStateAction<VoronoiMap | null>>;
        computeArea: (points: Point[]) => number;
        moveSiteAndRecompute: (index: number, x: number, y: number) => void;
    }) {
        this.kind = params.kind;
        this.cellIndex = params.cellIndex;
        this.subIndex = params.subIndex;
        this._getMap = params.getMap;
        this._setMap = params.setMap;
        this._computeArea = params.computeArea;
        this._moveSiteAndRecompute = params.moveSiteAndRecompute;
    }

    /** Get the latest map snapshot or null. */
    private __map(): VoronoiMap | null {
        return this._getMap();
    }

    /** Get the current base cell from the map, or null when out of range. */
    get parent(): any | null {
        const map = this.__map();

        if (!map) {
            return null;
        }

        if (this.cellIndex < 0 || this.cellIndex >= map.cells.length) {
            return null;
        }
        return map.cells[this.cellIndex] as any;
    }

    /** Get the currently selected entity (cell or subcell) from the map. */
    get entity(): any | null {
        const cell = this.parent;

        if (!cell) {
            return null;
        }

        if (this.kind === `cell`) {
            return cell;
        }
        const sidx = this.subIndex ?? -1;
        const subs = (cell as any).subCells as any[] | undefined;

        if (!subs || sidx < 0 || sidx >= subs.length) {
            return null;
        }
        return subs[sidx];
    }

    /** Convenience id of the entity if present. */
    get id(): string | undefined {
        return (this.entity as any)?.id;
    }

    /** Compute polygon area of the current entity. Return 0 when unavailable. */
    getArea(): number {
        const e = this.entity;

        if (!e || !Array.isArray(e.polygon)) {
            return 0;
        }
        return this._computeArea(e.polygon as Point[]);
    }

    /**
   * Update shallow fields of the selected entity.
   *
   * Args:
   * - patch: Partial<any>, fields to merge into the entity (example: {color:'#f00'})
   * Return: void. Applies setMap state update.
   */
    update(patch: Partial<any>): void {
        this._setMap((prev) => {
            if (!prev) {
                return prev;
            }

            if (this.cellIndex < 0 || this.cellIndex >= prev.cells.length) {
                return prev;
            }
            const isSub = this.kind === `subcell` && this.subIndex != null && this.subIndex >= 0;
            const nextCells = prev.cells.map((c, idx) => {
                if (idx !== this.cellIndex) {
                    return c;
                }

                if (!isSub) {
                    return { ...(c as any), ...patch };
                }
                const sidx = this.subIndex as number;
                const subs = ((c as any).subCells ?? []) as any[];
                const nextSubs = subs.map((sc, i) => {
                    return (i === sidx ? { ...sc, ...patch } : sc);
                });
                return { ...(c as any), subCells: nextSubs };
            });
            return { ...prev, cells: nextCells };
        });
    }

    /** Set the color field of the selected entity. */
    setColor(color: string): void {
        this.update({ color });
    }

    /**
   * Move the site position. For base cells this recomputes the Voronoi diagram,
   * for subcells it only updates the local site field.
   *
   * Args:
   * - x: number, new site x (example: 120)
   * - y: number, new site y (example: 640)
   */
    setSite(x: number, y: number): void {
        if (this.kind === `cell`) {
            this._moveSiteAndRecompute(this.cellIndex, x, y);
            return;
        }
        this.update({ site: { x, y } });
    }
}

export default Cell;
