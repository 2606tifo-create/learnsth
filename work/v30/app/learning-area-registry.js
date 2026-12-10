// Explicit lifecycle ports. The registry owns no learning/session/storage state.
function createLearningAreaRegistry() {
  const names = new Set(["initialize", "resolve", "canLeave", "beforeLeave", "screenChanged", "flushProgress"]);
  const areas = new Map(), hooks = new Map();
  let sealed = false;
  function register(id, ports, order = {}) {
    if (sealed) throw Error("Learning-area registry is sealed");
    if (typeof id !== "string" || !/^[a-z][a-z0-9-]*$/.test(id)) throw TypeError("Invalid learning-area id");
    if (areas.has(id)) throw Error("Duplicate learning-area id: " + id);
    if (!ports || typeof ports !== "object" || Array.isArray(ports)) throw TypeError("Learning-area ports must be an object");
    for (const [name, run] of Object.entries(ports)) {
      if (!names.has(name)) throw Error("Unknown learning-area hook: " + name);
      if (typeof run !== "function") throw TypeError("Learning-area hook must be a function: " + name);
    }
    for (const [name, value] of Object.entries(order))
      if (!names.has(name) || !Number.isFinite(value)) throw TypeError("Invalid learning-area hook order");
    areas.set(id, Object.freeze({ ...ports }));
    for (const [name, run] of Object.entries(ports)) {
      if (!hooks.has(name)) hooks.set(name, []);
      hooks.get(name).push({ id, run, order: order[name] ?? 0 });
    }
  }
  function list(name) {
    if (!sealed) throw Error("Learning-area registry must be sealed before dispatch");
    if (!names.has(name)) throw Error("Unknown learning-area hook: " + name);
    return hooks.get(name) || [];
  }
  return Object.freeze({
    register,
    seal() { if (!sealed) { for (const entries of hooks.values()) entries.sort((a, b) => a.order - b.order); sealed = true; } },
    run(name, ...args) { if (name === "resolve" || name === "canLeave") throw Error("Use the typed hook dispatcher"); for (const hook of list(name)) hook.run(...args); },
    resolve(screen) { for (const hook of list("resolve")) screen = hook.run(screen); return screen; },
    canLeave(screen) { for (const hook of list("canLeave")) if (!hook.run(screen)) return false; return true; },
    describe: () => Object.freeze(Array.from(areas, ([id, ports]) => Object.freeze({ id, hooks: Object.freeze(Object.keys(ports)) })))
  });
}
