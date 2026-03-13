// src/main/preload.ts

import { contextBridge, ipcRenderer } from 'electron';
import type { KeyMapping } from '../shared/types';

/**
 * The preload script is the secure "mail slot" between the main process
 * and the renderer process.
 *
 * contextBridge.exposeInMainWorld() makes specific functions available
 * to the renderer as window.electronAPI.functionName(). The renderer
 * can ONLY call these functions — it cannot access Node.js, the file
 * system, USB devices, or anything else directly.
 *
 * This is a critical security boundary. If someone found a way to run
 * malicious JavaScript in the renderer (via a bug), they still couldn't
 * access your USB devices or file system — they'd only have access to
 * these specific, validated functions.
 */
contextBridge.exposeInMainWorld('electronAPI', {
  // --- Commands the renderer can send to the main process ---

  /** Request the current device info */
  getDeviceInfo: (): Promise<any> =>
    ipcRenderer.invoke('device:getInfo'),

  /** Request key mappings for a specific layer */
  getKeyMappings: (layer: number): Promise<KeyMapping[]> =>
    ipcRenderer.invoke('device:getKeyMappings', layer),

  /** Update a single key's mapping */
  setKeyMapping: (layer: number, keyIndex: number, mapping: KeyMapping): Promise<void> =>
    ipcRenderer.invoke('device:setKeyMapping', layer, keyIndex, mapping),

  // --- Events the renderer can listen for from the main process ---

  /** Listen for device connected events */
  onDeviceConnected: (callback: (info: any) => void): (() => void) => {
    const handler = (_event: any, info: any) => callback(info);
    ipcRenderer.on('device:connected', handler);
    // Return an "unsubscribe" function so the renderer can stop listening
    // when a component is removed — prevents memory leaks
    return () => ipcRenderer.removeListener('device:connected', handler);
  },

  /** Listen for device disconnected events */
  onDeviceDisconnected: (callback: () => void): (() => void) => {
    const handler = () => callback();
    ipcRenderer.on('device:disconnected', handler);
    return () => ipcRenderer.removeListener('device:disconnected', handler);
  },
});
