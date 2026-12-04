import { readFile, writeFile } from "node:fs/promises";

const russianPlaylists = [
  { key: "guides", category: "Обучающие", playlistId: "PLj8zm_UB5g_Cd-vl8dIjjYhqD7Lt91Fs9" },
  { key: "updates", category: "Обновления", playlistId: "PLj8zm_UB5g_Db8d1OtxiL_Jz-jU8NnbqM" },
  { key: "events", category: "Игровые события", playlistId: "PLj8zm_UB5g_BGShZYq5-NjcF07CeENZvy" },
  { key: "masters", category: "Art of War Masters", playlistId: "PLj8zm_UB5g_CfwV6wh6b_0beseo9pG6B5" },
];
const englishPlaylists = [
  { key: "guides", category: "Обучающие", playlistId: "PLV6VtM_2dBXB_RpOMYOHUagWvHWZb-LUg" },
  { key: "updates", category: "Обновления", playlistId: "PLV6VtM_2dBXAiX21rwmtv-uMuZqya3c9A" },
  { key: "events", category: "Игровые события", playlistId: "PLV6VtM_2dBXCKL9tyNjv6EgvWXKD4HdbR" },
  { key: "masters", category: "Art of War Masters", playlistId: "PLV6VtM_2dBXAuGgZA8STtDg-PyjI4T9bR" },
];
const excludedGuide = "1fTAc2w6eWI";
const categoryAliases = { guides: ["Guides"], updates: ["Updates"], events: ["Трейлеры", "Trailers", "Game Events", "Events"] };
const youtubeId = (video) => {
  const url = new URL(video);
  return url.searchParams.get("v") || url.pathname.split("/").filter(Boolean).at(-1);
};

const fetchText = async (url) => {
  const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.text();
};

export const readPlaylist = (html, playlistId) => {
  const json = html.match(/(?:var ytInitialData|window\["ytInitialData"\])\s*=\s*(\{[\s\S]*?\});\s*<\/script>/)?.[1];
  const data = json && JSON.parse(json);
  const info = data?.sidebar?.playlistSidebarRenderer?.items?.[0]?.playlistSidebarPrimaryInfoRenderer;
  const countText = info?.stats?.[0];
  const expected = (countText?.simpleText ?? countText?.runs?.map(({ text }) => text).join("") ?? "").match(/^[\d\s,.]+/);
  const items = data?.contents?.twoColumnBrowseResultsRenderer?.tabs?.find(({ tabRenderer }) => tabRenderer?.selected)
    ?.tabRenderer?.content?.sectionListRenderer?.contents;
  const entries = [];
  const visit = (node) => {
    if (!node || typeof node !== "object") return;
    const lockup = node.lockupViewModel;
    const legacy = node.playlistVideoRenderer;
    const endpoint = lockup?.rendererContext?.commandContext?.onTap?.innertubeCommand?.watchEndpoint || legacy?.navigationEndpoint?.watchEndpoint;
    if (endpoint?.playlistId === playlistId && /^[\w-]{11}$/.test(endpoint.videoId)) {
      const rawTitle = lockup?.metadata?.lockupMetadataViewModel?.title?.content || legacy?.title?.runs?.map(({ text }) => text).join("");
      const title = rawTitle?.replace(/\s*\(Art of War 3(?: RTS)?\)\s*$/i, "").trim();
      if (!title || /^Art of War 3(?: RTS)?$/i.test(title)) throw new Error(`Missing title for ${endpoint.videoId}`);
      entries.push({ id: endpoint.videoId, title });
      return;
    }
    Object.values(node).forEach(visit);
  };
  visit(items);
  if (!items || !expected || entries.length !== Number(expected[0].replace(/\D/g, ""))) {
    throw new Error(`YouTube returned an incomplete or unrecognized playlist: ${playlistId}`);
  }
  return [...new Map(entries.map((item) => [item.id, item])).values()];
};

export const syncVideoCatalog = async (videos, getText = fetchText, language = "ru") => {
  const russian = language === "ru";
  const playlists = russian ? russianPlaylists : englishPlaylists;
  const isLanguage = (item) => (item.language || "ru") === language;
  const selection = videos.filter(isLanguage);
  const managed = new Set(playlists.filter(({ key }) => !russian || key !== "guides")
    .flatMap(({ key, category }) => [category, ...(categoryAliases[key] || [])]));
  const result = videos.filter((item) => !isLanguage(item) || (!managed.has(item.category) &&
    !(russian && item.category === "Обучающие" && youtubeId(item.video) === excludedGuide)));
  const usedIds = new Set(result.map(({ id }) => id));
  for (const { key, category, playlistId } of playlists) {
    const entries = readPlaylist(await getText(`https://www.youtube.com/playlist?list=${playlistId}&hl=${language}`), playlistId);
    const additive = russian && key === "guides";
    const matchesCategory = (item) => item.category === category || categoryAliases[key]?.includes(item.category);
    const existing = new Map(selection.filter(matchesCategory).map((item) => [youtubeId(item.video), item]));
    const newItems = await Promise.all(entries
      .filter(({ id }) => !additive || (id !== excludedGuide && !existing.has(id)))
      .map(async ({ id, title }) => {
        const source = existing.get(id) || selection.find((item) => youtubeId(item.video) === id);
        if (source) return { ...source, ...(!russian && { title }), language, category, ...(!additive && { playlistId }) };
        const video = `https://www.youtube.com/watch?v=${id}`;
        const page = await getText(russian ? video : `${video}&hl=en`);
        const timestamp = page.match(/"publishDate":"([^"\s]+)"/)?.[1];
        if (!timestamp || Number.isNaN(Date.parse(timestamp))) throw new Error(`Missing publication date for ${id}`);
        const publishedAt = new Date(timestamp).toISOString();
        return { typeKey: "video", id: `video-${id}`, title, language, category,
          date: publishedAt.slice(0, 10), video, publishedAt, ...(!additive && { playlistId }) };
      }));
    for (const item of newItems) {
      if (usedIds.has(item.id)) item.id = `video-${youtubeId(item.video)}-${language}-${key}`;
      if (usedIds.has(item.id)) throw new Error(`Duplicate catalog entry ID: ${item.id}`);
      usedIds.add(item.id);
      result.push(item);
    }
  }
  const remaining = new Map(result.map((item) => [item.id, item]));
  const kept = videos.flatMap(({ id }) => {
    const item = remaining.get(id);
    remaining.delete(id);
    return item ? [item] : [];
  });
  return [...kept, ...remaining.values()];
};

if (import.meta.main) {
  const requested = process.argv[2];
  if (requested && !["ru", "en"].includes(requested)) throw new Error("Expected ru or en");
  const catalogUrl = new URL("../data/published-content.json", import.meta.url);
  const original = await readFile(catalogUrl, "utf8");
  const catalog = JSON.parse(original);
  let video = catalog.video;
  const errors = [];
  for (const language of requested ? [requested] : ["ru", "en"]) {
    try {
      video = await syncVideoCatalog(video, fetchText, language);
    } catch (error) {
      errors.push(`${language}: ${error.message}`);
    }
  }
  if (JSON.stringify(video) !== JSON.stringify(catalog.video)) {
    const eol = original.includes("\r\n") ? "\r\n" : "\n";
    const updated = JSON.stringify({ ...catalog, video }, null, 2).replaceAll("\n", eol) + (original.endsWith("\n") ? eol : "");
    await writeFile(catalogUrl, updated, "utf8");
    console.log("Video playlists updated.");
  } else if (!errors.length) console.log("Video playlists are up to date.");
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exitCode = 1;
  }
}
