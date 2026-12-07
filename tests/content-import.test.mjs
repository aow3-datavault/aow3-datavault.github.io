import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { createContext, runInContext } from "node:vm";
import { readPlaylist, syncVideoCatalog } from "../scripts/sync-video-playlists.mjs";

const content = JSON.parse(await readFile(new URL("../data/published-content.json", import.meta.url), "utf8"));
const lorePage = await readFile(new URL("../lore.html", import.meta.url), "utf8");
const common = await readFile(new URL("../scripts/common.js", import.meta.url), "utf8");
const i18n = await readFile(new URL("../scripts/i18n.js", import.meta.url), "utf8");

const youtubeId = (value) => {
  const url = new URL(value);
  return url.hostname.includes("youtu.be") ? url.pathname.slice(1) : url.searchParams.get("v");
};

const requiredRussianVideos = [
  {
    id: "video-znS8WoiKYCo",
    title: "Как на САМОМ ДЕЛЕ выглядит Gear Games Fest",
    language: "ru",
    category: "Интересные Видео",
    video: "https://www.youtube.com/watch?v=znS8WoiKYCo",
  },
  {
    id: "video-LuEBgGW7vvQ",
    title: "Что же происходило на Gear Games Fest?",
    language: "ru",
    category: "Интересные Видео",
    video: "https://www.youtube.com/watch?v=LuEBgGW7vvQ",
  },
];

test("includes the Raúl Cortes dossier with its official social cover", () => {
  const dossier = content.lore.find((item) => item.id === "lore-ru-raul-cortes");
  assert.equal(dossier.title, "Командующий Рауль Кортес");
  assert.equal(dossier.category, "Досье персонажей");
  assert.equal(dossier.image, "source materials/images/lore/covers/lore-ru-raul-cortes.webp");
  assert.match(dossier.body, /Рауль Кортес/);
});

test("imports the military academies and approved hero lore", () => {
  const expectedIds = [
    "military-academies",
    "hero-seraphim",
    "hero-mole",
    "hero-atlant",
    "hero-bison",
    "hero-cerberus",
    "hero-wasp",
    "hero-solaris",
    "hero-leviathan",
  ];
  const imported = content.lore.filter((item) => expectedIds.includes(item.id));
  assert.deepEqual(imported.map((item) => item.id), expectedIds);
  assert.equal(imported[0].category, "История мира");
  assert.deepEqual(imported.slice(1).map((item) => item.category), Array(8).fill("Герои"));
  assert.match(imported.find((item) => item.id === "hero-seraphim").body, /Энрико Макиавелли/);
  assert.match(imported.find((item) => item.id === "hero-atlant").body, /Гарри Крюс/);
  assert.match(imported.find((item) => item.id === "hero-bison").body, /Владимир Вольтович/);
  assert.equal(imported.some((item) => /Громовержец|Потрошитель/.test(item.title)), false);
  assert.equal(imported.some((item) => /\n\nИсточник:/.test(item.body)), false);
});

