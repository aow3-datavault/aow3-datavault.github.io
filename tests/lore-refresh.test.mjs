import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const { lore } = JSON.parse(readFileSync(new URL('../data/published-content.json', import.meta.url), 'utf8'));
const ru = lore.filter(({ language }) => language === 'ru');
const en = lore.filter(({ language }) => language === 'en');
const byId = new Map(lore.map((entry) => [entry.id, entry]));

const additions = [
  ['alex-wilson', 'Досье персонажей', '2026-09-20'],
  ['anna-chasen', 'Досье персонажей', '2026-11-08'],
  ['excalibur-raptor', 'История мира', '2026-09-28'],
];

for (const [id, category, date] of additions) {
  test(`${id} is available in both languages in the approved section`, () => {
    for (const [key, language] of [[id, 'ru'], [`${id}-en`, 'en']]) {
      const entry = byId.get(key);
      assert.ok(entry, `Missing ${key}`);
      assert.equal(entry.language, language);
      assert.equal(entry.category, category);
      assert.equal(entry.date, date);
      assert.ok(entry.title && entry.lead && entry.body);
    }
  });
}

test('Russian and English lore catalogs mirror each other', () => {
  assert.equal(byId.size, lore.length, 'Lore IDs must be unique');
  assert.deepEqual(en.map(({ id }) => id).sort(), ru.map(({ id }) => `${id}-en`).sort());
  for (const item of ru) {
    const counterpart = byId.get(`${item.id}-en`);
    assert.equal(counterpart.category, item.category, item.id);
    assert.equal(counterpart.date, item.date, item.id);
  }
});

const affected = ['confederation-resistance', 'syndicate', 'new-year-traditions', 'peruvian-conflict'];
const inlineImages = (item) => [...item.body.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map((match) => match[1]);

test('world history illustrations use the same local files in both languages', () => {
  const all = new Set();
  for (const id of affected) {
    const images = inlineImages(byId.get(id));
    assert.ok(images.length > 0, id);
    assert.deepEqual(inlineImages(byId.get(`${id}-en`)), images, id);
    for (const image of images) {
      assert.match(image, /^source materials\/images\/lore\/world-history\//, id);
      assert.ok(existsSync(new URL(`../${image}`, import.meta.url)), image);
      all.add(image);
    }
  }
  assert.equal(all.size, 28);
});
