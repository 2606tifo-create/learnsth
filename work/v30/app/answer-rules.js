    // Explicit dependencies only; this module does not access browser APIs.
    function createAnswerRules(groups) {
      const answerVariantsCache = new Map();
      const answerArticles = new Set(["to", "the", "a", "an"]);
      const answerPlaceholders = new Set(["someone", "something"]);
      const answerGrammarWords = new Set([
        "i", "you", "he", "she", "it", "we", "they", "me", "him", "her", "us", "them",
        "my", "your", "his", "its", "our", "their", "this", "that", "what", "which", "who", "where", "when", "how",
        "be", "am", "is", "are", "was", "were", "been", "being", "please", "very", "really"
      ]);
      const answerContractions = {
        "i'm": "i am", "you're": "you are", "we're": "we are", "they're": "they are",
        "he's": "he is", "she's": "she is", "it's": "it is", "that's": "that is",
        "there's": "there is", "what's": "what is", "who's": "who is", "let's": "let us",
        "can't": "can not", "cannot": "can not", "won't": "will not", "shan't": "shall not",
        "don't": "do not", "doesn't": "does not", "didn't": "did not",
        "isn't": "is not", "aren't": "are not", "wasn't": "was not", "weren't": "were not",
        "haven't": "have not", "hasn't": "has not", "hadn't": "had not",
        "couldn't": "could not", "wouldn't": "would not", "shouldn't": "should not", "mustn't": "must not",
        "dont": "do not", "doesnt": "does not", "didnt": "did not", "cant": "can not",
        "wont": "will not", "isnt": "is not", "arent": "are not", "wasnt": "was not", "werent": "were not"
      };
      const answerVerbBases = new Set(groups.flatMap(function (group) {
        return group.entries.flatMap(function (card) {
          return Array.from(card.english.matchAll(/\bto\s+([a-z]+)\b/gi), function (match) { return match[1].toLowerCase(); });
        });
      }));
      const answerIrregularVerbs = {
        did: "do", done: "do", has: "have", had: "have", went: "go", gone: "go",
        got: "get", gotten: "get", knew: "know", known: "know", said: "say", told: "tell",
        took: "take", taken: "take", gave: "give", given: "give", made: "make",
        saw: "see", seen: "see", met: "meet", felt: "feel", thought: "think",
        came: "come", became: "become", brought: "bring", bought: "buy",
        found: "find", left: "leave", kept: "keep", taught: "teach", learnt: "learn",
        wrote: "write", written: "write", spoke: "speak", spoken: "speak",
        ate: "eat", eaten: "eat", drank: "drink", drunk: "drink", ran: "run",
        sang: "sing", sung: "sing", swam: "swim", swum: "swim", sat: "sit",
        lost: "lose", won: "win", chose: "choose", chosen: "choose",
        broke: "break", broken: "break", threw: "throw", thrown: "throw"
      };
      function getAnswerWords(text) {
        return String(text).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
          .replace(/[’‘]/g, "'")
          .replace(/\bs\.?t\.?h(?:g)?\.?(?=\W|$)/g, "something")
          .replace(/\b(?:s\.?b\.?|s\.o\.)(?=\W|$)/g, "someone")
          .replace(/\b(?:somebody|some\s+(?:body|one))\b/g, "someone")
          .replace(/\bsome\s+thing\b/g, "something")
          .replace(/\b(one|someone|something)'s\b/g, function (match, word) { return word === "one" ? "someone" : word; })
          .replace(/\b[a-z]+(?:'[a-z]+)?\b/g, function (word) {
            if (Object.hasOwn(answerContractions, word)) return answerContractions[word];
            return word.replace(/'re$/, " are").replace(/'ve$/, " have").replace(/'ll$/, " will").replace(/'d$/, " would");
          })
          .replace(/'/g, "").replace(/[-\u2010-\u2015]/g, " ")
          .replace(/[^a-z0-9\s]/g, " ").trim().split(/\s+/).filter(Boolean);
      }

      function essentialAnswerWords(words) {
        const core = words.filter(function (word) { return !answerArticles.has(word) && !answerPlaceholders.has(word); });
        if (core.length) return core;
        const withoutArticles = words.filter(function (word) { return !answerArticles.has(word); });
        return withoutArticles.length ? withoutArticles : words;
      }

      function normalizeAnswer(text) {
        const words = getAnswerWords(text);
        if (/^\s*[a-z](?:\s*\.\s*[a-z])+(?:\s*\.)?\s*$/i.test(text)) return words.join("");
        return essentialAnswerWords(words).join("");
      }

      function withoutAnswerRangeFrame(text, allowBareFrame = false) {
        // Only an explicitly empty dictionary frame is optional. Real places,
        // directions and standalone "from ... to ..." vocabulary stay meaningful.
        const gap = "(?:…|\\.{2,}|s\\.?t\\.?h(?:g)?\\.?|some(?:thing|one|body|where))";
        const frame = new RegExp("\\bfrom\\s+" + gap + "\\s+to\\s+" + gap + "(?=\\W|$)", "gi");
        let result = text.replace(frame, function (match, offset) {
          const prefix = getAnswerWords(text.slice(0, offset));
          return prefix.some(word => !answerArticles.has(word) && !answerPlaceholders.has(word)) ? " " : match;
        });
        if (allowBareFrame) result = result.replace(/\bfrom\s+to\b/gi, " ");
        return result;
      }

      function answerRangeDirection(text) {
        const match = /\bfrom\s+([^….,;!?()]+?)\s+to\s+([^….,;!?()]+)/i.exec(text);
        if (!match) return "";
        const parts = match.slice(1).map(part => getAnswerWords(part)
          .filter(word => !answerArticles.has(word) && !answerPlaceholders.has(word)).join(" "));
        return parts.every(Boolean) ? parts.join(" -> ") : "";
      }

      function baseAnswerVerb(word, allowedVerbs = answerVerbBases) {
        if (allowedVerbs.has(word)) return word;
        if (Object.hasOwn(answerIrregularVerbs, word) && allowedVerbs.has(answerIrregularVerbs[word])) return answerIrregularVerbs[word];
        const candidates = [];
        if (word.endsWith("ies")) candidates.push(word.slice(0, -3) + "y");
        if (word.endsWith("ied")) candidates.push(word.slice(0, -3) + "y");
        if (word.endsWith("s")) candidates.push(word.slice(0, -1), word.slice(0, -2));
        if (word.endsWith("ed")) candidates.push(word.slice(0, -1), word.slice(0, -2));
        if (word.endsWith("ing")) candidates.push(word.slice(0, -3), word.slice(0, -3) + "e");
        if (/(?:ed|ing)$/.test(word)) {
          const stem = word.replace(/(?:ed|ing)$/, "");
          if (/([b-df-hj-np-tv-z])\1$/.test(stem)) candidates.push(stem.slice(0, -1));
        }
        return candidates.find(function (candidate) { return allowedVerbs.has(candidate); }) || word;
      }

      function getAnswerVerbs(english) {
        const verbs = new Set(Array.from(english.matchAll(/\bto\s+([a-z]+)\b/gi), function (match) { return match[1].toLowerCase(); }));
        const words = getAnswerWords(english);
        if (/^(?:i|you|he|she|it|we|they)$/.test(words[0] || "")) {
          let index = 1;
          while (/^(?:i|you|he|she|it|we|they|am|is|are|was|were|not|can|could|will|would|should|must)$/.test(words[index] || "")) index += 1;
          if (/^(?:do|does|did)$/.test(words[index] || "") && words[index + 1] === "not") index += 2;
          const verb = baseAnswerVerb(words[index] || "");
          if (answerVerbBases.has(verb)) verbs.add(verb);
        }
        return new Set(Array.from(verbs).filter(function (verb) { return answerVerbBases.has(verb); }));
      }

      function answerCoreKey(text, allowedVerbs) {
        const words = getAnswerWords(text);
        // Keep standalone grammar vocabulary and dotted abbreviations meaningful.
        if (/^\s*[a-z](?:\s*\.\s*[a-z])+(?:\s*\.)?\s*$/i.test(text)) return words.join(" ");
        const core = words.filter(function (word, index) {
          if (answerArticles.has(word) || answerPlaceholders.has(word) || answerGrammarWords.has(word)) return false;
          if (/^(?:do|does|did)$/.test(word) && /^(?:i|you|he|she|it|we|they|not)$/.test(words[index + 1] || "")) return false;
          return true;
        });
        const kept = core.length ? core : essentialAnswerWords(words);
        return kept.map(function (word) { return baseAnswerVerb(word, allowedVerbs); }).sort().join(" ");
      }

      function getAnswerVariants(english) {
        if (answerVariantsCache.has(english)) return answerVariantsCache.get(english);
        const withoutFrame = withoutAnswerRangeFrame(english);
        const optionalRangeFrame = withoutFrame !== english;
        const variants = new Set([english, withoutFrame]);
        let expanded = Array.from(variants);
        for (let depth = 0; depth < 12; depth += 1) {
          let changed = false;
          const next = [];
          expanded.forEach(function (text) {
            const match = /\([^()]*\)/.exec(text);
            if (!match) { next.push(text); return; }
            changed = true;
            const before = text.slice(0, match.index);
            const after = text.slice(match.index + match[0].length);
            const content = match[0].slice(1, -1);
            const choices = content.split(/\s*\/\s*/).filter(function (value) { return /[a-z0-9]/i.test(value); });
            const modifier = /^(?:too|very|so|really)\s*$/i.test(before) && !after.trim();
            if (modifier || (!before.trim() && !after.trim())) {
              choices.forEach(function (choice) { variants.add(choice); });
            } else {
              choices.unshift("");
            }
            if (/^or:\s*/i.test(content)) variants.add(content.replace(/^or:\s*/i, ""));
            if (!after.trim() && /^[A-Z.\s]+$/.test(before.replace(/^the\s+/i, "").trim()) && before.trim()) variants.add(content);
            choices.forEach(function (choice) { next.push(before + choice + after); });
          });
          expanded = Array.from(new Set(next)).slice(0, 128);
          if (!changed) break;
        }
        expanded.forEach(function (text) {
          variants.add(text);
          const parts = text.split(/\s*(?:\/|;|\s[–—]\s)\s*/).filter(function (part) { return /[a-z0-9]/i.test(part); });
          parts.forEach(function (part) { variants.add(part); });
          if (parts.length > 1) {
            const first = parts[0].trim().split(/\s+/);
            const prefix = first.slice(0, -1);
            parts.slice(1).forEach(function (part) {
              const words = part.trim().split(/\s+/);
              if (prefix.length) {
                if (prefix[prefix.length - 1] === words[0]) words.shift();
                variants.add(prefix.concat(words).join(" "));
              }
            });
            const last = parts[parts.length - 1].trim().split(/\s+/);
            const sharedPronoun = /^(?:i|you|he|she|it|we|they|me|him|her|us|them|my|your|his|its|our|their)$/i.test(last[0]);
            if (last.length > 1 && (sharedPronoun || /^(?:match|game|team|player|tour|trip|school|teacher|agent|room|news)$/i.test(last[last.length - 1]))) {
              parts.slice(0, -1).forEach(function (part) { variants.add(part.trim() + " " + last.slice(1).join(" ")); });
            }
          }
          if (!/[.!?…]/.test(text)) text.split(/\s*,\s*/).forEach(function (part) { variants.add(part); });
        });
        Array.from(variants).forEach(function (variant) {
          const core = variant.replace(/^\s*(?:(?:in|on|at)\s+|(?:to\s+)?be\s+)/i, "");
          if (core !== variant && core.trim()) variants.add(core);
        });
        const fullWords = getAnswerWords(english);
        const hasVocabulary = fullWords.some(function (word) { return !answerArticles.has(word) && !answerPlaceholders.has(word); });
        const valid = Array.from(variants).filter(function (variant) {
          const words = getAnswerWords(variant).filter(function (word) { return !answerArticles.has(word); });
          // A placeholder alternative must not count as knowing the actual word.
          return words.length && (!hasVocabulary || words.some(function (word) { return !answerPlaceholders.has(word); }));
        });
        const verbs = getAnswerVerbs(english);
        const anchors = new Set(fullWords.filter(function (word) {
          return !answerArticles.has(word) && !answerPlaceholders.has(word) && !answerGrammarWords.has(word)
            && !/^(?:in|on|at|of|for|from|with|by|about|not|no|do|does|did)$/.test(word);
        }));
        const meaningful = valid.filter(function (variant) {
          return !anchors.size || getAnswerWords(variant).some(function (word) { return anchors.has(word); });
        });
        const result = {
          exact: new Set(valid.map(normalizeAnswer).filter(Boolean)),
          core: new Set(meaningful.map(function (variant) { return answerCoreKey(variant, verbs); }).filter(Boolean)),
          verbs: verbs,
          optionalRangeFrame: optionalRangeFrame,
          rangeDirection: optionalRangeFrame ? "" : answerRangeDirection(english)
        };
        answerVariantsCache.set(english, result);
        return result;
      }

      function isAnswerCorrect(answer, english) {
        const key = normalizeAnswer(answer);
        if (!key) return false;
        const variants = getAnswerVariants(english);
        const direction = variants.rangeDirection && answerRangeDirection(answer);
        if (direction && direction !== variants.rangeDirection) return false;
        if (variants.exact.has(key) || variants.core.has(answerCoreKey(answer, variants.verbs))) return true;
        if (!variants.optionalRangeFrame) return false;
        const withoutFrame = withoutAnswerRangeFrame(answer, true);
        const frameKey = normalizeAnswer(withoutFrame);
        return Boolean(frameKey) && (variants.exact.has(frameKey) || variants.core.has(answerCoreKey(withoutFrame, variants.verbs)));
      }

      return Object.freeze({ isAnswerCorrect, normalizeAnswer });
    }

