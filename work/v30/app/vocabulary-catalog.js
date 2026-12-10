    // Data construction is independent of rendering, learning and persistence.
    // Existing custom cards are registered in this same Map by their controller.
    function createVocabularyCatalog(groups) {
      return new Map(groups.flatMap(function (group) {
        return group.entries.map(function (card) { return [card.id, card]; });
      }));
    }

