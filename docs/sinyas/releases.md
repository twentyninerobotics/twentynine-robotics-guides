---
layout: default
title: Sinyas Releases
description: Download signed Sinyas Android APKs and read the release notes for each public version.
permalink: /sinyas/releases.html
---

# Sinyas releases

Download a signed Android APK and see what changed in each version. Sinyas requires Android 7.0 or later. For pairing and installation steps, see the [Sinyas setup guide](./#1-install-sinyas).

## V2.0 · New controller layout

**Latest release · build 22**

[Download Sinyas V2.0 for Android](https://github.com/twentyninerobotics/twentynine-robotics-guides/releases/download/sinyas-v2.0/Sinyas-2.0-build22.apk) · [SHA-256 checksum](https://github.com/twentyninerobotics/twentynine-robotics-guides/releases/download/sinyas-v2.0/Sinyas-2.0-build22.apk.sha256)

Already using Sinyas? Install the update over the existing app to keep your settings.

- **Home and Setup** use portrait on phones. Drive switches to landscape. Tablets use landscape throughout.
- **Drive Setup** lets you move and resize the sticks and Start/Stop. On supported Mini Hunters, assign a movement sequence to A, B or C.
- **Calibrate** brings together Auto modes, Line detection, Enemy detection and Wheel Alignment. Try a draft before saving it to the robot. Export line and mode presets as files.

Open BT MODE for Drive or the matching CAL tool before connecting. The robot needs compatible firmware to report its features. PID tracking is in beta. [Explore Mini Hunter](../mini-hunter/).

---

## V1.1.5

**Previous release · build 21**

- Adjust the Mini Hunter PID boost delay from 100 to 1000 ms on compatible firmware.
- Compare 240 ms and 500 ms in the [PID Tune guide](../mini-hunter/calibration/enemy-lessons/pid.html#try-close-target-turn-boost).

[Download the signed Android APK](https://github.com/twentyninerobotics/twentynine-robotics-guides/releases/download/sinyas-v1.1.5/Sinyas-1.1.5-build21.apk) · [SHA-256 checksum](https://github.com/twentyninerobotics/twentynine-robotics-guides/releases/download/sinyas-v1.1.5/Sinyas-1.1.5-build21.apk.sha256)

---

## V1.1.1

November 28, 2026

- **Line Detection** puts the **1 kg**, **3 kg**, and three renameable custom profiles in one dropdown. Pick a profile to load its recovery settings, then use **Save to robot** to apply them.
- **Wheel Alignment** adds separate trims for **25%**, **50%**, and **80%** forward power. Use **−** and **+** to make 0.5-point adjustments, or type a value. Saved trims apply to forward driving in RC and Auto.
- **Start** and **Stop** control the wheel test directly. The robot also stops if it detects a line or loses the control signal.

Wheel Alignment requires the matching **MiniHunterV2.8_Advance** firmware from Twentynine Robotics. Follow the [Mini Hunter wheel alignment guide](mini-hunter.html#wheel-alignment) to run a test.

### Assets

<div class="download-list">
  <a class="download-item" href="../downloads/sinyas/sinyas-v1.1.1.apk" download>
    <strong>Download Sinyas V1.1.1</strong>
    <span>Signed Android APK · 1.1.1</span>
  </a>
</div>

[SHA-256 checksum for V1.1.1](../downloads/sinyas/sinyas-v1.1.1.apk.sha256)

---

## V1.1

November 25, 2026

### Drive and layout

- Balanced the joystick spacing on phones with camera cutouts. Speed presets and accessory buttons are stacked in the center.
- Made the headers, buttons, and footer spacing consistent across the Mini Hunter tuning screens. Board instructions and save confirmations sit alongside the buttons to leave more room for editing.

### Mini Hunter calibration

- Load and save Base Mode settings, flag servo angles, and PID tuning on compatible firmware.
- Test unsaved settings for Base Modes 1–4. Use separate **Open** and **Close** buttons to test flag angles.
- Choose whether to ignore either outer distance sensor after the flag drops. Use this when the flag covers a sensor.
- See both line sensors' live ADC readings and potentiometer thresholds beside the recovery settings. Set how many completed recovery attempts count as outside the arena.
- Run the line test with enemy detection off or on. The test starts at zero forward power, the slider limits tracking power, and line recovery takes priority.

For the new Mini Hunter calibration features, use the matching **MiniHunterV2.8_Advance** firmware from Twentynine Robotics.

### Assets

<div class="download-list">
  <a class="download-item" href="../downloads/sinyas/sinyas-v1.1.0.apk" download>
    <strong>Download Sinyas V1.1</strong>
    <span>Signed Android APK · 1.1.0</span>
  </a>
</div>

[SHA-256 checksum for V1.1](../downloads/sinyas/sinyas-v1.1.0.apk.sha256)

---

## V1.0 Initial Release

November 24, 2026

- First public Android release with two-thumb Bluetooth drive, speed presets, and programmable accessory buttons.
- Added Mini Hunter and Hammerhead profiles, Generic controller support, and configuration backup and restore.
- The V1.0 APK available here includes the correction for loading and saving custom Mini Hunter Auto modes with matching firmware.

### Assets

<div class="download-list">
  <a class="download-item" href="../downloads/sinyas/sinyas-v1.0.0.apk?rev=auto-save" download>
    <strong>Download Sinyas V1.0</strong>
    <span>Signed Android APK · 1.0.0</span>
  </a>
</div>

[SHA-256 checksum for V1.0](../downloads/sinyas/sinyas-v1.0.0.apk.sha256)
