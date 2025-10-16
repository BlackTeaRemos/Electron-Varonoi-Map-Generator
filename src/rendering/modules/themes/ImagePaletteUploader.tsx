import React from 'react';
import { Box, Typography, TextField, Button } from '@mui/material';
import { Image as ImageIcon } from '@mui/icons-material';
import { extractColorsFromImageFile as extractColorsFromImage } from '../../../processor/generator/themes/imageUtils.js';

type Props = {
    name: string;
    setName: (n: string) => void;
    isAnalyzing: boolean;
    setIsAnalyzing: (b: boolean) => void;
    onExtracted: (colors: string[]) => void;
};

export default function ImagePaletteUploader({
    name,
    setName,
    isAnalyzing,
    setIsAnalyzing,
    onExtracted,
}: Props) {
    const handleImage = async(e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];

        if (!file) {
            return;
        }

        if (!file.type.startsWith(`image/`)) {
            alert(`Please select a valid image file.`);
            e.target.value = ``;
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            alert(`Image file is too large. Please select an image smaller than 10MB.`);
            e.target.value = ``;
            return;
        }

        if (!name.trim()) {
            alert(`Please enter a theme name before uploading an image.`);
            return;
        }

        setIsAnalyzing(true);

        try {
            const colors = await extractColorsFromImage(file);
            onExtracted(colors);
        } catch(err) {
            alert(`Failed to analyze image. See console for details.`);
            console.error(err);
        } finally {
            setIsAnalyzing(false);
            e.target.value = ``;
        }
    };

    return (
        <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" gutterBottom>
                Create Theme from Image
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Upload an image to automatically extract and create a color palette theme.
            </Typography>
            <Box sx={{ display: `flex`, gap: 1, mb: 1 }}>
                <TextField
                    label="Theme Name"
                    value={name}
                    onChange={(e) => {
                        return setName(e.target.value);
                    }}
                    size="small"
                    sx={{ flex: 1 }}
                    placeholder="Image Theme"
                />
                <Button
                    variant="outlined"
                    component="label"
                    startIcon={<ImageIcon />}
                    disabled={isAnalyzing}
                >
                    {isAnalyzing ? `Analyzing...` : `Upload Image`}
                    <input type="file" accept="image/*" hidden onChange={handleImage} />
                </Button>
            </Box>
            <Typography variant="caption" color="text.secondary">
                Supports JPG, PNG, GIF, and other common image formats.
            </Typography>
        </Box>
    );
}
