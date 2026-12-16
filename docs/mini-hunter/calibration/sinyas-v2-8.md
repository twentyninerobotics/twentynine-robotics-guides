---
layout: default
title: Mini Hunter V2.8 calibration with Sinyas
description: Use the OLED and Sinyas to check Mini Hunter V2.8 sensors, tune line recovery and tracking, and balance the wheels.
permalink: /mini-hunter/calibration/sinyas-v2-8.html
---

# Calibrate Mini Hunter V2.8

Start with the checks on the robot. Then connect Sinyas to change how it moves. Each lesson shows the screen you should see. If this is your first time, [open CAL Mode](#open-cal-mode-on-the-robot) before starting Lesson 1.

<div class="calibration-task-list" aria-label="V2.8 calibration lessons">
  <a id="sensor-check" href="sensor-check-v2-8.html"><strong>1. Sensor Check</strong><span>Set the line sensor thresholds and check distances on the OLED.</span></a>
  <a id="motor-check" href="motor-check-v2-8.html"><strong>2. Motor Check</strong><span>Use the OLED to test each wheel forward and backward.</span></a>
  <a id="line-detection" href="line-tune-v2-8.html"><strong>3. Line Tune</strong><span>Use Sinyas to adjust how the robot backs away and turns.</span></a>
  <a id="enemy-detection-tuning" href="enemy-tuning.html"><strong>4. Enemy Detection</strong><span>Compare Classic and PID Beta and learn what each control changes.</span></a>
  <a id="wheel-alignment" href="wheel-alignment-v2-8.html"><strong>5. Wheel Alignment</strong><span>Use half-point trim adjustments to correct drift.</span></a>
  <a id="opening-moves-and-flag-settings" href="modes-tune-v2-8.html"><strong>6. Modes Tune</strong><span>Open the board tool, test a draft, and check the flag.</span></a>
</div>

## What you need

<dl class="calibration-kit">
  <div>
    <dt>For robot checks</dt>
    <dd>Mini Hunter with V2.8 firmware, a secure stand, black and white arena samples, a box for checking distance sensors, and a small screwdriver for the line sensor adjustments.</dd>
  </div>
  <div>
    <dt>For Sinyas tuning</dt>
    <dd>An Android phone with <a href="../../sinyas/releases.html#v111">Sinyas V1.1.1</a> and the robot’s Bluetooth module <a href="../../sinyas/mini-hunter.html#3-pair-the-phone-then-connect-in-sinyas">paired in Android settings</a>.</dd>
  </div>
</dl>

<div class="calibration-safety">
  <strong>Before powering the wheels</strong>
  <p>Stop Drive and place the robot on a secure stand. Use a clear floor only for driving tests. Keep hands clear of the wheels and flag.</p>
</div>

<details class="calibration-detail">
  <summary>Check firmware compatibility</summary>
  {% include mini-hunter-firmware-note.html %}
  <p>Using V2.7 without Sinyas? Follow the <a href="./#v27-guides">original OLED calibration guides</a>.</p>
</details>

## Open CAL Mode on the robot

<div class="calibration-setup">
  <ol>
    <li>Return to the robot’s <strong>REMOTE</strong> main screen.</li>
    <li>Hold <strong>SW1 + SW2</strong> until the CAL Mode bar fills. Release both buttons when <strong>Sensor Check</strong> appears.</li>
    <li>Tap <strong>SW1</strong> to browse the tools. Tap <strong>SW2</strong> to open the one you need.</li>
  </ol>
  <figure class="guide-figure">
    <a href="../../assets/images/mini-hunter/calibration/mh-cal-v28-sensor-menu.png"><img src="../../assets/images/mini-hunter/calibration/mh-cal-v28-sensor-menu.png" width="576" height="172" alt="Simulated V2.8 OLED showing Sensor Check"></a>
    <figcaption><strong>On the robot.</strong> Sensor Check is the first entry in CAL Mode.</figcaption>
  </figure>
</div>

**Remember:** Hold **SW2** for two seconds to return from a tool to the CAL menu. From the CAL menu, hold **SW1 + SW2** for two seconds to leave calibration.

## Tune with Sinyas

**Open the calibration tool on the robot before tapping Connect in Sinyas.** The open tool lets the board identify itself as a Mini Hunter.

<div class="calibration-setup">
  <ol>
    <li><strong>On the robot</strong>, pick a task below. In CAL Mode, browse to its tool with <strong>SW1</strong>, then press <strong>SW2</strong> to open it. Leave the tool open.</li>
    <li><strong>In Sinyas</strong>, open <strong>Bluetooth</strong> and tap <strong>Connect</strong> beside your paired robot.</li>
    <li>Wait for <strong>Mini Hunter</strong> to appear under <strong>Connected</strong>. Then open the matching screen in Sinyas.</li>
  </ol>
  <figure class="guide-figure">
    <a href="../../assets/images/sinyas/v111-bluetooth.png"><img src="../../assets/images/sinyas/v111-bluetooth.png" width="1170" height="520" alt="Sinyas Bluetooth showing MiniHunterV2.8_0082 and the confirmed Mini Hunter profile" loading="lazy"></a>
    <figcaption><strong>In Sinyas.</strong> This robot has serial 0082. On your phone, choose the name with your own robot’s serial number.</figcaption>
  </figure>
</div>

**If Sinyas shows Generic:** Disconnect in Sinyas, open the tool on the robot with **SW2**, then reconnect. Wait for the **Mini Hunter** profile before tuning.

## If the app cannot save

| What you see | What to check |
| --- | --- |
| **Save to robot** is gray in Wheel Alignment | Open the matching board menu, stop the test, then tap **Load from robot**. Wait for **Loaded from robot** before saving. |
| **Board storage unavailable** | If you compiled V2.8 yourself in Arduino IDE, choose **Tools → Optimize → Smallest (-Os) with LTO (advanced)** and upload again. This leaves space for the calibration settings. |
| Sinyas shows **Generic** or the tuning screens are missing | Disconnect in Sinyas. Open the desired calibration tool on the robot first, then reconnect. If the profile still shows **Generic**, check that the board is running compatible V2.8 firmware. |
