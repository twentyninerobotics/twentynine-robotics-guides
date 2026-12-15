const el = id => document.getElementById(id);
const {clamp, point, edge, line, outer, move, drawRobot, robot, dynamics, random} = ArenaLab;
ArenaLab.motionControls(el('motion-controls'));
const rad = Math.PI / 180;
const dt = 0.01;
const query = new URLSearchParams(location.search);
const autoPractice = query.get('practice') === 'auto';
const customDraftMode = 7;
const practiceDraft = autoPractice ? window.OpeningDraft?.parse(query.get('draft')) : null;
const searchModes = ['1 · Creep forward', '2 · Spin left', '3 · Spin right', '4 · Search forward'];
const searchDefaults = [20,35,35,30];
const sensors = ArenaLab.distanceSensors;
const defaults = {scan: 50, attackDistance: 25, scanPower: 40, attackPower: 100, kp: .6, kd: .01,
  cap: 50, delay: 0, classicPower: 50, frontPower: 40, outerPower: 60, forward: 0};
const keys = new Set();
const stockLine = LineRecovery.settings(LineRecovery.presets.one);
let quickValues = [...LineRecovery.presets.one], quickTune = stockLine;
const svg = el('ring');
let a, b, config, running = false, frameId = 0, drag = null, time = 0, outcome = '';

for (const [id, selected] of [['our-mode', 0], ['their-mode', 2]]) {
  searchModes.forEach((label, value) => el(id).add(new Option(label, value, false, value === selected)));
}
if (autoPractice) {
  document.title = 'Practice Auto modes · Mini Hunter';
  document.body.classList.add('auto-practice');
  el('lab-title').textContent = 'Auto modes arena';
  el('mode').value = 'battle';
  el('start-delay-setting').hidden = false;
  el('practice-playback-setting').hidden = false;
  el('our-mode-setting').firstChild.textContent = 'Mini Hunter Auto mode';
  el('position').parentElement.firstChild.textContent = 'Starting placement';
  el('reset').textContent = 'Reset run';
  el('options').setAttribute('aria-label', 'Auto modes practice controls');
  const settings = el('options');
  const more = document.createElement('details');
  const summary = document.createElement('summary');
  summary.textContent = 'Tracking, sensors, and motion';
  more.append(summary, ...settings.querySelectorAll(':scope > fieldset, :scope > details'));
  const tuning = document.createElement('div');
  tuning.className = 'row settings-row';
  tuning.append(...['method', 'our-search', 'their-search', 'their-method'].map(id => el(id).closest('label')));
  more.insertBefore(tuning, summary.nextSibling);
  settings.insertBefore(more, el('status'));
  const arena = el('ring').closest('.arena-panel');
  const readings = document.createElement('details');
  readings.className = 'practice-readings';
  const readingsLabel = document.createElement('summary');
  readingsLabel.textContent = 'Sensor and motor readings';
  const motorReadings = el('command').closest('dl');
  arena.insertBefore(readings, el('readings'));
  readings.append(readingsLabel, el('readings'), motorReadings);
  ['5 · Left opening', '6 · Right opening', '7 · Flag drop'].forEach((label, i) => {
    el('our-mode').add(new Option(label, i + 4));
  });
  if (practiceDraft) {
    el('our-mode').add(new Option('Custom draft from Modes Tune',customDraftMode,false,true));
    const placement = {'0':'normal','1':'left-line','2':'right-line','3':'both-line'}[query.get('placement')];
    if (placement) el('position').value = placement;
    el('our-search').value = searchDefaults[practiceDraft.base - 1] ?? 20;
  }
}
el('readings').innerHTML = sensors.map(([name], index) => `<div id="sensor${index}"><dt>${name}</dt><dd>—</dd></div>`).join('');
el('beams').innerHTML = sensors.map((_, i) => `<path id="field${i}" class="field"/><line id="ray${i}" class="ray"/>`).join('');
robot(el('robot'));
robot(el('opponent'), 'target');

function pose(x, y, theta, offset = 0, motionConfig = config) {
  return {x, y, theta, wheels: {left: 0, right: 0}, previousError: null, rate: 0, nearSteer: 0,
    motion: dynamics(motionConfig.seed + offset), noise: random(motionConfig.seed * 13 + 7 + offset),
    sampleDue: 0, sample: null, direction: null, turnAt: 0, lockedUntil: 0, firstSeen: null,
    response: null, lineRun: {phase:'drive',bothCount:0}, out: false};
}