test("preserves the military academies publication paragraphs without framing", () => {
  const academies = content.lore.find((item) => item.id === "military-academies");
  const expectedBody = [
    "Одна из главных военных академий Конфедерации располагается в Соединённых Штатах. Это знаменитый West Point, основанный еще в 1802 году. Многие высокопоставленные генералы Конфедерации являются выпускниками именно этого престижного учебного заведения — например, знакомый по кампании Алекс Уилсон.",
    "Сегодня West Point занимается не только подготовкой новых офицеров. На его базе разрабатываются и тестируются новые стратегии и тактические концепции. Обширные учебные полигоны также используются для испытаний перспективных образцов военной техники.",
    "Особое место в современной доктрине Конфедерации занимает превосходство в воздухе. Поэтому подготовке офицеров военно-воздушных и космических сил уделяется огромное внимание.",
    "Одним из важнейших центров такой подготовки стала французская École de l'air et de l'espace в Салон-де-Прованс. После формирования Всемирной Конфедерации она пережила настоящий ренессанс. Масштабное финансирование позволило превратить её в один из главных центров подготовки элитных пилотов для операций по всему миру.",
    "Среди самых знаменитых выпускниц академии по праву можно назвать пилота \"Смотрителя\" Катрин Сарюэ. Здесь же проходила подготовку хорошо знакомая многим из вас адъютант Натали Жанне.",
    "Однако не только Конфедерация основательно подходит к подготовке нового поколения офицеров. Одним из важнейших центров военной мысли Сопротивления стала бразильская Academia Militar das Agulhas Negras, или AMAN. Её военные традиции насчитывают более двух столетий.",
    "После присоединения Бразилии к глобальному Сопротивлению академия получила новую задачу. Сегодня здесь изучают опыт асимметричной войны и разрабатывают способы борьбы с превосходящими силами противника.",
    "Особое внимание уделяется действиям в сложной местности. Джунгли, горы и труднопроходимые районы должны становиться не препятствием, а преимуществом. Засады, диверсионные манёвры, обходы и удары по уязвимым точкам противника постоянно разбираются на занятиях и проверяются во время учений. Полученный опыт затем передаётся подразделениям Сопротивления по всему миру.",
    "Другим передовым центром подготовки командиров Сопротивления стал SAFTI Military Institute в Сингапуре. После начала Четвёртой мировой войны его роль значительно изменилась. Теперь сюда прибывают офицеры из стран, недавно присоединившихся к глобальному Сопротивлению.",
    "Многие из них имеют опыт командования местными армиями или силами самообороны. Однако война с Конфедерацией требует совершенно иного подхода. В SAFTI ветераны Сопротивления передают новым офицерам актуальный боевой опыт и знакомят с новыми тактиками. После переподготовки они возвращаются в свои армии уже готовыми к современной войне.",
  ].join("\n\n");

  assert.equal(academies.body, expectedBody);
});

test("renders Heroes as a separate lore category", () => {
  assert.match(lorePage, /data-tab="heroes">Герои</);
  assert.match(lorePage, /data-panel="heroes"><div data-lore-list="Герои"><\/div>/);
  assert.match(common, /heroes: "Герои"/);
  assert.match(i18n, /"Герои": "heroes"/);
});

test("has unique publication IDs and no duplicates within a video tab and language", () => {
  assert.equal(new Set(content.video.map(({ id }) => id)).size, content.video.length);
  const keys = content.video.map((item) => `${item.language || "ru"}:${item.category}:${youtubeId(item.video)}`);
  assert.equal(new Set(keys).size, keys.length);
});

test("lore heroes have individual square WebP portraits", async () => {
  const expected = ["atlant", "beholder", "leviathan", "salamander", "solaris", "wolverine", "psion", "bison", "cerberus", "mole", "seraphim", "wasp"];
  for (const name of expected) {
    const hero = content.lore.find((item) => item.id === `hero-${name}` && item.language === "ru");
    assert.equal(hero.category, "Герои");
    assert.equal(hero.image, `source materials/images/lore/heroes/${name}.webp`);
    const image = await readFile(new URL(`../${hero.image}`, import.meta.url));
    assert.equal(image.toString("ascii", 8, 16), "WEBPVP8X");
    assert.equal(image.readUIntLE(24, 3) + 1, 768);
    assert.equal(image.readUIntLE(27, 3) + 1, 768);
  }
});

test("English hero articles preserve Russian hero order, portraits, and references", () => {
  const heroes = content.lore.filter((item) => item.category === "Герои");
  const russian = heroes.filter((item) => item.language === "ru");
  const english = heroes.filter((item) => item.language === "en");
  assert.equal(english.length, 12);
  assert.deepEqual(english.map(({ id, image, date }) => [id, image, date]),
    russian.map(({ id, image, date }) => [`${id}-en`, image, date]));
  for (const [index, { title, lead, body }] of english.entries()) {
    assert.ok(title && lead && body);
    assert.doesNotMatch(`${title}\n${lead}\n${body}`, /\p{Script=Cyrillic}/u);
    const links = (text) => text.match(/https?:\/\/[^)\s]+/g) || [];
    assert.deepEqual(links(body), links(russian[index].body));
  }
});

