window.OpeningDraft = (() => {
  const actions = {
    forward: 'Move forward', backward: 'Move backward', left: 'Spin left',
    right: 'Spin right', curve: 'Drive curve', flag: 'Drop flag', wait: 'Wait',
  };
  const sample = {
    base: 1,
    steps: [
      {action:'backward', power:55, right:0, ms:350},
      {action:'left', power:45, right:0, ms:250},
    ],
  };
  function valid(draft) {
    const between = (value, low, high) => Number.isInteger(value) && value >= low && value <= high;
    return draft && between(draft.base, 0, 4) && Array.isArray(draft.steps) &&
      between(draft.steps.length, 1, 8) && draft.steps.every(step =>
        step && Object.hasOwn(actions, step.action) && between(step.power, 0, 100) &&
        between(step.right, 0, 100) && (step.action === 'flag'
          ? step.ms === 0
          : between(step.ms, 1, 120000)) &&
        (step.action !== 'curve' || step.power !== step.right));
  }
  function parse(value) {
    try { const draft = JSON.parse(value); return valid(draft) ? draft : null; }
    catch { return null; }
  }
  function at(steps, elapsedMs) {
    let remaining = elapsedMs, flag = false;
    for (const [index, step] of steps.entries()) {
      if (step.action === 'flag') { flag = true; continue; }
      if (remaining >= step.ms) { remaining -= step.ms; continue; }
      const power = step.power;
      const command = {
        forward:[power,power], backward:[-power,-power], left:[-power,power],
        right:[power,-power], curve:[power,step.right], wait:[0,0],
      }[step.action];
      return {index, command, flag};
    }
    return {index:-1, command:null, flag};
  }
  return {actions, sample, valid, parse, at};
})();
