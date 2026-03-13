// src/shared/keycodes.ts

/** A keycode entry with its HID code and display label */
export interface KeycodeEntry {
  code: number;
  label: string;
  category: 'letter' | 'number' | 'modifier' | 'function' | 'navigation' | 'media' | 'symbol';
}

/** All supported keycodes, organized for the key picker UI */
export const KEYCODES: KeycodeEntry[] = [
  // Letters
  { code: 4, label: 'A', category: 'letter' },
  { code: 5, label: 'B', category: 'letter' },
  { code: 6, label: 'C', category: 'letter' },
  { code: 7, label: 'D', category: 'letter' },
  { code: 8, label: 'E', category: 'letter' },
  { code: 9, label: 'F', category: 'letter' },
  { code: 10, label: 'G', category: 'letter' },
  { code: 11, label: 'H', category: 'letter' },
  { code: 12, label: 'I', category: 'letter' },
  { code: 13, label: 'J', category: 'letter' },
  { code: 14, label: 'K', category: 'letter' },
  { code: 15, label: 'L', category: 'letter' },
  { code: 16, label: 'M', category: 'letter' },
  { code: 17, label: 'N', category: 'letter' },
  { code: 18, label: 'O', category: 'letter' },
  { code: 19, label: 'P', category: 'letter' },
  { code: 20, label: 'Q', category: 'letter' },
  { code: 21, label: 'R', category: 'letter' },
  { code: 22, label: 'S', category: 'letter' },
  { code: 23, label: 'T', category: 'letter' },
  { code: 24, label: 'U', category: 'letter' },
  { code: 25, label: 'V', category: 'letter' },
  { code: 26, label: 'W', category: 'letter' },
  { code: 27, label: 'X', category: 'letter' },
  { code: 28, label: 'Y', category: 'letter' },
  { code: 29, label: 'Z', category: 'letter' },

  // Numbers
  { code: 30, label: '1', category: 'number' },
  { code: 31, label: '2', category: 'number' },
  { code: 32, label: '3', category: 'number' },
  { code: 33, label: '4', category: 'number' },
  { code: 34, label: '5', category: 'number' },
  { code: 35, label: '6', category: 'number' },
  { code: 36, label: '7', category: 'number' },
  { code: 37, label: '8', category: 'number' },
  { code: 38, label: '9', category: 'number' },
  { code: 39, label: '0', category: 'number' },

  // Common keys
  { code: 40, label: 'Enter', category: 'navigation' },
  { code: 41, label: 'Escape', category: 'navigation' },
  { code: 42, label: 'Backspace', category: 'navigation' },
  { code: 43, label: 'Tab', category: 'navigation' },
  { code: 44, label: 'Space', category: 'navigation' },
  { code: 57, label: 'Caps Lock', category: 'modifier' },
  { code: 73, label: 'Insert', category: 'navigation' },
  { code: 74, label: 'Home', category: 'navigation' },
  { code: 75, label: 'Page Up', category: 'navigation' },
  { code: 76, label: 'Delete', category: 'navigation' },
  { code: 77, label: 'End', category: 'navigation' },
  { code: 78, label: 'Page Down', category: 'navigation' },
  { code: 79, label: 'Right Arrow', category: 'navigation' },
  { code: 80, label: 'Left Arrow', category: 'navigation' },
  { code: 81, label: 'Down Arrow', category: 'navigation' },
  { code: 82, label: 'Up Arrow', category: 'navigation' },

  // Function keys
  { code: 58, label: 'F1', category: 'function' },
  { code: 59, label: 'F2', category: 'function' },
  { code: 60, label: 'F3', category: 'function' },
  { code: 61, label: 'F4', category: 'function' },
  { code: 62, label: 'F5', category: 'function' },
  { code: 63, label: 'F6', category: 'function' },
  { code: 64, label: 'F7', category: 'function' },
  { code: 65, label: 'F8', category: 'function' },
  { code: 66, label: 'F9', category: 'function' },
  { code: 67, label: 'F10', category: 'function' },
  { code: 68, label: 'F11', category: 'function' },
  { code: 69, label: 'F12', category: 'function' },

  // Symbols
  { code: 45, label: '- _', category: 'symbol' },
  { code: 46, label: '= +', category: 'symbol' },
  { code: 47, label: '[ {', category: 'symbol' },
  { code: 48, label: '] }', category: 'symbol' },
  { code: 49, label: '\\ |', category: 'symbol' },
  { code: 51, label: '; :', category: 'symbol' },
  { code: 52, label: "' \"", category: 'symbol' },
  { code: 53, label: '` ~', category: 'symbol' },
  { code: 54, label: ', <', category: 'symbol' },
  { code: 55, label: '. >', category: 'symbol' },
  { code: 56, label: '/ ?', category: 'symbol' },

  // Media keys
  { code: 0x7F, label: 'Mute', category: 'media' },
  { code: 0x80, label: 'Volume Up', category: 'media' },
  { code: 0x81, label: 'Volume Down', category: 'media' },
];

/** Look up a keycode's label by its number */
export function getKeycodeLabel(code: number): string {
  const entry = KEYCODES.find(k => k.code === code);
  return entry?.label ?? `Key ${code}`;
}

/** Get all keycodes in a given category */
export function getKeycodesByCategory(category: KeycodeEntry['category']): KeycodeEntry[] {
  return KEYCODES.filter(k => k.category === category);
}
