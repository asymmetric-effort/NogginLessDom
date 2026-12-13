import { describe, it } from 'node:test';
import {
  expect,
  Document,
  Element,
  Window,
  createWindow,
  parseColor,
  colorToHex,
  colorToRgb,
  contrastRatio,
  meetsWCAG,
  expandShorthand,
} from '../../src/index.js';

describe('integration: CSS engine + DOM + Assertions', () => {
  it('should resolve computed styles through the cascade', () => {
    const win = createWindow();
    const doc = win.document;
    const style = doc.createElement('style');
    style.textContent = '.box { color: red; font-size: 16px; }';
    doc.head.appendChild(style);

    const div = doc.createElement('div');
    div.className = 'box';
    doc.body.appendChild(div);

    const computed = win.getComputedStyle(div);
    expect(computed.getPropertyValue('color')).toBe('red');
    expect(computed.getPropertyValue('font-size')).toBe('16px');
  });

  it('should resolve CSS variables with fallbacks', () => {
    const win = createWindow();
    const doc = win.document;
    const style = doc.createElement('style');
    style.textContent =
      ':root { --primary: blue; } .text { color: var(--primary); }';
    doc.head.appendChild(style);

    const root = doc.createElement('html');
    root.style.setProperty('--primary', 'blue');
    doc.appendChild(root);

    const span = doc.createElement('span');
    span.className = 'text';
    root.appendChild(span);

    const computed = win.getComputedStyle(span);
    expect(computed.getPropertyValue('color')).toBe('blue');
  });

  it('should parse colors and check WCAG contrast', () => {
    const fg = parseColor('#333333');
    const bg = parseColor('#ffffff');
    expect(fg).not.toBeNull();
    expect(bg).not.toBeNull();

    const ratio = contrastRatio(fg!, bg!);
    expect(ratio).toBeGreaterThan(4.5); // AA compliant

    expect(meetsWCAG('#333333', '#ffffff', 'AA', 'normal')).toBe(true);
    expect(meetsWCAG('#cccccc', '#ffffff', 'AA', 'normal')).toBe(false);
  });

  it('should expand shorthands and verify in DOM context', () => {
    const doc = new Document();
    const div = doc.createElement('div');

    // Set shorthand via style
    const expanded = expandShorthand('margin', '10px 20px');
    expect(expanded.get('margin-top')).toBe('10px');
    expect(expanded.get('margin-right')).toBe('20px');
    expect(expanded.get('margin-bottom')).toBe('10px');
    expect(expanded.get('margin-left')).toBe('20px');

    // Apply to element
    for (const [prop, val] of expanded) {
      div.style.setProperty(prop, val);
    }
    expect(div.style.getPropertyValue('margin-top')).toBe('10px');
  });

  it('should compute box model dimensions from styles', () => {
    const div = new Element('div');
    div.style.setProperty('width', '200px');
    div.style.setProperty('padding-left', '10px');
    div.style.setProperty('padding-right', '10px');
    div.style.setProperty('border-left-width', '1px');
    div.style.setProperty('border-right-width', '1px');

    expect(div.offsetWidth).toBe(222);

    div.style.setProperty('box-sizing', 'border-box');
    expect(div.offsetWidth).toBe(200);
  });

  it('should convert colors between formats', () => {
    const red = parseColor('red');
    expect(red).not.toBeNull();
    expect(colorToHex(red!)).toBe('#ff0000');
    expect(colorToRgb(red!)).toBe('rgb(255, 0, 0)');

    const hsl = parseColor('hsl(120, 100%, 50%)');
    expect(hsl).not.toBeNull();
    expect(hsl!.g).toBe(255);
    expect(hsl!.r).toBe(0);
  });

  it('should handle style inheritance through the DOM tree', () => {
    const win = createWindow();
    const doc = win.document;
    const parent = doc.createElement('div');
    parent.style.setProperty('color', 'blue');
    parent.style.setProperty('font-size', '20px');
    doc.body.appendChild(parent);

    const child = doc.createElement('span');
    parent.appendChild(child);

    const computed = win.getComputedStyle(child);
    // color is inheritable
    expect(computed.getPropertyValue('color')).toBe('blue');
  });
});
