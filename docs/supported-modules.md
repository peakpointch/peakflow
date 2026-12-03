# Supported modules

This page is the source of truth for the intended stability of Peakflow's modules.

Status does not describe whether a module is useful or complete. It describes the compatibility promise made to projects that use it.

## Status definitions

### Supported

Public, documented, and intended to remain compatible within the `0.3.x` release line. Breaking changes require an explicit release decision and migration notes when they become necessary.

### Experimental

Public and usable, but still subject to design changes. Experimental modules do not yet have the same compatibility promise as supported modules.

### Legacy

Kept for compatibility with existing projects. Legacy modules should not receive new design work and should have a documented replacement where possible.

### Internal

An implementation detail. Internal modules should not be relied upon by consuming projects, even if they are present in the source tree.

## Initial classification

This is an intentionally conservative starting point for the `0.3` work. The modules fall into three main kinds:

- **Helper** — reusable selectors, parsing, utilities, and runtime support.
- **Integration** — behavior that connects Peakflow to Webflow or an external service.
- **Component** — behavior attached to a recognizable piece of Webflow markup, usually through `BaseComponent`.

### Helpers

| Module       | Status       | Purpose                             |
| ------------ | ------------ | ----------------------------------- |
| `logger`     | Supported    | Shared logging                      |
| `path`       | Supported    | Structured paths                    |
| `payload`    | Supported    | Typed CMS payload parsing           |
| `peakflow`   | Supported    | Runtime registry and shared state   |
| `scroll`     | Supported    | Scrolling and scroll locking        |
| `selector`   | Supported    | Typed attribute selectors           |
| `typeutils`  | Supported    | TypeScript utility types            |
| `utils`      | Supported    | Shared runtime utilities            |
| `config`     | Experimental | Build and environment configuration |
| `hyphenizer` | Experimental | Text hyphenation                    |
| `pluralize`  | Experimental | Pluralization utility               |
| `timezones`  | Experimental | IANA timezone data                  |

### Integrations

| Module      | Status       | Purpose                         |
| ----------- | ------------ | ------------------------------- |
| `webflow`   | Supported    | Webflow runtime integration     |
| `cal`       | Experimental | Cal.com integration             |
| `dateflow`  | Experimental | Attribute-based date formatting |
| `elfsight`  | Experimental | Elfsight integration            |
| `fscc`      | Experimental | Consent and cookie utilities    |
| `inlinecms` | Experimental | Inline CMS behavior             |
| `inputsync` | Experimental | Input synchronization           |
| `pdf`       | Experimental | PDF generation and embedding    |
| `video`     | Experimental | Vime video integration          |

### Components

| Module            | Status       | Purpose                                   |
| ----------------- | ------------ | ----------------------------------------- |
| `base-component`  | Supported    | Component foundation                      |
| `collection-list` | Supported    | Webflow Collection List behavior          |
| `accordion`       | Experimental | Accordion component                       |
| `canvas`          | Experimental | Editable canvas behavior                  |
| `copy`            | Experimental | Copy-to-clipboard component               |
| `marquee`         | Experimental | Marquee component                         |
| `modal`           | Experimental | Modal and alert-dialog components         |
| `split-button`    | Experimental | Split-button component                    |
| `swiper`          | Experimental | Swiper component                          |
| `ui`              | Experimental | UI components such as toggles and cursors |
| `form`            | Legacy       | Deprecated form abstractions              |
| `renderer`        | Legacy       | Deprecated DOM renderer                   |
| `wfcollection`    | Legacy       | Earlier Collection API                    |

## Special cases

- **`renderer`** — Legacy. Its current design is difficult to understand and is not a planned direction for further development.
- **`form`** — Legacy. Complex form workflows belong in the consuming application's component architecture rather than in Peakflow's core.
- **`wfcollection`** — Legacy. Use `collection-list` for new work.

## Rules for changing status

A module can move from experimental to supported when it has:

- a clear purpose within Peakflow;
- a documented public API and example;
- usage in at least one real Peakpoint project;
- basic type or runtime coverage for its important behavior;
- an owner willing to preserve its compatibility within the current release line.

Anything exported from the package root or from a package subpath should appear on this page. If a module is not intended to be public, its exports should eventually be removed or marked internal.
