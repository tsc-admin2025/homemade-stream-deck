// src/renderer/components/KeyPicker.tsx
import React, { useState } from 'react';
import type { KeyMapping, KeyType } from '@shared/types';
import { KEYCODES, KeycodeEntry } from '@shared/keycodes';
import { MODIFIER_FLAGS } from '@shared/types';

interface Props {
  currentMapping: KeyMapping;
  onSelect: (mapping: KeyMapping) => void;
  onClose: () => void;
}

const CATEGORIES = ['letter', 'number', 'function', 'navigation', 'media', 'symbol'] as const;

export default function KeyPicker({ currentMapping, onSelect, onClose }: Props) {
  const [selectedCategory, setSelectedCategory] = useState<string>('letter');
  const [modCtrl, setModCtrl] = useState(Boolean(currentMapping.modifiers & MODIFIER_FLAGS.LCTRL));
  const [modShift, setModShift] = useState(Boolean(currentMapping.modifiers & MODIFIER_FLAGS.LSHIFT));
  const [modAlt, setModAlt] = useState(Boolean(currentMapping.modifiers & MODIFIER_FLAGS.LALT));

  const filteredKeycodes = KEYCODES.filter(k => k.category === selectedCategory);

  function handleSelect(entry: KeycodeEntry): void {
    // Build the modifier bitmask from the checkboxes
    let modifiers = 0;
    if (modCtrl) modifiers |= MODIFIER_FLAGS.LCTRL;
    if (modShift) modifiers |= MODIFIER_FLAGS.LSHIFT;
    if (modAlt) modifiers |= MODIFIER_FLAGS.LALT;

    onSelect({
      type: 'standard' as KeyType,
      typeValue: 32,
      modifiers,
      keycode: entry.code,
      extra: 0,
    });
  }

  return (
    <div className="key-picker-overlay" onClick={onClose}>
      {/* stopPropagation prevents clicking inside the picker from closing it */}
      <div className="key-picker" onClick={(e) => e.stopPropagation()}>
        <div className="key-picker-header">
          <h3>Choose a key function</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="modifier-toggles">
          <label>
            <input type="checkbox" checked={modCtrl} onChange={(e) => setModCtrl(e.target.checked)} />
            Ctrl
          </label>
          <label>
            <input type="checkbox" checked={modShift} onChange={(e) => setModShift(e.target.checked)} />
            Shift
          </label>
          <label>
            <input type="checkbox" checked={modAlt} onChange={(e) => setModAlt(e.target.checked)} />
            Alt
          </label>
        </div>

        <div className="category-tabs">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              className={`category-tab ${selectedCategory === cat ? 'category-tab--active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}
        </div>

        <div className="keycode-grid">
          {filteredKeycodes.map(entry => (
            <button
              key={entry.code}
              className="keycode-option"
              onClick={() => handleSelect(entry)}
            >
              {entry.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