function values() {
  const number = id => el(id).valueAsNumber;
  return {mode: el('mode').value, shape: el('shape').value, ...ArenaLab.motionSettings(el('motion-controls')),
    startDelay: autoPractice ? Number(el('start-delay').value) : 0,
    playback: autoPractice ? Number(el('practice-playback').value) : 1,
    position: el('position').value, lineTune:quickTune, fov: number('fov'), sampleMs: number('sample'),
    our: {method: el('method').value, base: Number(el('our-mode').value), search: number('our-search'), scan: number('scan'),
      attackDistance: number('attack-distance'), scanPower: number('scan-power'), attackPower: number('attack-power'),
      kp: number('kp'), kd: number('kd'), cap: number('turn-limit'), delay: number('delay'),
      classicPower: number('classic-power'), frontPower: number('front-power'), outerPower: number('outer-power'), forward: number('forward')},
    their: {...defaults, method: el('their-method').value, base: Number(el('their-mode').value), search: number('their-search')}};
}

function validate(report) {
  const fields = [...el('options').querySelectorAll('input')].filter(field => !field.closest('#line-quick'));
  const invalid = fields.find(field => !field.validity.valid);
  if (invalid || el('attack-distance').valueAsNumber > el('scan').valueAsNumber) {
    if (report && invalid) {
      for (let details = invalid.closest('details'); details; details = details.parentElement.closest('details')) {
        details.open = true;
      }
      invalid.reportValidity();
    }
    el('status').textContent = invalid ? 'Check the numeric settings before running.' : 'Attack distance must be at or below Scan distance.';
    return false;
  }
  return true;
}

function updateVisibility() {
  const mode = el('mode').value, battle = mode === 'battle', classic = el('method').value === 'classic';
  const auto = battle || autoPractice;
  el('battle-settings').hidden = !auto;
  document.querySelectorAll('[data-auto-opponent]').forEach(field => { field.hidden = !battle; });
  el('classic-fields').hidden = !classic;
  el('classic-power').closest('label').hidden = auto;
  el('classic-auto').hidden = !classic || !auto;
  el('pid-fields').hidden = classic;
  el('forward-field').hidden = auto;
  el('scan-field').hidden = el('attack-field').hidden = !auto;
  el('rival-reading').hidden = el('center-reading').hidden = !battle;
  el('pad').hidden = mode !== 'controller';
  el('opponent').style.cursor = mode === 'manual' ? 'grab' : 'default';
  el('instructions').textContent = {
    manual: autoPractice ? 'Drag the gold opponent before or during the run. Reset run restores the starting placement.' : 'Drag the target anywhere inside the arena. Press Run to see Mini Hunter turn toward it.',
    controller: 'Press Run, then use ↑ ↓ to drive and ← → to steer the target. The on-screen arrows also work.',
    battle: 'Choose a base mode for each robot. It decides how the robot searches when its sensors see nothing.',
  }[mode];
  el('field-help').textContent = classic
    ? 'Classic waits for the turn delay, then pivots at a fixed power. A center hit can drive forward.'
    : 'Kp sets how strongly it turns toward an off-center target. Kd responds to changes in the error. Turn limit caps steering power.';
}

function placeRobots(arena = config) {
  const p = arena.position;
  const placePair = autoPractice || arena.mode === 'battle';
  const make = (x,y,theta,offset) => pose(x,y,theta,offset,arena);
  const paired = (x,y,theta) => [make(x,y,theta,0),make(-x,-y,theta+Math.PI,41)];
  if (p === 'side') return [make(-145,95,-Math.PI/2,0),make(145,95,-Math.PI/2,41)];
  if (p === 'back') return paired(0,-95,-Math.PI/2);
  if (p === 'face') return paired(0,255,-Math.PI/2);
  if (p === 'backward') return placePair ? paired(0,-440,Math.PI/2) : [make(0,-440,Math.PI/2,0),make(125,125,-Math.PI/2,41)];
  if (p.endsWith('-line')) {
    const hit = {'left-line':1, 'right-line':2, 'both-line':3}[p];
    const {x,y,theta} = ArenaLab.boundaryPlacement(arena.shape,hit);
    return placePair ? paired(x,y,theta) : [make(x,y,theta,0),make(125,115,-Math.PI/2,41)];
  }
  return placePair ? paired(-110,250,-Math.PI/2+.18) : [make(0,195,-Math.PI/2,0),make(190,-190,Math.PI/2,41)];
}

function reset() {
  running = false;
  cancelAnimationFrame(frameId);
  keys.clear();
  time = 0;
  outcome = '';
  const valid = validate(false);
  if (valid) config = values();
  else config = {...config, mode: el('mode').value, shape: el('shape').value, position: el('position').value};
  [a,b] = placeRobots();
  updateVisibility();
  if (valid) el('status').textContent = 'Settings affect the simulation only.';
  draw();
}

