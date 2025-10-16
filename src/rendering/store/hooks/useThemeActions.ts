import React from 'react';
import { Theme } from '../../../types/theme.js';

interface ThemeActionsDeps {
    themes: Theme[];
    setThemes: React.Dispatch<React.SetStateAction<Theme[]>>;
    currentThemeId: string | null;
    setCurrentThemeId: React.Dispatch<React.SetStateAction<string | null>>;
}

/**
 * Provides memoized theme CRUD helpers for the Voronoi store.
 *
 * Arguments:
 * - deps (ThemeActionsDeps): state references and setters; example: `useThemeActions({ themes, setThemes, currentThemeId, setCurrentThemeId })`.
 *
 * @returns {{ addTheme: Function; removeTheme: Function; updateTheme: Function; getCurrentTheme: Function }} Memoized helpers; example: `actions.addTheme('Warm');`.
 * @example
 * ```ts
 * const { addTheme } = useThemeActions({ themes, setThemes, currentThemeId, setCurrentThemeId });
 * ```
 */
export function useThemeActions({
    themes,
    setThemes,
    currentThemeId,
    setCurrentThemeId,
}: ThemeActionsDeps) {
    /**
   * Adds a new theme by name or object reference.
   *
   * Arguments:
   * - themeOrName (Theme | string): theme instance or name; example: `'New Theme'`.
   * - colors (string[] | undefined): optional color palette; example: `['#fff', '#000']`.
   *
   * @returns {string} Identifier assigned to the theme; example: `const id = addTheme('Warm');`.
   * @example
   * ```ts
   * const id = addTheme('Desert', ['#c96', '#fb3']);
   * ```
   */
    const addTheme = React.useCallback(
        (themeOrName: Theme | string, colors?: string[]) => {
            if (typeof themeOrName === `string`) {
                const name = themeOrName;
                const id = `theme-${Date.now().toString(36)}`;
                const theme: Theme = {
                    id,
                    name,
                    colors: colors && colors.length ? colors : [`#ff0000`, `#00ff00`, `#0000ff`],
                };
                setThemes((prev) => {
                    return [...prev, theme];
                });
                return id;
            }
            const theme = themeOrName;
            const safeTheme = { ...theme, colors: theme.colors ?? [] };
            setThemes((prev) => {
                return [...prev, safeTheme];
            });
            return theme.id;
        },
        [setThemes],
    );

    /**
   * Removes a theme and clears selection when necessary.
   *
   * Arguments:
   * - id (string): theme identifier to delete; example: `'theme-abc'`.
   *
   * @returns {void} Updates theme collection; example: `removeTheme(themeId)`.
   * @example
   * ```ts
   * removeTheme(currentThemeId);
   * ```
   */
    const removeTheme = React.useCallback(
        (id: string) => {
            setThemes((prev) => {
                return prev.filter((t) => {
                    return t.id !== id;
                });
            });

            if (currentThemeId === id) {
                setCurrentThemeId(null);
            }
        },
        [setThemes, currentThemeId, setCurrentThemeId],
    );

    /**
   * Updates theme properties with a partial patch.
   *
   * Arguments:
   * - id (string): theme id to modify; example: `'theme-1'`.
   * - updates (Partial<Theme>): fields to merge; example: `{ name: 'Warm' }`.
   *
   * @returns {void} Applies updates in state; example: `updateTheme(themeId, { colors })`.
   * @example
   * ```ts
   * updateTheme(themeId, { name: 'Ocean' });
   * ```
   */
    const updateTheme = React.useCallback(
        (id: string, updates: Partial<Theme>) => {
            setThemes((prev) => {
                return prev.map((t) => {
                    return (t.id === id ? { ...t, ...updates } : t);
                });
            });
        },
        [setThemes],
    );

    /**
   * Retrieves the currently selected theme or null.
   *
   * Arguments: none. Uses captured state.
   *
   * @returns {Theme | null} Active theme reference; example: `const theme = getCurrentTheme();`.
   * @example
   * ```ts
   * const theme = getCurrentTheme();
   * ```
   */
    const getCurrentTheme = React.useCallback((): Theme | null => {
        return themes.find((t) => {
            return t.id === currentThemeId;
        }) || null;
    }, [themes, currentThemeId]);

    return { addTheme, removeTheme, updateTheme, getCurrentTheme };
}
