(() => {
  const practice = document.getElementById("connection-practice");
  if (!practice) return;
  const params = new URLSearchParams(location.search);
  const rc = params.get("path") === "rc";
  const v27 = rc && params.get("version") === "27";
  const assets = "../../_preview/illustrations/oled/";
  const boardHome = v27 ? "rc-v27-remote" : "rc-v28-remote";
  const rcActive = v27 ? "v27-rc-neutral" : "v28-rc-running";
  const stopMessage = "Wheels stopped";
  const go = (action, title, instruction, changes = {}) => ({ action, title, instruction, changes });

  const btSteps = [
    go("bluetooth", "Open Bluetooth", "On Home, tap Open Bluetooth."),
    go("android", "Open Android settings", "Pairing starts in Android. Tap Open Android settings."),
    go("pair", "Pair the example robot", "Select MiniHunterV2.8_0082. On a real phone, use your robot’s serial number and its configured PIN if asked."),
    go("return", "Return to Sinyas", "Once Android shows Paired, return to the Sinyas Bluetooth screen."),
    go("power", "Power on the board", "In this practice, the robot is already supported with both wheels raised. Power on the simulated FullVision board.", { oled: "auto-menu" }),
    go("mode", "Switch to REMOTE", "This practice starts in AUTO. Use MODE to reach REMOTE.", { oled: "rc-v28-remote" }),
    go("sw1", "Select BT MODE", "Tap SW1 to select Bluetooth on the OLED.", { oled: "bt-menu" }),
    go("sw2", "Open Bluetooth Drive", "Tap SW2. Leave Waiting for Sinyas open on the robot.", { oled: "bt-wait" }),
    go("connect", "Connect from Sinyas", "Tap Connect beside the paired module. Look for Mini Hunter above Connected and check the OLED.", { oled: "bt-v28-connected" }),
    go("home", "Return to Home", "Check that Mini Hunter appears above Connected. Tap the back arrow to return to Home."),
    go("drive", "Open Drive", "Tap Open Drive. The phone switches to landscape. Keep both sticks centered."),
    go("speed", "Select speed 1", "Tap the lowest speed preset before testing movement."),
    go("start", "Start the drive test", "Tap Start with both sticks centered."),
    go("free-drive", "Drive the robot", "Try forward and backward with the left stick, or steer left and right with the right stick. Hold Stop for 2 seconds when you finish.", { oled: "rc-v28-remote" }),
  ];

  const rcSteps = [
    go("ch3", "Plug in the throttle lead", "With the board off, drag the throttle plug to CH3. The three-pin female plug matches S, +, and −.", { ch3: true }),
    go("ch1", "Plug in the steering lead", "Drag the second three-pin female Dupont plug onto CH1.", { ch1: true }),
    go("power", "Power on the board", "The robot is on its stand and the board end of RC Cable V1 is already fitted in this practice. Power the board and receiver.", { oled: "auto-menu", led: "Slow green flash" }),
    go("bind", "Press BIND on the receiver", "Tap BIND once. The green indicator changes from a slow to a fast flash.", { led: "Fast green flash" }),
    go("tx-power", "Turn on the HT‑10A", "Turn on the transmitter with both sticks released.", { radio: "home" }),
    go("tx-ok", "Open the transmitter menu", "Press OK on the HT‑10A to enter its menu.", { radio: "menu" }),
    go("tx-down", "Highlight Pairing Settings", "Press Down until Pairing Settings is highlighted on the display.", { radio: "menu-pairing" }),
    go("tx-ok", "Open Pairing Settings", "Press OK to open the highlighted item.", { radio: "pairing" }),
    go("tx-ok", "Choose Start Pairing", "With Start Pairing highlighted, press OK.", { radio: "pairing-start" }),
    go("tx-ok", "Start binding", "With the orange Start control selected on the display, press OK. Look for a steady green receiver indicator.", { radio: "paired", led: "Steady green" }),
    go("tx-back", "Return to the home screen", "Use Back to see the channel values again.", { radio: "bound" }),
    go("center-radio", "Check both channels are centered", "Release the sticks. The home screen should show CH3 and CH1 near 1500.", { radio: "centered" }),
    go("mode", "Open the controller side", v27 ? "Use MODE to reach RC/RMT on V2.7." : "Use MODE to reach REMOTE on V2.8.", { oled: boardHome }),
    go("sw1", "Browse past BT MODE", "Tap SW1 once. BT MODE is the first option.", { oled: "bt-menu" }),
    go("sw1", "Select RC MODE", "Tap SW1 again to reach RC MODE.", { oled: "rc-menu" }),
    go("sw2", "Open RC Mode", v27 ? "Tap SW2. With a valid link and centered sticks, look for Trig:0 and Turn:0." : "Tap SW2. The receiver is already bound, so the OLED shows Running once it receives the signal.", { oled: rcActive, radio: "drive" }),
    go("throttle", "Check the left stick", "Move the left stick a little forward. CH3 controls throttle.", { movement: "throttle", oled: v27 ? "rc-v27-throttle-example" : rcActive }),
    go("center", "Release throttle", "Return both sticks to center and check that the wheels stop.", { movement: "", oled: rcActive }),
    go("steer", "Check the right stick", "Move the right stick a little to the right. CH1 controls steering.", { movement: "steer", oled: v27 ? "rc-v27-turn-example" : rcActive }),
    go("center", "Release steering", "Return both sticks to center. Check that the wheels are stopped.", { movement: "", oled: rcActive }),
  ];

  const steps = rc ? rcSteps : btSteps;
  const initial = { oled: "", radio: "off", led: "Off", ch1: false, ch3: false, movement: "" };
  let step = 0;
  let state = { ...initial };
  let wire = "";
  let drag;
  let dragGhost;
  let suppressedPlug;
  const el = id => document.getElementById(`practice-${id}`);
  const button = (action, text) => `<button type="button" data-action="${action}">${text}</button>`;
  const radioContent = {
    off: () => button("tx-power", "Turn on HT‑10A"),
    bound: () => button("center-radio", "Confirm centered sticks"),
    drive: () => button("center", "Release to center"),
  };
  const radioMenu = selected => `<strong>Settings</strong><div class="${selected ? "" : "is-selected"}">Channel Trim</div><div class="${selected ? "is-selected" : ""}">Pairing Settings</div>`;
  const pairingPanel = confirming => `<strong>Pairing Settings</strong>
    <div class="radio-rows">
      <div class="radio-row is-selected"><span>Start pairing</span><span class="${confirming ? "radio-confirm" : ""}">Start</span></div>
      <div class="radio-row"><span>RF signal</span><span>Enabled</span></div>
    </div>`;
  const radioScreens = {
    off: () => "Screen off",
    menu: () => radioMenu(false),
    "menu-pairing": () => radioMenu(true),
    pairing: () => pairingPanel(false),
    "pairing-start": () => pairingPanel(true),
    paired: () => '<strong>Pairing Settings</strong><div>Receiver linked</div>',
  };
  function channelScreen() {
    const throttle = state.movement === "throttle" ? 1620 : 1500;
    const steering = state.movement === "steer" ? 1620 : 1500;
    return `<strong>M-1 · MODEL${state.radio === "home" ? "" : " · Linked"}</strong>
      <div class="radio-value-grid">
        <div>CH3 · ${throttle}</div><div>CH1 · ${steering}</div>
        <div>CH4 · 1500</div><div>CH2 · 1500</div>
      </div>`;
  }

  const oledNames = {
    "auto-menu": "AUTO",
    "rc-v28-remote": "REMOTE",
    "rc-v27-remote": "RC/RMT",
    "bt-menu": "BT MODE",
    "bt-wait": "BT Mode. Waiting for Sinyas.",
    "bt-v28-connected": "BT Mode. Sinyas connected.",
    "rc-menu": "RC MODE. SW2 for START/STOP.",
    "v27-rc-neutral": "Trig:0. Turn:0.",
    "v28-rc-running": "RC Mode. Running.",
    "rc-v27-throttle-example": "Trig:24. Turn:0.",
    "rc-v27-turn-example": "Trig:0. Turn:24.",
  };
  const phoneFrame = el("sinyas-frame");
  practice.dataset.path = rc ? "rc" : "bluetooth";
  el("phone").hidden = rc;
  el("radio").hidden = !rc;
  if (rc) {
    el("radio-photo").src = el("radio-photo").dataset.src;
    const photo = el("radio-photo");
    const controlSurface = document.createElement("div");
    controlSurface.className = "practice-transmitter-face";
    photo.before(controlSurface);
    controlSurface.append(photo);
    controlSurface.insertAdjacentHTML("beforeend", button("throttle", "Left stick forward") + button("steer", "Right stick right"));
  }
  const paths = [...document.querySelectorAll(".practice-paths a")];
  paths[rc ? (v27 ? 2 : 1) : 0].setAttribute("aria-current", "page");
  el("next").href = rc ? "../first-use/power-off.html" : "../calibration/index.html";
  el("next").textContent = rc ? "Review how to power off" : "Go to Calibration";
  practice.hidden = false;

  function syncPhone() {
    phoneFrame.contentWindow?.postMessage({
      type: "sinyas-guide-step",
      action: steps[step]?.action ?? null,
      token: step,
    }, "*");
  }

  if (!rc) {
    window.addEventListener("message", event => {
      if (event.source !== phoneFrame.contentWindow) return;
      const data = event.data;
      if (data?.type === "sinyas-guide-ready") syncPhone();
      if (data?.type === "sinyas-guide-size" && Number.isFinite(data.height)) {
        phoneFrame.style.height = Math.max(200, Math.min(780, data.height)) + "px";
      }
      if (data?.type === "sinyas-guide-drive" && data.token === step && steps[step]?.action === "free-drive"
          && Number.isFinite(data.forward) && Number.isFinite(data.turn)) {
        setMotion(data.forward, data.turn);
      }
      if (data?.type === "sinyas-guide-action" && data.token === step && data.action === steps[step]?.action) {
        advance(false);
      }
      if (data?.type === "sinyas-guide-hint" && steps[step]) {
        el("feedback").textContent = "Follow the highlighted control for this step.";
      }
    });
    phoneFrame.src = phoneFrame.dataset.src;
  }

  const robot = el("robot");
  const { inner, robot: buildRobot, drawRobot } = window.ArenaLab;
  const startPose = { x: 0, y: 160, theta: -Math.PI / 2 };
  const pose = { ...startPose };
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  let previousTime = 0;
  let forward = 0;
  let turn = 0;
  buildRobot(robot);

  function moveRobot(seconds) {
    const angle = turn * 2.3 * seconds;
    const distance = forward * 420 * seconds;
    pose.x += Math.cos(pose.theta + angle / 2) * distance;
    pose.y += Math.sin(pose.theta + angle / 2) * distance;
    pose.theta += angle;

    const limit = inner - 135;
    const radius = Math.hypot(pose.x, pose.y);
    if (radius > limit) {
      pose.x *= limit / radius;
      pose.y *= limit / radius;
    }
    drawRobot(robot, pose, 0);
  }

  function animateRobot(time) {
    moveRobot(previousTime ? Math.min((time - previousTime) / 1000, .05) : 1 / 60);
    previousTime = time;
    frame = requestAnimationFrame(animateRobot);
  }

  function setMotion(nextForward, nextTurn) {
    nextForward = Math.abs(nextForward) < .04 ? 0 : nextForward;
    nextTurn = Math.abs(nextTurn) < .04 ? 0 : nextTurn;
    if (forward === nextForward && turn === nextTurn) return;
    const wasMoving = forward || turn;
    forward = nextForward;
    turn = nextTurn;
    const moving = forward || turn;
    const translation = forward > 0 ? "Moving forward" : forward < 0 ? "Reversing" : "";
    const rotation = turn > 0 ? "right" : turn < 0 ? "left" : "";
    el("wheels").textContent = translation && rotation ? translation + " and turning " + rotation
      : translation || (rotation ? "Turning " + rotation : stopMessage);
    if (!moving) {
      cancelAnimationFrame(frame);
      previousTime = 0;
      return;
    }
    if (reducedMotion.matches) moveRobot(.12);
    else if (!wasMoving) {
      moveRobot(.05);
      frame = requestAnimationFrame(animateRobot);
    }
  }

  function draw() {
    const active = steps[step];
    el("step").textContent = active ? `Step ${step + 1} of ${steps.length}` : "Practice complete";
    el("title").textContent = active?.title ?? "You finished the connection check";
    el("instruction").textContent = active?.instruction ?? (rc
      ? "You wired the HT‑10A receiver, confirmed the RC link, and stopped the wheels by returning the sticks to center."
      : "You paired in Android, confirmed the Mini Hunter profile, tested the controls, and ended the drive session.");
    const screen = el("oled");
    screen.hidden = !state.oled;
    el("board-off").hidden = Boolean(state.oled);
    practice.querySelector('[data-action="power"]').hidden = Boolean(state.oled);
    if (state.oled) {
      screen.src = `${assets}${state.oled}.svg`;
      screen.alt = oledNames[state.oled];
    } else {
      screen.removeAttribute("src");
    }
    el("board-reading").hidden = !state.oled;
    el("board-reading").textContent = state.oled ? oledNames[state.oled] : "";
    if (rc) setMotion(state.movement === "throttle" ? .55 : 0, state.movement === "steer" ? .7 : 0);
    else if (active?.action !== "free-drive") setMotion(0, 0);
    if (rc) {
      el("receiver-led").textContent = state.led;
      const light = practice.querySelector(".practice-receiver-light");
      light.toggleAttribute("data-lit", state.led !== "Off");
      light.dataset.flash = state.led.startsWith("Slow") ? "slow" : state.led.startsWith("Fast") ? "fast" : "";
      drawWiring();
      el("radio-screen").innerHTML = radioScreens[state.radio]?.() ?? channelScreen();
      el("radio-screen").classList.toggle("radio-off", state.radio === "off");
      el("transmitter-buttons").innerHTML = radioContent[state.radio]?.() ?? "";
      for (const stick of practice.querySelectorAll(".practice-transmitter-face button")) {
        stick.hidden = state.radio !== "drive";
      }
    } else {
      syncPhone();
    }
    for (const control of practice.querySelectorAll("[data-action]")) {
      control.toggleAttribute("data-expected", control.dataset.action === active?.action);
      control.disabled = !active;
    }
    el("finish").hidden = Boolean(active);
  }

  function advance(focus = true) {
    Object.assign(state, steps[step].changes);
    step += 1;
    el("feedback").textContent = "";
    draw();
    if (focus) el("title").focus({ preventScroll: true });
  }

  function drawWiring() {
    practice.querySelector(".practice-wiring-hint").hidden = state.ch1 && state.ch3;
    const expected = steps[step]?.action;
    for (const plug of practice.querySelectorAll("[data-wire]")) {
      const key = plug.dataset.wire;
      plug.hidden = state[key];
      plug.disabled = expected !== "ch1" && expected !== "ch3";
      plug.toggleAttribute("data-expected", !wire && key === expected);
      plug.setAttribute("aria-pressed", String(key === wire));
    }
    for (const port of practice.querySelectorAll("[data-channel]")) {
      const key = port.dataset.channel;
      port.toggleAttribute("data-connected", Boolean(state[key]));
      port.toggleAttribute("data-expected", Boolean(wire) && expected === key);
      port.disabled = state[key] || (expected !== "ch1" && expected !== "ch3");
      port.setAttribute("aria-label", `${key.toUpperCase()} receiver channel${state[key] ? ", plug fitted" : ""}`);
    }
  }

  function fitPlug(channel) {
    if (wire && wire === channel && steps[step]?.action === channel) {
      wire = "";
      advance();
      return;
    }
    el("feedback").textContent = "Match the lead and the highlighted channel. Throttle uses CH3 and steering uses CH1.";
    wire = "";
    drawWiring();
  }

  practice.addEventListener("click", event => {
    const plug = event.target.closest("[data-wire]");
    if (plug) {
      if (event.detail && suppressedPlug?.element === plug && performance.now() < suppressedPlug.until) return;
      wire = plug.dataset.wire;
      drawWiring();
      return;
    }
    const port = event.target.closest("[data-channel]");
    if (port) {
      fitPlug(port.dataset.channel);
      return;
    }
    const control = event.target.closest("[data-action]");
    if (!control || !steps[step]) return;
    const action = control.dataset.action;
    if (steps[step].action !== action) {
      el("feedback").textContent = "Follow the highlighted control for this step.";
    } else {
      advance();
    }
  });

  practice.addEventListener("pointerdown", event => {
    const plug = event.target.closest("[data-wire]");
    if (plug && !plug.disabled && event.button === 0) {
      drag = { plug, pointer: event.pointerId, x: event.clientX, y: event.clientY };
      plug.setPointerCapture(event.pointerId);
    }
  });
  practice.addEventListener("pointermove", event => {
    if (drag?.pointer !== event.pointerId) return;
    if (!dragGhost) {
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 6) return;
      wire = drag.plug.dataset.wire;
      dragGhost = document.createElement("div");
      dragGhost.className = "practice-drag-ghost";
      dragGhost.setAttribute("aria-hidden", "true");
      dragGhost.innerHTML = '<span class="practice-dupont"></span>';
      document.body.append(dragGhost);
      drawWiring();
    }
    dragGhost.style.left = `${event.clientX}px`;
    dragGhost.style.top = `${event.clientY}px`;
  });
  practice.addEventListener("pointerup", event => {
    if (drag?.pointer !== event.pointerId) return;
    const plug = drag.plug;
    drag = undefined;
    if (!dragGhost) return;
    dragGhost.remove();
    dragGhost = undefined;
    suppressedPlug = { element: plug, until: performance.now() + 250 };
    const port = document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-channel]");
    if (port) fitPlug(port.dataset.channel);
    else {
      wire = "";
      drawWiring();
    }
  });
  practice.addEventListener("pointercancel", event => {
    if (drag?.pointer !== event.pointerId) return;
    drag = undefined;
    dragGhost?.remove();
    dragGhost = undefined;
    wire = "";
    drawWiring();
  });
  el("reset").addEventListener("click", () => {
    step = 0;
    if (!rc) phoneFrame.src = phoneFrame.dataset.src;
    wire = "";
    state = { ...initial };
    setMotion(0, 0);
    Object.assign(pose, startPose);
    drawRobot(robot, pose, 0);
    el("feedback").textContent = "";
    draw();
    el("title").focus();
  });
  drawRobot(robot, pose, 0);
  draw();
})();
