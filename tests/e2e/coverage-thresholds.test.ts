import { describe, it, beforeEach, afterEach } from 'node:test';
import {
  expect,
  Document,
  Event,
  enableTestCoverage,
  disableTestCoverage,
  getTestCoverageReport,
  resetTestCoverage,
  enterAssertionContext,
  exitAssertionContext,
  markElementAsserted,
  markEventAsserted,
} from '../../src/index.js';

describe('e2e: coverage threshold workflow', () => {
  beforeEach(() => {
    resetTestCoverage();
    disableTestCoverage();
  });

  afterEach(() => {
    disableTestCoverage();
    resetTestCoverage();
  });

  it('should pass thresholds when all coverage requirements met', () => {
    enableTestCoverage({
      css: true,
      dom: true,
      thresholds: {
        css: { properties: 100 },
        dom: { elements: 100, events: 100 },
      },
    });

    const doc = new Document();
    const div = doc.createElement('div');
    div.style.setProperty('color', 'red');
    div.style.setProperty('background', 'blue');
    div.dispatchEvent(new Event('click'));

    // Assert everything
    enterAssertionContext();
    div.style.getPropertyValue('color');
    div.style.getPropertyValue('background');
    exitAssertionContext();
    markElementAsserted('DIV');
    markEventAsserted('click');

    const report = getTestCoverageReport();
    expect(report.css.coverage).toBe(100);
    expect(report.dom.coverage).toBe(100);
    expect(report.dom.eventCoverage).toBe(100);

    const result = report.checkThresholds();
    expect(result.pass).toBe(true);
    expect(result.failures).toHaveLength(0);
  });

  it('should fail thresholds when CSS coverage is insufficient', () => {
    enableTestCoverage({
      css: true,
      dom: true,
      thresholds: {
        css: { properties: 80 },
      },
    });

    const doc = new Document();
    const div = doc.createElement('div');
    div.style.setProperty('color', 'red');
    div.style.setProperty('background', 'blue');
    div.style.setProperty('font-size', '16px');
    div.style.setProperty('margin', '10px');

    // Only assert 1 of 4 properties (25%)
    enterAssertionContext();
    div.style.getPropertyValue('color');
    exitAssertionContext();

    const report = getTestCoverageReport();
    expect(report.css.coverage).toBeLessThan(80);

    const result = report.checkThresholds();
    expect(result.pass).toBe(false);
    expect(result.failures.length).toBeGreaterThan(0);
    expect(result.failures[0]).toContain('CSS properties');
  });

  it('should fail thresholds when DOM element coverage is insufficient', () => {
    enableTestCoverage({
      dom: true,
      thresholds: {
        dom: { elements: 80 },
      },
    });

    const doc = new Document();
    doc.createElement('div');
    doc.createElement('span');
    doc.createElement('p');
    doc.createElement('section');
    doc.createElement('footer');

    // Only assert 1 of 5 (20%)
    markElementAsserted('DIV');

    const report = getTestCoverageReport();
    expect(report.dom.coverage).toBeLessThan(80);

    const result = report.checkThresholds();
    expect(result.pass).toBe(false);
  });

  it('should track reset between test suites', () => {
    enableTestCoverage({ css: true, dom: true });

    const doc = new Document();
    const el = doc.createElement('div');
    el.style.setProperty('color', 'red');

    const report1 = getTestCoverageReport();
    expect(report1.css.propertiesSet).toBe(1);
    expect(report1.dom.elementsCreated).toBe(1);

    resetTestCoverage();

    const report2 = getTestCoverageReport();
    expect(report2.css.propertiesSet).toBe(0);
    expect(report2.dom.elementsCreated).toBe(0);
  });
});