test("excludes the Android payment guide and audited livestreams from the manual catalog", () => {
  const ids = content.video.filter((item) => !item.playlistId).map((item) => youtubeId(item.video));
  assert.ok(!content.video.some((item) => item.language !== "en" && item.category === "Обучающие" && youtubeId(item.video) === "1fTAc2w6eWI"));
  for (const id of ["_6rQaH4WIJ0", "nhfHMLUSzGQ", "JA-cf4V2Z8w", "H77cRTTNz14", "5gf9opwOKsA", "j57TbFs1Gsg"]) assert.equal(ids.includes(id), false);
});

test("preserves the manually curated Gear Games Fest videos", () => {
  const requiredIds = new Set(requiredRussianVideos.map((item) => item.id));
  const importedVideos = content.video
    .filter((item) => requiredIds.has(item.id))
    .map(({ id, title, language, category, video }) => ({ id, title, language, category, video }));
  assert.deepEqual(importedVideos, requiredRussianVideos);
});

const guidePlaylist = "PLj8zm_UB5g_Cd-vl8dIjjYhqD7Lt91Fs9";
const updatesPlaylist = "PLj8zm_UB5g_Db8d1OtxiL_Jz-jU8NnbqM";
const eventsPlaylist = "PLj8zm_UB5g_BGShZYq5-NjcF07CeENZvy";
const mastersPlaylist = "PLj8zm_UB5g_CfwV6wh6b_0beseo9pG6B5";
const englishPlaylists = {
  guides: "PLV6VtM_2dBXB_RpOMYOHUagWvHWZb-LUg",
  updates: "PLV6VtM_2dBXAiX21rwmtv-uMuZqya3c9A",
  trailers: "PLV6VtM_2dBXCKL9tyNjv6EgvWXKD4HdbR",
  masters: "PLV6VtM_2dBXAuGgZA8STtDg-PyjI4T9bR",
};
const playlistPage = (list, ids, count = ids.length) => {
  const contents = ids.map((videoId) => ({ lockupViewModel: {
    rendererContext: { commandContext: { onTap: { innertubeCommand: { watchEndpoint: { playlistId: list, videoId } } } } },
    metadata: { lockupMetadataViewModel: { title: { content: `Title ${videoId}` } } },
  } }));
  const data = {
    sidebar: { playlistSidebarRenderer: { items: [{ playlistSidebarPrimaryInfoRenderer: { stats: [{ runs: [{ text: String(count) }] }] } }] } },
    contents: { twoColumnBrowseResultsRenderer: { tabs: [{ tabRenderer: { selected: true,
      content: { sectionListRenderer: { contents: [{ itemSectionRenderer: { contents } }] } },
    } }] } },
  };
  return `<script>var ytInitialData = ${JSON.stringify(data)};</script>`;
};

test("sync mirrors RU updates, events and Masters, keeps manual guides and leaves English entries alone", async () => {
  const keptGuide = { id: "manual-guide", category: "Обучающие", video: "https://youtu.be/ggggggggggg" };
  const payment = { id: "old-payment", category: "Обучающие", video: "https://youtu.be/1fTAc2w6eWI" };
  const oldUpdate = { id: "old-update", category: "Обновления", video: "https://youtu.be/ooooooooooo" };
  const oldMasters = { id: "old-masters", category: "Art of War Masters", video: "https://youtu.be/mmmmmmmmmmm" };
  const english = { id: "english-trailer", language: "en", category: "Трейлеры", video: "https://youtu.be/eeeeeeeeeee" };
  const pages = new Map([
    [guidePlaylist, playlistPage(guidePlaylist, ["1fTAc2w6eWI"])],
    [updatesPlaylist, playlistPage(updatesPlaylist, ["uuuuuuuuuuu"])],
    [eventsPlaylist, playlistPage(eventsPlaylist, ["uuuuuuuuuuu", "eeeeeeeeeee"])],
    [mastersPlaylist, playlistPage(mastersPlaylist, ["mmmmmmmmmmn"])],
  ]);
  const fetchFixture = async (value) => {
    const params = new URL(value).searchParams;
    if (!params.has("list")) return '{"publishDate":"2026-01-02T03:04:05Z"}';
    assert.equal(params.get("hl"), "ru");
    return pages.get(params.get("list"));
  };
  const result = await syncVideoCatalog([keptGuide, payment, oldUpdate, oldMasters, english], fetchFixture);
  assert.deepEqual(result.slice(0, 2), [keptGuide, english]);
  assert.deepEqual(result.slice(2).map((item) => [youtubeId(item.video), item.language, item.category, item.playlistId]), [
    ["uuuuuuuuuuu", "ru", "Обновления", updatesPlaylist],
    ["uuuuuuuuuuu", "ru", "Игровые события", eventsPlaylist],
    ["eeeeeeeeeee", "ru", "Игровые события", eventsPlaylist],
    ["mmmmmmmmmmn", "ru", "Art of War Masters", mastersPlaylist],
  ]);
  assert.equal(new Set(result.map(({ id }) => id)).size, result.length);
  assert.deepEqual(await syncVideoCatalog(result, fetchFixture), result);
});

