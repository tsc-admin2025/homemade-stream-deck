// src/main/protocol.ts

import { DeviceInfo, KeyMapping, KEY_TYPE_NAMES, KeyType } from '../shared/types';

/** Every HID packet is exactly 64 bytes */
export const PACKET_SIZE = 64;

/** Mode byte for normal keyboard commands */
export const MODE_NORMAL = 6;

/** Maximum data bytes per chunked transfer */
const CHUNK_SIZE = 56;

// --- Helper Functions ---

/** Create a zero-filled 64-byte packet */
function createPacket(): Uint8Array {
  return new Uint8Array(PACKET_SIZE).fill(0);
}

/**
 * Encode a number as two bytes in little-endian format.
 * Little-endian means the low byte comes first.
 * Example: 259 (0x0103) → [0x03, 0x01]
 */
function toLittleEndian16(value: number): [number, number] {
  return [value & 0xFF, (value >> 8) & 0xFF];
}

/**
 * Decode two little-endian bytes back into a number.
 * Example: [0x03, 0x01] → 259
 */
function fromLittleEndian16(low: number, high: number): number {
  return (high << 8) | low;
}

// --- Packet Builders ---

/** Build a "get device config" command packet */
export function buildGetConfigPacket(): Uint8Array {
  const packet = createPacket();
  packet[0] = MODE_NORMAL;
  packet[1] = 5; // command: get config
  return packet;
}

/** Build a "get key mappings" command for a specific layer and byte offset */
export function buildGetKeyMappingsPacket(offset: number, layer: number): Uint8Array {
  const packet = createPacket();
  packet[0] = MODE_NORMAL;
  packet[1] = 8;  // command: get key info (per-layer)
  packet[2] = 58; // sub-length
  const [lo, hi] = toLittleEndian16(offset * CHUNK_SIZE);
  packet[3] = lo;
  packet[4] = hi;
  packet[6] = layer;
  return packet;
}

/** Build a "set single key" command packet */
export function buildSetSingleKeyPacket(
  layer: number,
  keyIndex: number,
  mapping: KeyMapping,
): Uint8Array {
  const packet = createPacket();
  packet[0] = MODE_NORMAL;
  packet[1] = 16; // command: set single key
  packet[2] = 7;  // sub-length
  const byteOffset = keyIndex * 4;
  const [lo, hi] = toLittleEndian16(byteOffset);
  packet[3] = lo;
  packet[4] = hi;
  packet[6] = layer;
  packet[8] = mapping.typeValue;
  packet[9] = mapping.modifiers;
  packet[10] = mapping.keycode;
  packet[11] = mapping.extra;
  return packet;
}

// --- Response Parsers ---

/** Parse the device config response into a DeviceInfo object */
export function parseConfigResponse(data: Uint8Array): DeviceInfo {
  // Response data starts at byte offset 5
  const version = fromLittleEndian16(data[5], data[6]);
  const productId = fromLittleEndian16(data[7], data[8]);
  const firmwareVersion = fromLittleEndian16(data[9], data[10]);
  const profileCount = data[15];
  const currentProfile = data[16];
  const layerCount = data[17];
  const currentLayer = data[18];

  // Serial number is a string from bytes 26-47 (if present)
  let serialNumber = '';
  if (data.length >= 45) {
    const serialBytes = data.slice(26, 47);
    serialNumber = String.fromCharCode(...serialBytes).replace(/\0/g, '');
  }

  return {
    version,
    productId,
    firmwareVersion,
    profileCount,
    currentProfile,
    layerCount,
    currentLayer,
    serialNumber,
  };
}

/** Parse key mapping data from a response into KeyMapping objects */
export function parseKeyMappingsResponse(
  data: Uint8Array,
  keyCount: number,
): KeyMapping[] {
  const mappings: KeyMapping[] = [];
  const DATA_OFFSET = 8; // key data starts at byte 8

  for (let i = 0; i < keyCount; i++) {
    const base = DATA_OFFSET + i * 4;
    const typeValue = data[base];
    const type: KeyType = KEY_TYPE_NAMES[typeValue] ?? 'standard';

    mappings.push({
      type,
      typeValue,
      modifiers: data[base + 1],
      keycode: data[base + 2],
      extra: data[base + 3],
    });
  }

  return mappings;
}
