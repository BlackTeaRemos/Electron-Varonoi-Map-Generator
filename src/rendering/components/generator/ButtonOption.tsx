import React from 'react';
import { Button, Stack, Typography } from '@mui/material';

export interface ButtonOptionProps {
    label: string;
    description?: string;
    disabled?: boolean;
    selected?: boolean;
    onClick?: () => void;
}

/**
 * Simple call-to-action tile used to represent generator step choices.
 *
 * Arguments:
 * - label (string): primary text shown on the button; example: 'Random Generator'.
 * - description (string | undefined): optional subtext; example: 'Generates uniform points'.
 * - disabled (boolean | undefined): disables interaction when true; example: true.
 * - selected (boolean | undefined): toggles contained style; example: true.
 * - onClick (Function | undefined): callback when clicked; example: `() => handleSelect()`.
 *
 * @returns {JSX.Element} Button styled card with label and optional description. Example: `<ButtonOption label="Heatmap" selected onClick={...} />`.
 * @example
 * ```tsx
 * <ButtonOption label="Preset" description="Load preset" onClick={onPreset} />
 * ```
 */
export default function ButtonOption({
    label,
    description,
    disabled = false,
    selected = false,
    onClick,
}: ButtonOptionProps) {
    return (
        <Button
            variant={selected ? `contained` : `outlined`}
            color={selected ? `primary` : `inherit`}
            disabled={disabled}
            onClick={onClick}
            sx={{ justifyContent: `flex-start`, textAlign: `left`, p: 2, width: `100%` }}
        >
            <Stack spacing={0.5} alignItems="flex-start">
                <Typography variant="subtitle1">{label}</Typography>
                {description && (
                    <Typography variant="body2" color="text.secondary">
                        {description}
                    </Typography>
                )}
            </Stack>
        </Button>
    );
}
