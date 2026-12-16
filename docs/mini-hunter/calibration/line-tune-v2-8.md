---
layout: default
title: Line Tune · Mini Hunter V2.8
description: Use Sinyas to tune how the robot backs up and turns away from the white boundary.
---

# Line Tune · Mini Hunter V2.8

Use Sinyas to tune how the robot backs up and turns away from the white boundary.

[Set the sensor thresholds in Sensor Check](sensor-check-v2-8.html#check-the-white-line) before tuning. The live readings in Sinyas show which sensors currently detect the line.

## 1 Open Line Tune

In CAL Mode, tap **SW1** until the OLED shows **Line Tune**, then press **SW2**. Leave it open before [connecting in Sinyas](sinyas-v2-8.html#tune-with-sinyas). Open **Menu → Line Detection Tuning**.

<figure class="guide-figure guide-figure--compact step-figure">
  <a href="../../assets/images/sinyas/oled/line-menu.png"><img src="../../assets/images/sinyas/oled/line-menu.png" width="576" height="172" alt="V2.8 OLED showing Line Tune and SW2 to start" loading="lazy"></a>
  <figcaption><strong>In the CAL menu.</strong> Tap SW2 when you see Line Tune.</figcaption>
</figure>

<figure class="guide-figure guide-figure--compact step-figure">
  <a href="../../assets/images/mini-hunter/oled/v28-line-tune-open.png"><img src="../../assets/images/mini-hunter/oled/v28-line-tune-open.png" width="576" height="172" alt="OLED showing Line Tune, Open Sinyas Setup, and Hold to Exit" loading="lazy"></a>
  <figcaption><strong>On the robot.</strong> The tool is open and ready for Sinyas.</figcaption>
</figure>
<figure class="guide-figure step-figure">
  <a href="../../assets/images/sinyas/calibration-line.png"><img src="../../assets/images/sinyas/calibration-line.png" width="1170" height="520" alt="Sinyas Line Detection showing recovery tabs, sensor readings and Start test" loading="lazy"></a>
  <figcaption><strong>In Sinyas.</strong> Pick the recovery case on the left. The live readings on the right show which sensor sees the line.</figcaption>
</figure>

## 2 See how a recovery works

<figure class="guide-figure step-figure">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="../../assets/images/mini-hunter/calibration/line-recovery.png">
    <img src="../../assets/images/mini-hunter/calibration/line-recovery.gif" width="900" height="328" alt="Animation showing a left line hit, a straight reverse, then a right turn away from the boundary" loading="lazy">
  </picture>
  <figcaption><strong>Example: left sensor hit.</strong> The robot pauses, backs straight away, pauses again, turns right, then settles.</figcaption>
</figure>

A left hit turns right. A right hit turns left. For both sensors, the supplied V2.8 firmware backs up and turns left. The **Both** tab adjusts the power and time for that move.

Tap **Load from robot** first. To start from a preset, choose **1 kg** or **3 kg** in **Line profile**. That fills all four tabs. To keep your own settings on the phone, select a **Custom** slot, edit the values, then tap the pencil beside the dropdown to name and save the slot.

| Left, Right, or Both | What changing it does |
| --- | --- |
| **Reverse power (%)** | Changes the backing power. Try less if the wheels slip and more if the robot struggles to back off. |
| **Min. reverse (ms)** | Sets the least time it spends backing up. Try more if it begins its turn too close to the line. |
| **Turn power (%)** | Changes how hard it spins after backing away. Try less if it spins too sharply. |
| **Turn time (ms)** | Changes how long it spins. A longer time usually gives a larger turn at the same power. Zero skips the turn. |

<figure class="guide-figure step-figure">
  <img src="../../assets/images/mini-hunter/calibration/line-timing.png" width="900" height="328" alt="Short and long reverse time compared as shorter and longer paths, and short and long turn time compared as smaller and larger pivots" loading="lazy">
  <figcaption><strong>Change one timing.</strong> Raising the minimum reverse time can make the robot back farther. Raising turn time can make the robot point farther away. These examples use the same power.</figcaption>
</figure>

## 3 Understand the Shared settings

**1000 ms is one second.** Change one value at a time and repeat the same approach.

| Shared setting | What changing it does |
| --- | --- |
| **Initial reverse (%)** | Sets the starting backing power when a ramp is active. A lower value softens the first push. |
| **Reverse ramp (ms)** | Sets how long reverse power takes to rise. Zero applies the selected reverse power immediately. |
| **Neutral pause (ms)** | Holds motor output at zero before backing and again before turning. More time gives the wheels longer to slow. |
| **Line clear time (ms)** | After the sensors clear the line, this is how long they must stay clear before backing can end. The minimum reverse time must also pass. |
| **Reverse limit (ms)** | Caps backing time. At this limit the routine moves on to its turn, even if the line is still detected. The limit must be at least as large as the minimum reverse times and the clear time. |
| **Settle time (ms)** | Holds the wheels stopped after the turn before the robot resumes its usual behavior. |

On supported firmware, **Both → Recovery attempts** sets how many consecutive full recoveries can start and finish with both sensors seeing the line before the robot stops. The supplied V2.8 default is **3**.

## 4 Test and save

1. Keep the robot on the stand. Switch **Enemy detection** off, then tap **Start test**. Leave **Forward speed** at **0%** and show the white sample to each sensor and both together.
2. For a supervised floor test, leave room to stop and raise **Forward speed** slightly once the board confirms the test has started. Watch where the robot starts backing and where it ends its turn.
3. Tap **Stop test**, then **Save to robot**. Use **Load from robot** after a restart to confirm the new settings.

<nav class="calibration-route-nav calibration-lesson-nav" aria-label="Lesson navigation">
  <a href="motor-check-v2-8.html">← Motor Check</a>
  <a href="sinyas-v2-8.html">All V2.8 lessons</a>
  <a href="enemy-tuning.html">Enemy Detection →</a>
</nav>
