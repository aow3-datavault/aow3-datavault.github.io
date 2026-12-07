import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { runInNewContext } from "node:vm";
import worker from "../video-region-worker/index.mjs";
import { readRutubePlaylist, rutubePlaylistIds } from "../scripts/sync-rutube-playlists.mjs";

const origin = "https://aow3-datavault.github.io";
const regionUrl = "https://region.example/video-region";
const catalog = JSON.parse(await readFile(new URL("../data/rutube-playlists.json", import.meta.url), "utf8"));
const source = await readFile(new URL("../scripts/videos.js", import.meta.url), "utf8");

test("worker returns an uncached regional decision without requiring other bindings", async () => {
  for (const country of ["RU", "KZ", "XX", undefined]) {
    const request = new Request(regionUrl, { headers: { Origin: origin } });
    request.cf = { country };
    const response = await worker.fetch(request);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("Cache-Control"), "no-store");
    assert.equal(response.headers.get("Access-Control-Allow-Origin"), origin);
    assert.deepEqual(await response.json(), { useRutube: country === "RU" });
  }
  const response = await worker.fetch(new Request(regionUrl));
  assert.equal(response.status, 403);
});

test("the six RUTUBE playlists have verified IDs and public video entries", () => {
  assert.deepEqual(Object.entries(catalog).map(([category, { id }]) => [category, id]), Object.entries(rutubePlaylistIds));
  for (const { items } of Object.values(catalog)) {
    assert.ok(items.length > 0);
    assert.equal(new Set(items.map(({ id }) => id)).size, items.length);
    for (const { id, title, thumbnail } of items) {
      assert.match(id, /^[a-f0-9]{32}$/);
      assert.ok(title);
      assert.equal(new URL(thumbnail).origin, "https://pic.rtbcdn.ru");
    }
  }
});

test("RUTUBE import follows pages and rejects an incomplete response", async () => {
  const clips = Array.from({ length: 21 }, (_, index) => ({
    id: index.toString(16).padStart(32, "0"), title: `Clip ${index} (Art of War 3 RTS)`, thumbnail_url: "https://pic.rtbcdn.ru/video/clip.jpg",
  }));
  const fixture = (secondPage) => async (url) => {
    const page = Number(new URL(url).searchParams.get("page"));
    if (!page) return { videos_count: clips.length };
    return { page, has_next: page === 1, results: page === 1 ? clips.slice(0, 20) : secondPage };
  };
  const { items } = await readRutubePlaylist("597035", fixture(clips.slice(20)));
  assert.equal(items.length, 21);
  assert.equal(items[20].title, "Clip 20");
  await assert.rejects(readRutubePlaylist("597035", fixture([])), /Incomplete RUTUBE playlist/);
});

test("Russian video search honors a manual choice before using the regional default", async () => {
  for (const [language, region, preference, expected, requested] of [
    ["ru", true, null, "rutube", [regionUrl, "data/rutube-playlists.json"]],
    ["en", true, "rutube", "youtube", []],
    ["ru", false, null, "youtube", [regionUrl]],
    ["ru", "unavailable", null, "youtube", [regionUrl]],
    ["ru", "no-catalog", null, "youtube", [regionUrl, "data/rutube-playlists.json"]],
    ["ru", "unavailable", "rutube", "rutube", ["data/rutube-playlists.json"]],
    ["ru", true, "youtube", "youtube", []],
  ]) {
    const requests = [];
    const context = {
      URL, Event, AbortSignal, AbortController, localStorage: { getItem: () => preference },
      window: { dispatchEvent() {} }, document: { querySelector: () => null },
      AOW: { language, videoRegionUrl: regionUrl, categoryTitle: (value) => value, categoryKey: () => "tournaments", t: (value) => value,
        getPublishedVideos: () => [{ id: "youtube-video", title: "YouTube video", video: "https://youtu.be/aaaaaaaaaaa" }],
      },
      fetch: async (url) => {
        requests.push(url);
        if (url === regionUrl) {
          if (region === "unavailable") throw new Error("network error");
          return { ok: true, json: async () => ({ useRutube: region !== false }) };
        }
        assert.equal(url, "data/rutube-playlists.json");
        return { ok: region !== "no-catalog", json: async () => catalog };
      },
    };
    context.window.AOW = context.AOW;
    await runInNewContext(source, context);
    const items = context.AOW.videoSearchEntries;
    if (expected === "rutube") {
      assert.equal(items.length, Object.values(catalog).reduce((sum, { items }) => sum + items.length, 0));
      assert.equal(items[0].url, `videos.html?category=guides&video=${catalog.guides.items[0].id}`);
    } else assert.equal(items[0].title, "YouTube video");
    assert.deepEqual(requests, requested);
  }
});
