import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  parseColor,
  colorToHex,
  colorToRgb,
  colorToHsl,
  relativeLuminance,
  contrastRatio,
  meetsWCAG,
  resolveCurrentColor,
  type RGBAColor,
} from '../../src/dom/css-color.js';

describe('parseColor', () => {
  describe('hex colors', () => {
    it('should parse 3-digit hex', () => {
      const c = parseColor('#f00');
      assert.deepEqual(c, { r: 255, g: 0, b: 0, a: 1 });
    });

    it('should parse 6-digit hex', () => {
      const c = parseColor('#ff8800');
      assert.deepEqual(c, { r: 255, g: 136, b: 0, a: 1 });
    });

    it('should parse 4-digit hex with alpha', () => {
      const c = parseColor('#f008');
      assert.ok(c);
      assert.equal(c.r, 255);
      assert.equal(c.g, 0);
      assert.equal(c.b, 0);
      assert.ok(c.a < 1);
    });

    it('should parse 8-digit hex with alpha', () => {
      const c = parseColor('#ff000080');
      assert.ok(c);
      assert.equal(c.r, 255);
      assert.equal(c.g, 0);
      assert.equal(c.b, 0);
      assert.ok(Math.abs(c.a - 0.502) < 0.01);
    });

    it('should parse black', () => {
      assert.deepEqual(parseColor('#000000'), { r: 0, g: 0, b: 0, a: 1 });
    });

    it('should parse white', () => {
      assert.deepEqual(parseColor('#ffffff'), {
        r: 255,
        g: 255,
        b: 255,
        a: 1,
      });
    });

    it('should be case insensitive', () => {
      assert.deepEqual(parseColor('#FF0000'), parseColor('#ff0000'));
    });

    it('should return null for invalid hex characters', () => {
      assert.equal(parseColor('#gg0000'), null);
    });

    it('should return null for hex with invalid length', () => {
      assert.equal(parseColor('#abcde'), null);
      assert.equal(parseColor('#abcdefab0'), null);
    });
  });

  describe('rgb() / rgba()', () => {
    it('should parse rgb() with commas', () => {
      const c = parseColor('rgb(255, 128, 0)');
      assert.deepEqual(c, { r: 255, g: 128, b: 0, a: 1 });
    });

    it('should parse rgb() with spaces (modern)', () => {
      const c = parseColor('rgb(255 128 0)');
      assert.deepEqual(c, { r: 255, g: 128, b: 0, a: 1 });
    });

    it('should parse rgba() with alpha', () => {
      const c = parseColor('rgba(255, 0, 0, 0.5)');
      assert.ok(c);
      assert.equal(c.r, 255);
      assert.equal(c.g, 0);
      assert.equal(c.b, 0);
      assert.equal(c.a, 0.5);
    });

    it('should parse modern rgb() with slash alpha', () => {
      const c = parseColor('rgb(255 128 0 / 0.75)');
      assert.ok(c);
      assert.equal(c.r, 255);
      assert.equal(c.g, 128);
      assert.equal(c.b, 0);
      assert.equal(c.a, 0.75);
    });

    it('should parse percentage values', () => {
      const c = parseColor('rgb(100%, 50%, 0%)');
      assert.ok(c);
      assert.equal(c.r, 255);
      assert.equal(c.g, 128);
      assert.equal(c.b, 0);
    });

    it('should parse percentage alpha', () => {
      const c = parseColor('rgb(255 0 0 / 50%)');
      assert.ok(c);
      assert.equal(c.a, 0.5);
    });

    it('should clamp values to 0-255', () => {
      const c = parseColor('rgb(300, -10, 128)');
      assert.ok(c);
      assert.equal(c.r, 255);
      assert.equal(c.g, 0);
      assert.equal(c.b, 128);
    });

    it('should clamp alpha to 0-1', () => {
      const c = parseColor('rgba(0, 0, 0, 1.5)');
      assert.ok(c);
      assert.equal(c.a, 1);
    });
  });

  describe('hsl() / hsla()', () => {
    it('should parse hsl() red', () => {
      const c = parseColor('hsl(0, 100%, 50%)');
      assert.ok(c);
      assert.equal(c.r, 255);
      assert.equal(c.g, 0);
      assert.equal(c.b, 0);
      assert.equal(c.a, 1);
    });

    it('should parse hsl() green', () => {
      const c = parseColor('hsl(120, 100%, 50%)');
      assert.ok(c);
      assert.equal(c.r, 0);
      assert.equal(c.g, 255);
      assert.equal(c.b, 0);
    });

    it('should parse hsl() blue', () => {
      const c = parseColor('hsl(240, 100%, 50%)');
      assert.ok(c);
      assert.equal(c.r, 0);
      assert.equal(c.g, 0);
      assert.equal(c.b, 255);
    });

    it('should parse hsla() with alpha', () => {
      const c = parseColor('hsla(0, 100%, 50%, 0.5)');
      assert.ok(c);
      assert.equal(c.r, 255);
      assert.equal(c.a, 0.5);
    });

    it('should parse modern hsl() with slash alpha', () => {
      const c = parseColor('hsl(120 100% 50% / 0.3)');
      assert.ok(c);
      assert.equal(c.g, 255);
      assert.equal(c.a, 0.3);
    });

    it('should parse hsl() white', () => {
      const c = parseColor('hsl(0, 0%, 100%)');
      assert.ok(c);
      assert.equal(c.r, 255);
      assert.equal(c.g, 255);
      assert.equal(c.b, 255);
    });

    it('should parse hsl() black', () => {
      const c = parseColor('hsl(0, 0%, 0%)');
      assert.ok(c);
      assert.equal(c.r, 0);
      assert.equal(c.g, 0);
      assert.equal(c.b, 0);
    });

    it('should parse hsl() gray', () => {
      const c = parseColor('hsl(0, 0%, 50%)');
      assert.ok(c);
      assert.equal(c.r, 128);
      assert.equal(c.g, 128);
      assert.equal(c.b, 128);
    });

    it('should handle negative hue by wrapping', () => {
      const c = parseColor('hsl(-120, 100%, 50%)');
      assert.ok(c);
      // -120 wraps to 240 (blue)
      assert.equal(c.r, 0);
      assert.equal(c.g, 0);
      assert.equal(c.b, 255);
    });

    it('should parse hsl() yellow (hue 60)', () => {
      const c = parseColor('hsl(60, 100%, 50%)');
      assert.ok(c);
      assert.equal(c.r, 255);
      assert.equal(c.g, 255);
      assert.equal(c.b, 0);
    });

    it('should parse hsl() cyan (hue 180)', () => {
      const c = parseColor('hsl(180, 100%, 50%)');
      assert.ok(c);
      assert.equal(c.r, 0);
      assert.equal(c.g, 255);
      assert.equal(c.b, 255);
    });

    it('should parse hsl() magenta (hue 300)', () => {
      const c = parseColor('hsl(300, 100%, 50%)');
      assert.ok(c);
      assert.equal(c.r, 255);
      assert.equal(c.g, 0);
      assert.equal(c.b, 255);
    });

    it('should handle hue > 360 by wrapping', () => {
      const c = parseColor('hsl(480, 100%, 50%)');
      assert.ok(c);
      // 480 wraps to 120 (green)
      assert.equal(c.r, 0);
      assert.equal(c.g, 255);
      assert.equal(c.b, 0);
    });
  });

  describe('named colors', () => {
    it('should parse red', () => {
      assert.deepEqual(parseColor('red'), { r: 255, g: 0, b: 0, a: 1 });
    });

    it('should parse blue', () => {
      assert.deepEqual(parseColor('blue'), { r: 0, g: 0, b: 255, a: 1 });
    });

    it('should parse green', () => {
      assert.deepEqual(parseColor('green'), { r: 0, g: 128, b: 0, a: 1 });
    });

    it('should parse white', () => {
      assert.deepEqual(parseColor('white'), {
        r: 255,
        g: 255,
        b: 255,
        a: 1,
      });
    });

    it('should parse black', () => {
      assert.deepEqual(parseColor('black'), { r: 0, g: 0, b: 0, a: 1 });
    });

    it('should parse rebeccapurple', () => {
      assert.deepEqual(parseColor('rebeccapurple'), {
        r: 102,
        g: 51,
        b: 153,
        a: 1,
      });
    });

    it('should be case insensitive', () => {
      assert.deepEqual(parseColor('RED'), parseColor('red'));
      assert.deepEqual(
        parseColor('DarkSlateGray'),
        parseColor('darkslategray'),
      );
    });

    it('should parse transparent', () => {
      assert.deepEqual(parseColor('transparent'), { r: 0, g: 0, b: 0, a: 0 });
    });

    it('should return null for currentColor', () => {
      assert.equal(parseColor('currentColor'), null);
    });

    it('should return null for unknown names', () => {
      assert.equal(parseColor('notacolor'), null);
    });
  });

  describe('edge cases', () => {
    it('should trim whitespace', () => {
      assert.deepEqual(parseColor('  red  '), parseColor('red'));
    });

    it('should return null for empty string', () => {
      assert.equal(parseColor(''), null);
    });

    it('should return null for invalid input', () => {
      assert.equal(parseColor('abc'), null);
      assert.equal(parseColor('123'), null);
      assert.equal(parseColor('rgb()'), null);
    });
  });
});

