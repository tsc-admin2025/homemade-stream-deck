// tests/main/protocol.test.ts
import { describe, it, expect } from 'vitest';
import {
  buildGetConfigPacket,
  parseConfigResponse,
  buildGetKeyMappingsPacket,
  parseKeyMappingsResponse,
  buildSetSingleKeyPacket,
  PACKET_SIZE,
  MODE_NORMAL,
} from '../../src/main/protocol';

describe('protocol', () => {
  describe('packet basics', () => {
    it('all packets are exactly 64 bytes', () => {
      const packet = buildGetConfigPacket();
      expect(packet.length).toBe(PACKET_SIZE);
    });

    it('first byte is always the mode byte', () => {
      const packet = buildGetConfigPacket();
      expect(packet[0]).toBe(MODE_NORMAL); // 6
    });

    it('unused bytes are zero-padded', () => {
      const packet = buildGetConfigPacket();
      // bytes after the command should all be 0
      for (let i = 2; i < PACKET_SIZE; i++) {
        expect(packet[i]).toBe(0);
      }
    });
  });

  describe('buildGetConfigPacket', () => {
    it('builds a valid get-config command', () => {
      const packet = buildGetConfigPacket();
      expect(packet[0]).toBe(6);  // mode = normal
      expect(packet[1]).toBe(5);  // command = get config
    });
  });

  describe('parseConfigResponse', () => {
    it('parses version, productId, firmware, layers from response bytes', () => {
      // Build a fake 64-byte response that mimics what the keyboard sends back
      const response = new Uint8Array(64).fill(0);
      // Response data starts at byte offset 5 (as documented in protocol)
      response[5] = 0x03; response[6] = 0x01;   // version = 0x0103 = 259
      response[7] = 0x10; response[8] = 0x00;   // productId = 16
      response[9] = 0x65; response[10] = 0x00;  // firmware = 101
      response[15] = 2;                          // profileCount
      response[16] = 0;                          // currentProfile
      response[17] = 3;                          // layerCount
      response[18] = 0;                          // currentLayer

      const info = parseConfigResponse(response);
      expect(info.version).toBe(259);
      expect(info.productId).toBe(16);
      expect(info.firmwareVersion).toBe(101);
      expect(info.profileCount).toBe(2);
      expect(info.currentProfile).toBe(0);
      expect(info.layerCount).toBe(3);
      expect(info.currentLayer).toBe(0);
    });
  });

  describe('buildGetKeyMappingsPacket', () => {
    it('builds request for key data at offset 0', () => {
      const packet = buildGetKeyMappingsPacket(0, 0);
      expect(packet[0]).toBe(6);    // mode
      expect(packet[1]).toBe(8);    // command = get key info (per-layer)
      expect(packet[2]).toBe(58);   // sub-length
      expect(packet[3]).toBe(0);    // offset low byte
      expect(packet[4]).toBe(0);    // offset high byte
      expect(packet[6]).toBe(0);    // layer
    });

    it('encodes layer number correctly', () => {
      const packet = buildGetKeyMappingsPacket(0, 2);
      expect(packet[6]).toBe(2);  // layer 2
    });
  });

  describe('parseKeyMappingsResponse', () => {
    it('parses 6 keys from response data', () => {
      // 6 keys × 4 bytes = 24 bytes of key data
      // Key data starts at byte 8 in the response
      const response = new Uint8Array(64).fill(0);
      // Key 0: standard 'A' key (type=32, mod=0, keycode=4, extra=0)
      response[8] = 32; response[9] = 0; response[10] = 4; response[11] = 0;
      // Key 1: Ctrl+C (type=32, mod=0x01, keycode=6, extra=0)
      response[12] = 32; response[13] = 0x01; response[14] = 6; response[15] = 0;
      // Key 2: macro slot 3 (type=96, mod=3, keycode=0, extra=0)
      response[16] = 96; response[17] = 3; response[18] = 0; response[19] = 0;
      // Keys 3-5: empty (all zeros)

      const mappings = parseKeyMappingsResponse(response, 6);
      expect(mappings).toHaveLength(6);
      expect(mappings[0]).toEqual({
        type: 'standard', typeValue: 32, modifiers: 0, keycode: 4, extra: 0,
      });
      expect(mappings[1]).toEqual({
        type: 'standard', typeValue: 32, modifiers: 0x01, keycode: 6, extra: 0,
      });
      expect(mappings[2]).toEqual({
        type: 'macro', typeValue: 96, modifiers: 3, keycode: 0, extra: 0,
      });
    });
  });

  describe('buildSetSingleKeyPacket', () => {
    it('builds a set-single-key command', () => {
      const packet = buildSetSingleKeyPacket(0, 2, {
        type: 'standard',
        typeValue: 32,
        modifiers: 0x01, // Ctrl
        keycode: 6,      // C
        extra: 0,
      });
      expect(packet[0]).toBe(6);    // mode
      expect(packet[1]).toBe(16);   // command = set single key
      expect(packet[2]).toBe(7);    // sub-length
      // offset = keyIndex * 4 = 2 * 4 = 8
      expect(packet[3]).toBe(8);    // offset low
      expect(packet[4]).toBe(0);    // offset high
      expect(packet[6]).toBe(0);    // layer
      expect(packet[8]).toBe(32);   // type = standard
      expect(packet[9]).toBe(0x01); // modifier = Ctrl
      expect(packet[10]).toBe(6);   // keycode = C
      expect(packet[11]).toBe(0);   // extra
    });

    it('handles key index > 13 (offset spans two bytes)', () => {
      const packet = buildSetSingleKeyPacket(1, 14, {
        type: 'standard', typeValue: 32, modifiers: 0, keycode: 4, extra: 0,
      });
      // offset = 14 * 4 = 56 = 0x0038
      expect(packet[3]).toBe(56);   // offset low byte
      expect(packet[4]).toBe(0);    // offset high byte
      expect(packet[6]).toBe(1);    // layer 1
    });
  });
});
