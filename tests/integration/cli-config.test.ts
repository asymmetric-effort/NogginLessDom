import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseArgs, showHelp } from '../../src/cli.js';
import { mergeConfig, validateConfig } from '../../src/coverage/config.js';
import { VALID_REPORTER_NAMES } from '../../src/coverage/reporters/index.js';

describe('integration: CLI + coverage config + reporters', () => {
  describe('CLI args feed into coverage config', () => {
    it('should parse --coverage flag for config', () => {
      const args = parseArgs(['--coverage', '--reporter', 'verbose']);
      assert.equal(args.coverage, true);
      assert.equal(args.reporter, 'verbose');
    });

    it('should parse combined flags', () => {
      const args = parseArgs([
        '--watch',
        '--coverage',
        '--bail',
        '--filter',
        'auth',
        '--reporter',
        'dot',
      ]);
      assert.equal(args.watch, true);
      assert.equal(args.coverage, true);
      assert.equal(args.bail, true);
      assert.equal(args.filter, 'auth');
      assert.equal(args.reporter, 'dot');
    });
  });

  describe('coverage config validation with reporter names', () => {
    it('should validate all reporter names from CLI against valid list', () => {
      for (const name of VALID_REPORTER_NAMES) {
        assert.doesNotThrow(() =>
          mergeConfig({ reporter: [name] }, VALID_REPORTER_NAMES),
        );
      }
    });

    it('should reject invalid reporter from CLI input', () => {
      assert.throws(
        () => mergeConfig({ reporter: ['invalid'] }, VALID_REPORTER_NAMES),
        /Unknown reporter/,
      );
    });

    it('should validate threshold ranges from config', () => {
      assert.doesNotThrow(() =>
        mergeConfig({
          thresholds: { lines: 98, branches: 90, functions: 100 },
        }),
      );

      assert.throws(
        () => mergeConfig({ thresholds: { lines: 101 } }),
        /Invalid lines threshold/,
      );
    });
  });

  describe('CLI help includes all features', () => {
    it('should include all CLI flags in help output', () => {
      let output = '';
      const origWrite = process.stdout.write;
      process.stdout.write = ((data: string) => {
        output += data;
        return true;
      }) as typeof process.stdout.write;
      try {
        showHelp();
      } finally {
        process.stdout.write = origWrite;
      }

      assert.ok(output.includes('--help'));
      assert.ok(output.includes('--watch'));
      assert.ok(output.includes('--coverage'));
      assert.ok(output.includes('--reporter'));
      assert.ok(output.includes('--filter'));
      assert.ok(output.includes('--bail'));
      assert.ok(output.includes('cycles'));
      assert.ok(output.includes('depth'));
      assert.ok(output.includes('unused'));
      assert.ok(output.includes('graph'));
    });
  });

  describe('CLI subcommand args', () => {
    it('should parse graph subcommand with format and output', () => {
      const args = parseArgs([
        'graph',
        'src/',
        '--format',
        'dot',
        '-o',
        'deps.dot',
      ]);
      assert.equal(args.subcommand, 'graph');
      assert.deepEqual(args.files, ['src/']);
      assert.equal(args.format, 'dot');
      assert.equal(args.output, 'deps.dot');
    });

    it('should parse cycles subcommand with files', () => {
      const args = parseArgs(['cycles', 'src/index.ts', 'src/cli.ts']);
      assert.equal(args.subcommand, 'cycles');
      assert.deepEqual(args.files, ['src/index.ts', 'src/cli.ts']);
    });
  });
});
