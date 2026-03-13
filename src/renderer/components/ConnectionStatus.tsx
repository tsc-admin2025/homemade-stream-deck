// src/renderer/components/ConnectionStatus.tsx
import React from 'react';
import type { ConnectionStatus as ConnectionStatusType, DeviceInfo } from '@shared/types';

interface Props {
  status: ConnectionStatusType;
  deviceInfo: DeviceInfo | null;
}

export default function ConnectionStatus({ status, deviceInfo }: Props) {
  const statusColors: Record<ConnectionStatusType, string> = {
    connected: '#4ade80',    // green
    disconnected: '#f87171', // red
    searching: '#fbbf24',    // yellow
  };

  return (
    <div className="connection-status">
      <span
        className="status-dot"
        style={{ backgroundColor: statusColors[status] }}
      />
      <span className="status-text">
        {status === 'connected' && deviceInfo
          ? `Connected — FW v${deviceInfo.firmwareVersion}`
          : status === 'searching'
            ? 'Searching...'
            : 'Disconnected'}
      </span>
    </div>
  );
}
