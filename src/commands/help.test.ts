import assert from 'node:assert';
import { test } from 'node:test';
import { help } from './help.js';

test('help() should return a string containing all commands', () => {
  const result = help();
  
  // Check for command names
  assert.ok(result.includes('LOOK'), 'Should include LOOK command');
  assert.ok(result.includes('GO'), 'Should include GO command');
  assert.ok(result.includes('TAKE'), 'Should include TAKE command');
  assert.ok(result.includes('DROP'), 'Should include DROP command');
  assert.ok(result.includes('USE'), 'Should include USE command');
  assert.ok(result.includes('INVENTORY'), 'Should include INVENTORY command');
  assert.ok(result.includes('EXAMINE'), 'Should include EXAMINE command');
  assert.ok(result.includes('HELP'), 'Should include HELP command');
  assert.ok(result.includes('QUIT'), 'Should include QUIT command');
});

test('help() should include aliases', () => {
  const result = help();
  
  assert.ok(result.includes('(l)'), 'Should include look alias');
  assert.ok(result.includes('(n/s/e/w)'), 'Should include go aliases');
  assert.ok(result.includes('(i)'), 'Should include inventory alias');
});

test('help() should include example usage', () => {
  const result = help();
  
  assert.ok(result.includes('Example: go north'), 'Should include example for go');
  assert.ok(result.includes('Example: take keycard'), 'Should include example for take');
  assert.ok(result.includes('Example: examine terminal'), 'Should include example for examine');
});