// Intersect an optical ray with the other robot's oriented footprint.
function rayDistance(start, angle, target, limit) {
  const dx = start.x - target.x, dy = start.y - target.y;
  const c = Math.cos(target.theta), s = Math.sin(target.theta);
  const origins = [dx*c + dy*s, -dx*s + dy*c];
  const directions = [Math.cos(angle-target.theta), Math.sin(angle-target.theta)];
  let entry = 0, exit = limit;
  for (const [i, low, high] of [[0,-55,125],[1,-90,90]]) {
    if (Math.abs(directions[i]) < 1e-8) {
      if (origins[i] < low || origins[i] > high) return null;
      continue;
    }
    const first = (low-origins[i])/directions[i], last = (high-origins[i])/directions[i];
    entry = Math.max(entry, Math.min(first,last));
    exit = Math.min(exit, Math.max(first,last));
    if (entry > exit) return null;
  }
  return entry;
}

function sense(source, target, noisy = false, sensorConfig = config) {
  const spread = sensorConfig.fov / 2;
  return sensors.map(([, forward, side, direction]) => {
    const start = point(source, forward, side);
    const angle = source.theta + direction * rad;
    let best = Infinity, offset = 0;
    for (const delta of [0, -spread/2, spread/2, -spread, spread]) {
      const distance = rayDistance(start, angle + delta * rad, target, 800);
      if (distance !== null && distance < best) { best = distance; offset = delta; }
    }
    const jitter = noisy && sensorConfig.variation ? (source.noise()-.5)*4 : 0;
    return {offset, length: Number.isFinite(best) ? best : 800, close: best < 100,
      distance: best >= 100 && best <= 800 ? clamp(Math.round(best/10+jitter),10,80) : Infinity};
  });
}

function sample(source,target,at = time,sensorConfig = config) {
  if (source.sample && at+.00001 < source.sampleDue) return source.sample;
  source.sample = sense(source,target,true,sensorConfig);
  source.sampleDue = at + sensorConfig.sampleMs / 1000;
  return source.sample;
}

function targetFor(rays, settings, unit, battle = false) {
  const distances = rays.map(r => battle && r.close ? 10 : r.distance);
  const [outerLeft, left, center, right, outerRight] = distances.map(cm => Math.max(0, settings.scan-cm+1));
  const front = Math.max(left, center, right), outside = Math.max(outerLeft, outerRight);
  const pid = settings.method === 'pid';
  if (outside > ((!front || pid) ? (front ? front + 5 : 0) : Infinity)) {
    return {error: outerLeft >= outerRight ? -100 : 100, outer: true, centered: false, distance: Math.min(distances[0],distances[4])};
  }
  if (!front) return null;
  const centerSuperseded = Boolean(pid && center && Math.max(left,right) > center+5);
  const centered = Boolean(center && !centerSuperseded);
  const error = clamp(Math.trunc((right-left) * 100 / (left+right+(centered ? center : 0))), -75, 75);
  return {error: !centered && !error ? unit?.previousError > 0 ? 1 : -1 : error, outer: false, centered, centerSuperseded,
    distance: Math.min(...distances.slice(1,4)), frontDistance: distances[2]};
}

function spin(power, direction) { return [power*direction, -power*direction]; }

function fallback(settings, battle) {
  if (!battle) return [0,0];
  if (settings.base === 1 || settings.base === 2) return spin(settings.search,settings.base === 1 ? -1 : 1);
  return [settings.search,settings.search];
}

