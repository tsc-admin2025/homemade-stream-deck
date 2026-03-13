// src/main/device-manager.ts

import { EventEmitter } from 'events';
import { findSDTechDevices, HidConnection, HidDeviceInfo } from './hid-service';
import { buildGetConfigPacket, parseConfigResponse } from './protocol';
import { CommandQueue } from './command-queue';
import { ConnectionStatus, DeviceInfo } from '../shared/types';

/**
 * Manages the lifecycle of the keyboard connection.
 *
 * Think of this as the "shift supervisor" — it watches for the keyboard
 * to appear on USB, connects to it, reads its current settings, and
 * notices if it gets unplugged.
 *
 * It uses the EventEmitter pattern, which is like a bulletin board:
 * other parts of the app can "subscribe" to events (like 'deviceConnected')
 * and get notified when they happen, without the device manager needing
 * to know who is listening.
 *
 * Events emitted:
 * - 'deviceConnected' (info: DeviceInfo) — keyboard was found and config read
 * - 'deviceDisconnected' — keyboard was unplugged or connection lost
 */
export class DeviceManager extends EventEmitter {
  private status: ConnectionStatus = 'disconnected';
  private connection: HidConnection | null = null;
  private deviceInfo: DeviceInfo | null = null;
  private commandQueue = new CommandQueue();
  private pollTimer: ReturnType<typeof setInterval> | null = null;

  getStatus(): ConnectionStatus {
    return this.status;
  }

  getDeviceInfo(): DeviceInfo | null {
    return this.deviceInfo;
  }

  /** Start polling for the keyboard every 2 seconds */
  startPolling(intervalMs = 2000): void {
    this.stopPolling();
    this.scan(); // scan immediately on start
    this.pollTimer = setInterval(() => this.scan(), intervalMs);
  }

  /** Stop polling */
  stopPolling(): void {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
  }

  /** Scan USB for SDTech keyboards */
  async scan(): Promise<void> {
    const devices = findSDTechDevices();

    if (devices.length > 0 && this.status !== 'connected') {
      await this.connect(devices[0]);
    } else if (devices.length === 0 && this.status === 'connected') {
      this.disconnect();
    }
  }

  /** Connect to a found device */
  private async connect(device: HidDeviceInfo): Promise<void> {
    try {
      this.connection = new HidConnection(device.path);
      this.status = 'connected';

      // Read the device's current configuration
      const configPacket = buildGetConfigPacket();
      const response = await this.connection.sendAndReceive(configPacket);
      this.deviceInfo = parseConfigResponse(response);

      this.emit('deviceConnected', this.deviceInfo);
    } catch (error) {
      this.disconnect();
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.emit('error', new Error(`Failed to connect: ${message}`));
    }
  }

  /** Handle disconnection */
  private disconnect(): void {
    if (this.connection) {
      try {
        this.connection.close();
      } catch {
        // Device may already be physically disconnected — ignore close errors
      }
    }
    this.connection = null;
    this.deviceInfo = null;
    this.status = 'disconnected';
    this.emit('deviceDisconnected');
  }

  /**
   * Send a command to the keyboard and get the response.
   * All commands go through the queue so they execute one at a time.
   */
  async sendCommand(packet: Uint8Array): Promise<Uint8Array> {
    if (!this.connection) {
      throw new Error('No keyboard connected');
    }

    return this.commandQueue.enqueue(async () => {
      return this.connection!.sendAndReceive(packet);
    });
  }

  /** Send a command without waiting for a response */
  async sendCommandNoResponse(packet: Uint8Array): Promise<void> {
    if (!this.connection) {
      throw new Error('No keyboard connected');
    }

    this.commandQueue.enqueue(async () => {
      this.connection!.write(packet);
    });
  }

  /** Clean up when the app is closing */
  destroy(): void {
    this.stopPolling();
    if (this.connection) {
      this.connection.close();
    }
  }
}
