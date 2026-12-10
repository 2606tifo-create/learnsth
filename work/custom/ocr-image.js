/* learnsth — local image preparation; no browser, storage or network dependency. */
(function (root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.LearnnovasOCRImage = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const maximumPixels = 5500000;
  function dimensions(width, height) {
    if (![width, height].every(value => Number.isInteger(value) && value > 0)) throw new Error("Ungültige Bildgröße.");
    const scale = Math.min(2, 2600 / Math.max(width, height), Math.sqrt(maximumPixels / (width * height)));
    return { width: Math.max(1, Math.floor(width * scale)), height: Math.max(1, Math.floor(height * scale)) };
  }
  function percentile(histogram, count, fraction) {
    const target = Math.max(1, Math.ceil(count * fraction));
    let accumulated = 0;
    for (let value = 0; value < 256; value++) { accumulated += histogram[value]; if (accumulated >= target) return value; }
    return 255;
  }
  function* normalizationSteps(data, width, height) {
    if (![width, height].every(value => Number.isInteger(value) && value > 0) || width * height > maximumPixels
      || !ArrayBuffer.isView(data) || data.BYTES_PER_ELEMENT !== 1 || data.length !== width * height * 4)
      throw new Error("Ungültige Bilddaten.");
    const gray = new Uint8Array(width * height), globalHistogram = new Uint32Array(256);
    for (let i = 0; i < gray.length; i++) {
      const p = i * 4, alpha = data[p + 3] / 255;
      const value = Math.round(((data[p] * 77 + data[p + 1] * 150 + data[p + 2] * 29) / 256) * alpha + 255 * (1 - alpha));
      gray[i] = value; globalHistogram[value]++;
      if (i && i % (width * 64) === 0) yield .2 * i / gray.length;
    }
    // Dark screenshots need the same light page / dark ink representation.
    const invert = percentile(globalHistogram, gray.length, .7) < 96 && percentile(globalHistogram, gray.length, .95) > 130;
    if (invert) for (let i = 0; i < gray.length; i++) gray[i] = 255 - gray[i];
    const tile = 48, columns = Math.ceil(width / tile), rows = Math.ceil(height / tile);
    const background = new Float32Array(columns * rows), gain = new Float32Array(columns * rows);
    for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) {
      const histogram = new Uint32Array(256);
      let count = 0;
      for (let y = row * tile; y < Math.min(height, (row + 1) * tile); y++)
        for (let x = column * tile; x < Math.min(width, (column + 1) * tile); x++) { histogram[gray[y * width + x]]++; count++; }
      const light = percentile(histogram, count, .9), dark = percentile(histogram, count, .05), index = row * columns + column;
      background[index] = light;
      gain[index] = light - dark > 8 ? Math.max(1, Math.min(4, 210 / (light - dark))) : 1;
      if (column === columns - 1) yield .2 + .2 * (row + 1) / rows;
    }
    function interpolate(values, x, y) {
      const gx = Math.max(0, Math.min(columns - 1, x / tile - .5)), gy = Math.max(0, Math.min(rows - 1, y / tile - .5));
      const x0 = Math.floor(gx), y0 = Math.floor(gy), dx = gx - x0, dy = gy - y0;
      const x1 = Math.min(columns - 1, x0 + 1), y1 = Math.min(rows - 1, y0 + 1);
      return (values[y0 * columns + x0] * (1 - dx) + values[y0 * columns + x1] * dx) * (1 - dy)
        + (values[y1 * columns + x0] * (1 - dx) + values[y1 * columns + x1] * dx) * dy;
    }
    // Smoothly varying page illumination is removed without a hard threshold,
    // retaining antialiasing and avoiding seams at tile boundaries.
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const index = y * width + x, p = index * 4;
      const value = Math.max(0, Math.min(255, Math.round(255 - (interpolate(background, x, y) - gray[index]) * interpolate(gain, x, y))));
      data[p] = data[p + 1] = data[p + 2] = value; data[p + 3] = 255;
      if (x === width - 1 && y % 64 === 0) yield .4 + .6 * y / height;
    }
    return data;
  }
  function normalizeRGBA(data, width, height) {
    const steps = normalizationSteps(data, width, height);
    let result;
    do { result = steps.next(); } while (!result.done);
    return result.value;
  }
  async function normalizeRGBAAsync(data, width, height, pause) {
    for (const progress of normalizationSteps(data, width, height)) await pause(progress);
    return data;
  }
  return Object.freeze({ dimensions, normalizeRGBA, normalizeRGBAAsync });
});
