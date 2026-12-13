import { describe, it, beforeEach, afterEach } from 'node:test';
import {
  expect,
  Document,
  Event,
  fn,
  enableTestCoverage,
  disableTestCoverage,
  getTestCoverageReport,
  resetTestCoverage,
  enterAssertionContext,
  exitAssertionContext,
  markElementAsserted,
  markEventAsserted,
  formatTestCoverageReport,
} from '../../src/index.js';

describe('integration: test coverage + DOM + mocking', () => {
  beforeEach(() => {
    resetTestCoverage();
    disableTestCoverage();
  });

  afterEach(() => {
    disableTestCoverage();
    resetTestCoverage();
  });

  it('should track element creation and style mutations in a realistic workflow', () => {
    enableTestCoverage({ css: true, dom: true });

    const doc = new Document();
    const container = doc.createElement('div');
    const heading = doc.createElement('h1');
    const button = doc.createElement('button');

    heading.style.setProperty('color', 'red');
    heading.style.setProperty('font-size', '24px');
    button.style.setProperty('background-color', 'blue');

    container.appendChild(heading);
    container.appendChild(button);
    doc.appendChild(container);

    // Simulate test assertions
    enterAssertionContext();
    heading.style.getPropertyValue('color');
    heading.style.getPropertyValue('font-size');
    exitAssertionContext();

    markElementAsserted('DIV');
    markElementAsserted('H1');

    const report = getTestCoverageReport();

    // CSS: 3 set, 2 asserted
    expect(report.css.propertiesSet).toBe(3);
    expect(report.css.propertiesAsserted).toBe(2);
    expect(report.css.untested).toContain('background-color');

    // DOM: 3 elements created, 2 asserted
    expect(report.dom.elementsCreated).toBe(3);
    expect(report.dom.elementsAsserted).toBe(2);
    expect(report.dom.untestedElements).toContain('BUTTON');
  });

  it('should track event dispatch and assertion', () => {
    enableTestCoverage({ css: true, dom: true });

    const doc = new Document();
    const btn = doc.createElement('button');
    const handler = fn();
    btn.addEventListener('click', handler);

    btn.dispatchEvent(new Event('click', { bubbles: true }));
    btn.dispatchEvent(new Event('focus'));

    // Verify handler was called
    expect(handler).toHaveBeenCalledOnce();
    markEventAsserted('click');

    const report = getTestCoverageReport();
    expect(report.dom.eventsDispatched).toBe(2);
    expect(report.dom.eventsAsserted).toBe(1);
    expect(report.dom.untestedEvents).toContain('focus');
  });

  it('should produce a formatted report with all dimensions', () => {
    enableTestCoverage({
      css: true,
      dom: true,
      thresholds: {
        css: { properties: 50 },
        dom: { elements: 50 },
      },
    });

    const doc = new Document();
    const el = doc.createElement('div');
    el.style.setProperty('color', 'red');
    el.dispatchEvent(new Event('click'));

    enterAssertionContext();
    el.style.getPropertyValue('color');
    exitAssertionContext();
    markElementAsserted('DIV');
    markEventAsserted('click');

    const report = getTestCoverageReport();
    const output = formatTestCoverageReport(report);

    expect(output).toContain('Test Coverage Report');
    expect(output).toContain('CSS:');
    expect(output).toContain('DOM:');
    expect(output).toContain('PASS');

    const result = report.checkThresholds();
    expect(result.pass).toBe(true);
  });
});
