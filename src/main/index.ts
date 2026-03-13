// src/main/index.ts — Electron main process entry point

import { app, BrowserWindow } from 'electron';
import path from 'path';
import { DeviceManager } from './device-manager';
import { registerIpcHandlers } from './ipc-handlers';

let mainWindow: BrowserWindow | null = null;
let deviceManager: DeviceManager | null = null;

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 600,
    minWidth: 700,
    minHeight: 500,
    title: 'Homemade Stream Deck',
    webPreferences: {
      // The preload script is the ONLY bridge between renderer and main process.
      preload: path.join(__dirname, 'preload.js'),

      // These settings lock down the renderer for security:
      nodeIntegration: false,     // renderer cannot use require() or Node APIs
      contextIsolation: true,     // renderer runs in its own JavaScript world
      sandbox: true,              // extra OS-level isolation
    },
  });

  // In development, load from Vite dev server (hot reload).
  // In production, load the built HTML file from disk.
  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../../renderer/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  // Start the device manager — it begins polling USB for the keyboard
  deviceManager = new DeviceManager();
  deviceManager.startPolling();

  // Forward device events to the renderer window so the UI updates
  deviceManager.on('deviceConnected', (info) => {
    mainWindow?.webContents.send('device:connected', info);
  });

  deviceManager.on('deviceDisconnected', () => {
    mainWindow?.webContents.send('device:disconnected');
  });

  // Register IPC handlers so the renderer can send commands
  registerIpcHandlers(deviceManager);

  createWindow();
});

// Quit when all windows are closed
app.on('window-all-closed', () => {
  deviceManager?.destroy();
  app.quit();
});
