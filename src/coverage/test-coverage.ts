/**
 * Test Coverage API — unified coverage tracking for DOM, CSS, and behavior.
 *
 * Instruments DOM classes to track which elements, styles, and events are
 * exercised by tests vs. which are asserted, providing coverage metrics
 * beyond what V8/Istanbul line coverage can measure.
 *
 * @module coverage/test-coverage
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface TestCoverageConfig {
  /** Enable TypeScript/JS code coverage (V8/Istanbul integration). */
  typescript?: boolean;
  /** Enable CSS property coverage tracking. */
  css?: boolean;
  /** Enable DOM element and event coverage tracking. */
  dom?: boolean;
  /** Coverage thresholds — checkThresholds() fails if below these. */
  thresholds?: {
    typescript?: {
      lines?: number;
      branches?: number;
      functions?: number;
      statements?: number;
    };
    css?: { properties?: number };
    dom?: { elements?: number; events?: number };
  };
}

export interface ThresholdResult {
  pass: boolean;
  failures: string[];
}

export interface TestCoverageReport {
  typescript: {
    lines: number;
    branches: number;
    functions: number;
    statements: number;
  } | null;
  css: {
    propertiesSet: number;
    propertiesAsserted: number;
    coverage: number;
    untested: string[];
  };
  dom: {
    elementsCreated: number;
    elementsAsserted: number;
    coverage: number;
    eventsDispatched: number;
    eventsAsserted: number;
    eventCoverage: number;
    untestedElements: string[];
    untestedEvents: string[];
  };
  checkThresholds: () => ThresholdResult;
}

// ---------------------------------------------------------------------------
// Internal state
// ---------------------------------------------------------------------------

let _enabled = false;
let _config: TestCoverageConfig = {};

// CSS tracking
const _cssPropertiesSet = new Set<string>();
const _cssPropertiesAsserted = new Set<string>();

// DOM tracking
const _elementsCreated = new Map<string, number>();
const _elementsAsserted = new Set<string>();
const _attributesSet = new Set<string>();
const _attributesAsserted = new Set<string>();
const _eventsDispatched = new Map<string, number>();
const _eventsAsserted = new Set<string>();

// Assertion context flag
let _inAssertionContext = false;

// Original method references for cleanup (typed as Function to avoid
// cross-module type conflicts between NogginLessDom and global DOM types)
// eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
let _originals: Record<string, Function | undefined> = {};

// Lazy imports to avoid circular dependencies
let _CSSStyleDeclaration:
  | typeof import('../dom/style.js').CSSStyleDeclaration
  | null = null;
let _Element: typeof import('../dom/index.js').Element | null = null;
let _Document: typeof import('../dom/index.js').Document | null = null;

function loadClasses(): void {
  if (!_CSSStyleDeclaration) {
    const style =
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      require('../dom/style.js') as typeof import('../dom/style.js');
    _CSSStyleDeclaration = style.CSSStyleDeclaration;
  }
  if (!_Element) {
    const dom =
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      require('../dom/index.js') as typeof import('../dom/index.js');
    _Element = dom.Element;
    _Document = dom.Document;
  }
}

// ---------------------------------------------------------------------------
// Instrumentation hooks
// ---------------------------------------------------------------------------

function installCSSHooks(): void {
  if (!_CSSStyleDeclaration) return;
  const proto = _CSSStyleDeclaration.prototype;

  _originals.setProperty = proto.setProperty;
  _originals.removeProperty = proto.removeProperty;
  _originals.getPropertyValue = proto.getPropertyValue;

  const origSet = _originals.setProperty!;
  const origRemove = _originals.removeProperty!;
  const origGet = _originals.getPropertyValue!;

  proto.setProperty = function (
    prop: string,
    value: string,
    priority?: string,
  ): void {
    _cssPropertiesSet.add(prop);
    origSet.call(this, prop, value, priority);
  };

  proto.removeProperty = function (prop: string): string {
    _cssPropertiesSet.add(prop);
    return origRemove.call(this, prop) as string;
  };

  proto.getPropertyValue = function (prop: string): string {
    if (_inAssertionContext) {
      _cssPropertiesAsserted.add(prop);
    }
    return origGet.call(this, prop) as string;
  };
}

function removeCSSHooks(): void {
  if (!_CSSStyleDeclaration) return;
  const proto = _CSSStyleDeclaration.prototype as unknown as Record<
    string,
    unknown
  >;
  if (_originals.setProperty) proto.setProperty = _originals.setProperty;
  if (_originals.removeProperty)
    proto.removeProperty = _originals.removeProperty;
  if (_originals.getPropertyValue)
    proto.getPropertyValue = _originals.getPropertyValue;
}

