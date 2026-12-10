// Pure schema ports. Lazily reuse immutable catalogs; never cache user records.
function createCloudDomainValidation(providers) {
  let schemas = null;
  return function validateDomainRecords(data) {
    if (!schemas) schemas = Object.freeze({ grammar: providers.grammar(), spelling: providers.spelling(), packs: providers.packs() });
    const { grammar, spelling, packs } = schemas;
    for (const [key, value] of Object.entries(data))
      if (key === grammar.selectionKey || key.startsWith(grammar.attemptPrefix)) grammar.read(key, value);
    for (const [key, value] of Object.entries(data))
      if (key.startsWith(spelling.prefix)) spelling.read(key, value);
    const records = [];
    for (const [key, value] of Object.entries(data)) if (key.startsWith(packs.prefix)) records.push(packs.read(key, value));
    if (packs.project(records).damaged)
      throw Error("Die Lernpakete enthalten unklare oder beschädigte Verknüpfungen. Die Originale bleiben erhalten.");
  };
}
