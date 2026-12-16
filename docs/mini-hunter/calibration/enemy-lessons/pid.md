---
layout: default
title: "Test PID Beta steering"
description: "Watch how the robot adjusts its turn as the target moves."
permalink: /mini-hunter/calibration/enemy-lessons/pid.html
guide_parent: /mini-hunter/calibration/enemy-tuning.html
---

<p class="lesson-position">Lesson 5 of 8</p>

# Test PID Beta steering

<span id="4-tune-pid-beta" class="legacy-topic-anchor"></span>

| Control | What it does | What to try |
| --- | --- | --- |
| **Kp** | Sets how strongly the robot reacts when the target is off-center. | Raise it slightly if turning toward the target is too slow. Lower it if the robot repeatedly swings past the target. |
| **Kd** | Changes how the robot reacts to fast changes in steering error. It can help the robot settle. | After Kp feels close, try a small change if the robot keeps passing the center. Back it down if the response becomes jerky or gets worse. |
| **Turn limit** | Caps how much steering power PID can use. It is a percentage. | Reduce it if turns are too aggressive. If increases to Kp make little difference, the output may already be at the limit. |
| **Forward speed** | Allows the robot to approach when the center sees the target or to curve toward a nearby off-center target. | Start at 0%. The app enables this slider after the board confirms Start. |

The app exposes Kp and Kd. It does not have a Ki slider. The matching firmware’s integral gain is set to zero by default.

1. Switch to **PID** and note the numbers on screen. The defaults are **Kp 0.600**, **Kd 0.010**, and **Turn limit 50%**. A compatible board can send its own saved settings when it connects.

    <figure class="guide-figure guide-figure--compact step-figure">
      <a href="../../../assets/images/sinyas/calibration-enemy.png"><img src="../../../assets/images/sinyas/calibration-enemy.png" width="1170" height="520" alt="PID selected with Kp, Kd, Turn limit, and sensor readings" loading="lazy"></a>
      <figcaption>PID shows Kp, Kd, and Turn limit. Scroll down for Forward speed on shorter phones. The simulator supplies the example readings.</figcaption>
    </figure>

2. Tap **Start tuning**. Keep forward at **0%** and move the target from left to center, then right to center.
3. Change **Kp** a little. Repeat the same target movement. Keep the change only if the robot responds more consistently.
4. Adjust **Kd** only after you have a Kp you can repeat. Agree with your teacher on a turn limit that suits your surface and reaction speed.
5. Tap **Stop tuning** when you finish. Write down the values you liked before closing the app.

**What happens near the target?** PID limits the steering power for nearby targets seen by the front sensors. With a 50% far cap, the default 60% near ratio, and a 25 cm attack distance, the front-sensor cap is 30% at or below 25 cm. An outer-sensor pivot can still use the far cap. Normal Auto can use its configured full forward power when a close target is centered. During tuning, the **Forward speed** slider controls movement. The test uses the scan and attack distances from **Base Mode 1**, which default to 50 cm and 25 cm in the V2.8 baseline.

## Try close target turn boost

Normal PID can steer gently when an opponent is very close. That can make it hard for a 3 kg Mini Hunter to swing around while the opponent pushes against one side. **Close target turn boost** adds a brief, stronger turn toward a close opponent that stays on that side.

1. **The opponent appears on the left.** PID steers normally while the robot counts how long the opponent stays in the same sensor region.
2. **The wait finishes.** If the opponent is still close and in that region, the robot boosts the turn for up to **160 ms**. The timer resets and any boost ends if the opponent centers, moves to another sensor region, leaves attack range, or disappears.
3. **Compare boost off and on.** The opponent starts close on the front left in both arenas. Run both robots with the boost delay at 500 ms. Lower it to 240 ms and run them again to see the boost start sooner. The example shows steering with no forward drive.

On a compatible app and firmware, open **Enemy Detection → PID** and turn on **Close target turn boost**. Tap the displayed **Boost delay** to set when the pivot starts, from **100 to 1000 ms**. Set **Boost power** to choose how hard the pivot turns, from **1 to 100%**.

<iframe width="100%" height="570" style="display:block;border:0" loading="lazy" title="PID turn boost practice" src="../pid-boost-preview.html?v=side-by-side"></iframe>

<p><a href="../pid-boost-preview.html">Open the practice in its own tab</a></p>

On your robot, test with **Forward speed** at **0%**. When you find a delay and power you want to keep, tap **Stop tuning**, then **Save to robot**. The stored values also apply when Auto uses PID.

<nav class="calibration-route-nav calibration-lesson-nav" aria-label="Suggested next step">
  <a rel="next" href="../enemy-tuning.html#5-try-forward-motion-only-after-the-pivot-test"><span>Suggested next step</span><strong>Try a slow approach <span aria-hidden="true">→</span></strong></a>
</nav>