function installDOMHooks(): void {
  if (!_Element || !_Document) return;

  _originals.setAttribute = _Element.prototype.setAttribute;
  _originals.dispatchEvent = _Element.prototype.dispatchEvent;
  _originals.createElement = _Document.prototype.createElement;

  const origCreateElement = _originals.createElement!;
  const origSetAttribute = _originals.setAttribute!;
  const origDispatchEvent = _originals.dispatchEvent!;

  (_Document.prototype as unknown as Record<string, unknown>).createElement =
    function (tagName: string): unknown {
      const count = _elementsCreated.get(tagName.toUpperCase()) ?? 0;
      _elementsCreated.set(tagName.toUpperCase(), count + 1);
      return origCreateElement.call(this, tagName);
    };

  (_Element.prototype as unknown as Record<string, unknown>).setAttribute =
    function (name: string, value: string): void {
      _attributesSet.add(name);
      if (_inAssertionContext) {
        _attributesAsserted.add(name);
      }
      origSetAttribute.call(this, name, value);
    };

  (_Element.prototype as unknown as Record<string, unknown>).dispatchEvent =
    function (event: unknown): boolean {
      const eventType = (event as { type: string }).type;
      const count = _eventsDispatched.get(eventType) ?? 0;
      _eventsDispatched.set(eventType, count + 1);
      return origDispatchEvent.call(this, event) as boolean;
    };
}

function removeDOMHooks(): void {
  if (!_Element || !_Document) return;
  const elProto = _Element.prototype as unknown as Record<string, unknown>;
  const docProto = _Document.prototype as unknown as Record<string, unknown>;
  if (_originals.setAttribute) elProto.setAttribute = _originals.setAttribute;
  if (_originals.dispatchEvent)
    elProto.dispatchEvent = _originals.dispatchEvent;
  if (_originals.createElement)
    docProto.createElement = _originals.createElement;
}

// ---------------------------------------------------------------------------
// Assertion context API
// ---------------------------------------------------------------------------

/**
 * Enter assertion context. While active, style property reads and
 * element accesses are counted as "asserted" for coverage purposes.
 */
export function enterAssertionContext(): void {
  _inAssertionContext = true;
}

/**
 * Exit assertion context.
 */
export function exitAssertionContext(): void {
  _inAssertionContext = false;
}

/**
 * Mark an element's tag name as asserted (used when expect() receives an Element).
 */
export function markElementAsserted(tagName: string): void {
  if (_enabled) {
    _elementsAsserted.add(tagName.toUpperCase());
  }
}

/**
 * Mark an event type as asserted (used when mock assertions verify event handlers).
 */
export function markEventAsserted(eventType: string): void {
  if (_enabled) {
    _eventsAsserted.add(eventType);
  }
}

// ---------------------------------------------------------------------------
// Lifecycle API
// ---------------------------------------------------------------------------

/**
 * Enable test coverage tracking. Installs instrumentation hooks on
 * DOM and CSS classes. Call before running tests.
 */
export function enableTestCoverage(config?: TestCoverageConfig): void {
  if (_enabled) return;
  _config = config ?? {};
  _enabled = true;

  loadClasses();

  if (_config.css !== false) {
    installCSSHooks();
  }
  if (_config.dom !== false) {
    installDOMHooks();
  }
}

/**
 * Disable test coverage tracking. Removes all instrumentation hooks.
 */
export function disableTestCoverage(): void {
  if (!_enabled) return;
  _enabled = false;

  removeCSSHooks();
  removeDOMHooks();
  _originals = {};
}

/**
 * Reset all tracked coverage data. Use between test suites.
 */
export function resetTestCoverage(): void {
  _cssPropertiesSet.clear();
  _cssPropertiesAsserted.clear();
  _elementsCreated.clear();
  _elementsAsserted.clear();
  _attributesSet.clear();
  _attributesAsserted.clear();
  _eventsDispatched.clear();
  _eventsAsserted.clear();
  _inAssertionContext = false;
}

/**
 * Generate the test coverage report.
 */