test("rejects incomplete playlist data instead of treating absent entries as deletions", () => {
  assert.throws(() => readPlaylist(playlistPage(updatesPlaylist, ["uuuuuuuuuuu"], 2), updatesPlaylist), /incomplete/);
});

test("sync mirrors the four English playlists without touching Russian or unmanaged English videos", async () => {
  const russian = { id: "video-ggggggggggg", category: "Обучающие", video: "https://youtu.be/ggggggggggg" };
  const tournament = { id: "en-tournament", language: "en", category: "Соревнования", video: "https://youtu.be/ttttttttttt" };
  const oldGuide = { id: "old-guide", language: "en", category: "Обучающие", video: "https://youtu.be/ooooooooooo" };
  const oldEvent = { id: "en-event", language: "en", category: "Трейлеры", video: "https://youtu.be/eeeeeeeeeee" };
  const entries = [russian, tournament, oldGuide, oldEvent];
  const pages = new Map([
    [englishPlaylists.guides, playlistPage(englishPlaylists.guides, ["ggggggggggg"])],
    [englishPlaylists.updates, playlistPage(englishPlaylists.updates, ["uuuuuuuuuuu"])],
    [englishPlaylists.trailers, playlistPage(englishPlaylists.trailers, ["eeeeeeeeeee"])],
    [englishPlaylists.masters, playlistPage(englishPlaylists.masters, ["mmmmmmmmmmm"])],
  ]);
  const fetchFixture = async (value) => {
    const params = new URL(value).searchParams;
    assert.equal(params.get("hl"), "en");
    return params.has("list") ? pages.get(params.get("list")) : '{"publishDate":"2026-01-02T03:04:05Z"}';
  };
  const result = await syncVideoCatalog(entries, fetchFixture, "en");
  assert.deepEqual(result.slice(0, 2), [russian, tournament]);
  assert.equal(result.some(({ id }) => id === oldGuide.id), false);
  assert.equal(result.find(({ id }) => id === oldEvent.id).category, "Игровые события");
  assert.deepEqual(new Set(result.slice(2).map(({ playlistId }) => playlistId)), new Set(Object.values(englishPlaylists)));
  assert.equal(new Set(result.map(({ id }) => id)).size, result.length);
  assert.deepEqual(await syncVideoCatalog(result, fetchFixture, "en"), result);
  pages.set(englishPlaylists.masters, playlistPage(englishPlaylists.masters, [], 1));
  await assert.rejects(syncVideoCatalog(result, fetchFixture, "en"), /incomplete/);
});

test("Russian playlist titles remain useful after removing the YouTube suffix", () => {
  const page = playlistPage(eventsPlaylist, ["uuuuuuuuuuu"]);
  assert.throws(() => readPlaylist(page.replace("Title uuuuuuuuuuu", "(Art of War 3 RTS)"), eventsPlaylist), /Missing title/);
  assert.equal(readPlaylist(page.replace("Title uuuuuuuuuuu", "Событие (Art of War 3 RTS)"), eventsPlaylist)[0].title, "Событие");
  for (const id of ["aScGnRvEYC4", "OVTynvioDr8", "lMQDQrtfpDU", "rjoYeOdBWzA", "1QdSPX0VsFc"]) {
    const item = content.video.find((entry) => youtubeId(entry.video) === id && entry.language === "ru");
    if (item) assert.match(item.title, /\p{Script=Cyrillic}/u);
  }
});

