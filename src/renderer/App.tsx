// src/renderer/App.tsx
import React from 'react';
import { useDevice } from './hooks/useDevice';
import ConnectionStatus from './components/ConnectionStatus';
import KeyboardLayout from './components/KeyboardLayout';

export default function App() {
  const { status, deviceInfo, keyMappings, setKeyMapping, currentLayer, setCurrentLayer, error } = useDevice();

  return (
    <div className="app">
      <header className="app-header">
        <h1>Homemade Stream Deck</h1>
        <ConnectionStatus status={status} deviceInfo={deviceInfo} />
      </header>

      {error && (
        <div className="error-banner">
          {error}
        </div>
      )}

      <main className="app-main">
        {status === 'connected' && keyMappings ? (
          <>
            <div className="layer-selector">
              <label htmlFor="layer-select">Layer: </label>
              <select
                id="layer-select"
                value={currentLayer}
                onChange={(e) => setCurrentLayer(Number(e.target.value))}
              >
                {Array.from({ length: deviceInfo?.layerCount ?? 1 }, (_, i) => (
                  <option key={i} value={i}>Layer {i}</option>
                ))}
              </select>
            </div>
            <KeyboardLayout
              mappings={keyMappings}
              onKeyUpdate={(keyIndex, mapping) => setKeyMapping(currentLayer, keyIndex, mapping)}
            />
          </>
        ) : (
          <div className="connect-prompt">
            <p>Plug in your SDTech keyboard to get started.</p>
            <p className="hint">Make sure it is connected via USB.</p>
          </div>
        )}
      </main>
    </div>
  );
}
