import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Element } from '../../src/dom/index.js';

describe('Box model computation from styles', () => {
  describe('offsetWidth', () => {
    it('should return 0 when no width is set', () => {
      const el = new Element('div');
      assert.equal(el.offsetWidth, 0);
    });

    it('should compute from width in content-box mode', () => {
      const el = new Element('div');
      el.style.setProperty('width', '200px');
      assert.equal(el.offsetWidth, 200);
    });

    it('should include padding in content-box mode', () => {
      const el = new Element('div');
      el.style.setProperty('width', '200px');
      el.style.setProperty('padding-left', '10px');
      el.style.setProperty('padding-right', '10px');
      assert.equal(el.offsetWidth, 220);
    });

    it('should include border in content-box mode', () => {
      const el = new Element('div');
      el.style.setProperty('width', '200px');
      el.style.setProperty('border-left-width', '1px');
      el.style.setProperty('border-right-width', '1px');
      assert.equal(el.offsetWidth, 202);
    });

    it('should include padding and border in content-box mode', () => {
      const el = new Element('div');
      el.style.setProperty('width', '200px');
      el.style.setProperty('padding-left', '10px');
      el.style.setProperty('padding-right', '10px');
      el.style.setProperty('border-left-width', '2px');
      el.style.setProperty('border-right-width', '2px');
      assert.equal(el.offsetWidth, 224);
    });

    it('should not add padding/border in border-box mode', () => {
      const el = new Element('div');
      el.style.setProperty('width', '200px');
      el.style.setProperty('padding-left', '10px');
      el.style.setProperty('padding-right', '10px');
      el.style.setProperty('box-sizing', 'border-box');
      assert.equal(el.offsetWidth, 200);
    });

    it('should use explicit metrics when set via setLayoutMetrics', () => {
      const el = new Element('div');
      el.style.setProperty('width', '200px');
      el.setLayoutMetrics({ offsetWidth: 500 });
      assert.equal(el.offsetWidth, 500);
    });

    it('should handle auto width', () => {
      const el = new Element('div');
      el.style.setProperty('width', 'auto');
      assert.equal(el.offsetWidth, 0);
    });
  });

  describe('offsetHeight', () => {
    it('should return 0 when no height is set', () => {
      const el = new Element('div');
      assert.equal(el.offsetHeight, 0);
    });

    it('should compute from height in content-box mode', () => {
      const el = new Element('div');
      el.style.setProperty('height', '100px');
      assert.equal(el.offsetHeight, 100);
    });

    it('should include padding in content-box mode', () => {
      const el = new Element('div');
      el.style.setProperty('height', '100px');
      el.style.setProperty('padding-top', '15px');
      el.style.setProperty('padding-bottom', '15px');
      assert.equal(el.offsetHeight, 130);
    });

    it('should include border in content-box mode', () => {
      const el = new Element('div');
      el.style.setProperty('height', '100px');
      el.style.setProperty('border-top-width', '3px');
      el.style.setProperty('border-bottom-width', '3px');
      assert.equal(el.offsetHeight, 106);
    });

    it('should not add padding/border in border-box mode', () => {
      const el = new Element('div');
      el.style.setProperty('height', '100px');
      el.style.setProperty('padding-top', '10px');
      el.style.setProperty('box-sizing', 'border-box');
      assert.equal(el.offsetHeight, 100);
    });

    it('should use explicit metrics when set via setLayoutMetrics', () => {
      const el = new Element('div');
      el.style.setProperty('height', '100px');
      el.setLayoutMetrics({ offsetHeight: 300 });
      assert.equal(el.offsetHeight, 300);
    });
  });

  describe('getBoundingClientRect', () => {
    it('should return zeros by default', () => {
      const el = new Element('div');
      const rect = el.getBoundingClientRect();
      assert.equal(rect.width, 0);
      assert.equal(rect.height, 0);
      assert.equal(rect.x, 0);
      assert.equal(rect.y, 0);
    });

    it('should return explicit values when set', () => {
      const el = new Element('div');
      el.setBoundingClientRect({ x: 10, y: 20, width: 100, height: 50 });
      const rect = el.getBoundingClientRect();
      assert.equal(rect.x, 10);
      assert.equal(rect.y, 20);
      assert.equal(rect.width, 100);
      assert.equal(rect.height, 50);
      assert.equal(rect.top, 20);
      assert.equal(rect.left, 10);
      assert.equal(rect.right, 110);
      assert.equal(rect.bottom, 70);
    });
  });

  describe('offsetParent', () => {
    it('should return parentElement', () => {
      const parent = new Element('div');
      const child = new Element('span');
      parent.appendChild(child);
      assert.equal(child.offsetParent, parent);
    });

    it('should return null for root element', () => {
      const el = new Element('div');
      assert.equal(el.offsetParent, null);
    });
  });

  describe('scroll properties', () => {
    it('should default scrollLeft and scrollTop to 0', () => {
      const el = new Element('div');
      assert.equal(el.scrollLeft, 0);
      assert.equal(el.scrollTop, 0);
    });

    it('should allow setting scrollLeft and scrollTop', () => {
      const el = new Element('div');
      el.scrollLeft = 100;
      el.scrollTop = 200;
      assert.equal(el.scrollLeft, 100);
      assert.equal(el.scrollTop, 200);
    });

    it('scrollTo should set scroll position', () => {
      const el = new Element('div');
      el.scrollTo(50, 75);
      assert.equal(el.scrollLeft, 50);
      assert.equal(el.scrollTop, 75);
    });

    it('scrollBy should increment scroll position', () => {
      const el = new Element('div');
      el.scrollTo(10, 20);
      el.scrollBy(5, 10);
      assert.equal(el.scrollLeft, 15);
      assert.equal(el.scrollTop, 30);
    });
  });

  describe('getClientRects', () => {
    it('should return array with one DOMRect', () => {
      const el = new Element('div');
      el.setBoundingClientRect({ x: 5, y: 10, width: 50, height: 25 });
      const rects = el.getClientRects();
      assert.equal(rects.length, 1);
      assert.equal(rects[0]!.width, 50);
    });
  });
});
