import { describe, it } from 'node:test';
import assert from 'node:assert';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execSync } from 'node:child_process';

const projectRoot = process.cwd();

describe('US-001: Project Setup', () => {
  describe('package.json', () => {
    it('should exist with name escape-server-room', () => {
      const pkgPath = join(projectRoot, 'package.json');
      assert.ok(existsSync(pkgPath), 'package.json should exist');
      
      const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'));
      assert.strictEqual(pkg.name, 'escape-server-room');
      assert.strictEqual(pkg.version, '1.0.0');
    });

    it('should have bin field pointing to dist/index.js', () => {
      const pkgPath = join(projectRoot, 'package.json');
      const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'));
      
      assert.ok(pkg.bin, 'bin field should exist');
      assert.strictEqual(pkg.bin['escape-server-room'], './dist/index.js');
    });

    it('should have required npm scripts', () => {
      const pkgPath = join(projectRoot, 'package.json');
      const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'));
      
      assert.ok(pkg.scripts, 'scripts should exist');
      assert.ok(pkg.scripts.build, 'build script should exist');
      assert.ok(pkg.scripts.start, 'start script should exist');
      assert.strictEqual(pkg.scripts.build, 'tsc');
    });
  });

  describe('tsconfig.json', () => {
    it('should exist with strict mode and ES2020 target', () => {
      const tsconfigPath = join(projectRoot, 'tsconfig.json');
      assert.ok(existsSync(tsconfigPath), 'tsconfig.json should exist');
      
      const content = readFileSync(tsconfigPath, 'utf-8');
      // Simple parse - remove comments and trailing commas
      const json = content
        .replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')
        .replace(/,\s*}/g, '}')
        .replace(/,\s*]/g, ']');
      const tsconfig = JSON.parse(json);
      
      assert.strictEqual(tsconfig.compilerOptions.strict, true);
      assert.strictEqual(tsconfig.compilerOptions.target, 'ES2020');
    });
  });

  describe('source structure', () => {
    it('should have src/index.ts entry point', () => {
      const indexPath = join(projectRoot, 'src', 'index.ts');
      assert.ok(existsSync(indexPath), 'src/index.ts should exist');
    });

    it('should have required directories', () => {
      const dirs = ['game', 'types', 'commands', 'data'];
      for (const dir of dirs) {
        const dirPath = join(projectRoot, 'src', dir);
        assert.ok(existsSync(dirPath), `src/${dir} directory should exist`);
      }
    });
  });

  describe('build output', () => {
    it('should have dist/index.js after build', () => {
      const distPath = join(projectRoot, 'dist', 'index.js');
      assert.ok(existsSync(distPath), 'dist/index.js should exist');
    });

    it('should have shebang in dist/index.js', () => {
      const distPath = join(projectRoot, 'dist', 'index.js');
      const content = readFileSync(distPath, 'utf-8');
      assert.ok(content.startsWith('#!/usr/bin/env node'), 'dist/index.js should start with shebang');
    });
  });
});
