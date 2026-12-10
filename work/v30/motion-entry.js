import { animate } from 'motion/mini';
export function run(element, keyframes, duration = 200) {
  const properties = {};
  for (const frame of keyframes) for (const name of Object.keys(frame)) {
    if (!properties[name]) properties[name] = [];
    properties[name].push(frame[name]);
  }
  return animate(element, properties, { duration: duration / 1000, ease: [0.2,0.9,0.2,1] });
}
