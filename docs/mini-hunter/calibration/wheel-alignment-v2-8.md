---
layout: default
title: Wheel Alignment · Mini Hunter V2.8
description: Trim the wheels so the robot drives straighter at low, medium, and high power.
---

# Wheel Alignment · Mini Hunter V2.8

Trim the wheels so the robot drives straighter at low, medium, and high power.

## 1 Open Wheel Alignment

In CAL Mode, select **Wheel Alignment**, just after **Motor Check**, and tap **SW2**. Some earlier V2.8 builds with wheel trim use **Modes Tune**. [Connect in Sinyas](sinyas-v2-8.html#tune-with-sinyas) with the tool open.

<figure class="guide-figure guide-figure--compact step-figure">
  <a href="../../assets/images/mini-hunter/calibration/mh-cal-v28-wheel-menu.png"><img src="../../assets/images/mini-hunter/calibration/mh-cal-v28-wheel-menu.png" width="576" height="172" alt="V2.8 CAL menu showing Wheel Alignment" loading="lazy"></a>
  <figcaption><strong>In the CAL menu.</strong> Tap SW2 to open Wheel Alignment.</figcaption>
</figure>

<figure class="guide-figure guide-figure--compact step-figure">
  <a href="../../assets/images/mini-hunter/oled/v28-wheel-trim.png"><img src="../../assets/images/mini-hunter/oled/v28-wheel-trim.png" width="576" height="172" alt="V2.8 OLED showing Wheel Trim, Open Wheel Alignment, and Hold to Exit" loading="lazy"></a>
  <figcaption><strong>On the robot.</strong> Open Wheel Alignment on the phone when you see Wheel Trim.</figcaption>
</figure>

In Sinyas, choose **Wheel Alignment** and tap **Load from robot**.

<figure class="guide-figure step-figure">
  <a href="../../assets/images/sinyas/calibration-wheel.png"><img src="../../assets/images/sinyas/calibration-wheel.png" width="1170" height="520" alt="Sinyas Wheel Alignment with speed tabs, minus and plus buttons, trim value, and Start" loading="lazy"></a>
  <figcaption><strong>In Sinyas.</strong> Pick a speed first. Each tap of − or + changes the trim by 0.5 points.</figcaption>
</figure>

## 2 Match the correction to the drift

<figure class="guide-figure step-figure">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="../../assets/images/mini-hunter/calibration/wheel-trim.png">
    <img src="../../assets/images/mini-hunter/calibration/wheel-trim.gif" width="900" height="328" alt="Animation comparing drift to the left, a straight path after plus trim, and drift to the right after overcorrection" loading="lazy">
  </picture>
  <figcaption><strong>Example.</strong> A little positive trim slows the right wheel. Too much correction can make the robot pull the other way.</figcaption>
</figure>

| What you see | What to try |
| --- | --- |
| It drifts **left** | Tap **+** once. Moving toward positive trim reduces the right wheel’s power compared with the left. |
| It drifts **right** | Tap **−** once. Moving toward negative trim reduces the left wheel’s power compared with the right. |
| It drives straight at that speed | Keep the setting. Test the next speed separately. |

At **0.0** the trim applies no correction. The number changes motor power. Real wheel speed still depends on the surface and the robot.

## 3 Run, stop, and save

1. Use a clear, flat area. Pick **Low · 25%**, tap **Start**, watch the first part of the run, and tap **Stop**.
2. Adjust by **0.5** and repeat the same straight run. Try **Medium · 50%** and **High · 80%** separately if you have enough room.
3. Tap **Stop**, then **Save to robot**. The saved correction applies to forward drive in RC and Auto. During the test, detecting a line or losing phone commands also stops the robot.

<nav class="calibration-route-nav calibration-lesson-nav" aria-label="Lesson navigation">
  <a href="enemy-tuning.html">← Enemy Detection</a>
  <a href="sinyas-v2-8.html">All V2.8 lessons</a>
  <a href="modes-tune-v2-8.html">Modes Tune →</a>
</nav>
