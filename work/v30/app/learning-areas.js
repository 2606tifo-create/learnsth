// Composition root only. Existing controllers retain every state and data contract.
const learningAreas = (() => {
  const registry = createLearningAreaRegistry();
  function add(id, controller, order) {
    const ports = {};
    for (const name of Object.keys(order)) {
      if (typeof controller[name] !== "function") throw Error(id + ": missing learning-area port " + name);
      ports[name] = controller[name].bind(controller);
    }
    registry.register(id, ports, order);
  }
  add("geometry", geometryController, { initialize: 0 });
  add("arithmetic-theory", mathTheoryController, { initialize: 1 });
  add("math-hub", mathHub, { initialize: 2 });
  add("grammar", grammarController, { initialize: 3, resolve: 7, beforeLeave: 0, screenChanged: 4, flushProgress: 0 });
  add("pythagoras", pythagorasController, { initialize: 4, resolve: 8, screenChanged: 5 });
  add("primes", primeController, { initialize: 5, resolve: 9 });
  add("prime-factors", factorController, { initialize: 6, resolve: 10, screenChanged: 6 });
  add("spelling", spellingController, { initialize: 7, resolve: 11, screenChanged: 7, flushProgress: 1 });
  add("learning-packs", learningPackController, { initialize: 8, resolve: 12, screenChanged: 8, canLeave: 0, flushProgress: 2 });
  add("music", musicController, { initialize: 9, resolve: 6, screenChanged: 1 });
  add("word-classes", wordClassController, { initialize: 10, resolve: 5 });
  add("style", styleController, { initialize: 11, resolve: 4, screenChanged: 2 });
  add("abc", abcController, { initialize: 12, resolve: 2 });
  add("tracing", tracingController, { initialize: 13, resolve: 1, screenChanged: 3 });
  add("subject-settings", subjectSettingsController, { initialize: 14, resolve: 0 });
  add("subject-hubs", subjectHubs, { initialize: 15 });
  add("irregular-verbs", irregularController, { initialize: 16, resolve: 3, canLeave: 1 });
  add("math-view", mathView, { screenChanged: 0 });
  registry.seal();
  return registry;
})();
