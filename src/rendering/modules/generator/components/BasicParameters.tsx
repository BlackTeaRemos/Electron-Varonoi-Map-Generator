import React from 'react';
import { Box, TextField, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import type { GeneratorParams } from '../../../../processor/generator/voronoi.js';

type Props = {
    params: GeneratorParams;
    setParams: (patch: Partial<GeneratorParams>) => void;
};

const defaults = { width: 2048, height: 2048, points: 500, relaxations: 1, seed: `-1` };

export default function BasicParameters({ params, setParams }: Props) {
    const [seedInput, setSeedInput] = React.useState<string>(``);
    const [widthInput, setWidthInput] = React.useState<string>(``);
    const [heightInput, setHeightInput] = React.useState<string>(``);
    const [pointsInput, setPointsInput] = React.useState<string>(``);
    const [relaxInput, setRelaxInput] = React.useState<string>(``);
    const [generatorType, setGeneratorType] = React.useState<`random` | `uniformGrid`>(
        (params.generatorType as `random` | `uniformGrid`) ?? `random`,
    );
    const [colsInput, setColsInput] = React.useState<string>(`20`);
    const [rowsInput, setRowsInput] = React.useState<string>(`20`);

    React.useEffect(() => {
        setSeedInput(String(params.seed ?? ``));
        setWidthInput(String(params.width));
        setHeightInput(String(params.height));
        setPointsInput(String(params.points));
        setRelaxInput(String(params.relaxations ?? 0));
        setGeneratorType((params.generatorType as `random` | `uniformGrid`) ?? `random`);
        setColsInput(String(params.cols ?? 20));
        setRowsInput(String(params.rows ?? 20));
    }, [params]);

    const applySeed = () => {
        const v = seedInput.trim();

        if (v === ``) {
            setParams({ seed: defaults.seed });
            setSeedInput(String(defaults.seed));
            return;
        }
        const n = Number(v);
        setParams({ seed: isNaN(n) ? v : n });
    };

    const applyNum = (key: keyof GeneratorParams, value: string, defaultValue: number) => {
        const v = value.trim();

        if (v === ``) {
            setParams({ [key]: defaultValue } as Partial<GeneratorParams>);

            if (key === `width`) {
                setWidthInput(String(defaultValue));
            }

            if (key === `height`) {
                setHeightInput(String(defaultValue));
            }

            if (key === `points`) {
                setPointsInput(String(defaultValue));
            }

            if (key === `relaxations`) {
                setRelaxInput(String(defaultValue));
            }

            if (key === `cols`) {
                setColsInput(String(defaultValue));
            }

            if (key === `rows`) {
                setRowsInput(String(defaultValue));
            }

            return;
        }
        const n = Number(v);

        if (!isNaN(n)) {
            setParams({ [key]: n } as Partial<GeneratorParams>);
        }
    };

    return (
        <Box>
            <TextField
                label="Seed (-1=random)"
                size="small"
                value={seedInput}
                onChange={(e) => {
                    return setSeedInput(e.target.value);
                }}
                onKeyDown={(e) => {
                    if (e.key === `Enter`) {
                        applySeed();
                    }
                }}
                placeholder="-1"
                helperText="Auto-apply, press Enter to generate"
                sx={{ mr: 1, mb: 1 }}
            />
            <TextField
                label="Width"
                size="small"
                type="number"
                value={widthInput}
                onChange={(e) => {
                    setWidthInput(e.target.value);
                    applyNum(`width`, e.target.value, defaults.width);
                }}
                onKeyDown={(e) => {
                    if (e.key === `Enter`) {
                        applyNum(`width`, widthInput, defaults.width);
                    }
                }}
                helperText="Auto-apply, press Enter to generate"
                sx={{ mr: 1, mb: 1 }}
            />
            <TextField
                label="Height"
                size="small"
                type="number"
                value={heightInput}
                onChange={(e) => {
                    setHeightInput(e.target.value);
                    applyNum(`height`, e.target.value, defaults.height);
                }}
                onKeyDown={(e) => {
                    if (e.key === `Enter`) {
                        applyNum(`height`, heightInput, defaults.height);
                    }
                }}
                helperText="Auto-apply, press Enter to generate"
                sx={{ mr: 1, mb: 1 }}
            />
            {generatorType === `random` && (
                <TextField
                    label="Points"
                    size="small"
                    type="number"
                    value={pointsInput}
                    onChange={(e) => {
                        setPointsInput(e.target.value);
                        applyNum(`points`, e.target.value, defaults.points);
                    }}
                    onKeyDown={(e) => {
                        if (e.key === `Enter`) {
                            applyNum(`points`, pointsInput, defaults.points);
                        }
                    }}
                    helperText="Auto-apply, press Enter to generate"
                    sx={{ mr: 1, mb: 1 }}
                />
            )}
            <TextField
                label="Relaxations"
                size="small"
                type="number"
                value={relaxInput}
                onChange={(e) => {
                    setRelaxInput(e.target.value);
                    applyNum(`relaxations`, e.target.value, defaults.relaxations);
                }}
                onKeyDown={(e) => {
                    if (e.key === `Enter`) {
                        applyNum(`relaxations`, relaxInput, defaults.relaxations);
                    }
                }}
                helperText="Auto-apply, press Enter to generate"
                sx={{ mr: 1, mb: 1 }}
            />
            <FormControl size="small" sx={{ minWidth: 180, display: `inline-block`, mr: 1 }}>
                <InputLabel id="generator-type-label">Generator Type</InputLabel>
                <Select
                    labelId="generator-type-label"
                    value={generatorType}
                    label="Generator Type"
                    size="small"
                    onChange={(e) => {
                        const newType = e.target.value as `random` | `uniformGrid`;
                        setGeneratorType(newType);
                        setParams({ generatorType: newType });
                    }}
                >
                    <MenuItem value={`random`}>Random Points</MenuItem>
                    <MenuItem value={`uniformGrid`}>Uniform Grid</MenuItem>
                </Select>
            </FormControl>
            {generatorType === `uniformGrid` && (
                <>
                    <TextField
                        label="Grid Columns"
                        size="small"
                        type="number"
                        value={colsInput}
                        onChange={(e) => {
                            setColsInput(e.target.value);
                            applyNum(`cols`, e.target.value, 20);
                        }}
                        onKeyDown={(e) => {
                            if (e.key === `Enter`) {
                                applyNum(`cols`, colsInput, 20);
                            }
                        }}
                        helperText="Auto-apply, press Enter to generate"
                        sx={{ mr: 1, mt: 1 }}
                    />
                    <TextField
                        label="Grid Rows"
                        size="small"
                        type="number"
                        value={rowsInput}
                        onChange={(e) => {
                            setRowsInput(e.target.value);
                            applyNum(`rows`, e.target.value, 20);
                        }}
                        onKeyDown={(e) => {
                            if (e.key === `Enter`) {
                                applyNum(`rows`, rowsInput, 20);
                            }
                        }}
                        helperText="Auto-apply, press Enter to generate"
                        sx={{ mr: 1, mt: 1 }}
                    />
                </>
            )}
        </Box>
    );
}
