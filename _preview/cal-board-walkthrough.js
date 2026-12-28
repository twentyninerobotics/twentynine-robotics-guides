(() => {
  const boardFrames = [
    ["Start at REMOTE", "Check that REMOTE is on the OLED.", "rc-v28-remote", "REMOTE", 2100],
    ["Hold both switches", "Press the two outlined switches together. Keep holding as the CAL Mode bar fills.", "", "", 2400, "sw1 sw2"],
    ["Release both switches", "When the bar is full, let go of SW1 and SW2 together.", "", "", 2300, "sw1 sw2"],
    ["Check the first menu item", "Sensor Check appears after you release both switches.", "mh-cal-v28-sensor-menu", "Sensor Check", 2100],
    ["Browse with SW1", "Tap the outlined SW1 until Line Tune appears. You pass Motor Check, Wheel Alignment, and PID Tune along the way.", "line-menu", "Line Tune. SW2 to start.", 3700, "sw1"],
    ["Open the tool with SW2", "Tap the outlined SW2 to open Line Tune. Leave this screen open while Sinyas connects.", "v28-line-tune-open", "Line Tune. Open Sinyas Setup. Hold to Exit.", 0, "sw2"],
  ];

  const appScreens = new URL('illustrations/sinyas-v2/', document.currentScript.src);

  const sensorFrames = [
    ["Open Sensor Check", "Release SW1 and SW2 when the CAL Mode bar is full. Sensor Check is the first item. With the robot supported, tap SW2 to open Line Check.", "mh-cal-v28-sensor-menu", "Sensor Check", 3000, "sw2", "stand"],
    ["Move from black to white", "Move the robot by hand with the wheels clear, or hold a sample under the sensor. Watch the left marks change from dots on black to hash marks on white. Repeat for the right side.", "mh-cal-v28-check-line", "Line Check. Hash marks on the left and dots on the right.", 3300, "", "line-left"],
    ["Check both sensors together", "Put white under both sensors. Look for hash marks on both sides. If either side misses the line or detects black, adjust the screw for that side.", "v28-line-check-both", "Line Check. Hash marks on both sides.", 3000, "", "line-both"],
    ["Adjust the left sensor", "Keep white under the left sensor. Turn its screw clockwise until you see dots. Turn slowly counterclockwise until the hash marks flicker, then a little farther until they stay steady. Stop there and recheck black and white.", "mh-cal-v28-check-line", "Line Check after adjustment. Hash marks on the left.", 4400, "pot-left", "line-left"],
    ["Adjust the right sensor", "Repeat on the right only if needed. Clockwise to dots, then slowly counterclockwise to flickering hash marks. Turn just enough to keep the hash marks steady and recheck both surfaces.", "v28-line-check-right", "Line Check after adjustment. Hash marks on the right.", 4400, "pot-right", "line-right"],
    ["Switch to the distance screen", "Tap SW1 to open Enemy Check. On a three-sensor robot, the values run from front left to front right.", "mh-cal-v28-check-enemy-3", "Enemy Check in centimeters. Example values 80, 42, 28.", 3700, "sw1", "distance"],
    ["Move the target closer", "Move a box closer to the front-right sensor. In this example its number drops from 28 cm to 18 cm.", "v28-distance-check-near", "Enemy Check in centimeters. Example values 80, 42, 18.", 3500, "", "distance-near"],
    ["Check the five-sensor layout", "If your robot has five sensors, the bottom row shows outer left and outer right.", "mh-cal-v28-check-enemy-5", "Enemy Check. Three front readings above two outer readings.", 3500, "", "distance"],
    ["Hold SW2 to exit", "Hold SW2 for two seconds. The OLED counts down, then returns to Sensor Check.", "v28-cal-tool-exit", "Hold to Exit Mode. Example countdown 1.0 seconds.", 3000, "sw2", "stand"],
  ];

  const motorFrames = [
    ["Start in the CAL menu", "With both wheels clear, tap the outlined SW1 to move from Sensor Check to Motor Check.", "mh-cal-v28-sensor-menu", "Sensor Check", 3200, "sw1", "stand"],
    ["Open Motor Check", "When Motor Check appears, tap the outlined SW2 to open it.", "v28-motor-menu", "Motor Check", 3000, "sw2", "stand"],
    ["Left wheel · Forward", "The first choice is Left motor, Forward. Tap SW2 to test the selected wheel.", "v28-motor-check", "Left motor. Forward. SW1 choose, SW2 test.", 3400, "sw2", "ready-left"],
    ["Watch the pulse", "The left wheel runs forward for up to one second. Either button stops it early. Wait for it to stop before changing the choice.", "v28-motor-pulse", "Left motor. Forward. Press to stop.", 4000, "sw1 sw2", "pulse-left"],
    ["Left wheel · Reverse", "Tap SW1 once from Left Forward to see Left Reverse. Tap SW2 to test it.", "v28-motor-left-reverse", "Left motor. Reverse. SW1 choose, SW2 test.", 3400, "sw1", "ready-left"],
    ["Right wheel · Forward", "Tap SW1 again for Right Forward. Tap SW2 to test it.", "v28-motor-right-forward", "Right motor. Forward. SW1 choose, SW2 test.", 3400, "sw1", "ready-right"],
    ["Right wheel · Reverse", "Tap SW1 again for Right Reverse. Tap SW2 to test it.", "v28-motor-right-reverse", "Right motor. Reverse. SW1 choose, SW2 test.", 3400, "sw1", "ready-right"],
    ["Hold SW2 to exit", "After the wheel has stopped, hold SW2 for two seconds to return to the CAL menu.", "v28-cal-tool-exit", "Hold to Exit Mode. Example countdown 1.0 seconds.", 3000, "sw2", "stand"],
    ["Back in the CAL menu", "Motor Check is still selected in the CAL menu.", "v28-motor-menu", "Motor Check", 0, "", "stand"],
  ];

  const driftFrames = [
    ["Drifts left", "Stop the test, tap + once to reduce the right wheel’s power, then repeat the same run.", "", "", 3800, "", "drift-left"],
    ["Retest after the change", "Start from the same spot at the same speed. If the path is straight, keep this setting.", "", "", 3200, "", "drift-straight"],
    ["Drifts right", "Stop the test, tap − once to reduce the left wheel’s power, then repeat the same run.", "", "", 3800, "", "drift-right"],
    ["Retest after the change", "If it now drives straight, keep this setting and check the next speed separately.", "", "", 0, "", "drift-straight"],
  ];

  function setupWalkthrough(id, frames, render) {
    const figure = document.getElementById(id);
    if (!figure) return;
    const find = name => figure.querySelector("[data-cal-" + name + "]");
    const back = find("back");
    const next = find("next");
    const play = find("play");
    const replay = find("replay");
    const clip = window.attachCalibrationClip?.(figure, frames.length);
    if (replay) replay.hidden = !clip && !figure.hasAttribute("data-cal-replay-frame");
    let step = 0;
    let timer;
    let playing = false;
    let session = 0;

    function stop() {
      playing = false;
      if (replay) replay.disabled = false;
      session += 1;
      clearTimeout(timer);
      timer = undefined;
      play.textContent = step === frames.length - 1 ? "Replay walkthrough" : "Play walkthrough";
    }

    function show(index, withMotion = true) {
      step = index;
      const [title, detail, image, alt, , switches, scene] = frames[index];
      figure.dataset.step = index;
      figure.dataset.switches = typeof switches === "string" ? switches : "";
      const updateCaption = () => {
        if (step !== index) return;
        find("title").textContent = (index + 1) + " of " + frames.length + " · " + title;
        find("detail").textContent = detail;
      };
      render(figure, index, image, alt, scene);
      const playback = withMotion ? clip?.show(index) : undefined;
      if (playback) playback.then(duration => {
        if (step === index && duration !== undefined) clip.setDescription(title + ". " + detail);
        updateCaption();
      });
      else updateCaption();
      const focusWasOnNext = document.activeElement === next;
      const focusWasOnBack = document.activeElement === back;
      back.disabled = index === 0;
      next.disabled = index === frames.length - 1;
      if ((next.disabled && focusWasOnNext) || (back.disabled && focusWasOnBack)) play.focus({ preventScroll: true });
      return playback;
    }

    async function run(index, resume = false) {
      playing = true;
      if (replay) replay.disabled = true;
      const currentSession = ++session;
      play.textContent = "Pause walkthrough";
      const remaining = resume ? clip?.remaining(index) : undefined;
      const clipDuration = remaining ?? await show(index);
      if (currentSession !== session) return;
      const delay = clipDuration ?? frames[index][4] ?? 0;
      timer = setTimeout(() => {
        if (index === frames.length - 1) stop();
        else run(index + 1);
      }, delay);
    }

    function goTo(index) {
      stop();
      show(index);
      play.textContent = index === frames.length - 1 ? "Replay walkthrough" : "Play walkthrough";
    }
    back.addEventListener("click", () => goTo(step - 1));
    next.addEventListener("click", () => goTo(step + 1));
    replay?.addEventListener("click", () => {
      if (clip) clip.show(step, true);
      else show(step);
    });
    play.addEventListener("click", () => {
      if (playing) {
        stop();
      } else {
        run(step === frames.length - 1 ? 0 : step, step !== frames.length - 1);
      }
    });
    if (clip) {
      show(0, false);
      const observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        if (!playing && step === 0) show(0);
        observer.disconnect();
      });
      observer.observe(figure);
    } else {
      show(0);
    }
    figure.querySelector(".cal-board-controls").hidden = false;
  }

  function renderBoard(figure, _, image, alt) {
    const progress = figure.querySelector("[data-cal-progress]");
    if (progress) progress.hidden = Boolean(image);
    for (const screen of figure.querySelectorAll("[data-cal-screen]")) {
      screen.hidden = !image;
      if (image) {
        screen.src = /^\.\.?\//.test(image) ? image : "../../_preview/illustrations/oled/" + image + ".svg";
        screen.alt = alt;
      }
    }
  }

  function renderPhysical(figure, index, image, alt, scene) {
    renderBoard(figure, index, image, alt);
    window.renderCalRobotScene(figure, scene);
  }

  setupWalkthrough("cal-board-walkthrough", boardFrames, renderBoard);
  setupWalkthrough("cal-sensor-walkthrough", sensorFrames, renderPhysical);
  setupWalkthrough("cal-motor-walkthrough", motorFrames, renderPhysical);
  setupWalkthrough("cal-drift-walkthrough", driftFrames, (figure, _index, _image, _alt, scene) => {
    window.renderCalRobotScene(figure, scene);
  });

  for (const data of document.querySelectorAll("script[data-cal-frames]")) {
    const figure = data.closest(".cal-board-walkthrough");
    if (!figure?.id) continue;
    const frames = JSON.parse(data.textContent);
    setupWalkthrough(figure.id, frames, (element, index, image, alt, scene) => {
      if (element.querySelector("[data-cal-scene]") && scene) renderPhysical(element, index, image, alt, scene);
      else renderBoard(element, index, image, alt);
      element.dispatchEvent(new CustomEvent("cal-step-render", { detail: { index, scene } }));
    });
  }

  for (const guide of document.querySelectorAll('[data-app-flow]')) {
    const frames = JSON.parse(guide.querySelector('script[data-app-frames]').textContent);
    const stage = guide.querySelector('[data-app-stage]');
    const screen = stage.querySelector('img');
    const mark = stage.querySelector('[data-app-mark]');
    const full = guide.querySelector('[data-app-full]');
    const images = new Map();
    for (const [, , name] of frames) {
      const image = new Image();
      image.src = new URL(name + '.png', appScreens).href;
      images.set(name, image);
    }
    let request = 0;
    setupWalkthrough(guide.id, frames, (figure, index, name, alt) => {
      const current = ++request;
      const image = images.get(name);
      const [x, y, width, height] = frames[index][5];
      const reveal = () => {
        if (current !== request) return;
        screen.src = image.src;
        screen.alt = alt;
        full.href = image.src;
        Object.assign(mark.style, {
          left: x / 390 * 100 + '%', top: y / 844 * 100 + '%',
          width: width / 390 * 100 + '%', height: height / 844 * 100 + '%'
        });
        mark.getAnimations().forEach(animation => animation.cancel());
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
          mark.animate([{opacity: .35}, {opacity: 1}], {duration: 340, easing: 'ease-out'});
        }
      };
      if (image.complete && image.naturalWidth) reveal();
      else image.decode().then(reveal).catch(() => {
        if (current === request) full.textContent = 'Open the screen in a new tab';
      });
    });
  }
})();
