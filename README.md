# Peakflow

Peakflow is a TypeScript library for building reusable Webflow components and client-side integrations.

Like Finsweet, it uses HTML attributes to connect Webflow markup to behavior – but Peakflow keeps the implementation in your own TypeScript code.

The library is currently in active `0.3.0-alpha.14` development. The `0.3` goal is to stabilize the core architecture and make the supported public API clear.

## Current status

Peakflow is not published as an npm package yet. It is currently developed and consumed directly from local Peakpoint projects.

The repository is the source of truth for the library. The package metadata and generated `dist` output support the eventual package release, but there is no public installation workflow yet.

## Installation

Until Peakflow is published to npm, install it directly from GitHub.

To follow the latest development version on the main branch:

```sh
pnpm add github:peakpointch/peakflow#main
```

To pin your project to the stable `0.3` release once it is available:

```sh
pnpm add github:peakpointch/peakflow#v0.3.0
```

## Example: initialize modules

The default Peakflow runtime can initialize several attribute-driven modules together:

```ts
import { peakflow } from "peakflow";

peakflow.execute(
  "swiper", // Initializes Swiper components from attributes.
  "dateflow", // Formats and translates dates from dateflow-* attributes.
);
```

## Example: typed Webflow Collection List

Peakflow treats Webflow markup as a typed contract. A Collection List can carry JSON payloads in the DOM, be parsed into inferred TypeScript data, and then be filtered or sorted together with its live elements.

Given a Webflow Collection List with attributes like these:

```html
<div class="w-dyn-list" data-cms-element="wrapper" data-cms-id="products">
  <div class="w-dyn-items" data-cms-element="list">
    <div class="w-dyn-item" data-cms-element="item">
      <script type="application/json" data-payload-element="embed" data-cms-id="products">
        {
          "slug": "desk-lamp",
          "name": "Desk lamp",
          "price": "129"
        }
      </script>
    </div>
  </div>
</div>
```

Define the payload once and use the resulting type throughout the component logic:

```ts
import { CollectionList, Payload } from "peakflow";

const productSchema = Payload.define(
  {
    slug: Payload.String(),
    name: Payload.String(),
    price: Payload.Number(),
    description: Payload.String({ required: false }),
  },
  { primitivesFromString: true },
);

type Product = Payload.Parsed<typeof productSchema>;

const products = new CollectionList<Product>(CollectionList.select("wrapper", "products"), {
  id: "products",
  schema: productSchema,
});

products.parse();

// Filter and sort the live Webflow elements while working with typed data.
products.filter((product) => product.price > 100);
products.sort((a, b) => a.price - b.price);
```

## Example: typed dataset parsing

Dataset attributes are often the configuration layer for a Webflow component. Define their types once and parse the DOM values into numbers, booleans, or strings:

```html
<div id="product-filters" data-min-price="100" data-featured-only></div>
```

```ts
import { Dataset } from "peakflow";

const productFilters = Dataset.define({
  minPrice: Dataset.Number("data-min-price", 0), // Default: 0
  featuredOnly: Dataset.Boolean("data-featured-only", false), // Default: false
});

const filters = productFilters.parse(document.getElementById("product-filters"));

filters.minPrice; // number
filters.featuredOnly; // boolean
```

This keeps Webflow configuration close to the markup while giving component code typed values and defaults.

## What Peakflow provides

- Typed, attribute-based selectors and dataset parsing
- Reusable component foundations for Webflow markup
- Typed CMS payloads and Collection List behavior
- Webflow runtime and browser-side utilities
- Logging, path, scroll, and other focused modules

## Modules

Peakflow is organized into focused modules. Their intended stability is documented in [Supported modules](docs/supported-modules.md).

The main `0.3` core is expected to include:

- `selector` for typed, attribute-based DOM selectors
- `base-component` for reusable component classes
- `payload` for typed CMS data and parsing
- `collection-list` for Webflow Collection List behavior
- `webflow` and `peakflow` for runtime integration
- `logger`, `path`, `scroll`, `utils`, and `typeutils`

Some modules are integrations or project-specific utilities and remain experimental until they have clear documentation and usage requirements.

## Development status

This library is primarily developed for use across a small set of Peakpoint projects. APIs may still change during the `0.3.0-alpha` and `0.3.0-beta` phases.

- [Supported modules](docs/supported-modules.md)
- [Roadmap](ROADMAP.md)
- [Changelog](CHANGELOG.md)

## License

MIT
