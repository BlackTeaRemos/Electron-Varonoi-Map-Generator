import React from 'react';
import { Stack, Button, Typography } from '@mui/material';

/**
 * Helps users load an image and wire its pixels into the color-from-image modifier.
 *
 * Arguments:
 * - localParams (any): modifier parameters possibly containing cached image data; example: `{ image: { width: 128, height: 128 } }`.
 * - setLocalParams (Function): parameter updater merging new image payloads; example: `(next) => setLocalParams(next)`.
 *
 * @returns {JSX.Element} File picker UI that samples an image and stores RGBA data for the modifier. Example: `<ColorFromImageModifier localParams={params} setLocalParams={setParams} />`.
 * @example
 * ```tsx
 * <ColorFromImageModifier localParams={params} setLocalParams={setParams} />
 * ```
 */
const ColorFromImageModifier: React.FC<{
    localParams: any;
    setLocalParams: (params: any) => void;
}> = ({ localParams, setLocalParams }) => {
    return (
        <Stack spacing={1}>
            <Typography variant="body2" color="textSecondary">
                Load an image to sample colors from. The image will be used to color cells based on their
                position relative to the image dimensions.
            </Typography>
            <Button component="label" variant="outlined" size="small">
                Load Image
                <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => {
                        const file = e.target.files?.[0];

                        if (!file) {
                            return;
                        }
                        const reader = new FileReader();
                        reader.onload = (ev: any) => {
                            const img = new Image();
                            img.onload = () => {
                                const canvas = document.createElement(`canvas`);
                                canvas.width = img.width;
                                canvas.height = img.height;
                                const ctx = canvas.getContext(`2d`);

                                if (!ctx) {
                                    return;
                                }
                                ctx.drawImage(img, 0, 0);
                                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                                setLocalParams({
                                    ...localParams,
                                    image: {
                                        width: imageData.width,
                                        height: imageData.height,
                                        data: imageData.data,
                                    },
                                });
                            };
                            img.src = ev.target.result as string;
                        };
                        reader.readAsDataURL(file);
                    }}
                />
            </Button>
            {localParams.image && (
                <Typography variant="caption">
                    Loaded image: {localParams.image.width}x{localParams.image.height} pixels. Colors will be
                    sampled from this image.
                </Typography>
            )}
        </Stack>
    );
};

export default ColorFromImageModifier;
