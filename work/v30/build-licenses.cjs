"use strict";
const fs = require("node:fs"), path = require("node:path");
const { packageDirectory } = require("./build-dependencies.cjs");

function buildLicenses(root, readAsset) {
  const licenses = ["Diese Hinweise und Open-Source-Lizenzen gelten ausschließlich für die genannten Drittanbieterbestandteile, nicht für eigenen learnsth-Code.",
    "Tailwind CSS, Motion und Tesseract.js sind kostenlose Open-Source-Bibliotheken.",
    "Diese Website verwendet keine externen Schriftarten oder Laufzeit-CDNs.", "Bibliotheken und Lizenztexte:"];
  for (const name of ["tailwindcss", "motion", "framer-motion", "motion-dom", "motion-utils", "tslib", "firebase", "@firebase/app", "@firebase/auth", "@firebase/firestore", "@firebase/util", "@firebase/component", "@firebase/logger", "@firebase/webchannel-wrapper"]) {
    const folder = packageDirectory(name);
    const metadata = JSON.parse(fs.readFileSync(path.join(folder, "package.json"), "utf8"));
    const license = fs.readdirSync(folder).find(n => /^licen[cs]e(?:\.|$)/i.test(n));
    const licensePath = license ? path.join(folder, license)
      : name === "firebase" || name.startsWith("@firebase/") ? path.join(root, "work/v30/firebase-LICENSE.txt") : null;
    if (!licensePath) throw new Error("License missing: " + name);
    licenses.push(name + " " + metadata.version + " (" + metadata.license + ")\n"
      + fs.readFileSync(licensePath, "utf8"));
  }
  for (const [name, file] of [["Tesseract.js 7.0.0 (Apache-2.0)", "LICENSE-tesseract.js.txt"],
    ["Tesseract.js-core 7.0.0 (Apache-2.0)", "LICENSE-tesseract.js-core.txt"],
    ["tessdata_fast (Apache-2.0)", "LICENSE-tessdata-fast.txt"]])
    licenses.push(name + "\n" + readAsset("ocr/" + file).toString("utf8"));
  const symbols = JSON.parse(fs.readFileSync(path.join(root, "work/v30/material-icons.json"), "utf8"));
  if (symbols.source !== "https://github.com/google/material-design-icons" || !/^[a-f0-9]{40}$/.test(symbols.commit))
    throw new Error("Unverified Material Symbols source");
  for (const item of Object.values(symbols.icons)) {
    if (require("node:crypto").createHash("sha256").update(item.svg).digest("hex") !== item.sha256)
      throw new Error("Material Symbols checksum differs");
    if (!item.url.startsWith("https://raw.githubusercontent.com/google/material-design-icons/" + symbols.commit + "/"))
      throw new Error("Material Symbols provenance differs");
  }
  licenses.push("Material Symbols Rounded – Google (Apache-2.0). Lokal eingebettete SVG-Symbole; Quelle: " + symbols.source + " / " + symbols.commit + "\n"
    + fs.readFileSync(path.join(root, "work/v30/material-symbols-LICENSE.txt"), "utf8"));
  return licenses.join("\n\n");
}
module.exports = { buildLicenses };
