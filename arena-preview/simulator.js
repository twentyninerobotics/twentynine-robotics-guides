const find = id => document.getElementById(id);
ArenaLab.motionControls(find('motion-controls'));
const {presets} = LineRecovery;
const phaseNames = {
  drive: 'Driving forward', beforeReverse: 'Neutral pause', reverse: 'Backing away',
  beforeTurn: 'Neutral pause', turn: 'Turning', settle: 'Settling',
};
const hitNames = ['—', 'Left', 'Right', 'Both'];
const {outer, edge: axisDistance, line: readSensors, drawRobot} = ArenaLab;
const dt = 0.002;
const maxRun = 10;

let tuning = [...presets.one];
let model, settings, saved, running = false, animation = 0, dirty = false;

function readSettings() {
  return {
    ...LineRecovery.settings(tuning),
    shape: find('shape').value, approach: find('approach').value, placement: find('placement').value,
    preset: find('preset').selectedOptions[0].textContent,
    forward: find('forward').valueAsNumber, ...ArenaLab.motionSettings(find('motion-controls')),
  };
}

function theoreticalSpeed(config) {
  return Math.PI * config.diameter * config.rpm / 60;
}

function startPose(approach, placement, shape) {
  if (placement === 'backward') return {x:0,y:-440,theta:Math.PI/2};
  if (placement !== 'approach') {
    return ArenaLab.boundaryPlacement(shape, {'left-line':1,'right-line':2,'both-line':3}[placement]);
  }
  const angle = approach === 'left' ? 0.28 : approach === 'right' ? -0.28 : 0;
  const x = approach === 'left' ? -150 : approach === 'right' ? 150 : 0;
  return {x, y: 88, theta: -Math.PI / 2 + angle};
}

function resetModel(info = '') {
  running = false;
  cancelAnimationFrame(animation);
  settings = readSettings();
  find('approach').disabled = settings.placement !== 'approach';
  dirty = false;
  model = {
    pose: startPose(settings.approach, settings.placement, settings.shape), phase: 'drive', elapsed: 0, total: 0,
    hit: 0, bothCount: 0, trail: [],
    backup: null, pivot: null, turnStart: null, done: '', wheels: {left: 0, right: 0},
  };
  model.pose.motion = ArenaLab.dynamics(settings.seed);
  pushPoint();
  find('status').textContent = info || 'Run a baseline, then change one value and run again.';
  draw();
}

function finish(reason) {
  running = false;
  model.done = reason;
  pushPoint();
  find('status').textContent = reason === 'Example complete'
    ? 'The 10-second example is complete. Keep this path to compare it with another run.'
    : reason === 'Rear axle left the arena'
      ? 'The rear axle passed the outer edge. Compare a lower approach speed or a different recovery.'
      : 'Both sensors still saw white after the selected number of consecutive recoveries.';
}

function integrate(left, right) {
  ArenaLab.move(model.pose, model.wheels, left, right, settings, dt);
}

function step() {
  const hit = readSensors(model.pose,settings.shape);
  const previous = model.phase;
  const drive = LineRecovery.step(model,model.pose,hit,model.total*1000,settings);
  if (previous !== model.phase) pushPoint();
  if (model.out) { finish('Outside-arena stop'); return; }
  integrate(...(drive ?? [settings.forward,settings.forward]));
  model.total += dt;
  if (axisDistance(model.pose.x,model.pose.y,settings.shape) > outer) finish('Rear axle left the arena');
  else if (model.total >= maxRun) finish('Example complete');
}

function pushPoint() {
  const point = [Math.round(model.pose.x), Math.round(model.pose.y)];
  const previous = model.trail.at(-1);
  if (!previous || point[0] !== previous[0] || point[1] !== previous[1]) model.trail.push(point);
}

function path(points) {
  return points.map(([x, y], index) => `${index ? 'L' : 'M'}${x} ${y}`).join(' ');
}

function updateReading(id, value) {
  const element = find(id);
  if (element.textContent !== value) element.textContent = value;
}

