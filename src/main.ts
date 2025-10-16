import path from 'node:path';

import { app, BrowserWindow } from 'electron';
import started from 'electron-squirrel-startup';

// Disable hardware acceleration to prevent GPU process errors
app.disableHardwareAcceleration();

// app.commandLine.appendSwitch( 'disable-gpu' );
// app.commandLine.appendSwitch( 'disable-gpu-compositing' );
// app.commandLine.appendSwitch( 'use-angle', 'disabled' );
// app.commandLine.appendSwitch( 'disable-d3d11' );
// app.commandLine.appendSwitch( 'disable-direct-composition' );
// app.commandLine.appendSwitch( 'in-process-gpu' );
// app.commandLine.appendSwitch( 'disable-webgl' );
// app.commandLine.appendSwitch( 'disable-webgl2' );
// app.commandLine.appendSwitch( 'use-gl', 'swiftshader' );
// app.commandLine.appendSwitch( 'disable-gpu-sandbox' );
// app.commandLine.appendSwitch( 'no-sandbox' );

if (started) {
    app.quit();
}

const createWindow = () => {
    const mainWindow = new BrowserWindow({
        width: 800,
        height: 600,
        backgroundColor: `#000000`,
        webPreferences: {
            preload: path.join(__dirname, `preload.js`),
            experimentalFeatures: false,
        },
    });

    // and load the index.html of the app.
    if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
        mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
    } else {
        mainWindow.loadFile(path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`));
    }

    mainWindow.webContents.openDevTools();
};

app.on(`ready`, createWindow);

app.on(`window-all-closed`, () => {
    if (process.platform !== `darwin`) {
        app.quit();
    }
});

app.on(`activate`, () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
    }
});
