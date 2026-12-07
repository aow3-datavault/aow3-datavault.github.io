import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { createContext, runInContext } from "node:vm";

const root = new URL("../", import.meta.url);
const content = JSON.parse(await readFile(new URL("data/published-content.json", root), "utf8"));

test("Russian Wiki FAQ has separate installation and authorization sections with official download badges", async () => {
  const wikiPage = await readFile(new URL("wiki.html", root), "utf8");
  assert.deepEqual([...wikiPage.matchAll(/data-tab="([^"]+)"/g)].map(([, tab]) => tab), ["installation", "authorization", "basics", "interesting"]);
  const tabs = await readFile(new URL("scripts/common.js", root), "utf8");
  const context = createContext();
  context.window = context;
  runInContext(await readFile(new URL("scripts/markdown.js", root), "utf8"), context);
  const faq = content.wiki.filter((item) => item.id.startsWith("wiki-ru-faq-"));
  for (const [tab, title, count] of [["installation", "Установка и обновление игры", 9], ["authorization", "Авторизация", 8]]) {
    assert.match(wikiPage, new RegExp(`data-tab="${tab}">${title}<`));
    assert.match(wikiPage, new RegExp(`data-panel="${tab}">`));
    assert.match(tabs, new RegExp(`${tab}: "${title}"`));
    assert.equal(faq.filter((item) => item.category === title && item.language === "ru").length, count);
  }
  const download = faq.find((item) => item.id === "wiki-ru-faq-download");
  const html = context.AOW.markdown(download.body);
  assert.doesNotMatch(html, /<(?:ul|li)\b/);
  const badges = [...html.matchAll(/<p><a href="(https:\/\/[^" ]+)"[^>]*><img src="https:\/\/aow3\.gear-games\.com\/images\/basic\/([^" ]+\.png)" alt="[^"]+"/g)];
  assert.deepEqual(badges.map(([, url, badge]) => [badge, new URL(url).hostname]), [
    ["app_store.png", "itunes.apple.com"], ["google_play.png", "play.google.com"],
    ["apk.png", "redirect.appmetrica.yandex.com"], ["apkbeta.png", "redirect.appmetrica.yandex.com"],
    ["app_gallery.png", "appgallery.huawei.com"], ["rustore.png", "www.rustore.ru"],
  ]);
  assert.doesNotMatch(download.body, /ВКонтакте|тестовую сборку/i);
  for (const item of faq) {
    assert.doesNotMatch(item.body, /facebook|фейсбук/i);
    if (item.body.includes("Telegram")) assert.match(context.AOW.markdown(item.body), /<a href="https:\/\/t\.me\/aow3ru"[^>]*>Telegram<\/a>/);
  }
});

test("English Wiki FAQ mirrors the Russian questions and uses official EN downloads and Facebook", async () => {
  const english = content.wiki.filter((item) => item.id.startsWith("wiki-en-faq-"));
  const russian = content.wiki.filter((item) => item.id.startsWith("wiki-ru-faq-"));
  assert.equal(english.length, 17);
  assert.deepEqual(english.map(({ id, category, language }) => [id, category, language]),
    russian.map(({ id, category }) => [id.replace("wiki-ru-", "wiki-en-"), category, "en"]));
  const context = createContext();
  context.window = context;
  runInContext(await readFile(new URL("scripts/markdown.js", root), "utf8"), context);
  const download = english.find((item) => item.id === "wiki-en-faq-download");
  const html = context.AOW.markdown(download.body);
  assert.doesNotMatch(html, /<(?:ul|li)\b/);
  assert.deepEqual([...html.matchAll(/<p><a href="[^" ]+"[^>]*><img src="https:\/\/aow3\.gear-games\.com\/images\/basic\/([^" ]+\.png)"/g)].map(([, badge]) => badge),
    ["app_store.png", "google_play.png", "apk.png", "apkbeta.png", "app_gallery.png"]);
  assert.doesNotMatch(english.map(({ title, lead, body }) => `${title}\n${lead || ""}\n${body}`).join("\n"),
    /Telegram|t\.me\/|VKontakte|vk\.(?:com|cc)\/|ВКонтакте/i);
  const facebookArticles = english.filter(({ body }) => body.includes("Facebook"));
  assert.equal(facebookArticles.length, 4);
  for (const { body } of facebookArticles) {
    assert.match(context.AOW.markdown(body), /<a href="https:\/\/www\.facebook\.com\/aow3rts\/"[^>]*>Facebook<\/a>/);
  }
});

test("English Wiki guides mirror the Russian categories without Facebook source credits", () => {
  const english = content.wiki.filter(({ id }) => /^wiki-en-[cd]\d+$/.test(id));
  const russian = content.wiki.filter(({ id, category }) => /^wiki-ru-[cd]\d+$/.test(id) &&
    ["Основы игры", "Интересные статьи"].includes(category));
  assert.equal(english.length, 18);
  assert.equal(english.filter(({ category }) => category === "Интересные статьи").length, 2);
  assert.deepEqual(english.map(({ id, category }) => [id, category]),
    russian.map(({ id, category }) => [id.replace("wiki-ru-", "wiki-en-"), category]));
  for (const { id, title, lead, language, body } of english) {
    assert.equal(language, "en");
    assert.ok(title && lead && body);
    assert.doesNotMatch(`${title}\n${lead}\n${body}`, /\p{Script=Cyrillic}/u);
    if (id.startsWith("wiki-en-d")) assert.match(body, /\]\(https:\/\/docs\.google\.com\/document\/d\//);
  }
  for (const { body } of [...content.wiki, ...content.lore, ...content.news].filter(({ language }) => language === "en")) {
    assert.doesNotMatch(body || "", /Official English Facebook post|facebook\.com\/aow3rts\/posts\//i);
  }
  assert.match(english.find(({ id }) => id === "wiki-en-c075").body, /youtube\.com\/watch\?v=Oin_Kjp1JZo/);
  assert.match(english.find(({ id }) => id === "wiki-en-c105").body, /youtube\.com\/watch\?v=pL0_2256dpw/);
  assert.match(english.find(({ id }) => id === "wiki-en-c103").body, /aow3-datavault\.github\.io\/slang-glossary\//);
});

test("removes the obsolete training-lobby Wiki article", () => {
  assert.equal(content.wiki.some((item) => item.id === "wiki-ru-c059"), false);
});

test("English Wiki guides based on Facebook posts have locally hosted WebP covers", async () => {
  const guides = content.wiki.filter(({ id }) => /^wiki-en-c\d+$/.test(id));
  assert.equal(guides.length, 13);
  for (const { id, image } of guides) {
    assert.equal(image, `source materials/images/wiki/facebook-en/${id.split("-").at(-1)}.webp`);
    const cover = await readFile(new URL(image, root));
    assert.equal(cover.toString("ascii", 0, 4), "RIFF");
    assert.equal(cover.toString("ascii", 8, 12), "WEBP");
  }
});

test("renames the balance article without deleting its source date", () => {
  const article = content.wiki.find((item) => item.id === "wiki-ru-c061");
  assert.equal(article.title, "Как разработчики балансируют игру?");
  assert.ok(article.date);
});

test("balance article refers to developers rather than an editorial we", () => {
  const article = content.wiki.find((item) => item.id === "wiki-ru-c061");
  assert.doesNotMatch(article.body, /\bМы\b|\bмы\b|\bбалансите\b/);
  assert.match(article.body, /Разработчики/);
});

test("Wiki basics omits removed copy and renders account protection links", async () => {
  const article = (id) => content.wiki.find((item) => item.id === `wiki-ru-${id}`);
  assert.equal(article("c075").lead, "");
  assert.equal(article("c106"), undefined);
  assert.ok(content.wiki.filter((item) => item.category === article("c075").category)
    .every((item) => !item.title.includes("А вы знали?")));
  assert.match(article("c076").body, /^## Что такое промокод\?/);
  assert.match(article("c094").body, /^## Секрет успеха прост/);
  assert.match(article("c110").body, /^Как не попасться/);
  const context = createContext();
  context.window = context;
  runInContext(await readFile(new URL("scripts/markdown.js", root), "utf8"), context);
  const html = context.AOW.markdown(article("c110").body);
  assert.match(html, /<a href="https:\/\/vk\.cc\/crlXJ3"[^>]*>Для Android<\/a>/);
  assert.match(html, /<a href="https:\/\/vk\.cc\/crlXGq"[^>]*>Для iOS<\/a>/);
});

test("hidden Wiki articles remain in storage but are excluded from public views", async () => {
  const context = createContext({
    document: { readyState: "loading", currentScript: { src: "https://example.test/scripts/storage.js" }, addEventListener() {} },
    localStorage: { getItem: () => null, setItem() {} },
    fetch: async () => ({ ok: true, json: async () => content }),
    URL, AbortController, setTimeout, clearTimeout, addEventListener() {},
  });
  context.window = context;
  for (const script of ["i18n", "storage"]) {
    runInContext(await readFile(new URL(`scripts/${script}.js`, root), "utf8"), context);
  }
  await context.AOW.readyPublishedContent;
  const raw = context.AOW.getPublishedRawList("wiki");
  const visible = context.AOW.getPublishedWiki();
  for (const language of ["ru", "en"]) {
    context.AOW.language = language;
    const articles = context.AOW.getPublishedWiki();
    for (const suffix of ["d01", "d04", "c080", "c110"]) {
      const id = `wiki-${language}-${suffix}`;
      assert.ok(raw.find((item) => item.id === id)?.body);
      assert.ok(!articles.some((item) => item.id === id));
    }
    assert.ok(articles.some((item) => item.id === `wiki-${language}-faq-save-progress`));
    assert.equal(articles.filter((item) => /^wiki-(ru|en)-[cd]\d+$/.test(item.id)).length, 14);
  }
  const wikiPage = await readFile(new URL("wiki.html", root), "utf8");
  for (const category of ["modifications", "competitions"]) {
    const inCategory = (item) => context.AOW.wikiCategoryKey(item.category) === category;
    assert.ok(raw.some(inCategory));
    assert.ok(!visible.some(inCategory));
    assert.doesNotMatch(wikiPage, new RegExp(`data-(tab|panel)="${category}"`));
  }
  assert.ok(visible.some((item) => item.id === "wiki-ru-c075"));
});

test("explicit language links override a saved language without locking the switcher", async () => {
  const source = await readFile(new URL("scripts/i18n.js", root), "utf8");
  for (const [query, saved, expected] of [["ru", "en", "ru"], ["en", "ru", "en"], ["xx", "en", "en"]]) {
    const storage = new Map([["aowLanguage", saved]]);
    const location = new URL(`https://example.test/?lang=${query}&category=dossiers#top`);
    const context = createContext({ URL, URLSearchParams, location,
      history: { replaceState(_state, _title, url) { location.href = url; } },
      localStorage: { getItem: (key) => storage.get(key), setItem: (key, value) => storage.set(key, value) },
      document: { readyState: "loading", addEventListener() {} }, addEventListener() {},
    });
    context.window = context;
    runInContext(source, context);
    assert.equal(context.AOW.language, expected);
    assert.equal(storage.get("aowLanguage"), expected);
    if (query !== "xx") assert.equal(location.searchParams.has("lang"), false);
    assert.equal(location.searchParams.get("category"), "dossiers");
    assert.equal(location.hash, "#top");
  }
});

for (const [id, language, title] of [
  ["alex-wilson", "en", "General Alex Wilson"],
  ["alex-wilson-en", "ru", "Генерал Алекс Уилсон"],
]) {
  test(`lore URL ${id} renders its ${language} counterpart after a language switch`, async () => {
    const article = { prepend() {}, append() {} };
    const container = { innerHTML: "", querySelector: () => article };
    const context = createContext({
      document: { querySelector: (selector) => selector === "#published-lore" ? container : null },
      location: { search: `?id=${id}&category=dossiers` },
      URLSearchParams,
      AOW: {
        getPublishedLore: () => content.lore.filter((item) => item.language === language),
        categoryKey: () => "dossiers", categoryTitle: String, escapeHtml: String,
        markdown: String, articleImageUrl: String, t: String, publicationBackLink() {}, publicationControls: () => [],
      },
    });
    context.window = context;
    runInContext(await readFile(new URL("scripts/lore.js", root), "utf8"), context);
    assert.ok(container.innerHTML.includes(`<h1>${title}</h1>`), container.innerHTML);
  });
}

for (const renderer of ["wiki", "news", "lore"]) {
  test(`${renderer} renderer omits publication date formatting`, async () => {
    const source = await readFile(new URL(`scripts/${renderer}.js`, root), "utf8");
    assert.doesNotMatch(source, /AOW\.formatDate\(item\.date\)/);
  });
}
