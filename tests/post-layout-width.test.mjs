import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { it } from 'node:test';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

it('keeps article pages on the shared width with a transparent outer shell', () => {
  const postLayout = read('src/layouts/PostLayout.astro');
  const tokens = read('src/styles/tokens.css');

  assert.ok(postLayout.includes('width: var(--container)'));
  assert.ok(postLayout.includes('background: transparent'));
  assert.ok(postLayout.includes('box-shadow: none'));
  assert.ok(tokens.includes('--container: min(1312px, calc(100vw - 40px))'));
});