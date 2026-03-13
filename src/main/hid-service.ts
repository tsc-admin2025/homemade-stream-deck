// src/main/hid-service.ts

import HID from 'node-hid';
import { PACKET_SIZE } from './protocol';

/** USB identifiers for SDTech keyboards */
const SDTECH_VENDOR_IDS = [
  0x6D7B, 0x6D7C, 0x6D7D, 0x6D7E, 0x6D7F, 0x6D80, 0x6D81, 0x6D82, 0x6D83,
  0x6D02, 0x6D03, 0x6D04, 0x6D05, 0x6D06,
  0x9A9A, 0x68BD, 0x342D,
  0x0816, 0x0817, 0x0818, 0x0819, 0x08A3,
  0x7DFA, 0x36AE,
];

/**
 * The vendor-defined HID usage page for configuration.
 *
 * USB HID devices can expose multiple "interfaces" — your keyboard exposes
 * one for normal typing (usage page 0x01 = Generic Desktop) and another
 * for custom configuration (usage page 0xFF00 = Vendor Defined).
 * We connect to the vendor-defined one so we can send config commands
 * without interfering with normal keyboard operation.
 */
const CONFIG_USAGE_PAGE = 0xFF00;
const CONFIG_USAGE = 0x02;

export interface HidDeviceInfo {
  vendorId: number;
  productId: number;
  path: string;
  product: string;
}

/**
 * Scan USB for connected SDTech keyboards.
 * Returns only devices that expose the vendor-defined configuration interface —
 * not the normal keyboard typing interface.
 */
export function findSDTechDevices(): HidDeviceInfo[] {
  const allDevices = HID.devices();
  return allDevices
    .filter(d =>
      SDTECH_VENDOR_IDS.includes(d.vendorId) &&
      d.usagePage === CONFIG_USAGE_PAGE &&
      d.usage === CONFIG_USAGE
    )
    .map(d => ({
      vendorId: d.vendorId,
      productId: d.productId,
      path: d.path ?? '',
      product: d.product ?? 'SDTech Keyboard',
    }));
}

/**
 * Open a connection to a specific HID device and provide
 * send/receive methods for 64-byte packets.
 */
export class HidConnection {
  private device: HID.HID;
  private responseHandler: ((data: Buffer) => void) | null = null;

  constructor(devicePath: string) {
    this.device = new HID.HID(devicePath);
    this.device.on('data', (data: Buffer) => {
      if (this.responseHandler) {
        this.responseHandler(data);
        this.responseHandler = null;
      }
    });
  }

  /**
   * Send a 64-byte packet to the keyboard.
   * node-hid expects the HID report ID as the first byte (always 0 for this device),
   * followed by the 64 bytes of packet data.
   */
  write(packet: Uint8Array): void {
    const buffer = Buffer.from([0x00, ...packet]);
    this.device.write([...buffer]);
  }

  /**
   * Send a packet and wait for a response.
   * Returns a Promise that resolves with the response bytes.
   * Times out after 2 seconds if no response comes — this prevents
   * the app from hanging forever if the keyboard doesn't reply.
   */
  sendAndReceive(packet: Uint8Array, timeoutMs = 2000): Promise<Uint8Array> {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.responseHandler = null;
        reject(new Error('Device did not respond within 2 seconds'));
      }, timeoutMs);

      this.responseHandler = (data: Buffer) => {
        clearTimeout(timer);
        resolve(new Uint8Array(data));
      };

      this.write(packet);
    });
  }

  /** Close the USB connection */
  close(): void {
    this.responseHandler = null;
    this.device.close();
  }
}
