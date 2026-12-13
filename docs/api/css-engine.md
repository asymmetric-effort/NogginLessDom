# CSS Engine

NogginLessDom includes a complete CSS engine for computed style resolution,
color parsing, shorthand expansion, and WCAG contrast utilities. All
functions are zero-dependency and available from the top-level import.

## Color Parsing

### `parseColor(value)`

Parse any CSS color value into an `RGBAColor` object.

```typescript
import { parseColor } from '@asymmetric-effort/nogginlessdom';

parseColor('#ff0000');           // { r: 255, g: 0, b: 0, a: 1 }
parseColor('rgb(255, 128, 0)');  // { r: 255, g: 128, b: 0, a: 1 }
parseColor('hsl(120, 100%, 50%)'); // { r: 0, g: 255, b: 0, a: 1 }
parseColor('red');               // { r: 255, g: 0, b: 0, a: 1 }
parseColor('transparent');       // { r: 0, g: 0, b: 0, a: 0 }
```

Supported formats:

- Hex: `#rgb`, `#rrggbb`, `#rgba`, `#rrggbbaa`
- RGB: `rgb(r, g, b)`, `rgba(r, g, b, a)`, `rgb(r g b / a)`
- HSL: `hsl(h, s%, l%)`, `hsla(h, s%, l%, a)`, `hsl(h s% l% / a)`
- Named colors: all 148 CSS Color Level 4 named colors
- Keywords: `transparent`, `currentColor` (returns null for context resolution)

### `RGBAColor`

```typescript
interface RGBAColor {
  r: number; // 0-255
  g: number; // 0-255
  b: number; // 0-255
  a: number; // 0-1
}
```

## Color Conversion

### `colorToHex(color)`

Convert to hex string. Returns `#rrggbb` or `#rrggbbaa` if alpha < 1.

```typescript
colorToHex({ r: 255, g: 0, b: 0, a: 1 });   // '#ff0000'
colorToHex({ r: 255, g: 0, b: 0, a: 0.5 }); // '#ff000080'
```

### `colorToRgb(color)`

Convert to `rgb()` or `rgba()` string.

```typescript
colorToRgb({ r: 255, g: 128, b: 0, a: 1 });   // 'rgb(255, 128, 0)'
colorToRgb({ r: 255, g: 0, b: 0, a: 0.5 });   // 'rgba(255, 0, 0, 0.5)'
```

### `colorToHsl(color)`

Convert to `hsl()` or `hsla()` string.

```typescript
colorToHsl({ r: 255, g: 0, b: 0, a: 1 }); // 'hsl(0, 100%, 50%)'
```

### `resolveCurrentColor(value, currentColor)`

Replace the `currentColor` keyword in a CSS value.

```typescript
resolveCurrentColor('1px solid currentColor', '#333');
// '1px solid #333'
```

## WCAG Contrast Utilities

### `relativeLuminance(color)`

Compute relative luminance per WCAG 2.1 (0 = black, 1 = white).

```typescript
relativeLuminance({ r: 0, g: 0, b: 0, a: 1 });     // 0
relativeLuminance({ r: 255, g: 255, b: 255, a: 1 }); // 1
```

### `contrastRatio(c1, c2)`

Compute the WCAG contrast ratio between two colors (1:1 to 21:1).

```typescript
const black = { r: 0, g: 0, b: 0, a: 1 };
const white = { r: 255, g: 255, b: 255, a: 1 };
contrastRatio(black, white); // ~21
```

### `meetsWCAG(fg, bg, level?, size?)`

Check whether foreground/background colors meet a WCAG threshold.

```typescript
meetsWCAG('black', 'white', 'AA', 'normal');  // true (21:1 >= 4.5)
meetsWCAG('#cccccc', '#dddddd', 'AA');         // false
meetsWCAG('#767676', 'white', 'AA', 'large');  // true (3:1 threshold)
```

Thresholds:

| Level | Normal text | Large text |
| --- | --- | --- |
| AA | 4.5:1 | 3:1 |
| AAA | 7:1 | 4.5:1 |

## Shorthand Expansion

### `expandShorthand(property, value)`

Expand a CSS shorthand property into its longhand equivalents.

```typescript
expandShorthand('margin', '10px 20px');
// Map { 'margin-top' => '10px', 'margin-right' => '20px', ... }

expandShorthand('border', '1px solid red');
// Map { 'border-width' => '1px', 'border-style' => 'solid', 'border-color' => 'red' }

expandShorthand('flex', '1 0 auto');
// Map { 'flex-grow' => '1', 'flex-shrink' => '0', 'flex-basis' => 'auto' }
```

Supported shorthands: `margin`, `padding`, `border`, `border-top/right/bottom/left`,
`border-radius`, `outline`, `background`, `font`, `flex`, `overflow`, `gap`,
`place-items`, `place-content`, `place-self`, `list-style`, `text-decoration`,
`transition`, `animation`, `inset`, `columns`.

## Variable Resolution

### `resolveVariables(value, variableMap)`

Resolve `var()` references in a CSS value.

```typescript
const vars = new Map([['--primary', 'blue']]);
resolveVariables('color: var(--primary)', vars);
// 'color: blue'

// Nested var() with fallback
resolveVariables('var(--missing, var(--primary))', vars);
// 'blue'
```

Features:

- Fallback values: `var(--name, fallback)`
- Nested var(): `var(--a, var(--b, default))`
- Cyclic reference detection (returns fallback or empty string)
- var() inside calc(): resolved before calc evaluation

## Computed Style Pipeline

When `window.getComputedStyle(element)` is called, the CSS engine:

1. **Collects rules** from all `<style>` elements and loaded stylesheets
2. **Builds a variable map** from the ancestor chain (custom property inheritance)
3. **Applies default display** values based on element tag name
4. **Resolves applicable styles** sorted by specificity and source order
5. **Resolves `var()`** references using the variable map
6. **Resolves `calc()`** expressions
7. **Overlays inline styles** with proper `!important` handling
8. **Inherits inheritable properties** from parent elements
9. **Resolves `currentColor`** using the computed `color` value

## Box Model Computation

When `offsetWidth` or `offsetHeight` are accessed on an element with
explicit CSS dimensions, NogginLessDom computes the box model:

```text
content-box: offsetWidth = width + padding-left + padding-right
                                 + border-left-width + border-right-width

border-box:  offsetWidth = width (padding and border already included)
```

For test scenarios requiring specific dimensions, use `setLayoutMetrics()`:

```typescript
element.setLayoutMetrics({
  offsetWidth: 500,
  offsetHeight: 300,
  clientWidth: 480,
  clientHeight: 280,
});
```