describe('colorToHex', () => {
  it('should convert opaque color to 6-digit hex', () => {
    assert.equal(colorToHex({ r: 255, g: 0, b: 0, a: 1 }), '#ff0000');
  });

  it('should convert transparent color to 8-digit hex', () => {
    const hex = colorToHex({ r: 255, g: 0, b: 0, a: 0.5 });
    assert.equal(hex, '#ff000080');
  });

  it('should pad single-digit values', () => {
    assert.equal(colorToHex({ r: 0, g: 0, b: 0, a: 1 }), '#000000');
  });

  it('should handle white', () => {
    assert.equal(colorToHex({ r: 255, g: 255, b: 255, a: 1 }), '#ffffff');
  });
});

describe('colorToRgb', () => {
  it('should convert opaque color to rgb()', () => {
    assert.equal(
      colorToRgb({ r: 255, g: 128, b: 0, a: 1 }),
      'rgb(255, 128, 0)',
    );
  });

  it('should convert transparent color to rgba()', () => {
    assert.equal(
      colorToRgb({ r: 255, g: 0, b: 0, a: 0.5 }),
      'rgba(255, 0, 0, 0.5)',
    );
  });
});

describe('colorToHsl', () => {
  it('should convert red to hsl', () => {
    const result = colorToHsl({ r: 255, g: 0, b: 0, a: 1 });
    assert.equal(result, 'hsl(0, 100%, 50%)');
  });

  it('should convert with alpha', () => {
    const result = colorToHsl({ r: 255, g: 0, b: 0, a: 0.5 });
    assert.equal(result, 'hsla(0, 100%, 50%, 0.5)');
  });

  it('should convert white', () => {
    const result = colorToHsl({ r: 255, g: 255, b: 255, a: 1 });
    assert.equal(result, 'hsl(0, 0%, 100%)');
  });

  it('should convert black', () => {
    const result = colorToHsl({ r: 0, g: 0, b: 0, a: 1 });
    assert.equal(result, 'hsl(0, 0%, 0%)');
  });

  it('should convert green (max channel is g)', () => {
    const result = colorToHsl({ r: 0, g: 255, b: 0, a: 1 });
    assert.equal(result, 'hsl(120, 100%, 50%)');
  });

  it('should convert blue (max channel is b)', () => {
    const result = colorToHsl({ r: 0, g: 0, b: 255, a: 1 });
    assert.equal(result, 'hsl(240, 100%, 50%)');
  });
});

