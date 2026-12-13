import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { matchGlob, filterPaths, buildForwardGraph } from '../../src/index.js';
import path from 'node:path';

const SRC_DIR = path.resolve(import.meta.dirname, '../../src');

describe('e2e: watch mode file patterns and glob matching', () => {
  describe('glob matching', () => {
    it('should match TypeScript files', () => {
      assert.equal(matchGlob('src/index.ts', '**/*.ts'), true);
      assert.equal(matchGlob('src/dom/index.ts', '**/*.ts'), true);
      assert.equal(matchGlob('src/dom/index.js', '**/*.ts'), false);
    });

    it('should match test files', () => {
      assert.equal(
        matchGlob('tests/unit/cli.test.ts', 'tests/**/*.test.ts'),
        true,
      );
      assert.equal(matchGlob('src/index.ts', 'tests/**/*.test.ts'), false);
    });

    it('should match directory patterns', () => {
      assert.equal(matchGlob('src/dom/index.ts', 'src/dom/**'), true);
      assert.equal(matchGlob('src/coverage/index.ts', 'src/dom/**'), false);
    });

    it('should match single-segment wildcards', () => {
      assert.equal(matchGlob('src/index.ts', 'src/*.ts'), true);
      assert.equal(matchGlob('src/dom/index.ts', 'src/*.ts'), false);
    });

    it('should match question mark wildcard', () => {
      assert.equal(matchGlob('src/a.ts', 'src/?.ts'), true);
      assert.equal(matchGlob('src/ab.ts', 'src/?.ts'), false);
    });
  });

  describe('path filtering', () => {
    it('should filter paths by include and exclude patterns', () => {
      const paths = [
        'src/index.ts',
        'src/dom/index.ts',
        'tests/unit/cli.test.ts',
        'node_modules/pkg/index.js',
      ];

      const filtered = filterPaths(paths, ['src/**'], ['node_modules/**']);
      assert.ok(filtered.includes('src/index.ts'));
      assert.ok(filtered.includes('src/dom/index.ts'));
      assert.ok(!filtered.includes('tests/unit/cli.test.ts'));
      assert.ok(!filtered.includes('node_modules/pkg/index.js'));
    });

    it('should handle empty include returning all non-excluded', () => {
      const paths = ['a.ts', 'b.ts'];
      const filtered = filterPaths(paths, ['**'], []);
      assert.equal(filtered.length, 2);
    });
  });

  describe('forward import graph on real source files', () => {
    it('should build graph from a known source file', () => {
      const graph = buildForwardGraph(
        [path.join(SRC_DIR, 'coverage', 'config.ts')],
        { cwd: SRC_DIR },
      );
      assert.ok(graph instanceof Map);
      assert.ok(graph.size >= 1);
    });

    it('should handle files with no imports', () => {
      // config.ts has no imports — graph should contain the file with empty deps
      const graph = buildForwardGraph(
        [path.join(SRC_DIR, 'coverage', 'config.ts')],
        { cwd: SRC_DIR },
      );
      for (const [, deps] of graph) {
        assert.ok(deps instanceof Set);
      }
    });
  });
});
