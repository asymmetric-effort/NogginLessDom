import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { expandShorthand } from '../../src/dom/css-cascade.js';

describe('expandShorthand', () => {
  describe('border-radius', () => {
    it('should expand 1 value to all corners', () => {
      const r = expandShorthand('border-radius', '8px');
      assert.equal(r.get('border-top-left-radius'), '8px');
      assert.equal(r.get('border-top-right-radius'), '8px');
      assert.equal(r.get('border-bottom-right-radius'), '8px');
      assert.equal(r.get('border-bottom-left-radius'), '8px');
    });

    it('should expand 2 values', () => {
      const r = expandShorthand('border-radius', '4px 8px');
      assert.equal(r.get('border-top-left-radius'), '4px');
      assert.equal(r.get('border-top-right-radius'), '8px');
      assert.equal(r.get('border-bottom-right-radius'), '4px');
      assert.equal(r.get('border-bottom-left-radius'), '8px');
    });

    it('should expand 3 values', () => {
      const r = expandShorthand('border-radius', '4px 8px 12px');
      assert.equal(r.get('border-top-left-radius'), '4px');
      assert.equal(r.get('border-top-right-radius'), '8px');
      assert.equal(r.get('border-bottom-right-radius'), '12px');
      assert.equal(r.get('border-bottom-left-radius'), '8px');
    });

    it('should expand 4 values', () => {
      const r = expandShorthand('border-radius', '1px 2px 3px 4px');
      assert.equal(r.get('border-top-left-radius'), '1px');
      assert.equal(r.get('border-top-right-radius'), '2px');
      assert.equal(r.get('border-bottom-right-radius'), '3px');
      assert.equal(r.get('border-bottom-left-radius'), '4px');
    });
  });

  describe('outline', () => {
    it('should expand outline shorthand', () => {
      const r = expandShorthand('outline', '2px solid red');
      assert.equal(r.get('outline-width'), '2px');
      assert.equal(r.get('outline-style'), 'solid');
      assert.equal(r.get('outline-color'), 'red');
    });

    it('should handle auto style', () => {
      const r = expandShorthand('outline', 'auto');
      assert.equal(r.get('outline-style'), 'auto');
    });
  });

  describe('flex', () => {
    it('should expand flex: none', () => {
      const r = expandShorthand('flex', 'none');
      assert.equal(r.get('flex-grow'), '0');
      assert.equal(r.get('flex-shrink'), '0');
      assert.equal(r.get('flex-basis'), 'auto');
    });

    it('should expand flex: auto', () => {
      const r = expandShorthand('flex', 'auto');
      assert.equal(r.get('flex-grow'), '1');
      assert.equal(r.get('flex-shrink'), '1');
      assert.equal(r.get('flex-basis'), 'auto');
    });

    it('should expand flex: 1 0 200px', () => {
      const r = expandShorthand('flex', '1 0 200px');
      assert.equal(r.get('flex-grow'), '1');
      assert.equal(r.get('flex-shrink'), '0');
      assert.equal(r.get('flex-basis'), '200px');
    });

    it('should expand single value with defaults', () => {
      const r = expandShorthand('flex', '2');
      assert.equal(r.get('flex-grow'), '2');
      assert.equal(r.get('flex-shrink'), '1');
      assert.equal(r.get('flex-basis'), 'auto');
    });
  });

  describe('overflow', () => {
    it('should expand single value to both axes', () => {
      const r = expandShorthand('overflow', 'hidden');
      assert.equal(r.get('overflow-x'), 'hidden');
      assert.equal(r.get('overflow-y'), 'hidden');
    });

    it('should expand two values', () => {
      const r = expandShorthand('overflow', 'auto scroll');
      assert.equal(r.get('overflow-x'), 'auto');
      assert.equal(r.get('overflow-y'), 'scroll');
    });
  });

  describe('gap', () => {
    it('should expand single value to both gaps', () => {
      const r = expandShorthand('gap', '16px');
      assert.equal(r.get('row-gap'), '16px');
      assert.equal(r.get('column-gap'), '16px');
    });

    it('should expand two values', () => {
      const r = expandShorthand('gap', '16px 8px');
      assert.equal(r.get('row-gap'), '16px');
      assert.equal(r.get('column-gap'), '8px');
    });
  });

  describe('place-items', () => {
    it('should expand single value', () => {
      const r = expandShorthand('place-items', 'center');
      assert.equal(r.get('align-items'), 'center');
      assert.equal(r.get('justify-items'), 'center');
    });

    it('should expand two values', () => {
      const r = expandShorthand('place-items', 'start end');
      assert.equal(r.get('align-items'), 'start');
      assert.equal(r.get('justify-items'), 'end');
    });
  });

  describe('place-content', () => {
    it('should expand single value', () => {
      const r = expandShorthand('place-content', 'center');
      assert.equal(r.get('align-content'), 'center');
      assert.equal(r.get('justify-content'), 'center');
    });

    it('should expand two values', () => {
      const r = expandShorthand('place-content', 'start space-between');
      assert.equal(r.get('align-content'), 'start');
      assert.equal(r.get('justify-content'), 'space-between');
    });
  });

  describe('place-self', () => {
    it('should expand single value', () => {
      const r = expandShorthand('place-self', 'stretch');
      assert.equal(r.get('align-self'), 'stretch');
      assert.equal(r.get('justify-self'), 'stretch');
    });

    it('should expand two values', () => {
      const r = expandShorthand('place-self', 'center end');
      assert.equal(r.get('align-self'), 'center');
      assert.equal(r.get('justify-self'), 'end');
    });
  });

  describe('list-style', () => {
    it('should expand list-style type', () => {
      const r = expandShorthand('list-style', 'disc');
      assert.equal(r.get('list-style-type'), 'disc');
    });

    it('should expand list-style with position', () => {
      const r = expandShorthand('list-style', 'disc inside');
      assert.equal(r.get('list-style-type'), 'disc');
      assert.equal(r.get('list-style-position'), 'inside');
    });

    it('should expand none', () => {
      const r = expandShorthand('list-style', 'none');
      assert.equal(r.get('list-style-type'), 'none');
    });
  });

  describe('text-decoration', () => {
    it('should expand line only', () => {
      const r = expandShorthand('text-decoration', 'underline');
      assert.equal(r.get('text-decoration-line'), 'underline');
    });

    it('should expand line + style + color', () => {
      const r = expandShorthand('text-decoration', 'underline wavy red');
      assert.equal(r.get('text-decoration-line'), 'underline');
      assert.equal(r.get('text-decoration-style'), 'wavy');
      assert.equal(r.get('text-decoration-color'), 'red');
    });

    it('should handle none', () => {
      const r = expandShorthand('text-decoration', 'none');
      assert.equal(r.get('text-decoration-line'), 'none');
    });
  });

  describe('transition', () => {
    it('should expand full transition', () => {
      const r = expandShorthand('transition', 'opacity 0.3s ease 0.1s');
      assert.equal(r.get('transition-property'), 'opacity');
      assert.equal(r.get('transition-duration'), '0.3s');
      assert.equal(r.get('transition-timing-function'), 'ease');
      assert.equal(r.get('transition-delay'), '0.1s');
    });

    it('should expand partial transition', () => {
      const r = expandShorthand('transition', 'all 0.2s');
      assert.equal(r.get('transition-property'), 'all');
      assert.equal(r.get('transition-duration'), '0.2s');
    });
  });

  describe('animation', () => {
    it('should expand full animation', () => {
      const r = expandShorthand(
        'animation',
        'fadeIn 1s ease-in 0.5s infinite reverse forwards running',
      );
      assert.equal(r.get('animation-name'), 'fadeIn');
      assert.equal(r.get('animation-duration'), '1s');
      assert.equal(r.get('animation-timing-function'), 'ease-in');
      assert.equal(r.get('animation-delay'), '0.5s');
      assert.equal(r.get('animation-iteration-count'), 'infinite');
      assert.equal(r.get('animation-direction'), 'reverse');
      assert.equal(r.get('animation-fill-mode'), 'forwards');
      assert.equal(r.get('animation-play-state'), 'running');
    });

    it('should expand partial animation', () => {
      const r = expandShorthand('animation', 'slideIn 0.5s');
      assert.equal(r.get('animation-name'), 'slideIn');
      assert.equal(r.get('animation-duration'), '0.5s');
    });
  });

  describe('border-top/right/bottom/left', () => {
    it('should expand border-top', () => {
      const r = expandShorthand('border-top', '1px solid #333');
      assert.equal(r.get('border-top-width'), '1px');
      assert.equal(r.get('border-top-style'), 'solid');
      assert.equal(r.get('border-top-color'), '#333');
    });

    it('should expand border-left', () => {
      const r = expandShorthand('border-left', '3px dashed blue');
      assert.equal(r.get('border-left-width'), '3px');
      assert.equal(r.get('border-left-style'), 'dashed');
      assert.equal(r.get('border-left-color'), 'blue');
    });
  });

  describe('inset', () => {
    it('should expand 1 value', () => {
      const r = expandShorthand('inset', '0');
      assert.equal(r.get('top'), '0');
      assert.equal(r.get('right'), '0');
      assert.equal(r.get('bottom'), '0');
      assert.equal(r.get('left'), '0');
    });

    it('should expand 2 values', () => {
      const r = expandShorthand('inset', '10px 20px');
      assert.equal(r.get('top'), '10px');
      assert.equal(r.get('right'), '20px');
      assert.equal(r.get('bottom'), '10px');
      assert.equal(r.get('left'), '20px');
    });

    it('should expand 4 values', () => {
      const r = expandShorthand('inset', '1px 2px 3px 4px');
      assert.equal(r.get('top'), '1px');
      assert.equal(r.get('right'), '2px');
      assert.equal(r.get('bottom'), '3px');
      assert.equal(r.get('left'), '4px');
    });
  });

  describe('columns', () => {
    it('should expand column count', () => {
      const r = expandShorthand('columns', '3');
      assert.equal(r.get('column-count'), '3');
    });

    it('should expand column width', () => {
      const r = expandShorthand('columns', '200px');
      assert.equal(r.get('column-width'), '200px');
    });

    it('should expand both', () => {
      const r = expandShorthand('columns', '3 200px');
      assert.equal(r.get('column-count'), '3');
      assert.equal(r.get('column-width'), '200px');
    });
  });

  describe('background (expanded)', () => {
    it('should detect color-only background', () => {
      const r = expandShorthand('background', 'red');
      assert.equal(r.get('background-color'), 'red');
    });

    it('should detect url background-image', () => {
      const r = expandShorthand('background', 'url(bg.png)');
      assert.equal(r.get('background-image'), 'url(bg.png)');
    });

    it('should detect repeat', () => {
      const r = expandShorthand('background', 'no-repeat');
      assert.equal(r.get('background-repeat'), 'no-repeat');
    });

    it('should detect attachment', () => {
      const r = expandShorthand('background', 'fixed');
      assert.equal(r.get('background-attachment'), 'fixed');
    });

    it('should handle hex color', () => {
      const r = expandShorthand('background', '#ff0000');
      assert.equal(r.get('background-color'), '#ff0000');
    });

    it('should handle transparent', () => {
      const r = expandShorthand('background', 'transparent');
      assert.equal(r.get('background-color'), 'transparent');
    });
  });

  describe('existing shorthands still work', () => {
    it('should expand margin', () => {
      const r = expandShorthand('margin', '10px 20px');
      assert.equal(r.get('margin-top'), '10px');
      assert.equal(r.get('margin-right'), '20px');
      assert.equal(r.get('margin-bottom'), '10px');
      assert.equal(r.get('margin-left'), '20px');
    });

    it('should expand padding', () => {
      const r = expandShorthand('padding', '5px');
      assert.equal(r.get('padding-top'), '5px');
      assert.equal(r.get('padding-right'), '5px');
    });

    it('should expand border', () => {
      const r = expandShorthand('border', '1px solid black');
      assert.equal(r.get('border-width'), '1px');
      assert.equal(r.get('border-style'), 'solid');
      assert.equal(r.get('border-color'), 'black');
    });

    it('should expand font', () => {
      const r = expandShorthand('font', 'bold 16px/1.5 Arial');
      assert.equal(r.get('font-weight'), 'bold');
      assert.equal(r.get('font-size'), '16px');
      assert.equal(r.get('line-height'), '1.5');
      assert.equal(r.get('font-family'), 'Arial');
    });
  });

  describe('unknown properties', () => {
    it('should return empty map for unknown properties', () => {
      const r = expandShorthand('unknown-prop', 'value');
      assert.equal(r.size, 0);
    });
  });
});
