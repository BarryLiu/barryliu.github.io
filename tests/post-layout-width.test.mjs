import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { it } from 'node:test';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

it('gives article pages a wider desktop shell and restores the shared width on mobile', () => {
  const postLayout = read('src/layouts/PostLayout.astro');
  const tokens = read('src/styles/tokens.css');

  assert.ok(postLayout.includes('width: min(1360px, calc(100vw - 40px))'));
  assert.ok(postLayout.includes('width: var(--container)'));
  assert.ok(tokens.includes('--container: min(1312px, calc(100vw - 40px))'));
});