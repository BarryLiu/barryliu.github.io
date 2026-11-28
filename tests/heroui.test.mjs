import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { buttonVariants, cardVariants, chipVariants, inputVariants, linkVariants } from '@heroui/styles';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

describe('HeroUI integration', () => {
  it('integrates React and Tailwind without changing static output', () => {
    const config = read('astro.config.mjs');
    const pkg = JSON.parse(read('package.json'));
    assert.match(pkg.dependencies['@heroui/react'], /3/);
    assert.match(pkg.dependencies['@heroui/styles'], /3/);
    assert.ok(config.includes('react()'));
    assert.ok(config.includes('tailwindcss()'));
    assert.match(config, /output: 'static'/);
  });

  it('uses real HeroUI variant factories for lightweight Astro components', () => {
    for (const [name, factory] of Object.entries({ Card: 'cardVariants', Button: 'buttonVariants', Link: 'linkVariants', Chip: 'chipVariants', Input: 'inputVariants' })) {
      const source = read(`src/components/ui/${name}.astro`);
      assert.ok(source.includes(factory));
      assert.ok(source.includes("from '@heroui/styles'"));
      assert.ok(source.includes('{...attrs}'));
      assert.ok(source.includes('className'));
    }
    assert.match(buttonVariants({ variant: 'secondary' }), /button--secondary/);
    assert.match(cardVariants().base(), /card/);
    assert.match(chipVariants().base(), /chip/);
    assert.match(inputVariants(), /input/);
    assert.match(linkVariants().base(), /link/);
  });

  it('scans only public site source and synchronizes HeroUI theme modes', () => {
    const styles = read('src/styles/heroui.css');
    assert.ok(styles.indexOf('@import "tailwindcss"') < styles.indexOf('@import "@heroui/styles"'));
    assert.ok(styles.includes('source(none)'));
    assert.ok(styles.includes('@source "../"'));
    assert.ok(!styles.includes('private-knowlege') && !styles.includes('content/drafts'));
    assert.ok(styles.includes('--accent: var(--color-cyan)'));
    for (const path of ['src/layouts/BaseLayout.astro', 'src/components/ThemeToggle.astro']) {
      const source = read(path);
      assert.match(source, /dataset.theme =/);
      assert.ok(source.includes("classList.toggle('dark'"));
    }
  });

  it('extends HeroUI cards and buttons through article, discussion, and mobile navigation surfaces', () => {
    const postLayout = read('src/layouts/PostLayout.astro');
    const comments = read('src/components/CommentPanel.astro');
    const nav = read('src/components/CyberNav.astro');
    const home = read('src/pages/index.astro');
    const favorites = read('src/pages/favorites.astro');

    assert.match(postLayout, /<Card as="aside" class="toc"/);
    assert.ok(postLayout.includes('<Card as="a" href={postUrl(previous)}'));
    assert.ok(postLayout.includes('<Card as="a" href={postUrl(next)}'));
    assert.doesNotMatch(postLayout, /<Link[^\n]*<\/a>/);
    assert.match(comments, /<Card as="section" id="comments"/);
    assert.match(nav, /<Button as="summary" variant="secondary" class="mobile-menu-trigger"/);
    assert.match(home, /<Card as="aside" class="topic-teaser"/);
    assert.match(home, /<Card as="section" class="taxonomy-stack"/);
    assert.match(favorites, /card card--default favorite-card/);
    assert.match(favorites, /chip chip--soft/);
  });
});