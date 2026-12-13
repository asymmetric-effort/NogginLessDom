import { describe, it, beforeEach, afterEach } from 'node:test';
import {
  expect,
  Document,
  Element,
  Event,
  CustomEvent,
  MouseEvent,
  fn,
  spyOn,
  useFakeTimers,
  useRealTimers,
  createWindow,
  parseColor,
  meetsWCAG,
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

describe('e2e: full project simulation', () => {
  beforeEach(() => {
    resetTestCoverage();
    disableTestCoverage();
  });

  afterEach(() => {
    disableTestCoverage();
    resetTestCoverage();
  });

  it('should simulate a complete component testing workflow', () => {
    // 1. Enable coverage
    enableTestCoverage({ css: true, dom: true });

    // 2. Create a document with a form component
    const doc = new Document();
    const form = doc.createElement('form');
    const input = doc.createElement('input');
    const button = doc.createElement('button');
    const output = doc.createElement('div');

    input.setAttribute('type', 'text');
    input.setAttribute('placeholder', 'Enter name');
    button.textContent = 'Submit';
    output.setAttribute('id', 'result');

    // 3. Style the components
    form.style.setProperty('display', 'flex');
    form.style.setProperty('gap', '8px');
    input.style.setProperty('padding', '8px');
    input.style.setProperty('border', '1px solid #ccc');
    button.style.setProperty('background-color', '#3b82f6');
    button.style.setProperty('color', 'white');
    button.style.setProperty('padding', '8px 16px');
    button.style.setProperty('border-radius', '4px');

    form.appendChild(input);
    form.appendChild(button);
    doc.appendChild(form);
    doc.appendChild(output);

    // 4. Add event handler
    const submitHandler = fn((e: Event) => {
      e.preventDefault();
      output.textContent = 'Submitted!';
    });
    form.addEventListener('submit', submitHandler);

    // 5. Dispatch event
    form.dispatchEvent(new Event('submit', { bubbles: true }));

    // 6. Assert behavior
    expect(submitHandler).toHaveBeenCalledOnce();
    expect(output.textContent).toBe('Submitted!');
    markEventAsserted('submit');

    // 7. Assert DOM structure
    expect(form.childNodes).toHaveLength(2);
    expect(input.getAttribute('type')).toBe('text');
    expect(button.textContent).toBe('Submit');
    markElementAsserted('FORM');
    markElementAsserted('INPUT');
    markElementAsserted('BUTTON');
    markElementAsserted('DIV');

    // 8. Assert styles
    enterAssertionContext();
    expect(button.style.getPropertyValue('background-color')).toBe('#3b82f6');
    expect(button.style.getPropertyValue('color')).toBe('white');
    expect(form.style.getPropertyValue('display')).toBe('flex');
    exitAssertionContext();

    // 9. WCAG contrast check (white on #3b82f6 is ~3.68 — passes AA large but not AA normal)
    expect(meetsWCAG('white', '#3b82f6', 'AA', 'large')).toBe(true);
    expect(meetsWCAG('white', '#1e40af', 'AA', 'normal')).toBe(true);

    // 10. Generate coverage report
    const report = getTestCoverageReport();
    const formatted = formatTestCoverageReport(report);

    expect(formatted).toContain('Test Coverage Report');
    expect(report.dom.elementsCreated).toBe(4);
    expect(report.dom.elementsAsserted).toBe(4);
    expect(report.dom.coverage).toBe(100);
  });

  it('should simulate a timer-based async component test', () => {
    const doc = new Document();
    const status = doc.createElement('span');
    status.textContent = 'Loading...';
    doc.appendChild(status);

    const timer = useFakeTimers();

    // Simulate async operation
    setTimeout(() => {
      status.textContent = 'Complete';
      status.classList.add('done');
    }, 2000);

    expect(status.textContent).toBe('Loading...');

    timer.advanceTimersByTime(2000);

    expect(status.textContent).toBe('Complete');
    expect(status.classList.contains('done')).toBe(true);

    useRealTimers();
  });

  it('should simulate computed style testing with window', () => {
    const win = createWindow();
    const doc = win.document;

    const style = doc.createElement('style');
    style.textContent = `
      .card { background-color: #ffffff; color: #1f2937; padding: 16px; border-radius: 8px; }
      .card-title { font-weight: bold; font-size: 20px; }
    `;
    doc.head.appendChild(style);

    const card = doc.createElement('div');
    card.className = 'card';
    const title = doc.createElement('h2');
    title.className = 'card-title';
    title.textContent = 'Dashboard';
    card.appendChild(title);
    doc.body.appendChild(card);

    const cardStyles = win.getComputedStyle(card);
    expect(cardStyles.getPropertyValue('background-color')).toBe('#ffffff');
    expect(cardStyles.getPropertyValue('color')).toBe('#1f2937');
    expect(cardStyles.getPropertyValue('padding')).toBe('16px');

    const titleStyles = win.getComputedStyle(title);
    expect(titleStyles.getPropertyValue('font-weight')).toBe('bold');
    expect(titleStyles.getPropertyValue('font-size')).toBe('20px');
  });

  it('should simulate event delegation with mock verification', () => {
    const doc = new Document();
    const list = doc.createElement('ul');
    const items = ['Apple', 'Banana', 'Cherry'];
    const clicked: string[] = [];

    list.addEventListener('click', (e: Event) => {
      const target = e.target as Element;
      if (target.tagName === 'LI') {
        clicked.push(target.textContent ?? '');
      }
    });

    for (const item of items) {
      const li = doc.createElement('li');
      li.textContent = item;
      list.appendChild(li);
    }
    doc.appendChild(list);

    // Click each item via event delegation
    for (const child of Array.from(list.childNodes)) {
      (child as Element).dispatchEvent(
        new MouseEvent('click', { bubbles: true }),
      );
    }

    expect(clicked).toEqual(['Apple', 'Banana', 'Cherry']);
    expect(clicked).toHaveLength(3);
    expect(list.childNodes).toHaveLength(3);
  });

  it('should simulate spy-based testing workflow', () => {
    const service = {
      fetchData(): string[] {
        return ['item1', 'item2'];
      },
      processData(data: string[]): number {
        return data.length;
      },
    };

    const fetchSpy = spyOn(service, 'fetchData');
    const processSpy = spyOn(service, 'processData');

    const data = service.fetchData();
    const count = service.processData(data);

    expect(fetchSpy).toHaveBeenCalledOnce();
    expect(processSpy).toHaveBeenCalledWith(['item1', 'item2']);
    expect(count).toBe(2);

    fetchSpy.mockRestore();
    processSpy.mockRestore();
  });
});
