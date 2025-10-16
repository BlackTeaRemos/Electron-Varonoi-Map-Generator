import React from 'react';
import { Box, Typography, TextField, Button, IconButton } from '@mui/material';
import { Delete as DeleteIcon } from '@mui/icons-material';

type Theme = { id: string; name: string; colors: string[] };

type Props = {
    theme: Theme;
    addColorValue: string;
    setAddColorValue: (v: string) => void;
    updateTheme: (id: string, patch: Partial<Theme>) => void;
    removeTheme: (id: string) => void;
    editingThemeId: string | null;
    editingName: string;
    setEditingThemeId: (id: string | null) => void;
    setEditingName: (n: string) => void;
};

export default function ThemeEditor({
    theme,
    addColorValue,
    setAddColorValue,
    updateTheme,
    removeTheme,
    editingThemeId,
    editingName,
    setEditingThemeId,
    setEditingName,
}: Props) {
    const handleAddColor = () => {
        if (!theme.colors.includes(addColorValue)) {
            updateTheme(theme.id, { colors: [...theme.colors, addColorValue] });
        }
        setAddColorValue(`#ff0000`);
    };

    const handleRemoveColor = (index: number) => {
        if (theme.colors.length <= 1) {
            return;
        }
        const newColors = theme.colors.filter((_, i) => {
            return i !== index;
        });
        updateTheme(theme.id, { colors: newColors });
    };

    const saveName = () => {
        if (editingName.trim()) {
            updateTheme(theme.id, { name: editingName });
        }
        setEditingThemeId(null);
        setEditingName(``);
    };

    return (
        <Box>
            <Box sx={{ display: `flex`, alignItems: `center`, mb: 2 }}>
                {editingThemeId === theme.id ? (
                    <Box sx={{ display: `flex`, gap: 1, flex: 1 }}>
                        <TextField
                            value={editingName}
                            onChange={(e) => {
                                return setEditingName(e.target.value);
                            }}
                            size="small"
                            sx={{ flex: 1 }}
                        />
                        <Button size="small" onClick={saveName}>
                            Save
                        </Button>
                        <Button
                            size="small"
                            onClick={() => {
                                setEditingThemeId(null);
                                setEditingName(``);
                            }}
                        >
                            Cancel
                        </Button>
                    </Box>
                ) : (
                    <>
                        <Typography
                            variant="h6"
                            sx={{ flex: 1, cursor: `pointer` }}
                            onClick={() => {
                                setEditingThemeId(theme.id);
                                setEditingName(theme.name);
                            }}
                        >
                            {theme.name}
                        </Typography>
                        <Button size="small" color="error" onClick={() => {
                            return removeTheme(theme.id);
                        }}>
                            Delete Theme
                        </Button>
                    </>
                )}
            </Box>

            <Typography variant="subtitle2" gutterBottom>
                Colors ({theme.colors.length})
            </Typography>
            <Box sx={{ display: `flex`, flexWrap: `wrap`, gap: 1, mb: 2 }}>
                {theme.colors.map((color, idx) => {
                    return (
                        <Box
                            key={idx}
                            sx={{
                                display: `flex`,
                                alignItems: `center`,
                                p: 1,
                                border: `1px solid #ddd`,
                                borderRadius: 1,
                            }}
                        >
                            <Box
                                sx={{
                                    width: 32,
                                    height: 32,
                                    backgroundColor: color,
                                    border: `1px solid #ccc`,
                                    borderRadius: 1,
                                    mr: 1,
                                }}
                            />
                            <Typography variant="body2" sx={{ mr: 1, minWidth: 80 }}>
                                {color}
                            </Typography>
                            <IconButton
                                size="small"
                                onClick={() => {
                                    return handleRemoveColor(idx);
                                }}
                                disabled={theme.colors.length <= 1}
                                color="error"
                            >
                                <DeleteIcon fontSize="small" />
                            </IconButton>
                        </Box>
                    );
                })}
            </Box>

            <Box sx={{ display: `flex`, gap: 1, alignItems: `center` }}>
                <TextField
                    label="Add Color"
                    type="color"
                    value={addColorValue}
                    onChange={(e) => {
                        return setAddColorValue(e.target.value);
                    }}
                    size="small"
                    sx={{ width: 100 }}
                />
                <Button size="small" variant="outlined" onClick={handleAddColor}>
                    Add Color
                </Button>
            </Box>
        </Box>
    );
}