describe('relativeLuminance', () => {
  it('should return 0 for black', () => {
    assert.ok(Math.abs(relativeLuminance({ r: 0, g: 0, b: 0, a: 1 })) < 0.001);
  });

  it('should return 1 for white', () => {
    assert.ok(
      Math.abs(relativeLuminance({ r: 255, g: 255, b: 255, a: 1 }) - 1) < 0.001,
    );
  });

  it('should return ~0.2126 for pure red', () => {
    const lum = relativeLuminance({ r: 255, g: 0, b: 0, a: 1 });
    assert.ok(Math.abs(lum - 0.2126) < 0.001);
  });

  it('should return ~0.7152 for pure green', () => {
    const lum = relativeLuminance({ r: 0, g: 255, b: 0, a: 1 });
    assert.ok(Math.abs(lum - 0.7152) < 0.001);
  });

  it('should return ~0.0722 for pure blue', () => {
    const lum = relativeLuminance({ r: 0, g: 0, b: 255, a: 1 });
    assert.ok(Math.abs(lum - 0.0722) < 0.001);
  });
});

describe('contrastRatio', () => {
  it('should return 21:1 for black on white', () => {
    const black: RGBAColor = { r: 0, g: 0, b: 0, a: 1 };
    const white: RGBAColor = { r: 255, g: 255, b: 255, a: 1 };
    assert.ok(Math.abs(contrastRatio(black, white) - 21) < 0.1);
  });

  it('should return 1:1 for same color', () => {
    const red: RGBAColor = { r: 255, g: 0, b: 0, a: 1 };
    assert.ok(Math.abs(contrastRatio(red, red) - 1) < 0.001);
  });

  it('should be symmetric', () => {
    const a: RGBAColor = { r: 100, g: 50, b: 200, a: 1 };
    const b: RGBAColor = { r: 255, g: 255, b: 255, a: 1 };
    assert.equal(contrastRatio(a, b), contrastRatio(b, a));
  });
});

