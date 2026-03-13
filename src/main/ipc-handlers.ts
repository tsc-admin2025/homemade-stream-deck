// src/main/ipc-handlers.ts

import { ipcMain } from 'electron';
import { DeviceManager } from './device-manager';
import {
  buildGetConfigPacket,
  buildGetKeyMappingsPacket,
  buildSetSingleKeyPacket,
  parseConfigResponse,
  parseKeyMappingsResponse,
} from './protocol';
import { KEY_COUNT, KeyMapping } from '../shared/types';

/**
 * Register all IPC (Inter-Process Communication) handlers.
 *
 * ipcMain.handle() sets up a request/response pattern:
 * 1. The renderer calls window.electronAPI.someFunction()
 * 2. That triggers ipcRenderer.invoke('channel-name')
 * 3. ipcMain.handle('channel-name') runs this handler
 * 4. The return value gets sent back to the renderer
 *
 * This is like a REST API, but between two processes on
 * the same machine instead of over the network.
 */
export function registerIpcHandlers(deviceManager: DeviceManager): void {

  /** Handle "get device info" requests */
  ipcMain.handle('device:getInfo', async () => {
    const info = deviceManager.getDeviceInfo();
    if (!info) {
      throw new Error('No keyboard connected');
    }
    return info;
  });

  /** Handle "get key mappings" requests */
  ipcMain.handle('device:getKeyMappings', async (_event, layer: number) => {
    // Validate the layer number before sending to the device.
    // This is "input validation at the boundary" — we check user input
    // before passing it to the system. A core security practice.
    if (layer < 0 || layer > 10) {
      throw new Error(`Invalid layer number: ${layer}. Must be 0-10.`);
    }

    const packet = buildGetKeyMappingsPacket(0, layer);
    const response = await deviceManager.sendCommand(packet);
    return parseKeyMappingsResponse(response, KEY_COUNT);
  });

  /** Handle "set single key" requests */
  ipcMain.handle(
    'device:setKeyMapping',
    async (_event, layer: number, keyIndex: number, mapping: KeyMapping) => {
      if (keyIndex < 0 || keyIndex >= KEY_COUNT) {
        throw new Error(`Invalid key index: ${keyIndex}. Must be 0-${KEY_COUNT - 1}.`);
      }
      if (layer < 0 || layer > 10) {
        throw new Error(`Invalid layer number: ${layer}. Must be 0-10.`);
      }

      const packet = buildSetSingleKeyPacket(layer, keyIndex, mapping);
      await deviceManager.sendCommand(packet);
    }
  );
}
