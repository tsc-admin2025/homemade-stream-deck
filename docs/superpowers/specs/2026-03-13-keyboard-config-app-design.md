# SDTech 6-Key Keyboard Configuration App — Design Spec

## Overview

A desktop app for configuring a 6-key programmable keyboard made by SDTech/SDCX-TECH. Replaces the manufacturer's unsigned Electron app with a clean, secure, properly-architected alternative.

## Tech Stack

- **Electron** — desktop app framework (main + renderer process model)
- **React** — UI framework (renderer process)
- **TypeScript** — language for both processes
- **node-hid** — USB HID communication library (main process)

## Architecture

Two-process Electron architecture with strict separation:

### Main Process (Node.js — full system access)

- **Device Manager** — detects keyboard connect/disconnect via USB, manages device lifecycle
- **Protocol Layer** — encodes human-readable commands into 64-byte HID reports and decodes responses. Isolated module — if the protocol changes, only this file changes
- **HID Service** — sends/receives raw bytes via `node-hid`
- **Command Queue** — serializes all USB commands (device handles one at a time)

### Renderer Process (React — UI only, no system access)

- **Key Map Editor** — visual 6-key layout, click to remap
- **RGB Color Editor** — per-key color picker, effect presets
- **Macro Editor** — record key sequences, assign to buttons

### IPC Bridge

All communication between processes uses typed TypeScript messages through Electron's preload script. The renderer never directly accesses USB.

## USB HID Protocol (reverse-engineered from original app)

### Connection

- Vendor IDs: `0x6D7B` through `0x6D83`, `0x6D02`–`0x6D06`, `0x36AE`, `0x7DFA`, others
- HID Usage Page: `0xFF00` (vendor-defined)
- HID Usage: `0x02`
- Report ID: `0`
- Report size: 64 bytes (zero-padded)

### Packet Format

```
byte[0] = mode (6 for normal commands, 85/0x55 for firmware)
byte[1] = command identifier
byte[2..] = command parameters
remaining = 0x00 padding
```

All multi-byte values are little-endian 16-bit.

### Key Commands

| Command | Byte[1] | Description |
|---------|---------|-------------|
| Get config | 5 | Returns version, firmware, layer count, battery, serial |
| Get key mappings | 7 or 8 | Reads key data in 56-byte chunks (4 bytes per key) |
| Set key mappings | 9 | Writes key data in 56-byte chunks |
| Set single key | 16 | Sets one key (type, modifier, keycode, param) |
| Get light config | 10 | Returns effect, brightness, speed, color |
| Set light config | 11 | Sets lighting parameters |
| Get per-key RGB | 19 | Reads 3 bytes per key (R, G, B) in chunks |
| Set per-key RGB | 18 | Writes RGB data in chunks |
| Set single key RGB | 20 | Sets one key's color |
| Get macros | 12 | Reads macro data (4096 bytes total, chunked) |
| Set macros | 13 | Writes macro data in chunks |
| Reset macros | 15 (data: 4) | Clears all macros |
| Factory reset | 15 (data: 255) | Full device reset |
| Set profile | 251 | Switches active profile |

### Key Data Model

Each key = 4 bytes:

| Byte | Field | Description |
|------|-------|-------------|
| 0 | type | 32=standard, 96=macro, 16=layer, 112=connection |
| 1 | code1 | Modifier bitmask (Ctrl=0x01, Shift=0x02, Alt=0x04, Win=0x08) |
| 2 | code2 | HID keycode (A=4, B=5, ..., Enter=40, Escape=41) |
| 3 | code3 | Additional parameter |

### Lighting Effects

Off (0), Static (1), Breath (2), Swing (3), Spin (4), ColorLoop (5), Stream (6), Bloom (7), and more. Small keypads support: Off, Static, Breath, Single, Spectrum.

## Phased Delivery

### Phase 1 — MVP: Connect & Remap Keys

- Detect keyboard connect/disconnect
- Show connection status
- Read current key configuration on connect
- Visual 6-key layout
- Click key → pick new function (letters, modifiers, media, shortcuts)
- Layer support (multiple key maps switchable via Fn key)
- Write updated mappings to device

### Phase 2 — Lighting & Polish

- Per-key RGB color picker
- Effect presets (static, breathing, spectrum)
- Brightness and speed controls
- Professional UI styling, dark/light theme
- Helpful error messages
- Loading/saving states

### Phase 3 — Advanced Features

- Macro editor (record sequences, set delays, 16 slots)
- Profile management (save/switch named configurations)
- Import/export configurations as JSON files

### Out of Scope

- Firmware updates (risk of bricking device)
- Bluetooth support (this keyboard is USB only)
- Auto-updater
- Multi-device support (focused on 6-key model)

## Security Model

- Renderer process has no direct USB access
- All device commands validated in main process before sending
- No arbitrary HTTP loads (unlike the original app)
- Proper code signing for macOS distribution
- No unnecessary permissions (no camera, microphone, or Bluetooth)
