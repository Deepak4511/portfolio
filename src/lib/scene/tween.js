const EASINGS = {
  linear: (t) => t,
  "in(3)": (t) => t * t * t,
  "out(2)": (t) => 1 - (1 - t) * (1 - t),
  "out(3)": (t) => 1 - (1 - t) ** 3,
  "inOut(2)": (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2),
  "inOut(2.4)": (t) =>
    t < 0.5 ? 0.5 * (2 * t) ** 2.4 : 1 - 0.5 * (2 * (1 - t)) ** 2.4,
};

export function runKeyframeTween(target, key, keyframes, onUpdate) {
  let frameId = 0;
  let stepIndex = 0;
  let startTime = performance.now();
  let startValue = target[key];

  const tick = (now) => {
    const step = keyframes[stepIndex];
    if (!step) return;

    if (step.duration <= 0) {
      target[key] = step.to;
      onUpdate?.(target[key]);
      stepIndex++;
      startTime = now;
      startValue = target[key];
      if (stepIndex < keyframes.length) frameId = requestAnimationFrame(tick);
      return;
    }

    const raw = Math.min(1, (now - startTime) / step.duration);
    const easeFn = EASINGS[step.ease] || EASINGS.linear;
    target[key] = startValue + (step.to - startValue) * easeFn(raw);
    onUpdate?.(target[key]);

    if (raw >= 1) {
      stepIndex++;
      startTime = now;
      startValue = target[key];
    }

    if (stepIndex < keyframes.length) {
      frameId = requestAnimationFrame(tick);
    }
  };

  frameId = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frameId);
}
