import React from 'react';
import { CssBaseline, ThemeProvider, createTheme, Box } from '@mui/material';

import MapView from './components/MapView.js';
import GeneratorView from './components/generator/GeneratorView.js';
import SelectionView from './components/selection/SelectionView.js';
import { VoronoiProvider } from './store/VoronoiContext.js';

const theme = createTheme({
    palette: {
        mode: `dark`,
    },
});

/**
 * Hosts the entire rendering application shell including generator, map, and selection panes.
 *
 * Arguments: none. Component maintains local stage state.
 *
 * @returns {JSX.Element} Root layout combining provider, generator panel, map view, and selection view. Example: `<App />` mounts the full experience.
 * @example
 * ```tsx
 * <App />
 * ```
 */
export default function App() {
    const [stage, setStage] = React.useState<number>(0);
    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <VoronoiProvider>
                <Box sx={{ display: `flex`, height: `100vh`, width: `100vw`, overflow: `hidden` }}>
                    <Box sx={{ flex: `0 0 auto`, borderRight: 1, borderColor: `divider` }}>
                        <GeneratorView stage={stage} setStage={setStage} />
                    </Box>
                    <Box sx={{ flex: 1, display: `flex`, flexDirection: `column`, minWidth: 0 }}>
                        <Box sx={{ flex: 1, minHeight: 0 }}>
                            <MapView />
                        </Box>
                        <Box sx={{ flex: `0 0 auto`, borderTop: 1, borderColor: `divider`, height: 240 }}>
                            <SelectionView />
                        </Box>
                    </Box>
                </Box>
            </VoronoiProvider>
        </ThemeProvider>
    );
}
