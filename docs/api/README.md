# API Reference

This section documents every public function, class, and interface exported by
NogginLessDom. All exports are available from the top-level package import:

```typescript
import {
  // Test Runner
  describe, it, test, beforeEach, afterEach, beforeAll, afterAll,

  // Assertions
  expect,

  // DOM Simulation
  Document, Element, Node, TextNode, Event,

  // Mocking
  fn, spyOn, useFakeTimers, useRealTimers,
} from '@asymmetric-effort/nogginlessdom';
```

## Modules

### Test Runner

The test runner wraps `node:test` to provide a comprehensive API for
defining test suites, test cases, and lifecycle hooks.

**Exports:** `describe`, `it`, `test`, `beforeEach`, `afterEach`, `beforeAll`,
`afterAll`

[Full Test Runner API Reference](test-runner.md)

### Assertions

The assertions module wraps `node:assert` to provide an `expect(value)` API
with chainable matchers. Supports equality, type checking, collection
inspection, exception testing, and async assertions.

**Exports:** `expect`

[Full Assertions API Reference](assertions.md)

### DOM Simulation

The DOM module provides a complete DOM environment for testing, built from scratch
with zero dependencies. It implements the core DOM interfaces needed for testing
web applications: document creation, element manipulation, tree traversal, CSS
selector queries, and event dispatching.

**Exports:** `Document`, `Element`, `Node`, `TextNode`, `Event`

[Full DOM API Reference](dom.md)

### Mocking

The mocking module provides utilities for creating mock functions, spying on
object methods, and controlling timers. Mock functions track their calls and
return values, allowing you to make assertions about how code under test
interacts with its dependencies.

**Exports:** `fn`, `spyOn`, `useFakeTimers`, `useRealTimers`

[Full Mocking API Reference](mocking.md)

### Coverage

The coverage module provides code coverage collection, reporting, threshold
enforcement, and baseline tracking. It supports V8, Istanbul, and custom
coverage providers with 12 built-in reporters.

**Exports:** `startCoverage`, `takeCoverage`, `stopCoverage`, `reportCoverage`,
`checkCoverageThresholds`, `saveBaseline`, `loadBaseline`, `diffBaseline`

[Full Coverage API Reference](coverage.md)

### Dependency Analysis

Built-in tools for analyzing import structure: circular dependency detection,
import depth analysis, unused import detection, and dependency graph export.

**Exports:** `detectCircularImports`, `analyzeImportDepth`,
`detectUnusedImports`, `buildDependencyGraph`, `exportGraphJSON`,
`exportGraphDOT`, `exportGraphMermaid`, `saveGraph`

[Full Dependency Analysis Reference](dependency-analysis.md)

### CLI

A command-line interface for running tests and performing dependency analysis.

**Binary:** `nogginlessdom`

[CLI Reference](cli.md)

### CSS Engine

Color parsing, WCAG contrast utilities, shorthand expansion, variable
resolution, computed style pipeline, and box model computation.

**Exports:** `parseColor`, `colorToHex`, `colorToRgb`, `colorToHsl`,
`relativeLuminance`, `contrastRatio`, `meetsWCAG`, `resolveCurrentColor`,
`expandShorthand`, `resolveVariables`, `computeSpecificity`

[Full CSS Engine Reference](css-engine.md)

### Test Coverage

Unified test coverage tracking across TypeScript, CSS, and DOM
dimensions. Measures which CSS properties, DOM elements, and events
are asserted by tests — not just which code paths executed.

**Exports:** `enableTestCoverage`, `disableTestCoverage`,
`getTestCoverageReport`, `resetTestCoverage`, `formatTestCoverageReport`

[Full Test Coverage Reference](test-coverage.md)

## Design Notes

All modules are designed to be used independently or together. There are no
cross-dependencies between modules -- you can import only the test runner, only
the assertions, or only the DOM simulation as your use case requires.

Every function maps directly to a Node.js built-in API or is implemented from
scratch within the package. No third-party code is involved at any layer.

The API surface follows widely adopted testing conventions. If you are familiar
with `describe`, `it`, `expect`, `fn`, and `spyOn`, you already know how to use
NogginLessDom. The DOM API follows the browser DOM standard as closely as
practical.
