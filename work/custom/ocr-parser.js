/* learnnovas — local OCR row pairing. No dictionary, translation service or network access. */
(function (root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.LearnnovasOCRParser = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const clean = value => String(value == null ? "" : value).replace(/[\u00a0\u2007\u202f]/g, " ").trim();
  const median = values => {
    if (!values.length) return 0;
    const sorted = values.slice().sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length / 2)];
  };
  function pair(left, right, options, sourceText, review, confidence) {
    const germanLeft = options.languageLeft === "german";
    return {
      english: clean(germanLeft ? right : left),
      german: clean(germanLeft ? left : right),
      sourceText: clean(sourceText),
      review: !!review || !clean(left) || !clean(right),
      confidence: Number.isFinite(confidence) ? Math.round(confidence) : null
    };
  }
  function header(left, right) {
    const l = clean(left).toLowerCase().replace(/[:.]/g, ""), r = clean(right).toLowerCase().replace(/[:.]/g, "");
    return (l === "english" || l === "englisch") && (r === "german" || r === "deutsch")
      || (r === "english" || r === "englisch") && (l === "german" || l === "deutsch");
  }
  function splitText(line) {
    const text = clean(line);
    const separators = [/\t+/, /\s*\|\s*/, / {2,}/, /\s+[–—−-]\s+/, /\s*=\s*/, /:\s+/];
    for (const separator of separators) {
      const pieces = text.split(separator).map(clean).filter(Boolean);
      if (pieces.length >= 2) return { left: pieces[0], right: pieces.slice(1).join(" · "), uncertain: pieces.length > 2 };
    }
    return null;
  }
  function parseText(text, options) {
    options = options || {};
    const pairs = [], warnings = [];
    for (const source of String(text || "").split(/\r?\n/)) {
      if (!clean(source)) continue;
      const split = splitText(source);
      if (split && header(split.left, split.right)) {
        warnings.push("Spaltenüberschrift erkannt: „" + clean(source) + "“.");
        continue;
      }
      if (!split) {
        pairs.push(pair(source, "", options, source, true));
        warnings.push("Zuordnung prüfen: „" + clean(source) + "“. Eine Übersetzung fehlt oder die Spalten sind unklar.");
      } else {
        pairs.push(pair(split.left, split.right, options, source, split.uncertain));
        if (split.uncertain) warnings.push("Mehrere Trennstellen in „" + clean(source) + "“: bitte die Zuordnung prüfen.");
      }
    }
    return { pairs, warnings, rawText: String(text || ""), strategy: "text" };
  }
  function wordsFromTsv(tsv) {
    const lines = String(tsv || "").split(/\r?\n/), names = (lines.shift() || "").split("\t"), words = [];
    for (const line of lines) {
      const values = line.split("\t"), record = {};
      names.forEach((name, index) => { record[name] = values[index]; });
      if (Number(record.level) !== 5 || !clean(record.text)) continue;
      const x = Number(record.left), y = Number(record.top), width = Number(record.width), height = Number(record.height);
      if (![x, y, width, height].every(Number.isFinite) || width <= 0 || height <= 0) continue;
      words.push({ text: clean(record.text), confidence: Number(record.conf), bbox: { x0: x, y0: y, x1: x + width, y1: y + height } });
    }
    return words;
  }
  function collectWords(data) {
    if (Array.isArray(data.words) && data.words.length) return data.words;
    const words = [];
    for (const block of data.blocks || []) {
      for (const paragraph of block.paragraphs || []) {
        for (const line of paragraph.lines || []) words.push(...(line.words || []));
      }
    }
    return words.length ? words : wordsFromTsv(data.tsv);
  }
  function geometryRows(data) {
    const words = collectWords(data).filter(word => {
      const b = word.bbox;
      return clean(word.text) && b && [b.x0, b.y0, b.x1, b.y1].every(Number.isFinite) && b.x1 > b.x0 && b.y1 > b.y0;
    }).map(word => ({ text: clean(word.text), bbox: word.bbox, confidence: word.confidence, center: (word.bbox.y0 + word.bbox.y1) / 2 }));
    words.sort((a, b) => a.center - b.center || a.bbox.x0 - b.bbox.x0);
    const rows = [];
    for (const word of words) {
      const height = word.bbox.y1 - word.bbox.y0;
      let best = null, distance = Infinity;
      for (let i = rows.length - 1; i >= Math.max(0, rows.length - 4); i--) {
        const row = rows[i], delta = Math.abs(word.center - row.center);
        const overlap = Math.min(row.y1, word.bbox.y1) - Math.max(row.y0, word.bbox.y0);
        if ((delta <= Math.min(height, row.height) * 0.55 || overlap >= Math.min(height, row.height) * 0.5) && delta < distance) {
          best = row; distance = delta;
        }
      }
      if (!best) {
        best = { words: [], y0: word.bbox.y0, y1: word.bbox.y1, center: word.center, height };
        rows.push(best);
      }
      best.words.push(word);
      best.y0 = Math.min(best.y0, word.bbox.y0);
      best.y1 = Math.max(best.y1, word.bbox.y1);
      best.center = median(best.words.map(item => item.center));
      best.height = median(best.words.map(item => item.bbox.y1 - item.bbox.y0));
    }
    rows.sort((a, b) => a.center - b.center);
    for (const row of rows) row.words.sort((a, b) => a.bbox.x0 - b.bbox.x0);
    return rows;
  }
  function columnSeparator(rows) {
    const candidates = [];
    for (const row of rows) {
      for (let i = 1; i < row.words.length; i++) {
        const l = row.words[i - 1], r = row.words[i], gap = r.bbox.x0 - l.bbox.x1;
        if (gap >= Math.max(18, row.height * 1.5)) candidates.push({ left: l.bbox.x1, right: r.bbox.x0, midpoint: (l.bbox.x1 + r.bbox.x0) / 2, gap });
      }
    }
    let best = null;
    for (const candidate of candidates) {
      let hits = 0, width = 0, crossings = 0;
      for (const row of rows) {
        if (row.words.some(word => word.bbox.x0 < candidate.midpoint && word.bbox.x1 > candidate.midpoint)) crossings++;
        const atLeft = row.words.filter(word => word.bbox.x1 <= candidate.midpoint);
        const atRight = row.words.filter(word => word.bbox.x0 >= candidate.midpoint);
        if (!atLeft.length || !atRight.length) continue;
        const gap = atRight[0].bbox.x0 - atLeft[atLeft.length - 1].bbox.x1;
        if (gap >= Math.max(18, row.height * 1.5)) { hits++; width += gap; }
      }
      // A divider through long translations is not a column, even when short lines leave gaps there.
      const score = hits * 10000 - crossings * 20000 + width;
      if (!best || score > best.score) best = { x: candidate.midpoint, hits, score, crossings };
    }
    // A single line with a genuinely wide column gap is useful as well; uncertain lines remain editable.
    return best && best.hits ? best : null;
  }
  function parseBookColumns(data, options) {
    // Work with OCR lines, not whole-page baselines: example text must not merge two vocabulary lines.
    const lines = [];
    for (const [blockIndex, block] of (data.blocks || []).entries()) {
      for (const [paragraphIndex, paragraph] of (block.paragraphs || []).entries()) {
        for (const line of paragraph.lines || []) {
          const words = (line.words || []).filter(word => word.bbox && clean(word.text));
          if (!words.length) continue;
          lines.push({ words, text: words.map(word => clean(word.text)).join(" "),
            x: Math.min(...words.map(word => word.bbox.x0)),
            y: median(words.map(word => (word.bbox.y0 + word.bbox.y1) / 2)),
            height: median(words.map(word => word.bbox.y1 - word.bbox.y0)),
            paragraph: blockIndex + ":" + paragraphIndex });
        }
      }
    }
    const height = median(lines.flatMap(line => line.words.map(word => word.bbox.y1 - word.bbox.y0)));
    const clusters = [];
    const starts = [];
    for (const line of lines) {
      const ordered = line.words.slice().sort((a, b) => a.bbox.x0 - b.bbox.x0);
      ordered.forEach((word, index) => {
        if (!index || word.bbox.x0 - ordered[index - 1].bbox.x1 >= Math.max(18, height * 1.3)) starts.push({ x: word.bbox.x0, line });
      });
    }
    for (const start of starts.sort((a, b) => a.x - b.x)) {
      let cluster = clusters[clusters.length - 1];
      if (!cluster || start.x - cluster.last > Math.max(20, height * 2.2)) {
        cluster = { starts: [], last: start.x }; clusters.push(cluster);
      }
      cluster.starts.push(start); cluster.last = start.x;
    }
    const columns = clusters.filter(cluster => cluster.starts.length >= 2)
      .sort((a, b) => b.starts.length - a.starts.length).slice(0, 3)
      .map(cluster => ({ x: median(cluster.starts.map(start => start.x)), edge: Math.min(...cluster.starts.map(start => start.x)), lines: [] }))
      .sort((a, b) => a.x - b.x);
    if (columns.length !== 3 || columns.some((column, index) => index && column.x - columns[index - 1].x < height * 3)) return null;
    const unclassified = [];
    for (const line of lines) {
      const words = line.words.slice().sort((a, b) => a.bbox.x0 - b.bbox.x0);
      if (words[0].bbox.x0 < columns[0].x - height * 3) { unclassified.push(line); continue; }
      let column = 0;
      while (column < 2 && words[0].bbox.x0 >= columns[column + 1].edge - height * 0.5) column++;
      const pieces = [[], [], []];
      words.forEach((word, index) => {
        const gap = index ? word.bbox.x0 - words[index - 1].bbox.x1 : 0;
        if (column < 2 && word.bbox.x0 >= columns[column + 1].edge - height * 0.5 && gap >= Math.max(18, height * 1.3)) column++;
        pieces[column].push(word);
      });
      pieces.forEach((part, index) => {
        if (part.length) columns[index].lines.push({ ...line, words: part, text: part.map(word => clean(word.text)).join(" "),
          y: median(part.map(word => (word.bbox.y0 + word.bbox.y1) / 2)), height: median(part.map(word => word.bbox.y1 - word.bbox.y0)) });
      });
    }
    const warnings = ["Die rechte Beispielspalte wurde ausgelassen. Alle erkannten Texte bleiben unter „Erkannten Text ansehen“ sichtbar. Bitte prüfe jedes Vokabelpaar."];
    function groupLines(items) {
      const groups = [];
      for (const line of items.slice().sort((a, b) => a.y - b.y)) {
        const previous = groups[groups.length - 1], last = previous && previous.lines[previous.lines.length - 1];
        const parentheses = previous ? (previous.text.match(/\(/g) || []).length - (previous.text.match(/\)/g) || []).length : 0;
        const close = last && line.y - last.y <= Math.max(line.height, last.height) * 2.2;
        if (close && (parentheses > 0 || /\/$/.test(previous.text) || line.paragraph === last.paragraph && line.y - last.y <= Math.min(height, line.height, last.height) * 1.9)) {
          previous.lines.push(line); previous.text += " " + line.text;
          previous.y = median(previous.lines.map(item => item.y));
        } else groups.push({ text: line.text, y: line.y, lines: [line] });
      }
      return groups;
    }
    const left = groupLines(columns[0].lines), right = groupLines(columns[1].lines), candidates = [];
    for (let l = 0; l < left.length; l++) for (let r = 0; r < right.length; r++) {
      const distance = Math.abs(left[l].y - right[r].y);
      if (distance <= height * 3) candidates.push({ l, r, distance });
    }
    // Pair the closest lines first. Missing words remain visible as incomplete rows; no translation is invented.
    candidates.sort((a, b) => a.distance - b.distance);
    const matches = new Map(), usedRight = new Set();
    for (const candidate of candidates) {
      if (matches.has(candidate.l) || usedRight.has(candidate.r)) continue;
      if (Array.from(matches).some(([l, r]) => (l - candidate.l) * (r - candidate.r) < 0)) continue;
      matches.set(candidate.l, candidate.r); usedRight.add(candidate.r);
    }
    right.forEach((item, index) => {
      if (usedRight.has(index)) return;
      for (const [l, r] of matches) {
        const matched = right[r], anchor = left[l].y;
        if (anchor < Math.min(item.y, matched.y) || anchor > Math.max(item.y, matched.y) || Math.abs(item.y - matched.y) > height * 2.2) continue;
        matched.lines.push(...item.lines); matched.lines.sort((a, b) => a.y - b.y);
        matched.text = matched.lines.map(line => line.text).join(" ");
        matched.y = median(matched.lines.map(line => line.y)); usedRight.add(index); break;
      }
    });
    const ordered = left.map((item, index) => ({ left: item, right: matches.has(index) ? right[matches.get(index)] : null, y: item.y }));
    right.forEach((item, index) => { if (!usedRight.has(index)) ordered.push({ left: null, right: item, y: item.y }); });
    // Retain unclassified page text for review instead of treating it as a third-column example.
    unclassified.forEach(line => ordered.push({ left: { text: line.text, lines: [line] }, right: null, y: line.y }));
    ordered.sort((a, b) => a.y - b.y);
    const pairs = ordered.map(item => {
      const l = item.left && item.left.text || "", r = item.right && item.right.text || "";
      const words = [...(item.left ? item.left.lines : []), ...(item.right ? item.right.lines : [])].flatMap(line => line.words);
      const values = words.map(word => word.confidence).filter(Number.isFinite);
      const confidence = values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
      return pair(l, r, options, [l, r].filter(Boolean).join(" | "), true, confidence);
    }).filter(item => !header(item.english, item.german));
    if (pairs.some(item => !item.english || !item.german)) warnings.push("Einige Wörter fehlen oder gehören zur Seitengestaltung. Ergänze fehlende Wörter und entferne solche Zeilen vor dem Speichern.");
    return { pairs, warnings, rawText: String(data.text || ""), strategy: "book-columns", columnX: columns[1].x };
  }
  function parse(data, options) {
    data = data || {}; options = options || {};
    if (options.layout === "examples-right") {
      const book = parseBookColumns(data, options);
      if (book) return book;
    }
    const rawText = String(data.text || ""), rows = geometryRows(data), separator = columnSeparator(rows);
    if (!rows.length || !separator) {
      const fallback = parseText(rawText || rows.map(row => row.words.map(word => word.text).join(" ")).join("\n"), options);
      if (options.layout === "examples-right") fallback.warnings.unshift("Drei getrennte Spalten wurden nicht sicher erkannt. Bitte die Zuordnung und Beispielsätze von Hand prüfen.");
      return fallback;
    }
    const pairs = [], warnings = [];
    let preceding = null, joinedLines = false;
    for (const row of rows) {
      const sourceText = row.words.map(word => word.text).join(" ");
      const leftWords = row.words.filter(word => (word.bbox.x0 + word.bbox.x1) / 2 < separator.x);
      const rightWords = row.words.filter(word => (word.bbox.x0 + word.bbox.x1) / 2 >= separator.x);
      let left = leftWords.map(word => word.text).join(" "), right = rightWords.map(word => word.text).join(" ");
      const crossing = row.words.some(word => word.bbox.x0 < separator.x && word.bbox.x1 > separator.x);
      const wideGaps = row.words.slice(1).filter((word, index) => word.bbox.x0 - row.words[index].bbox.x1 >= Math.max(18, row.height * 1.5)).length;
      const confidenceValues = row.words.map(word => word.confidence).filter(Number.isFinite);
      const confidence = confidenceValues.length ? confidenceValues.reduce((a, b) => a + b, 0) / confidenceValues.length : null;
      const lowConfidence = confidence !== null && confidence < 70 || confidenceValues.some(value => value < 60);
      let review = crossing || !left || !right || lowConfidence || wideGaps > 1;
      if (header(left, right)) {
        preceding = null;
        warnings.push("Spaltenüberschrift erkannt: „" + sourceText + "“.");
        const detectedGermanLeft = /^(deutsch|german)$/i.test(clean(left));
        if (detectedGermanLeft !== (options.languageLeft === "german")) warnings.push("Die Überschrift zeigt die andere Sprachreihenfolge. Bitte „Sprache links“ überprüfen.");
        continue;
      }
      // Explicit separators take precedence if they are present; a very wide ordinary space is not invented.
      const explicit = splitText(sourceText);
      if (explicit && /\t|\||\s[–—−-]\s|=|:\s/.test(sourceText)) {
        left = explicit.left; right = explicit.right; review = review || explicit.uncertain;
      }
      if (crossing) {
        // Keep all recognized text when the inferred divider cuts through a word.
        left = sourceText; right = "";
      }
      const side = left && !right ? "left" : right && !left ? "right" : null;
      const unfinished = text => /(?:[,;/]|\b(?:and|or|und|oder))\s*$/i.test(text)
        || (text.match(/\(/g) || []).length > (text.match(/\)/g) || []).length;
      // Only an explicit continuation marker authorizes joining a one-sided
      // line. An ordinary missing word stays incomplete, preserving row order.
      if (side && !crossing && preceding && preceding.left && preceding.right
        && row.center - preceding.center <= Math.max(row.height, preceding.height) * 1.7
        && unfinished(preceding[side])) {
        preceding[side] += " " + (side === "left" ? left : right);
        preceding.source += "\n" + sourceText;
        const combined = pair(preceding.left, preceding.right, options, preceding.source, true,
          confidence === null ? preceding.entry.confidence : Math.min(preceding.entry.confidence ?? confidence, confidence));
        Object.assign(preceding.entry, combined);
        preceding.center = row.center; preceding.height = row.height; joinedLines = true;
        continue;
      }
      const entry = pair(left, right, options, sourceText, review, confidence);
      pairs.push(entry);
      preceding = { left, right, center: row.center, height: row.height, source: sourceText, entry };
      if (!left || !right || crossing) warnings.push("Zuordnung prüfen: „" + sourceText + "“. Beide Spalten wurden nicht eindeutig erkannt.");
      else if (lowConfidence) warnings.push("Unsichere Texterkennung in „" + sourceText + "“. Bitte kontrollieren.");
      else if (wideGaps > 1) warnings.push("Mehrere mögliche Spalten in „" + sourceText + "“. Bitte das Vokabelpaar prüfen oder weitere Zeilen ergänzen.");
    }
    if (joinedLines) warnings.push("Zeilenumbrüche wurden zusammengeführt. Prüfe die markierten Paare.");
    if (!pairs.length) warnings.push("Keine Vokabelpaare erkannt. Bitte ein klareres Foto verwenden oder die Wörter manuell ergänzen.");
    if (options.layout === "examples-right") warnings.unshift("Drei getrennte Spalten wurden nicht sicher erkannt. Der Text wurde vollständig übernommen; bitte Beispielsätze von Hand entfernen.");
    return { pairs, warnings, rawText: rawText || rows.map(row => row.words.map(word => word.text).join(" ")).join("\n"), strategy: "columns", columnX: separator.x };
  }
  return { parse, parseText, wordsFromTsv };
});
