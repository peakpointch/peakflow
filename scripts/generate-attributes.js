#!/usr/bin/env node

import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Dataset-owning modules are browser-oriented. Provide the small part of the
// Webflow environment needed while their static definitions are imported.
globalThis.document ??= {
  body: {},
  documentElement: { dataset: {} },
};
globalThis.window ??= {
  document: globalThis.document,
  peakflow: {},
};
globalThis.window.document ??= globalThis.document;
globalThis.window.peakflow ??= {};

const { Dataset } = await import("../dist/selector/attributes.js");

// Import modules with registered datasets. Importing these modules creates the
// Dataset instances without importing the complete browser runtime entrypoint.
await import("../dist/form/cms-select.js");
await import("../dist/payload/index.js");
await import("../dist/collection-list/index.js");
await import("../dist/scroll/index.js");
await import("../dist/swiper/index.js");

const attributes = Dataset.getRegistered().map((dataset) => ({
  name: dataset.name,
  enable: dataset.enabled,
  data: dataset.getExampleData(),
}));

const outputPath = path.join(projectRoot, "attributes", "attributes.json");
writeFileSync(outputPath, `${JSON.stringify(attributes, null, 2)}\n`);

console.log(`Generated ${attributes.length} attribute definitions.`);
console.log(`Wrote ${path.relative(projectRoot, outputPath)}.`);
