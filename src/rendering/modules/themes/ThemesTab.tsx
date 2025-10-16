import React from 'react';
import {
    Box,
    Typography,
    TextField,
    Button,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Divider,
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';

import { useVoronoi } from '../../store/VoronoiContext.js';
import ThemeEditor from './ThemeEditor.js';
import ImagePaletteUploader from './ImagePaletteUploader.js';

// Theme management panel: create, edit, extract palettes from images.
export default function ThemesTab() {
    const { themes, currentThemeId, setCurrentThemeId, addTheme, removeTheme, updateTheme } =
        useVoronoi();
    const [newThemeName, setNewThemeName] = React.useState(``);
    const [addColorValue, setAddColorValue] = React.useState(`#ff0000`);
    const [editingThemeId, setEditingThemeId] = React.useState<string | null>(null);
    const [editingName, setEditingName] = React.useState(``);
    const [imageAnalysisName, setImageAnalysisName] = React.useState(``);
    const [isAnalyzing, setIsAnalyzing] = React.useState(false);

    const handleImageExtracted = (colors: string[]) => {
        const themeName = imageAnalysisName.trim() || `Image Theme ${themes.length + 1}`;
        const newThemeId = addTheme(themeName, colors);
        setCurrentThemeId(newThemeId);
        setEditingThemeId(newThemeId);
        setEditingName(themeName);
        setImageAnalysisName(``);
        alert(
            `Successfully created theme "${themeName}" with ${colors.length} colors extracted from the image.`,
        );
    };

    // Add new theme using the provided name and starter color
    const handleAddTheme = () => {
        if (newThemeName.trim()) {
            const id = addTheme(newThemeName, [addColorValue]);
            setNewThemeName(``);
            setAddColorValue(`#ff0000`);
        }
    };

    // Remove theme by id
    const handleRemoveTheme = (id: string) => {
        removeTheme(id);
    };

    // Editing and color operations are handled by ThemeEditor

    return (
        <Box>
            <Typography variant="h6" gutterBottom>
                Theme Management
            </Typography>

            {/* Current Theme Selector */}
            <FormControl fullWidth margin="normal">
                <InputLabel>Current Theme</InputLabel>
                <Select
                    value={currentThemeId || ``}
                    onChange={(e) => {
                        return setCurrentThemeId(e.target.value || null);
                    }}
                    label="Current Theme"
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

            {/* Add New Theme */}
            <Box sx={{ mt: 3, mb: 3 }}>
                <Typography variant="subtitle1" gutterBottom>
                    Create New Theme
                </Typography>
                <Box sx={{ display: `flex`, gap: 1, mb: 1 }}>
                    <TextField
                        label="Theme Name"
                        value={newThemeName}
                        onChange={(e) => {
                            return setNewThemeName(e.target.value);
                        }}
                        size="small"
                        sx={{ flex: 1 }}
                    />
                    <TextField
                        label="Initial Color"
                        type="color"
                        value={addColorValue}
                        onChange={(e) => {
                            return setAddColorValue(e.target.value);
                        }}
                        size="small"
                        sx={{ width: 80 }}
                    />
                    <Button
                        variant="contained"
                        onClick={handleAddTheme}
                        disabled={!newThemeName.trim()}
                        startIcon={<AddIcon />}
                    >
                        Add
                    </Button>
                </Box>
            </Box>

            <Divider sx={{ my: 2 }} />

            <ImagePaletteUploader
                name={imageAnalysisName}
                setName={setImageAnalysisName}
                isAnalyzing={isAnalyzing}
                setIsAnalyzing={setIsAnalyzing}
                onExtracted={handleImageExtracted}
            />

            {currentThemeId &&
        (() => {
            const currentTheme = themes.find((t) => {
                return t.id === currentThemeId;
            });

            if (!currentTheme) {
                return null;
            }
            return (
                <Box sx={{ mt: 3 }}>
                    <Typography variant="subtitle1" gutterBottom>
                        Edit Current Theme
                    </Typography>
                    <ThemeEditor
                        theme={currentTheme}
                        addColorValue={addColorValue}
                        setAddColorValue={setAddColorValue}
                        updateTheme={updateTheme}
                        removeTheme={removeTheme}
                        editingThemeId={editingThemeId}
                        editingName={editingName}
                        setEditingThemeId={setEditingThemeId}
                        setEditingName={setEditingName}
                    />
                </Box>
            );
        })()}

            {!currentThemeId && (
                <Box sx={{ mt: 3, p: 2, bgcolor: `grey.100`, borderRadius: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                        Select a theme from the dropdown above to edit its colors and settings.
                    </Typography>
                </Box>
            )}
        </Box>
    );
}