test("video search uses the same categories in both languages without sharing Russian playlist entries", async () => {
  const source = await readFile(new URL("../scripts/videos.js", import.meta.url), "utf8");
  const page = await readFile(new URL("../videos.html", import.meta.url), "utf8");
  const tournamentsLabel = page.match(/data-video-category="tournaments">([^<]+)</)?.[1];
  assert.equal(tournamentsLabel, "Турниры");
  for (const language of ["ru", "en"]) {
    const context = createContext({ URL, Event, AbortController, localStorage: { getItem: () => language },
      addEventListener() {}, dispatchEvent() {}, document: { readyState: "loading", addEventListener() {}, querySelector: () => null },
    });
    context.window = context;
    runInContext(i18n, context);
    context.AOW.getPublishedVideos = () => content.video.filter((item) => (item.language || "ru") === language);
    await runInContext(source, context);
    const entries = context.AOW.videoSearchEntries.filter((entry) => entry.url.includes("category=trailers"));
    assert.ok(entries.length > 0);
    for (const entry of entries) {
      const id = new URL(entry.url, "https://example.test").searchParams.get("video");
      const item = content.video.find((entry) => entry.id === id);
      if (language === "ru") assert.equal(item.playlistId, eventsPlaylist);
      else assert.equal(item.playlistId, englishPlaylists.trailers);
    }
    const categories = context.AOW.videoSearchEntries.map((entry) => new URL(entry.url, "https://example.test").searchParams.get("category"));
    const masters = context.AOW.videoSearchEntries.filter((entry) => entry.url.includes("category=masters"));
    for (const category of ["interesting", "players"]) assert.ok(!categories.includes(category));
    assert.ok(masters.length > 0);
    for (const entry of masters) {
      const id = new URL(entry.url, "https://example.test").searchParams.get("video");
      assert.equal(content.video.find((item) => item.id === id).playlistId, language === "ru" ? mastersPlaylist : englishPlaylists.masters);
    }
    if (language === "en") {
      for (const [category, playlistId] of Object.entries(englishPlaylists)) {
        const results = context.AOW.videoSearchEntries.filter((entry) => entry.url.includes(`category=${category}&`));
        assert.ok(results.length > 0);
        for (const entry of results) {
          const id = new URL(entry.url, "https://example.test").searchParams.get("video");
          assert.equal(content.video.find((item) => item.id === id).playlistId, playlistId);
        }
      }
    }
    assert.equal(context.AOW.categoryTitle("trailers"), language === "ru" ? "Игровые события" : "Game Events");
    assert.equal(context.AOW.categoryTitle("tournaments"), context.AOW.t(tournamentsLabel));
    assert.equal(context.AOW.categoryTitle("tournaments"), language === "ru" ? "Турниры" : "Tournaments");
    assert.equal(context.AOW.categoryTitle("heroes"), language === "ru" ? "Герои" : "Heroes");
  }
});

test("the video page and home search load matching versioned video scripts", async () => {
  const pages = await Promise.all(["videos.html", "index.html"].map((path) => readFile(new URL(`../${path}`, import.meta.url), "utf8")));
  const versions = pages.flatMap((page) => ["i18n", "videos"].map((script) => {
    const match = page.match(new RegExp(`src="scripts/${script}\\.js\\?v=([\\w-]+)"`));
    assert.ok(match, `${script}.js should bypass older cached versions`);
    return match[1];
  }));
  assert.equal(new Set(versions).size, 1);
});

test("imports the missing official playlist videos as Russian guides", () => {
  for (const [id, publishedAt] of [
    ["p6EkAzMrYis", "2026-09-21T12:54:48.000Z"],
    ["5ET0oiGml2Y", "2026-09-03T11:55:46.000Z"],
  ]) {
    const item = content.video.find((entry) => youtubeId(entry.video) === id);
    assert.equal(item.language, "ru");
    assert.equal(item.category, "Обучающие");
    assert.equal(item.date, publishedAt.slice(0, 10));
    assert.equal(item.publishedAt, publishedAt);
  }
});
