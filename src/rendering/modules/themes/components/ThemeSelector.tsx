import React from 'react';
import { FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import { Theme } from '../../../../types/theme.js';

interface ThemeSelectorProps {
    themes: Theme[];
    currentThemeId: string | null;
    onChange(themeId: string | null): void;
}

/**
 * Renders a dropdown used to pick the active theme.
 *
 * Arguments:
 * - props (ThemeSelectorProps): configuration for the selector; example: `{ themes, currentThemeId, onChange }`.
 *
 * @returns {JSX.Element} Theme selector dropdown; example: `<ThemeSelector {...props} />`.
 * @example
 * ```tsx
 * <ThemeSelector themes={themes} currentThemeId={id} onChange={setId} />
 * ```
 */
export function ThemeSelector({ themes, currentThemeId, onChange }: ThemeSelectorProps) {
    return (
        <FormControl fullWidth margin="normal">
            <InputLabel>Current Theme</InputLabel>
            <Select
                value={currentThemeId || ``}
                label="Current Theme"
                onChange={(event) => {
                    return onChange(event.target.value || null);
                }}
            >
                <MenuItem value="">
                    <em>No theme (use default colors)</em>
                </MenuItem>
                {themes.map((theme) => {
                    return (
                        <MenuItem key={theme.id} value={theme.id}>
                            {theme.name} ({theme.colors.length} colors)
                        </MenuItem>
                    );
                })}
            </Select>
        </FormControl>
    );
}
