// src/renderer/components/KeyboardLayout.tsx
import React, { useState } from 'react';
import type { KeyMapping } from '@shared/types';
import KeyButton from './KeyButton';
import KeyPicker from './KeyPicker';

interface Props {
  mappings: KeyMapping[];
  onKeyUpdate: (keyIndex: number, mapping: KeyMapping) => void;
}

export default function KeyboardLayout({ mappings, onKeyUpdate }: Props) {
  // Track which key the user has clicked on (null = none selected)
  const [selectedKey, setSelectedKey] = useState<number | null>(null);

  function handleKeyClick(index: number): void {
    // Clicking the same key again deselects it
    setSelectedKey(index === selectedKey ? null : index);
  }

  function handleKeySelect(mapping: KeyMapping): void {
    if (selectedKey !== null) {
      onKeyUpdate(selectedKey, mapping);
      setSelectedKey(null); // close the picker after selection
    }
  }

  return (
    <div className="keyboard-layout">
      <div className="key-grid">
        {mappings.map((mapping, index) => (
          <KeyButton
            key={index}
            keyIndex={index}
            mapping={mapping}
            isSelected={selectedKey === index}
            onClick={() => handleKeyClick(index)}
          />
        ))}
      </div>

      {selectedKey !== null && (
        <KeyPicker
          currentMapping={mappings[selectedKey]}
          onSelect={handleKeySelect}
          onClose={() => setSelectedKey(null)}
        />
      )}
    </div>
  );
}
