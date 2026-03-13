// src/shared/types.ts

// --- Device State ---

/** Represents the current connection status of the keyboard */
export type ConnectionStatus = 'disconnected' | 'searching' | 'connected';

/** Information about the connected keyboard, read when it first connects */
export interface DeviceInfo {
  version: number;
  productId: number;
  firmwareVersion: number;
  profileCount: number;
  currentProfile: number;
  layerCount: number;
  currentLayer: number;
  serialNumber: string;
}

// --- Key Mapping ---

/**
 * What "kind" of key this is.
 * - standard (32): a regular key like A, Enter, F5, or a shortcut like Ctrl+C
 * - macro (96): triggers a recorded sequence of keypresses
 * - layer (16): switches to a different layer of key mappings (like Fn on a laptop)
 * - connection (112): toggles connection mode (USB/Bluetooth)
 */
export type KeyType = 'standard' | 'macro' | 'layer' | 'connection';

/** Maps our readable key type names to the byte values the keyboard expects */
export const KEY_TYPE_VALUES: Record<KeyType, number> = {
  standard: 32,
  macro: 96,
  layer: 16,
  connection: 112,
};

/** Maps byte values back to readable names */
export const KEY_TYPE_NAMES: Record<number, KeyType> = {
  32: 'standard',
  96: 'macro',
  16: 'layer',
  112: 'connection',
};

/**
 * Modifier keys that can be held while pressing another key.
 * These are bit flags — you can combine them.
 * For example, Ctrl+Shift = 0x01 | 0x02 = 0x03
 */
export const MODIFIER_FLAGS = {
  LCTRL: 0x01,
  LSHIFT: 0x02,
  LALT: 0x04,
  LWIN: 0x08,
  RCTRL: 0x10,
  RSHIFT: 0x20,
  RALT: 0x40,
  RWIN: 0x80,
} as const;

/** The 4-byte data that defines what a single key does */
export interface KeyMapping {
  type: KeyType;
  typeValue: number;    // raw byte (32, 96, 16, or 112)
  modifiers: number;    // bitmask of modifier keys (Ctrl=0x01, Shift=0x02, etc.)
  keycode: number;      // HID keycode (A=4, B=5, ..., Enter=40)
  extra: number;        // additional parameter (macro slot number, layer number, etc.)
}

// --- IPC Messages (main ↔ renderer communication) ---

/** Messages the renderer can send to the main process */
export type RendererToMainMessage =
  | { type: 'getDeviceInfo' }
  | { type: 'getKeyMappings'; layer: number }
  | { type: 'setKeyMapping'; layer: number; keyIndex: number; mapping: KeyMapping }
  | { type: 'setAllKeyMappings'; layer: number; mappings: KeyMapping[] };

/** Messages the main process can send to the renderer */
export type MainToRendererMessage =
  | { type: 'deviceConnected'; info: DeviceInfo }
  | { type: 'deviceDisconnected' }
  | { type: 'keyMappings'; layer: number; mappings: KeyMapping[] }
  | { type: 'keyMappingUpdated'; layer: number; keyIndex: number; mapping: KeyMapping }
  | { type: 'error'; message: string };

/** The total number of keys on our keyboard */
export const KEY_COUNT = 6;