function steering(unit, target, settings, battle, at = time) {
  unit.action = battle ? 'Search' : 'Waiting for target';
  if (!target) {
    unit.previousError = unit.direction = null;
    unit.rate = unit.nearSteer = unit.lockedUntil = 0;
    return fallback(settings, battle);
  }
  const close = target.centered && target.frontDistance <= settings.attackDistance;
  unit.action = 'Steer';
  if (settings.method === 'classic') {
    const direction = target.centered ? 0 : Math.sign(target.error);
    if (unit.direction !== direction) { unit.direction = direction; unit.turnAt = at; }
    if (!direction) {
      const power = battle ? (close ? settings.attackPower : settings.scanPower) : settings.forward;
      unit.action = battle ? close ? 'Attack' : 'Scan' : 'Centered';
      return [power,power];
    }
    if (Math.round((at-unit.turnAt)*1000) < settings.delay) return [0,0];
    return spin(battle ? (target.outer ? settings.outerPower : settings.frontPower) : settings.classicPower, direction);
  }
  if (target.outer) {
    unit.previousError = null; unit.rate = unit.nearSteer = unit.lockedUntil = 0;
    return spin(settings.cap, Math.sign(target.error));
  }
  const near = target.distance <= settings.attackDistance + 10;
  if (close) unit.lockedUntil = at + .04;
  else if (target.distance > settings.attackDistance + 3 || target.centerSuperseded) unit.lockedUntil = 0;
  const locked = unit.lockedUntil > at;
  const forward = battle ? (locked ? settings.attackPower : target.centered || near ? settings.scanPower : 0)
    : target.centered || near ? settings.forward : 0;
  if (battle && locked) unit.action = 'Attack';
  else if (battle && forward) unit.action = 'Scan';
  const rate = unit.previousError === null ? 0 : (target.error-unit.previousError)/dt;
  unit.previousError = target.error;
  unit.rate += .25 * (rate-unit.rate);
  const distanceRatio = clamp((target.distance-settings.attackDistance)/Math.max(1,settings.scan-settings.attackDistance),0,1);
  const nearLimit = Math.floor(settings.cap*.6);
  const limit = nearLimit + Math.floor((settings.cap-nearLimit)*distanceRatio);
  let turn = clamp(Math.trunc(settings.kp*target.error+settings.kd*unit.rate),-limit,limit);
  if (locked && !forward) return [0,0];
  if (!forward) {
    if (target.centered && Math.abs(target.error) <= 10) return [0,0];
    const side = Math.sign(target.error);
    return spin(side*turn > 0 ? Math.max(Math.min(limit,20),side*turn) : 0,side);
  }
  if (near) {
    const trim = Math.min(limit,forward/4);
    if (target.centered && Math.abs(target.error)<=10) turn = 0;
    unit.nearSteer = Math.trunc((unit.nearSteer*3 + clamp(turn,-trim,trim))/4);
    return [forward+Math.min(unit.nearSteer,0),forward-Math.max(unit.nearSteer,0)];
  }
  unit.nearSteer = 0;
  return [clamp(forward+turn,0,100),clamp(forward-turn,0,100)];
}

