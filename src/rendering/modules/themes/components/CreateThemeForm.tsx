import React from 'react';
import { Box, Typography, TextField, Button } from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';

interface CreateThemeFormProps {
    onCreate(name: string, color: string): void;
}

/**
 * Provides inputs for creating a theme with an initial color swatch.
 *
 * Arguments:
 * - props (CreateThemeFormProps): callbacks for creation; example: `{ onCreate: fn }`.
 *
 * @returns {JSX.Element} Form block used to add themes; example: `<CreateThemeForm onCreate={fn} />`.
 * @example
 * ```tsx
 * <CreateThemeForm onCreate={(name, color) => addTheme(name, [color])} />
 * ```
 */
export function CreateThemeForm({ onCreate }: CreateThemeFormProps) {
    const [name, setName] = React.useState(``); // theme name input
    const [color, setColor] = React.useState(`#ff0000`); // first swatch color

    /**
   * Submits a new theme when inputs are valid.
   *
   * Arguments: none. Relies on local state values.
   *
   * @returns {void} Triggers creation and resets inputs. Example: `handleSubmit()`.
   */
    const handleSubmit = () => {
        if (!name.trim()) {
            return;
        }
        onCreate(name.trim(), color);
        setName(``);
        setColor(`#ff0000`);
    };

    return (
        <Box sx={{ mt: 3, mb: 3 }}>
            <Typography variant="subtitle1" gutterBottom>
                Create New Theme
            </Typography>
            <Box sx={{ display: `flex`, gap: 1, mb: 1 }}>
                <TextField
                    label="Theme Name"
                    value={name}
                    onChange={(event) => {
                        return setName(event.target.value);
                    }}
                    size="small"
                    sx={{ flex: 1 }}
                />
                <TextField
                    label="Initial Color"
                    type="color"
                    value={color}
                    onChange={(event) => {
                        return setColor(event.target.value);
                    }}
                    size="small"
                    sx={{ width: 80 }}
                />
                <Button
                    variant="contained"
                    onClick={handleSubmit}
                    disabled={!name.trim()}
                    startIcon={<AddIcon />}
                >
                    Add
                </Button>
            </Box>
        </Box>
    );
}
