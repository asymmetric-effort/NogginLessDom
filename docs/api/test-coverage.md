# Test Coverage API

NogginLessDom provides a unified test coverage API that tracks coverage
across three dimensions: TypeScript source code, CSS styling, and
HTML/DOM structure. This goes beyond line coverage to answer whether
CSS properties were asserted, DOM elements were verified, and event
handlers were exercised.

## Quick Start

```typescript
import {
  enableTestCoverage,
  disableTestCoverage,
  getTestCoverageReport,
  formatTestCoverageReport,
  enterAssertionContext,
  exitAssertionContext,
  markElementAsserted,
  markEventAsserted,
} from '@asymmetric-effort/nogginlessdom';

// Enable before tests
enableTestCoverage({
  css: true,
  dom: true,
  thresholds: {
    css: { properties: 80 },
    dom: { elements: 80, events: 70 },
  },
});

// ... run tests, using assertion context markers ...

// Get report
const report = getTestCoverageReport();
console.log(formatTestCoverageReport(report));

// Check thresholds
const result = report.checkThresholds();
if (!result.pass) {
  console.error('Coverage thresholds not met:', result.failures);
}

// Clean up
disableTestCoverage();
```

## Lifecycle API

### `enableTestCoverage(config?)`

Enable coverage tracking and install instrumentation hooks on DOM and
CSS classes. Call before running tests.

```typescript
enableTestCoverage({
  typescript: true,  // integrate existing V8/Istanbul coverage
  css: true,         // track CSS property set/assert
  dom: true,         // track element creation and events
  thresholds: { ... },
});
```

### `disableTestCoverage()`

Remove all instrumentation hooks and stop tracking. Call after tests
complete.

### `resetTestCoverage()`

Clear all tracked data without removing hooks. Use between test suites
to get per-suite coverage.

### `isTestCoverageEnabled()`

Returns `true` if coverage tracking is currently active.

## Coverage Dimensions

### CSS Coverage

Tracks which CSS properties are set by components vs. which are
asserted in tests.

**What is tracked:**

- `element.style.setProperty(prop, value)` — records `prop` as "set"
- `element.style.removeProperty(prop)` — records `prop` as "set"
- `element.style.getPropertyValue(prop)` inside assertion context — records `prop` as "asserted"

**Report fields:**

```typescript
report.css.propertiesSet;      // number of unique properties set
report.css.propertiesAsserted; // number of unique properties asserted
report.css.coverage;           // percentage (asserted / set * 100)
report.css.untested;           // string[] of property names set but not asserted
```

### DOM Coverage

Tracks which elements are created vs. asserted, and which events are
dispatched vs. asserted.

**What is tracked:**

- `document.createElement(tagName)` — records tag name as "created"
- `element.setAttribute(name, value)` — records attribute as "set"
- `element.dispatchEvent(event)` — records event type as "dispatched"
- `markElementAsserted(tagName)` — records tag name as "asserted"
- `markEventAsserted(eventType)` — records event type as "asserted"

**Report fields:**

```typescript
report.dom.elementsCreated;    // unique tag names created
report.dom.elementsAsserted;   // unique tag names asserted
report.dom.coverage;           // element coverage percentage
report.dom.eventsDispatched;   // unique event types dispatched
report.dom.eventsAsserted;     // unique event types asserted
report.dom.eventCoverage;      // event coverage percentage
report.dom.untestedElements;   // tag names created but not asserted
report.dom.untestedEvents;     // event types dispatched but not asserted
```

## Assertion Context

The coverage tracker needs to distinguish between code that *uses*
a style property and code that *asserts* it. Use the assertion context
markers to signal when assertions are happening:

```typescript
// Mark the start of assertion checking
enterAssertionContext();

// These reads now count as "asserted"
const color = element.style.getPropertyValue('color');
expect(color).toBe('red');

// End assertion context
exitAssertionContext();
```

For DOM elements and events, use the explicit markers:

```typescript
markElementAsserted('DIV');   // mark <div> as tested
markEventAsserted('click');   // mark click events as tested
```

## Threshold Checking

Configure minimum coverage percentages. `checkThresholds()` returns
a result indicating whether all thresholds were met:

```typescript
enableTestCoverage({
  thresholds: {
    css: { properties: 80 },
    dom: { elements: 80, events: 70 },
  },
});

const report = getTestCoverageReport();
const result = report.checkThresholds();
// { pass: false, failures: ['CSS properties: 50% < 80% threshold'] }
```

## Reporter

### `formatTestCoverageReport(report)`

Format a report as a human-readable string:

```text
=== Test Coverage Report ===

CSS:         85.3% properties asserted (12 untested)
  Untested:  border-radius, box-shadow, opacity
DOM:         91.0% elements asserted | 78.4% events asserted
  Untested elements: <footer>, <aside>
  Untested events:   resize, scroll

Thresholds:  PASS
```

## Configuration Reference

```typescript
interface TestCoverageConfig {
  typescript?: boolean;  // enable V8/Istanbul integration
  css?: boolean;         // enable CSS property tracking (default: true)
  dom?: boolean;         // enable DOM/event tracking (default: true)
  thresholds?: {
    typescript?: {
      lines?: number;
      branches?: number;
      functions?: number;
      statements?: number;
    };
    css?: {
      properties?: number;  // minimum % of set properties that must be asserted
    };
    dom?: {
      elements?: number;    // minimum % of created elements that must be asserted
      events?: number;      // minimum % of dispatched events that must be asserted
    };
  };
}
```
