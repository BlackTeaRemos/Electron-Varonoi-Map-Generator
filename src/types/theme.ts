/**
 * Theme interface and implementation for color palettes used in Voronoi map generation.
 * Themes provide a set of colors that can be assigned to cells during generation.
 */

export interface Theme {
    id: string;
    name: string;
    colors: string[]; // Array of color strings, e.g., '#ff0000', 'hsl(120, 50%, 50%)'
}

/**
 * Implementation of the Theme interface with utility methods.
 */
export class ThemeImpl implements Theme {
    id: string;
    name: string;
    colors: string[];

    constructor(id: string, name: string, colors: string[]) {
        this.id = id;
        this.name = name;
        this.colors = colors;
    }

    /**
   * Assigns a color from the theme based on an index, cycling through the colors.
   * @param index The index to assign color for (e.g., cell index).
   * @returns The assigned color string.
   */
    assignColor(index: number): string {
        if (!this.colors || this.colors.length === 0) {
            return `#000000`;
        } // Default to black if no colors
        const safeIndex = Math.max(0, Math.floor(index) % this.colors.length);
        return this.colors[safeIndex] || `#000000`;
    }

    /**
   * Adds a new color to the theme.
   * @param color The color string to add.
   */
    addColor(color: string): void {
        this.colors.push(color);
    }

    /**
   * Removes a color from the theme by index.
   * @param index The index of the color to remove.
   */
    removeColor(index: number): void {
        if (index >= 0 && index < this.colors.length) {
            this.colors.splice(index, 1);
        }
    }

    /**
   * Renames the theme.
   * @param newName The new name for the theme.
   */
    rename(newName: string): void {
        this.name = newName;
    }
}