export function getTestCoverageReport(): TestCoverageReport {
  const cssPropertiesSetCount = _cssPropertiesSet.size;
  const cssPropertiesAssertedCount = _cssPropertiesAsserted.size;
  const cssCoverage =
    cssPropertiesSetCount > 0
      ? Math.round(
          (cssPropertiesAssertedCount / cssPropertiesSetCount) * 1000,
        ) / 10
      : 100;
  const cssUntested = [..._cssPropertiesSet].filter(
    (p) => !_cssPropertiesAsserted.has(p),
  );

  const elementTagNames = new Set(_elementsCreated.keys());
  const elementsCreatedCount = elementTagNames.size;
  const elementsAssertedCount = _elementsAsserted.size;
  const domCoverage =
    elementsCreatedCount > 0
      ? Math.round((elementsAssertedCount / elementsCreatedCount) * 1000) / 10
      : 100;
  const untestedElements = [...elementTagNames].filter(
    (t) => !_elementsAsserted.has(t),
  );

  const eventTypes = new Set(_eventsDispatched.keys());
  const eventsDispatchedCount = eventTypes.size;
  const eventsAssertedCount = _eventsAsserted.size;
  const eventCoverage =
    eventsDispatchedCount > 0
      ? Math.round((eventsAssertedCount / eventsDispatchedCount) * 1000) / 10
      : 100;
  const untestedEvents = [...eventTypes].filter((e) => !_eventsAsserted.has(e));

  const thresholds = _config.thresholds;

  const report: TestCoverageReport = {
    typescript: null, // Populated by caller if typescript coverage enabled
    css: {
      propertiesSet: cssPropertiesSetCount,
      propertiesAsserted: cssPropertiesAssertedCount,
      coverage: cssCoverage,
      untested: cssUntested,
    },
    dom: {
      elementsCreated: elementsCreatedCount,
      elementsAsserted: elementsAssertedCount,
      coverage: domCoverage,
      eventsDispatched: eventsDispatchedCount,
      eventsAsserted: eventsAssertedCount,
      eventCoverage,
      untestedElements,
      untestedEvents,
    },
    checkThresholds(): ThresholdResult {
      const failures: string[] = [];

      if (thresholds?.css?.properties !== undefined) {
        if (cssCoverage < thresholds.css.properties) {
          failures.push(
            `CSS properties: ${cssCoverage}% < ${thresholds.css.properties}% threshold`,
          );
        }
      }
      if (thresholds?.dom?.elements !== undefined) {
        if (domCoverage < thresholds.dom.elements) {
          failures.push(
            `DOM elements: ${domCoverage}% < ${thresholds.dom.elements}% threshold`,
          );
        }
      }
      if (thresholds?.dom?.events !== undefined) {
        if (eventCoverage < thresholds.dom.events) {
          failures.push(
            `DOM events: ${eventCoverage}% < ${thresholds.dom.events}% threshold`,
          );
        }
      }

      return { pass: failures.length === 0, failures };
    },
  };

  return report;
}

/**
 * Format a test coverage report as a human-readable string.
 */
export function formatTestCoverageReport(report: TestCoverageReport): string {
  const lines: string[] = ['=== Test Coverage Report ===', ''];

  if (report.typescript) {
    lines.push(
      `TypeScript:  ${report.typescript.lines}% lines | ${report.typescript.branches}% branches | ${report.typescript.functions}% functions`,
    );
  }

  lines.push(
    `CSS:         ${report.css.coverage}% properties asserted (${report.css.untested.length} untested)`,
  );
  if (report.css.untested.length > 0) {
    lines.push(`  Untested:  ${report.css.untested.join(', ')}`);
  }

  lines.push(
    `DOM:         ${report.dom.coverage}% elements asserted | ${report.dom.eventCoverage}% events asserted`,
  );
  if (report.dom.untestedElements.length > 0) {
    lines.push(
      `  Untested elements: ${report.dom.untestedElements.map((t) => `<${t.toLowerCase()}>`).join(', ')}`,
    );
  }
  if (report.dom.untestedEvents.length > 0) {
    lines.push(`  Untested events:   ${report.dom.untestedEvents.join(', ')}`);
  }

  const thresholdResult = report.checkThresholds();
  lines.push('');
  lines.push(`Thresholds:  ${thresholdResult.pass ? 'PASS' : 'FAIL'}`);
  if (!thresholdResult.pass) {
    for (const failure of thresholdResult.failures) {
      lines.push(`  - ${failure}`);
    }
  }

  return lines.join('\n');
}

/**
 * Check whether test coverage tracking is currently enabled.
 */
export function isTestCoverageEnabled(): boolean {
  return _enabled;
}
