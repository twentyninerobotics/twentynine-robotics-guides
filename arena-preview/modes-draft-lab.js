(() => {
  const get = id => document.getElementById(id);
  const {robot, drawRobot, line, boundaryPlacement, move, edge, outer, motionDefaults} = ArenaLab;
  const model = {...motionDefaults, shape:'circle', variation:false};
  const tune = LineRecovery.settings(LineRecovery.presets.one);
  const form = get('draft');
  const arena = get('robot');
  let draft = structuredClone(OpeningDraft.sample);
  let pose, wheels, recovery, trail, elapsed, baseStarted, frame = 0, running = false;
  const stepMs = 10;
  robot(arena);

  function announce(message) {
    if (get('phase').textContent !== message) get('phase').textContent = message;
  }

  function resetPose() {
    const hit = Number(get('placement').value);
    pose = hit ? boundaryPlacement(model.shape, hit) : {x:0, y:230, theta:-Math.PI/2};
    wheels = {left:0, right:0};
    recovery = {phase:'drive', bothCount:0};
    elapsed = 0;
    baseStarted = null;
    trail = [];
    get('trail').removeAttribute('d');
    get('flag').textContent = 'Up';
    draw();
    announce('Ready');
  }

  function draw() {
    const hit = line(pose, model.shape);
    drawRobot(arena, pose, hit);
    get('sensors').textContent = [1,2].map(bit => hit & bit ? 'White' : 'Clear').join(' / ');
  }

  function linkDraft() {
    const url = new URL(get('practice').getAttribute('href'), location.href);
    if (OpeningDraft.valid(draft)) url.searchParams.set('draft', JSON.stringify(draft));
    else url.searchParams.delete('draft');
    url.searchParams.set('placement', get('placement').value);
    get('practice').href = url.href;
  }

  function change() {
    get('draft-error').textContent = '';
    linkDraft();
  }

  function button(label, action, disabled = false) {
    const element = document.createElement('button');
    Object.assign(element, {type:'button',textContent:label,disabled});
    element.addEventListener('click', action);
    return element;
  }

  function labelled(text, input) {
    const label = document.createElement('label');
    label.append(text,input);
    return label;
  }

  function numberField(label, step, key, min, max) {
    const input = document.createElement('input');
    Object.assign(input,{type:'number', min, max, value:step[key], required:true});
    input.addEventListener('input', () => { step[key] = input.valueAsNumber; change(); });
    return labelled(label,input);
  }

  function renderSteps(focusStep) {
    const rows = draft.steps.map((step,index) => {
      const fieldset = document.createElement('fieldset');
      const legend = document.createElement('legend');
      legend.textContent = 'Step ' + (index + 1);
      const select = document.createElement('select');
      Object.entries(OpeningDraft.actions).forEach(([value,label]) => {
        select.add(new Option(label,value,false,step.action === value));
      });
      select.addEventListener('change', () => {
        step.action = select.value;
        step.ms = step.action === 'flag' ? 0 : (step.ms || 250);
        renderSteps(index);
      });
      fieldset.append(legend,labelled('Action',select));
      if (step.action !== 'flag') {
        const fields = document.createElement('div');
        fields.className = 'row';
        fields.append(numberField('Duration (ms)',step,'ms',1,120000));
        if (step.action !== 'wait') fields.append(numberField(step.action === 'curve' ? 'Left power (%)' : 'Power (%)',step,'power',0,100));
        if (step.action === 'curve') fields.append(numberField('Right power (%)',step,'right',0,100));
        fieldset.append(fields);
      }
      const controls = document.createElement('div');
      controls.className = 'draft-step-actions';
      function shift(direction) {
        const next = index + direction;
        [draft.steps[index],draft.steps[next]] = [draft.steps[next],draft.steps[index]];
        renderSteps(next);
      }
      controls.append(button('Move up',() => shift(-1),index === 0),
        button('Move down',() => shift(1),index === draft.steps.length - 1),
        button('Remove',() => { draft.steps.splice(index,1); renderSteps(Math.max(0,index-1)); },draft.steps.length === 1));
      fieldset.append(controls);
      return fieldset;
    });
    get('steps').replaceChildren(...rows);
    get('add').disabled = rows.length === 8;
    if (focusStep !== undefined) {
      rows[focusStep]?.querySelector('select').focus({preventScroll:true});
    }
    change();
  }

  function stop(message) {
    running = false;
    cancelAnimationFrame(frame);
    form.querySelectorAll('fieldset, select, #sample').forEach(control => control.disabled = false);
    get('add').disabled = draft.steps.length === 8;
    get('run').disabled = false;
    get('stop').disabled = true;
    announce(message);
  }

  function tick() {
    const stage = OpeningDraft.at(draft.steps,elapsed);
    let command = stage.command;
    if (stage.flag) get('flag').textContent = 'Down';
    if (command) {
      announce('Step ' + (stage.index + 1) + ' · line sensing paused');
    } else {
      if (!draft.base) { stop('Opening complete · stopped'); return; }
      const correction = LineRecovery.step(recovery,pose,line(pose,model.shape),elapsed,tune);
      if (correction) {
        command = correction;
        if (recovery.out) { stop('Stopped · boundary did not clear'); return; }
        announce('Line recovery · sensing on');
      } else {
        baseStarted ??= elapsed;
        if (elapsed - baseStarted >= 700) { stop('Test complete · line sensing on'); return; }
        command = [[20,20],[-35,35],[35,-35],[30,30]][draft.base-1];
        announce('Base Mode ' + draft.base + ' · line sensing on');
      }
    }
    move(pose,wheels,...command,model,stepMs/1000);
    if (edge(pose.x,pose.y,model.shape) > outer) { stop('Test ended · robot left the arena'); return; }
    if (elapsed % 30 === 0) {
      trail.push((trail.length ? 'L' : 'M') + Math.round(pose.x) + ' ' + Math.round(pose.y));
      if (trail.length > 600) {
        trail.shift();
        trail[0] = 'M' + trail[0].slice(1);
      }
      get('trail').setAttribute('d',trail.join(' '));
    }
    elapsed += stepMs;
  }

  function validate() {
    if (form.reportValidity() && OpeningDraft.valid(draft)) return true;
    get('draft-error').textContent = 'Check the step values. A drive curve needs different left and right powers.';
    return false;
  }

  get('run').addEventListener('click', () => {
    if (!validate()) return;
    resetPose();
    running = true;
    form.querySelectorAll('fieldset, select, #sample, #add').forEach(control => control.disabled = true);
    get('run').disabled = true;
    get('stop').disabled = false;
    const start = performance.now();
    function animate(now) {
      while (running && elapsed < (now-start)/2) tick();
      draw();
      if (running) frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
  });
  form.addEventListener('submit', event => event.preventDefault());
  get('stop').addEventListener('click', () => stop('Test stopped'));
  get('sample').addEventListener('click', () => {
    draft = structuredClone(OpeningDraft.sample);
    get('base').value = draft.base;
    get('placement').value = '3';
    renderSteps();
    resetPose();
  });
  get('add').addEventListener('click', () => {
    draft.steps.push({action:'wait',power:45,right:25,ms:250});
    renderSteps(draft.steps.length-1);
  });
  get('base').addEventListener('change', () => { draft.base = Number(get('base').value); change(); });
  get('placement').addEventListener('change', () => { resetPose(); change(); });
  get('practice').addEventListener('click', event => {
    if (running || !validate()) event.preventDefault();
  });
  get('base').value = draft.base;
  renderSteps();
  resetPose();
})();
