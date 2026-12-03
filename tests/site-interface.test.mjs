import assert from "node:assert/strict";
import test from "node:test";
import { readFile, readdir } from "node:fs/promises";
import { runInNewContext } from "node:vm";

const css = await readFile(new URL("../styles.css", import.meta.url), "utf8");
const home = await readFile(new URL("../index.html", import.meta.url), "utf8");
const root = new URL("../", import.meta.url);
const htmlFiles = (await readdir(root, { recursive: true })).filter((path) => path.endsWith(".html"));
const pages = await Promise.all(htmlFiles.map(async (path) => [path, await readFile(new URL(path, root), "utf8")]));

test("uses Refrigerator and no Squares font", () => {
  assert.doesNotMatch(css, /Squares/);
  assert.match(css, /font-family: "Refrigerator"/);
});

test("home uses the approved brand and has no Wiki CTA", () => {
  assert.match(home, /Art of War 3 Global Conflict/);
  assert.doesNotMatch(home, /Открыть Wiki/);
});

test("every public header uses the approved brand", () => {
  for (const [path, source] of pages.filter(([, source]) => source.includes('class="brand"'))) {
    assert.match(source, /<strong>Art of War 3 Global Conflict<\/strong>/, path);
    assert.match(source, /<small>Community Wiki<\/small>/, path);
  }
});

test("mobile video cards wrap titles without arbitrary word splitting", () => {
  assert.match(css, /\.video-card span\s*\{(?=[^}]*overflow-wrap:\s*normal)(?=[^}]*word-break:\s*normal)[^}]*\}/);
});

test("mobile buttons and brand text have a bounded inline layout", () => {
  assert.match(css, /\.brand[\s\S]*min-width: 0/);
  assert.match(css, /\.button[\s\S]*white-space: normal/);
  assert.match(css, /\.video-card[\s\S]*minmax\(0, 1fr\)/);
});

test("home hero matches section hero height on desktop", () => {
  assert.match(css, /\.hero\s*\{(?=[^}]*min-height:\s*340px)[^}]*\}/);
  assert.match(css, /\.page-hero\s*\{(?=[^}]*min-height:\s*340px)[^}]*\}/);
});

test("language switcher renders SVG flags instead of OS-dependent emoji", async () => {
  const source = await readFile(new URL("scripts/i18n.js", root), "utf8");
  const buttons = [];
  const switcher = { replaceChildren() { buttons.length = 0; }, append(button) { buttons.push(button); } };
  const context = {
    localStorage: { getItem: () => "ru" }, addEventListener() {},
    document: {
      readyState: "complete", documentElement: {},
      querySelectorAll: (selector) => selector === ".language-switcher" ? [switcher] : [],
      createElement: () => ({ setAttribute(name, value) { this[name] = value; }, addEventListener() {} }),
    },
  };
  context.window = context;
  runInNewContext(source, context);
  assert.deepEqual(buttons.map((button) => button["aria-label"]), ["Русский", "English"]);
  assert.deepEqual(buttons.map((button) => button["aria-current"]), ["true", "false"]);
  for (const button of buttons) {
    assert.match(button.innerHTML, /<svg class="language-flag" aria-hidden="true"/);
    assert.doesNotMatch(button.innerHTML, /\p{Regional_Indicator}/u);
  }
});

test("Russian community renders only the approved partner channels", async () => {
  const source = await readFile(new URL("scripts/community.js", root), "utf8");
  const renderPartners = (language) => {
    const createElement = () => ({ children: [], append(...children) { this.children.push(...children); } });
    const partners = createElement();
    const context = {
      AOW: { language },
      document: { createElement, querySelector: (selector) => selector === "#partner-channels" ? partners : null, querySelectorAll: () => [] },
    };
    context.window = context;
    runInNewContext(source, context);
    return partners.children;
  };
  const russian = renderPartners("ru");
  const handles = russian.map(({ href }) => decodeURIComponent(new URL(href).pathname.split("/")[1].slice(1)));
  assert.deepEqual(handles, [
    "rincks", "gennadiyartofwar3851", "STeeLGRiPSG", "masterskoy", "GANGSTA_ART_OF_WAR_3", "vertekc_top", "borzaow3",
    "blackpirat12", "legendsaow3", "ЛЮТИК_К", "psycho_aow3", "aset-kaz", "lust_warrior", "hypuk_aow3", "Mongol1954",
    "iamdynamitez", "analitik95", "miksonchikaow3", "aminaow3", "Erich-AOW3", "MarikBigaow3",
  ]);
  for (const { children: [avatar, title] } of russian) {
    assert.ok(title.textContent.trim());
    assert.match(avatar.src, /^https:\/\/yt3\.googleusercontent\.com\//);
  }
  const english = renderPartners("en");
  assert.equal(english.length, 17);
  assert.equal(english[0].children[1].textContent, "SONETA AOW3");
  assert.ok(!english.some(({ href }) => href.endsWith("/@rincks")));
});
