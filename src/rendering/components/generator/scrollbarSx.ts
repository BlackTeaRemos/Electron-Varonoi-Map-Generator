// Shared scrollbar styling using Material UI theme tokens
import { alpha } from '@mui/material';

/**
 * Returns an sx fragment that styles native scrollbars to match the Material theme.
 * Use by spreading into a component's sx prop. Example:
 * <Box sx={{ overflowY: 'auto', ...getScrollbarSx(theme) }} />
 */
export function getScrollbarSx(theme: any) {
    const isDark = theme?.palette?.mode === `dark`;
    const thumbColor = isDark
        ? alpha(theme.palette.grey?.[700] ?? `#ffffff`, 0.22)
        : alpha(theme.palette.grey?.[700] ?? `#000000`, 0.22);
    const thumbHover = isDark
        ? alpha(theme.palette.grey?.[700] ?? `#ffffff`, 0.34)
        : alpha(theme.palette.grey?.[700] ?? `#000000`, 0.34);

    return {
    // Firefox
        scrollbarWidth: `thin`,
        scrollbarColor: `${thumbColor} transparent`,

        // Webkit based browsers (Chrome, Edge, Safari)
        '&::-webkit-scrollbar': {
            width: 8,
            height: 8,
        },
        '&::-webkit-scrollbar-track': {
            background: `transparent`,
        },
        '&::-webkit-scrollbar-thumb': {
            background: thumbColor,
            borderRadius: 8,
            border: `2px solid transparent`,
            backgroundClip: `content-box`,
        },
        '&:hover::-webkit-scrollbar-thumb': {
            background: thumbHover,
        },
    };
}
