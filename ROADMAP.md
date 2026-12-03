# Roadmap

Peakflow is a shared TypeScript toolkit for Webflow projects. The near-term goal is not to build every possible Webflow integration; it is to make the reusable core dependable and easy to extend.

## `0.3`

The `0.3` release should establish the current core architecture as a stable foundation.

- Stabilize the selector and attribute APIs.
- Expose and document `BaseComponent` as the main extension point.
- Stabilize typed payload and Collection List APIs.
- Clarify the supported, experimental, legacy, and internal module boundaries.
- Keep the package exports aligned with the documented public API.
- Add examples and automated tests for the supported modules used across Peakpoint projects.
- Publish a beta once the core API has stopped undergoing intentional redesign.

## Testing

There are currently no automated tests. Establishing a real test suite is a known gap and a prerequisite for the `0.3` beta.

- Add a test runner and a `pnpm test` command.
- Start with selector and dataset parsing, payload validation and hydration, Collection List filtering and sorting, and `BaseComponent` behavior.
- Run tests alongside type checking before merging or publishing releases.

## After `0.3`

- Improve documentation based on actual usage in consuming projects.
- Promote experimental modules when they have a clear, repeatable use case and sufficient coverage.
- Move legacy APIs toward removal or a clearly documented compatibility layer.
- Add new integrations only when they fit the core Webflow toolkit purpose.

## Non-goals for now

- Supporting every module with the same stability guarantee.
- Maintaining a public contributor or release workflow.
- Committing to calendar-based releases.
- Treating `1.0.0` as a deadline. It should follow a stable public API, not precede one.