function manualCommand() {
  const forward = (Number(keys.has('ArrowUp')) - Number(keys.has('ArrowDown'))) * 48;
  const turn = (Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'))) * 30;
  return [forward+turn,forward-turn];
}

function resolveContact(automated, a, b, at = time) {
  const ac = point(a,35,0), bc = point(b,35,0);
  const dx = bc.x-ac.x, dy = bc.y-ac.y;
  let overlap = Infinity, normal;
  for (const axis of [a.theta,a.theta+Math.PI/2,b.theta,b.theta+Math.PI/2]) {
    const projection = dx*Math.cos(axis)+dy*Math.sin(axis);
    const extent = theta => ArenaLab.bodySize/2*(Math.abs(Math.cos(axis-theta))+Math.abs(Math.sin(axis-theta)));
    const penetration = extent(a.theta)+extent(b.theta)-Math.abs(projection);
    if (penetration <= 0) return;
    if (penetration < overlap) { overlap = penetration; normal = axis+(projection<0 ? Math.PI:0); }
  }
  const nx = Math.cos(normal), ny = Math.sin(normal);
  const forwardA = Math.cos(normal-a.theta), forwardB = Math.cos(normal-b.theta);
  const approach = a.motion.lon*forwardA-b.motion.lon*forwardB;
  const share = automated ? clamp(.5 - (a.motion.lon*forwardA+b.motion.lon*forwardB)/2200,.22,.78) : 1;
  a.x -= nx*overlap*share; a.y -= ny*overlap*share;
  b.x += nx*overlap*(1-share); b.y += ny*overlap*(1-share);
  if (approach > 110 && at >= (a.contactAt ?? 0)) {
    a.contactAt = at+.13;
    for (const [unit,sign] of [[a,-1],[b,1]]) {
      if (unit === b && !automated) continue;
      const side = Math.sin(normal-unit.theta)*sign;
      unit.motion.slip += side * approach * .30;
      unit.motion.yaw += side * Math.min(2.2,approach*.0025);
      unit.motion.lon *= .78;
    }
  }
}

function driveFor(unit, target, setup, arena, at, battle, tune, opening = null) {
  if (unit.out) return [0,0];
  if (opening) {
    unit.action = 'Opening move · line sensing paused';
    return opening;
  }
  const fresh = unit.lineRun.phase === 'drive';
  const recovery = LineRecovery.step(unit.lineRun,unit,line(unit,arena.shape),at*1000,tune);
  if (!recovery) return steering(unit,target,setup,battle,at);
  if (fresh) {
    unit.previousError = unit.direction = null;
    unit.rate = unit.nearSteer = unit.lockedUntil = 0;
  }
  unit.action = 'Line recovery';
  unit.out ||= Boolean(unit.lineRun.out);
  return recovery;
}

function stepPair(arena, first, second, at, advance = true) {
  const battle = arena.mode === 'battle';
  const auto = battle || autoPractice;
  const mode = arena.our.base;
  const custom = autoPractice && mode === customDraftMode ? practiceDraft : null;
  const draftStep = custom && OpeningDraft.at(custom.steps,at*1000);
  const options = mode >= searchModes.length
    ? {...arena.our, base: custom?.base ? custom.base - 1 : 0}
    : arena.our;
  const left = mode === 4;
  const opening = custom ? draftStep.command
    : !autoPractice || (mode !== 4 && mode !== 5) || at >= .625 ? null
    : at < .075 ? (left ? [-100,100] : [100,-100]) : (left ? [100,30] : [30,100]);
  if (custom && !opening && !custom.base) {
    first.command = [0,0];
    first.action = 'Opening complete · stopped';
    first.draftFinished = true;
    return null;
  }
  const target = targetFor(sample(first,second,at,arena),options,first,auto);
  first.command = driveFor(first,target,options,arena,at,auto,arena.lineTune,opening);
  second.command = battle
    ? driveFor(second,targetFor(sample(second,first,at,arena),arena.their,second,true),arena.their,arena,at,true,stockLine)
    : arena.mode === 'controller' ? manualCommand() : [0,0];
  if (advance) {
    if (!first.out) move(first,first.wheels,...first.command,arena,dt);
    if (arena.mode !== 'manual' && !second.out) move(second,second.wheels,...second.command,arena,dt);
    resolveContact(arena.mode !== 'manual',first,second,at);
    first.out ||= edge(first.x,first.y,arena.shape)>outer;
    if (arena.mode !== 'manual') second.out ||= edge(second.x,second.y,arena.shape)>outer;
  }
  return target;
}

function tick() {
  time += dt;
  const elapsed = time - config.startDelay;
  if (elapsed <= 0) return;
  const target = stepPair(config,a,b,elapsed);
  if (autoPractice && config.our.base === 6 && elapsed <= .35 && !a.out) a.action = 'Flag dropped · Mode 1 search';
  if (!target) a.firstSeen = a.response = null;
  else if (a.firstSeen === null) a.firstSeen = time;
  if (target && a.action !== 'Line recovery' && a.response === null && a.command.some(value => Math.abs(value)>0)) {
    a.response = Math.round((time-a.firstSeen)*1000);
  }
  if (a.draftFinished || a.out || b.out || elapsed >= (config.mode === 'battle' ? 30 : 45)) {
    outcome = a.draftFinished ? 'Opening complete · stopped'
      : a.out && b.out ? 'Both out' : a.out ? 'Mini Hunter out' : b.out ? 'Target out' : 'Time complete';
    running = false;
    el('status').textContent = 'Run complete. Reset to try another setting.';
  }
}

function draw() {
  const rays = running && a.sample ? a.sample : sense(a,b);
  const battle = config.mode === 'battle' || autoPractice;
  rays.forEach(({offset,length,distance,close}, i) => {
    const [,forward,side,direction] = sensors[i];
    const start = point(a,forward,side);
    const heading = a.theta+direction*rad;
    const angle = heading+offset*rad;
    const ray = el(`ray${i}`), field = el(`field${i}`), card = el(`sensor${i}`);
    const x = start.x+length*Math.cos(angle), y = start.y+length*Math.sin(angle);
    for (const [id,value] of [['x1',start.x],['y1',start.y],['x2',x],['y2',y]]) ray.setAttribute(id,value);
    const corners = [[-1,100],[-1,800],[1,800],[1,100]].map(([sign,radius]) => {
      const angle = heading+sign*config.fov*rad/2;
      return `${start.x+radius*Math.cos(angle)} ${start.y+radius*Math.sin(angle)}`;
    });
    field.setAttribute('d',`M${corners.join('L')}Z`);
    const hit = Number.isFinite(distance), active = hit && distance <= config.our.scan || battle && close;
    for (const item of [ray,field,card]) {
      item.classList.toggle('detected',active);
      item.classList.toggle('measured',hit && !active);
      item.classList.toggle('too-close',close);
    }
    card.lastElementChild.textContent = close ? '<10 cm' : hit ? `${distance} cm` : '—';
  });
  drawRobot(el('robot'),a,line(a,config.shape));
  drawRobot(el('opponent'),b,line(b,config.shape));
  el('circle-arena').setAttribute('visibility',config.shape === 'circle' ? 'visible' : 'hidden');
  el('square-arena').setAttribute('visibility',config.shape === 'square' ? 'visible' : 'hidden');
  const target = targetFor(rays,config.our,a,battle);
  const skidding = a.motion.elapsed < a.motion.skidUntil;
  const remaining = Math.ceil(config.startDelay - time);
  el('phase').textContent = outcome || (!running ? time ? 'Paused' : 'Ready'
    : remaining > 0 ? `Starting in ${remaining} s` : skidding ? 'Skidding' : a.action || (target ? 'Tracking' : 'Searching'));
  el('run').textContent = running ? 'Pause' : time && !outcome ? 'Resume' : 'Run';
  el('error').textContent = !target ? '—' : !target.error ? 'Centered' : `${target.error > 0 ? 'Right' : 'Left'} ${Math.abs(target.error)}`;
  el('rival-action').textContent = b.action || 'Ready';
  el('auto-center').textContent = rays[2].close ? '10 cm (close contact)' : Number.isFinite(rays[2].distance) ? rays[2].distance + ' cm' : '—';
  el('command').textContent = (a.command || [0,0]).map(power => `${Math.round(power)}%`).join(' / ');
  el('time').textContent = a.firstSeen === null ? '—' : `${Math.round((time-a.firstSeen)*1000)} ms`;
  el('response').textContent = a.response === null ? '—' : `${a.response} ms`;
  const yaw = Math.round(a.motion.yaw/rad);
  el('yaw').textContent = `${Math.abs(yaw)}°/s${yaw ? yaw > 0 ? ' right' : ' left' : ''}`;
  const hit = line(a, config.shape);
  el('line-pair').textContent = `${hit & 1 ? 'White' : 'Black'} / ${hit & 2 ? 'White' : 'Black'}`;
}

function handleTraffic() {
  let then = performance.now(), pending = 0;
  function frame(now) {
    pending += Math.min(.07,(now-then)/1000) * config.playback;
    then = now;
    while (pending>=dt && running) { tick(); pending-=dt; }
    draw();
    if (running) frameId = requestAnimationFrame(frame);
  }
  frameId = requestAnimationFrame(frame);
}

el('run').addEventListener('click', () => {
  if (running) { running = false; keys.clear(); cancelAnimationFrame(frameId); draw(); return; }
  if (!validate(true)) return;
  if (outcome) reset();
  config = values();
  running = true;
  if (config.mode === 'controller') svg.focus();
  el('status').textContent = autoPractice ? 'Watch the first move when the countdown ends.' : 'Running. You can change tuning values live.';
  draw();
  handleTraffic();
});
el('reset').addEventListener('click',reset);
el('options').addEventListener('submit', event => event.preventDefault());
el('options').addEventListener('input', event => {
  if (event.target.closest('#line-quick')) return;
  if (event.target.id === 'our-mode' || event.target.id === 'their-mode') {
    el(event.target.id.replace('-mode','-search')).value = searchDefaults[Number(event.target.value)] ?? searchDefaults[0];
  }
  if (['mode','shape','position','seed','start-delay'].includes(event.target.id) || autoPractice && event.target.id.endsWith('-mode')) { reset(); return; }
  if (event.target.id === 'method') { a.previousError = a.direction = null; a.rate = a.nearSteer = 0; }
  if (!validate(false)) return;
  config = values();
  if (['fov','sample','variation'].includes(event.target.id)) { a.sample = b.sample = null; }
  updateVisibility();
  el('status').textContent = running ? 'Settings applied to the running simulation.' : 'Settings ready. Press Run to try them.';
  draw();
});

function canvasPoint(event) {
  return new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse());
}
el('opponent').addEventListener('pointerdown', event => {
  if (config.mode !== 'manual') return;
  const p = canvasPoint(event);
  drag = {id:event.pointerId,x:b.x-p.x,y:b.y-p.y};
  svg.setPointerCapture(event.pointerId);
  svg.classList.add('dragging');
  event.preventDefault();
});
svg.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId) return;
  const p = canvasPoint(event);
  const x = p.x+drag.x, y = p.y+drag.y, distance = edge(x,y,config.shape);
  const k = distance>490 ? 490/distance : 1;
  b.x = x*k; b.y = y*k;
  draw();
});
for (const eventName of ['pointerup','pointercancel','lostpointercapture']) svg.addEventListener(eventName, () => {
  drag = null; svg.classList.remove('dragging');
});
function arrowKey(event, down) {
  if (config.mode !== 'controller' || !['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key)) return;
  if (down && !svg.contains(document.activeElement)) return;
  if (down) keys.add(event.key); else keys.delete(event.key);
  if (svg.contains(document.activeElement)) event.preventDefault();
}

let replaySteps = 500;
const replayMethods = ['classic','pid'];
let replayFrames, replayIndex = 0, replayStart = 0, replayJob = 0;
const replaySlider = el('compare-time');
replaySlider.max = replaySteps;
el('compare-position').replaceChildren(...Array.from(el('position').options, option => new Option(option.text,option.value)));
el('compare-position').value = 'face';
for (const [id,selected] of [['compare-our-mode',0],['compare-their-mode',3]]) {
  searchModes.forEach((label,value) => el(id).add(new Option(label,value,false,value===selected)));
}

el('comparison-grid').innerHTML = replayMethods.map((method,i) => `
  <div class="comparison-card" data-method="${method}">
    <h3>${i ? 'PID Beta' : 'Classic'}</h3>
    <p class="help">${i ? 'Changes steering with the front-sensor error' : 'Pivots at one power or drives straight'}</p>
    <svg class="replay-arena" viewBox="-620 -620 1240 1240" role="img" aria-label="${method} robot in the selected scenario">
      <g id="replay-floor-${i}"></g><path id="replay-path-${i}" class="replay-path"/><path id="replay-target-path-${i}" class="replay-target-path"/>
      <g id="replay-robot-${i}"></g><g id="replay-rival-${i}"></g>
    </svg>
    <dl class="readings"><div><dt>Left / right command</dt><dd id="replay-wheels-${i}">—</dd></div><div><dt>Heading from target center</dt><dd id="replay-aim-${i}">—</dd></div><div><dt>Mini Hunter action</dt><dd id="replay-action-${i}">—</dd></div><div><dt>Opponent action</dt><dd id="replay-opp-action-${i}">—</dd></div></dl>
    <svg class="replay-chart" viewBox="0 0 360 99" role="img" aria-label="${method} signed steering command over the replay">
      <path d="M18 43H342" class="chart-zero"/><text x="18" y="91">0 s</text><text x="342" y="91" text-anchor="end" id="replay-end-${i}">5 s</text>
      <path id="replay-chart-${i}" class="chart-line"/><line id="replay-cursor-${i}" x1="18" x2="18" y1="5" y2="80" class="chart-cursor"/>
    </svg>
  </div>`).join('');
replayMethods.forEach((_,i) => { robot(el(`replay-robot-${i}`)); robot(el(`replay-rival-${i}`),'target'); });

function replayTarget(at) {
  return {x:195*Math.cos(at*1.65), y:-125-59*at, theta:Math.PI/2, motion:{lon:0}};
}

function buildReplay() {
  if (!validate(false)) return;
  stopReplay();
  const battle = el('compare-kind').value === 'battle';
  document.querySelectorAll('.compare-battle').forEach(field => { field.hidden = !battle; });
  document.querySelectorAll('.compare-scripted').forEach(field => { field.hidden = battle; });
  replaySteps = (battle ? 10 : 5)/dt;
  replaySlider.max = replaySteps;
  const base = values();
  const forward = Number(el('compare-forward').value);
  const ourBase = Number(el('compare-our-mode').value);
  const theirBase = Number(el('compare-their-mode').value);
  const arena = {...base, mode: battle ? 'battle' : 'manual',
    position: el('compare-position').value,
    our: {...base.our, base: ourBase, search: ourBase===base.our.base ? base.our.search : searchDefaults[ourBase], forward},
    their: {...base.their, base: theirBase, search: theirBase===base.their.base ? base.their.search : searchDefaults[theirBase]}};
  replayFrames = replayMethods.map(method => {
    const run = {...arena,our:{...arena.our,method}};
    const [unit,opponent] = battle ? placeRobots(run) : [pose(0,205,-Math.PI/2,0,run),null];
    const frames = [];
    for (let index = 0; index <= replaySteps; index++) {
      const at = index*dt;
      const target = battle ? opponent : replayTarget(at);
      if (!unit.out && !target.out) stepPair(run,unit,target,at,index !== 0);
      const body = {x:unit.x,y:unit.y,theta:unit.theta};
      const rival = {x:target.x,y:target.y,theta:target.theta};
      const aimDelta = Math.atan2(target.y-unit.y,target.x-unit.x)-unit.theta;
      const aim = Math.abs(Math.atan2(Math.sin(aimDelta),Math.cos(aimDelta))/rad);
      const finished = unit.out || target.out;
      const action = robot => robot.out ? 'Out of arena' : finished ? 'Match ended' : robot.action || 'Ready';
      frames.push({body,target:rival,drive:finished ? [0,0] : unit.command,aim,
        action:action(unit), opponentAction:battle ? action(target) : 'Scripted path',
        hit:line(unit,arena.shape), opponentHit:battle ? line(target,arena.shape) : 0});
    }
    return frames;
  });
  const circle = '<circle r="609.6" fill="#f8fafc"/><circle r="558.8" fill="#10141c"/>';
  const square = '<rect x="-609.6" y="-609.6" width="1219.2" height="1219.2" fill="#f8fafc"/><rect x="-558.8" y="-558.8" width="1117.6" height="1117.6" fill="#10141c"/>';
  el('compare-config').textContent = `${arena.mass} kg each · ${battle ? 'both robots in Auto' : forward + '% forward setting'} · ${arena.variation ? `seed ${arena.seed}` : 'variation off'} · ${Math.round(arena.sampleMs)} ms sensor updates`;
  replayFrames.forEach((frames,i) => {
    el(`replay-end-${i}`).textContent = `${replaySteps*dt} s`;
    el(`replay-floor-${i}`).innerHTML = arena.shape === 'circle' ? circle : square;
    const chart = frames.map((frame,j) => {
      const turn = (frame.drive[0]-frame.drive[1])/2;
      return `${j ? 'L' : 'M'}${(18+j/replaySteps*324).toFixed(1)} ${(43-clamp(turn,-100,100)*.36).toFixed(1)}`;
    });
    el(`replay-chart-${i}`).setAttribute('d',chart.join(' '));
  });
  drawReplay(0);
}

function drawReplay(index) {
  replayIndex = clamp(index,0,replaySteps);
  replaySlider.value = replayIndex;
  el('compare-clock').value = `${(replayIndex*dt).toFixed(1)} s`;
  const trace = frames => frames.filter((_,j) => j%5===0).map(({x,y},j) => `${j?'L':'M'}${x.toFixed(0)} ${y.toFixed(0)}`).join(' ');
  replayFrames.forEach((frames,i) => {
    const frame = frames[replayIndex];
    drawRobot(el(`replay-robot-${i}`),frame.body,frame.hit);
    drawRobot(el(`replay-rival-${i}`),frame.target,frame.opponentHit);
    const past = frames.slice(0,replayIndex+1);
    el(`replay-path-${i}`).setAttribute('d',trace(past.map(f=>f.body)));
    el(`replay-target-path-${i}`).setAttribute('d',trace(past.map(f=>f.target)));
    el(`replay-wheels-${i}`).textContent = frame.drive.map(value=>`${Math.round(value)}%`).join(' / ');
    el(`replay-aim-${i}`).textContent = `${Math.round(frame.aim)}°`;
    el(`replay-action-${i}`).textContent = frame.action;
    el(`replay-opp-action-${i}`).textContent = frame.opponentAction;
    const x = 18+replayIndex/replaySteps*324;
    el(`replay-cursor-${i}`).setAttribute('x1',x);
    el(`replay-cursor-${i}`).setAttribute('x2',x);
  });
}

function stopReplay() {
  cancelAnimationFrame(replayJob);
  replayJob = 0;
  el('compare-play').textContent = 'Play comparison';
}

el('compare-play').addEventListener('click',() => {
  if (replayJob) { stopReplay(); return; }
  if (!replayFrames) return;
  if (replayIndex >= replaySteps) drawReplay(0);
  replayStart = performance.now()-replayIndex*dt*1000;
  function animate(now) {
    drawReplay(Math.floor((now-replayStart)/(dt*1000)));
    if (replayIndex < replaySteps) replayJob = requestAnimationFrame(animate);
    else stopReplay();
  }
  replayJob = requestAnimationFrame(animate);
  el('compare-play').textContent = 'Pause comparison';
});
el('compare-reset').addEventListener('click',() => { stopReplay(); if (replayFrames) drawReplay(0); });
replaySlider.addEventListener('input',() => { stopReplay(); if (replayFrames) drawReplay(Number(replaySlider.value)); });
el('compare-options').addEventListener('change',buildReplay);
el('options').addEventListener('change',event => { if (!event.target.closest('#line-quick')) buildReplay(); });
window.addEventListener('keydown', event => arrowKey(event,true));
window.addEventListener('keyup', event => arrowKey(event,false));
window.addEventListener('blur', () => keys.clear());
el('pad').querySelectorAll('button').forEach(button => {
  button.addEventListener('pointerdown', event => { button.setPointerCapture(event.pointerId); keys.add(button.dataset.key); });
  for (const name of ['pointerup','pointercancel','lostpointercapture']) button.addEventListener(name, () => keys.delete(button.dataset.key));
});
function applyQuickLine() {
  if (LineRecovery.invalidField(quickValues) !== -1 || !LineRecovery.timingsFit(quickValues)) {
    el('quick-status').textContent = 'Check all recovery values. Reverse limit must cover the minimum reverse and line-clear times. The previous valid values are still active.';
    return;
  }
  quickTune = LineRecovery.settings(quickValues);
  if (config) config.lineTune = quickTune;
  el('quick-status').textContent = 'Line recovery settings applied to Mini Hunter.';
  buildReplay();
}

function showQuickFields() {
  LineRecovery.editFields(el('quick-fields'),el('quick-group').value,quickValues,applyQuickLine);
}

el('quick-group').addEventListener('change',showQuickFields);
el('edit-line').addEventListener('click',() => { el('line-quick').open = true; });
el('quick-preset').addEventListener('change',() => {
  quickValues = [...LineRecovery.presets[el('quick-preset').value]];
  showQuickFields();
  applyQuickLine();
});
showQuickFields();
config = values();
reset();
buildReplay();
