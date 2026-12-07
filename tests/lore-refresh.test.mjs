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

test('all six dossiers have shared square card portraits distinct from their localized article covers', () => {
  const dossiers = ru.filter((item) => item.category === 'Досье персонажей');
  assert.equal(dossiers.length, 6);
  for (const item of dossiers) {
    const counterpart = byId.get(`${item.id}-en`);
    assert.match(item.portrait || '', /^source materials\/images\/lore\/dossiers\/.*\.webp$/);
    assert.equal(item.portrait, counterpart.portrait, item.id);
    assert.ok(existsSync(new URL(`../${item.portrait}`, import.meta.url)), item.id);
    for (const localized of [item, counterpart]) {
      assert.ok(localized.image && localized.image !== localized.portrait, localized.id);
      assert.ok(existsSync(new URL(`../${localized.image}`, import.meta.url)), localized.id);
    }
  }
});

test('new world history articles have local social covers in both languages', () => {
  for (const id of ['excalibur-raptor', 'excalibur-raptor-en', 'military-academies', 'military-academies-en']) {
    const { image } = byId.get(id);
    assert.match(image, /^source materials\/images\/lore\/covers\//, id);
    assert.ok(existsSync(new URL(`../${image}`, import.meta.url)), id);
  }
});

test('English lore mirrors the Russian article order within each section', () => {
  for (const category of new Set(ru.map((item) => item.category))) {
    assert.deepEqual(en.filter((item) => item.category === category).map((item) => item.id),
      ru.filter((item) => item.category === category).map((item) => `${item.id}-en`), category);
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