describe('meetsWCAG', () => {
  it('should pass AA for black on white', () => {
    assert.equal(meetsWCAG('black', 'white', 'AA', 'normal'), true);
  });

  it('should pass AAA for black on white', () => {
    assert.equal(meetsWCAG('black', 'white', 'AAA', 'normal'), true);
  });

  it('should fail for white on white', () => {
    assert.equal(meetsWCAG('white', 'white', 'AA', 'normal'), false);
  });

  it('should fail for similar colors', () => {
    assert.equal(meetsWCAG('#cccccc', '#dddddd', 'AA', 'normal'), false);
  });

  it('should use large text thresholds', () => {
    // Large text AA requires 3:1
    assert.equal(meetsWCAG('#767676', 'white', 'AA', 'large'), true);
  });

  it('should accept hex colors', () => {
    assert.equal(meetsWCAG('#000000', '#ffffff', 'AA', 'normal'), true);
  });

  it('should accept rgb() colors', () => {
    assert.equal(
      meetsWCAG('rgb(0,0,0)', 'rgb(255,255,255)', 'AA', 'normal'),
      true,
    );
  });

  it('should return false for invalid colors', () => {
    assert.equal(meetsWCAG('invalid', 'white', 'AA', 'normal'), false);
  });

  it('should default to AA normal', () => {
    assert.equal(meetsWCAG('black', 'white'), true);
  });
});

describe('resolveCurrentColor', () => {
  it('should replace currentColor with given color', () => {
    assert.equal(resolveCurrentColor('currentColor', 'red'), 'red');
  });

  it('should be case insensitive', () => {
    assert.equal(resolveCurrentColor('currentcolor', '#ff0000'), '#ff0000');
    assert.equal(resolveCurrentColor('CURRENTCOLOR', '#ff0000'), '#ff0000');
  });

  it('should handle currentColor within a value', () => {
    assert.equal(
      resolveCurrentColor('1px solid currentColor', '#333'),
      '1px solid #333',
    );
  });

  it('should leave non-currentColor values unchanged', () => {
    assert.equal(resolveCurrentColor('red', 'blue'), 'red');
  });
});
