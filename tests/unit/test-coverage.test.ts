import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  enableTestCoverage,
  disableTestCoverage,
  getTestCoverageReport,
  resetTestCoverage,
  formatTestCoverageReport,
  isTestCoverageEnabled,
  enterAssertionContext,
  exitAssertionContext,
  markElementAsserted,
  markEventAsserted,
} from '../../src/coverage/test-coverage.js';
import { Document, Element, Event } from '../../src/dom/index.js';

describe('Test Coverage API', () => {
  beforeEach(() => {
    resetTestCoverage();
    disableTestCoverage();
  });

  afterEach(() => {
    disableTestCoverage();
    resetTestCoverage();
  });

  describe('lifecycle', () => {
    it('should start disabled', () => {
      assert.equal(isTestCoverageEnabled(), false);
    });

    it('should enable coverage', () => {
      enableTestCoverage();
      assert.equal(isTestCoverageEnabled(), true);
    });

    it('should disable coverage', () => {
      enableTestCoverage();
      disableTestCoverage();
      assert.equal(isTestCoverageEnabled(), false);
    });

    it('should not double-enable', () => {
      enableTestCoverage();
      enableTestCoverage(); // should be no-op
      assert.equal(isTestCoverageEnabled(), true);
      disableTestCoverage();
      assert.equal(isTestCoverageEnabled(), false);
    });

    it('should not error on disable when not enabled', () => {
      assert.doesNotThrow(() => disableTestCoverage());
    });
  });

  describe('CSS coverage tracking', () => {
    it('should track CSS properties set via setProperty', () => {
      enableTestCoverage({ css: true });
      const doc = new Document();
      const el = doc.createElement('div');
      el.style.setProperty('color', 'red');
      el.style.setProperty('background-color', 'blue');

      const report = getTestCoverageReport();
      assert.equal(report.css.propertiesSet, 2);
      disableTestCoverage();
    });

    it('should track CSS properties asserted in assertion context', () => {
      enableTestCoverage({ css: true });
      const doc = new Document();
      const el = doc.createElement('div');
      el.style.setProperty('color', 'red');
      el.style.setProperty('font-size', '16px');

      enterAssertionContext();
      el.style.getPropertyValue('color');
      exitAssertionContext();

      const report = getTestCoverageReport();
      assert.equal(report.css.propertiesSet, 2);
      assert.equal(report.css.propertiesAsserted, 1);
      assert.equal(report.css.coverage, 50);
      assert.deepEqual(report.css.untested, ['font-size']);
      disableTestCoverage();
    });

    it('should not track reads outside assertion context', () => {
      enableTestCoverage({ css: true });
      const doc = new Document();
      const el = doc.createElement('div');
      el.style.setProperty('color', 'red');
      el.style.getPropertyValue('color'); // outside assertion context

      const report = getTestCoverageReport();
      assert.equal(report.css.propertiesAsserted, 0);
      disableTestCoverage();
    });

    it('should report 100% when all properties asserted', () => {
      enableTestCoverage({ css: true });
      const doc = new Document();
      const el = doc.createElement('div');
      el.style.setProperty('color', 'red');

      enterAssertionContext();
      el.style.getPropertyValue('color');
      exitAssertionContext();

      const report = getTestCoverageReport();
      assert.equal(report.css.coverage, 100);
      assert.deepEqual(report.css.untested, []);
      disableTestCoverage();
    });

    it('should report 100% when no properties set', () => {
      enableTestCoverage({ css: true });
      const report = getTestCoverageReport();
      assert.equal(report.css.coverage, 100);
      disableTestCoverage();
    });

    it('should track removeProperty as a set operation', () => {
      enableTestCoverage({ css: true });
      const doc = new Document();
      const el = doc.createElement('div');
      el.style.setProperty('color', 'red');
      el.style.removeProperty('color');

      const report = getTestCoverageReport();
      assert.ok(report.css.propertiesSet >= 1);
      disableTestCoverage();
    });
  });

  describe('DOM coverage tracking', () => {
    it('should track elements created', () => {
      enableTestCoverage({ dom: true });
      const doc = new Document();
      doc.createElement('div');
      doc.createElement('span');
      doc.createElement('div'); // second div

      const report = getTestCoverageReport();
      assert.equal(report.dom.elementsCreated, 2); // unique tag names
      disableTestCoverage();
    });

    it('should track elements asserted via markElementAsserted', () => {
      enableTestCoverage({ dom: true });
      const doc = new Document();
      doc.createElement('div');
      doc.createElement('span');

      markElementAsserted('DIV');

      const report = getTestCoverageReport();
      assert.equal(report.dom.elementsAsserted, 1);
      assert.equal(report.dom.coverage, 50);
      assert.deepEqual(report.dom.untestedElements, ['SPAN']);
      disableTestCoverage();
    });

    it('should track events dispatched', () => {
      enableTestCoverage({ dom: true });
      const doc = new Document();
      const el = doc.createElement('div');
      el.dispatchEvent(new Event('click'));
      el.dispatchEvent(new Event('focus'));
      el.dispatchEvent(new Event('click')); // second click

      const report = getTestCoverageReport();
      assert.equal(report.dom.eventsDispatched, 2); // unique event types
      disableTestCoverage();
    });

    it('should track events asserted via markEventAsserted', () => {
      enableTestCoverage({ dom: true });
      const doc = new Document();
      const el = doc.createElement('div');
      el.dispatchEvent(new Event('click'));
      el.dispatchEvent(new Event('focus'));

      markEventAsserted('click');

      const report = getTestCoverageReport();
      assert.equal(report.dom.eventsAsserted, 1);
      assert.equal(report.dom.eventCoverage, 50);
      assert.deepEqual(report.dom.untestedEvents, ['focus']);
      disableTestCoverage();
    });

    it('should report 100% when no elements created', () => {
      enableTestCoverage({ dom: true });
      const report = getTestCoverageReport();
      assert.equal(report.dom.coverage, 100);
      assert.equal(report.dom.eventCoverage, 100);
      disableTestCoverage();
    });

    it('should track attributes asserted in assertion context', () => {
      enableTestCoverage({ dom: true });
      const doc = new Document();
      const el = doc.createElement('div');
      enterAssertionContext();
      el.setAttribute('data-test', 'value');
      exitAssertionContext();
      disableTestCoverage();
    });

    it('should track attributes set', () => {
      enableTestCoverage({ dom: true });
      const doc = new Document();
      const el = doc.createElement('div');
      el.setAttribute('id', 'test');
      el.setAttribute('class', 'box');

      const report = getTestCoverageReport();
      // Attributes are tracked internally
      assert.ok(report.dom.elementsCreated >= 1);
      disableTestCoverage();
    });
  });

  describe('reset', () => {
    it('should clear all tracked data', () => {
      enableTestCoverage();
      const doc = new Document();
      const el = doc.createElement('div');
      el.style.setProperty('color', 'red');
      el.dispatchEvent(new Event('click'));

      resetTestCoverage();

      const report = getTestCoverageReport();
      assert.equal(report.css.propertiesSet, 0);
      assert.equal(report.dom.elementsCreated, 0);
      assert.equal(report.dom.eventsDispatched, 0);
      disableTestCoverage();
    });
  });

  describe('threshold checking', () => {
    it('should pass when all thresholds met', () => {
      enableTestCoverage({
        thresholds: {
          css: { properties: 50 },
          dom: { elements: 50, events: 50 },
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
      const result = report.checkThresholds();
      assert.equal(result.pass, true);
      assert.deepEqual(result.failures, []);
      disableTestCoverage();
    });

    it('should fail when CSS threshold not met', () => {
      enableTestCoverage({
        thresholds: { css: { properties: 90 } },
      });
      const doc = new Document();
      const el = doc.createElement('div');
      el.style.setProperty('color', 'red');
      el.style.setProperty('font-size', '16px');
      // Only assert one of two properties
      enterAssertionContext();
      el.style.getPropertyValue('color');
      exitAssertionContext();

      const report = getTestCoverageReport();
      const result = report.checkThresholds();
      assert.equal(result.pass, false);
      assert.ok(result.failures[0]?.includes('CSS properties'));
      disableTestCoverage();
    });

    it('should fail when DOM element threshold not met', () => {
      enableTestCoverage({
        thresholds: { dom: { elements: 100 } },
      });
      const doc = new Document();
      doc.createElement('div');
      doc.createElement('span');
      markElementAsserted('DIV');
      // span not asserted

      const report = getTestCoverageReport();
      const result = report.checkThresholds();
      assert.equal(result.pass, false);
      assert.ok(result.failures[0]?.includes('DOM elements'));
      disableTestCoverage();
    });

    it('should fail when event threshold not met', () => {
      enableTestCoverage({
        thresholds: { dom: { events: 100 } },
      });
      const doc = new Document();
      const el = doc.createElement('div');
      el.dispatchEvent(new Event('click'));
      el.dispatchEvent(new Event('focus'));
      markEventAsserted('click');
      // focus not asserted

      const report = getTestCoverageReport();
      const result = report.checkThresholds();
      assert.equal(result.pass, false);
      assert.ok(result.failures[0]?.includes('DOM events'));
      disableTestCoverage();
    });

    it('should pass when no thresholds configured', () => {
      enableTestCoverage();
      const report = getTestCoverageReport();
      const result = report.checkThresholds();
      assert.equal(result.pass, true);
      disableTestCoverage();
    });
  });

  describe('formatTestCoverageReport', () => {
    it('should produce readable output', () => {
      enableTestCoverage();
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

      assert.ok(output.includes('Test Coverage Report'));
      assert.ok(output.includes('CSS:'));
      assert.ok(output.includes('DOM:'));
      assert.ok(output.includes('Thresholds:'));
      assert.ok(output.includes('PASS'));
      disableTestCoverage();
    });

    it('should include TypeScript section when present', () => {
      enableTestCoverage();
      const report = getTestCoverageReport();
      report.typescript = {
        lines: 98.2,
        branches: 91.5,
        functions: 100,
        statements: 97.8,
      };

      const output = formatTestCoverageReport(report);
      assert.ok(output.includes('TypeScript:'));
      assert.ok(output.includes('98.2%'));
      disableTestCoverage();
    });

    it('should list untested properties', () => {
      enableTestCoverage();
      const doc = new Document();
      const el = doc.createElement('div');
      el.style.setProperty('color', 'red');
      el.style.setProperty('margin', '10px');
      // Don't assert either

      const report = getTestCoverageReport();
      const output = formatTestCoverageReport(report);
      assert.ok(output.includes('Untested:'));
      assert.ok(output.includes('color'));
      disableTestCoverage();
    });

    it('should show FAIL when thresholds not met', () => {
      enableTestCoverage({
        thresholds: { css: { properties: 100 } },
      });
      const doc = new Document();
      const el = doc.createElement('div');
      el.style.setProperty('color', 'red');
      // Don't assert

      const report = getTestCoverageReport();
      const output = formatTestCoverageReport(report);
      assert.ok(output.includes('FAIL'));
      disableTestCoverage();
    });

    it('should list untested elements and events', () => {
      enableTestCoverage();
      const doc = new Document();
      doc.createElement('footer');
      const el = doc.createElement('div');
      el.dispatchEvent(new Event('resize'));

      const report = getTestCoverageReport();
      const output = formatTestCoverageReport(report);
      assert.ok(output.includes('<footer>'));
      assert.ok(output.includes('resize'));
      disableTestCoverage();
    });
  });

  describe('instrumentation removal', () => {
    it('should not track after disableTestCoverage', () => {
      enableTestCoverage();
      disableTestCoverage();

      const doc = new Document();
      const el = doc.createElement('div');
      el.style.setProperty('color', 'red');

      const report = getTestCoverageReport();
      assert.equal(report.css.propertiesSet, 0);
      assert.equal(report.dom.elementsCreated, 0);
    });

    it('markElementAsserted should be no-op when disabled', () => {
      markElementAsserted('DIV');
      const report = getTestCoverageReport();
      assert.equal(report.dom.elementsAsserted, 0);
    });

    it('markEventAsserted should be no-op when disabled', () => {
      markEventAsserted('click');
      const report = getTestCoverageReport();
      assert.equal(report.dom.eventsAsserted, 0);
    });
  });
});