function draw() {
  const hit = readSensors(model.pose, settings.shape);
  const compatible = saved?.shape === settings.shape;
  find('circle-arena').setAttribute('visibility', settings.shape === 'circle' ? 'visible' : 'hidden');
  find('square-arena').setAttribute('visibility', settings.shape === 'square' ? 'visible' : 'hidden');
  updateReading('arena-description', `48-inch ${settings.shape} · 2-inch white line`);
  drawRobot(find('robot'), model.pose, hit);
  find('live-trail').setAttribute('d', path(model.trail));
  find('saved-trail').setAttribute('d', compatible ? path(saved.trail) : '');
  const ghost = find('saved-pose');
  ghost.setAttribute('visibility', compatible ? 'visible' : 'hidden');
  if (compatible) {
    drawRobot(ghost, saved.pose, 0);
  }
  updateReading('phase', model.done || (running ? phaseNames[model.phase] : model.total ? 'Paused' : 'Ready'));
  updateReading('hit', hitNames[model.hit]);
  updateReading('sensors', `${hit & 1 ? 'White' : 'Black'} / ${hit & 2 ? 'White' : 'Black'}`);
  updateReading('reverse', model.backup ? `${model.backup[0]} mm · ${model.backup[1]} ms` : '—');
  updateReading('pivot', model.pivot ? model.pivot[2] ? 'Skipped (0 ms)' : `${model.pivot[0]}°${model.pivot[0] ? model.pivot[1] > 0 ? ' right' : ' left' : ''}` : '—');
  updateReading('baseline', saved ? compatible
    ? `Saved run: ${saved.description}${saved.backup ? ` · last reverse ${saved.backup[0]} mm` : ''}${saved.pivot ? ` · last pivot ${saved.pivot[0]}°` : ''}.`
    : 'Saved path is hidden while viewing a different arena shape.' : 'No comparison path saved.');
  updateReading('run', running ? 'Pause' : model.total && !dirty && !model.done ? 'Resume' : 'Run');
  find('save').disabled = running || model.trail.length < 2;
  find('clear').disabled = !saved;
}

function showSpeed() {
  const current = readSettings();
  const theoretical = theoreticalSpeed(current) / 1000;
  find('top-speed').textContent = Number.isFinite(theoretical * current.effective)
    ? `Theoretical ${theoretical.toFixed(2)} m/s · modeled ${(theoretical * current.effective / 100).toFixed(2)} m/s at full power.` : '';
}

function renderFields() {
  LineRecovery.editFields(find('fields'),find('group').value,tuning,markDirty);
}

function validate() {
  if (!find('controls').reportValidity()) return false;
  const invalid = LineRecovery.invalidField(tuning);
  if (invalid !== -1) {
    find('group').value = invalid < 4 ? 'left' : invalid < 8 ? 'right' : invalid < 12 || invalid === 18 ? 'both' : 'shared';
    renderFields();
    find('controls').reportValidity();
    find('status').textContent = 'Check the highlighted Line Tune value before running.';
    return false;
  }
  if (!LineRecovery.timingsFit(tuning)) {
    find('status').textContent = 'Reverse limit must cover the minimum reverse times and the line-clear time.';
    return false;
  }
  return true;
}

function markDirty() {
  if (running) {
    running = false;
    cancelAnimationFrame(animation);
  }
  dirty = true;
  find('status').textContent = 'Settings changed. Run starts a new example. Keep this path first if you want to compare it.';
  draw();
  showSpeed();
}

find('controls').addEventListener('submit', event => event.preventDefault());
find('group').addEventListener('change', renderFields);
for (const id of ['shape', 'approach', 'placement', 'forward', ...Array.from(find('motion-controls').querySelectorAll('[data-motion]'), field => field.id)]) {
  find(id).addEventListener('input', () => {
    if (['shape','approach','placement'].includes(id)) resetModel();
    else markDirty();
  });
}
find('preset').addEventListener('change', event => {
  tuning = [...presets[event.target.value]];
  renderFields();
  markDirty();
});
find('run').addEventListener('click', () => {
  if (running) {
    running = false;
    cancelAnimationFrame(animation);
    find('status').textContent = 'Paused. Save your path or resume the run.';
    draw();
    return;
  }
  if (!validate()) return;
  if (dirty || model.done) resetModel();
  running = true;
  find('status').textContent = 'Simulation running. Pause to inspect the path and readings.';
  let then = performance.now();
  let pending = 0;
  function frame(now) {
    pending += Math.min(0.08, (now - then) / 1000) * Number(find('playback').value);
    then = now;
    while (pending >= dt && running) { step(); pending -= dt; }
    pushPoint();
    draw();
    if (running) animation = requestAnimationFrame(frame);
  }
  draw();
  animation = requestAnimationFrame(frame);
});
find('reset').addEventListener('click', () => resetModel());
find('save').addEventListener('click', () => {
  const name = settings.placement === 'approach' ? settings.approach === 'both' ? 'head-on' : `${settings.approach} side leads`
    : find('placement').selectedOptions[0].textContent;
  saved = {shape: settings.shape, trail: [...model.trail], pose: {...model.pose}, backup: model.backup, pivot: model.pivot,
    description: `${settings.preset} base · ${settings.mass} kg · ${name} · ${settings.forward}% approach · ${settings.hardness} tires · μ ${settings.blackGrip}/${settings.whiteGrip}${settings.variation ? ` · seed ${settings.seed}` : ''}`};
  find('status').textContent = 'Path saved. Change a setting and press Run to compare.';
  draw();
});
find('clear').addEventListener('click', () => { saved = null; draw(); });

renderFields();
ArenaLab.robot(find('robot'));
ArenaLab.robot(find('saved-pose'), 'ghost');
resetModel();
showSpeed();
