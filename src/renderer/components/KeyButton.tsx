// src/renderer/components/KeyButton.tsx
import React from 'react';
import type { KeyMapping } from '@shared/types';
import { getKeycodeLabel } from '@shared/keycodes';
import { MODIFIER_FLAGS } from '@shared/types';

interface Props {
  keyIndex: number;
  mapping: KeyMapping;
  isSelected: boolean;
  onClick: () => void;
}

/** Build a human-readable label for a key mapping */
function getMappingLabel(mapping: KeyMapping): string {
  if (mapping.type === 'macro') {
    return `Macro ${mapping.modifiers}`;
  }
  if (mapping.type === 'layer') {
    return `Layer ${mapping.extra}`;
  }

  const parts: string[] = [];
  if (mapping.modifiers & MODIFIER_FLAGS.LCTRL) parts.push('Ctrl');
  if (mapping.modifiers & MODIFIER_FLAGS.LSHIFT) parts.push('Shift');
  if (mapping.modifiers & MODIFIER_FLAGS.LALT) parts.push('Alt');
  if (mapping.modifiers & MODIFIER_FLAGS.LWIN) parts.push('Win');

  if (mapping.keycode > 0) {
    parts.push(getKeycodeLabel(mapping.keycode));
  }

  return parts.length > 0 ? parts.join('+') : 'None';
}

export default function KeyButton({ keyIndex, mapping, isSelected, onClick }: Props) {
  return (
    <button
      className={`key-button ${isSelected ? 'key-button--selected' : ''}`}
      onClick={onClick}
      title={`Key ${keyIndex + 1}`}
    >
      <span className="key-number">{keyIndex + 1}</span>
      <span className="key-label">{getMappingLabel(mapping)}</span>
    </button>
  );
}
