import test from 'node:test';
import assert from 'node:assert/strict';
import { findIdeas } from '../apps/web/src/app/admin/kho-sang-tao/ideas.mjs';
import ideas from '../apps/web/src/app/admin/kho-sang-tao/ideas.json' with { type: 'json' };
import { discoverThemes } from './e2e/lib/registries.mjs';

test('design suggestions resolve to demo IDs without requiring a suggestion per new theme', async () => {
  const ids = new Set((await discoverThemes()).map(t => t.id));
  for (const item of findIdeas(ideas, '')) {
    assert.ok(ids.has(item.id), item.id);
    assert.ok(item.tags.trim() && item.idea.trim() && item.name.trim());
  }
});

test('search works across Vietnamese names, constraints, tags and IDs', () => {
  assert.ok(findIdeas(ideas, 'HOI AM triển lãm').some(item => item.id === 'exhibit'));
  assert.ok(findIdeas(ideas, 'it anh').some(item => item.id === 'moc-ban'));
  assert.ok(findIdeas(ideas, 'địa điểm nhiều lễ').some(item => item.id === 'hai-mien'));
  assert.deepEqual(findIdeas(ideas, 'nevermatches'), []);
});
