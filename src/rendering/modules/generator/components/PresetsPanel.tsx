import React from 'react';
import {
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Typography,
    Stack,
    Box,
    Button,
    Divider,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

type Props = {
    applyPreset: (id: string) => void;
};

export default function PresetsPanel({ applyPreset }: Props) {
    return (
        <Accordion disableGutters>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="subtitle2">Pipeline Examples & Presets</Typography>
            </AccordionSummary>
            <AccordionDetails>
                <Stack spacing={1}>
                    <Typography variant="caption" color="text.secondary">
                        Choose a preset to quickly configure common generation scenarios. Applying a preset
                        replaces current stored steps.
                    </Typography>
                    <Stack spacing={1}>
                        <Box sx={{ display: `flex`, gap: 1, alignItems: `center`, flexWrap: `wrap` }}>
                            <Button size="small" variant="outlined" onClick={() => {
                                return applyPreset(`basic`);
                            }}>
                                Basic Random
                            </Button>
                            <Typography variant="caption" sx={{ flexGrow: 1 }}>
                                Empty pipeline: pure random distribution.
                            </Typography>
                        </Box>
                        <Box sx={{ display: `flex`, gap: 1, alignItems: `center`, flexWrap: `wrap` }}>
                            <Button size="small" variant="outlined" onClick={() => {
                                return applyPreset(`heatmap`);
                            }}>
                                Heatmap Based
                            </Button>
                            <Typography variant="caption" sx={{ flexGrow: 1 }}>
                                Center‑biased point density via heatmap.
                            </Typography>
                        </Box>
                        <Box sx={{ display: `flex`, gap: 1, alignItems: `center`, flexWrap: `wrap` }}>
                            <Button size="small" variant="outlined" onClick={() => {
                                return applyPreset(`polygon`);
                            }}>
                                Polygon Influenced
                            </Button>
                            <Typography variant="caption" sx={{ flexGrow: 1 }}>
                                Concentrate points inside a polygon region.
                            </Typography>
                        </Box>
                        <Box sx={{ display: `flex`, gap: 1, alignItems: `center`, flexWrap: `wrap` }}>
                            <Button size="small" variant="outlined" onClick={() => {
                                return applyPreset(`complex`);
                            }}>
                                Complex Pipeline
                            </Button>
                            <Typography variant="caption" sx={{ flexGrow: 1 }}>
                                Heatmap + jitter + function coloring + metadata.
                            </Typography>
                        </Box>
                        <Divider flexItem />
                    </Stack>
                </Stack>
            </AccordionDetails>
        </Accordion>
    );
}
