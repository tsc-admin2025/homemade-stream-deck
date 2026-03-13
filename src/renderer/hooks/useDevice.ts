// src/renderer/hooks/useDevice.ts

import { useState, useEffect, useCallback } from 'react';
import type { ConnectionStatus, DeviceInfo, KeyMapping } from '@shared/types';

/**
 * Type definition for the API exposed by the preload script.
 * This tells TypeScript what functions are available on window.electronAPI.
 */
interface ElectronAPI {
  getDeviceInfo: () => Promise<DeviceInfo>;
  getKeyMappings: (layer: number) => Promise<KeyMapping[]>;
  setKeyMapping: (layer: number, keyIndex: number, mapping: KeyMapping) => Promise<void>;
  onDeviceConnected: (callback: (info: DeviceInfo) => void) => () => void;
  onDeviceDisconnected: (callback: () => void) => () => void;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

/**
 * React hook that manages all device state and communication.
 *
 * A "hook" in React is a function that lets a component use state
 * and side effects. This hook is the single point of contact between
 * the UI and the main process — no component talks to IPC directly.
 *
 * Usage in a component:
 *   const { status, deviceInfo, keyMappings, setKeyMapping } = useDevice();
 */
export function useDevice() {
  const [status, setStatus] = useState<ConnectionStatus>('disconnected');
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo | null>(null);
  const [keyMappings, setKeyMappings] = useState<KeyMapping[] | null>(null);
  const [currentLayer, setCurrentLayer] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Load key mappings from the device for a given layer
  async function loadKeyMappings(layer: number): Promise<void> {
    try {
      const mappings = await window.electronAPI.getKeyMappings(layer);
      setKeyMappings(mappings);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load key mappings';
      setError(message);
    }
  }

  // Listen for device connect/disconnect events from the main process
  useEffect(() => {
    const unsubConnect = window.electronAPI.onDeviceConnected((info) => {
      setStatus('connected');
      setDeviceInfo(info);
      setError(null);
      // Automatically load key mappings for layer 0 when device connects
      loadKeyMappings(0);
    });

    const unsubDisconnect = window.electronAPI.onDeviceDisconnected(() => {
      setStatus('disconnected');
      setDeviceInfo(null);
      setKeyMappings(null);
      setCurrentLayer(0);
    });

    // Clean up listeners when the component unmounts.
    // Without this, old listeners would pile up and cause memory leaks.
    return () => {
      unsubConnect();
      unsubDisconnect();
    };
  }, []);

  // Reload key mappings when the user switches layers
  useEffect(() => {
    if (status === 'connected') {
      loadKeyMappings(currentLayer);
    }
  }, [currentLayer, status]);

  /** Update a single key's mapping on the device */
  const updateKeyMapping = useCallback(async (
    layer: number,
    keyIndex: number,
    mapping: KeyMapping,
  ): Promise<void> => {
    try {
      await window.electronAPI.setKeyMapping(layer, keyIndex, mapping);
      // Update local state immediately so the UI reflects the change
      // without waiting for a re-read from the device
      setKeyMappings(prev => {
        if (!prev) return prev;
        const updated = [...prev];
        updated[keyIndex] = mapping;
        return updated;
      });
      setError(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update key';
      setError(message);
    }
  }, []);

  return {
    status,
    deviceInfo,
    keyMappings,
    currentLayer,
    setCurrentLayer,
    setKeyMapping: updateKeyMapping,
    error,
  };
}
