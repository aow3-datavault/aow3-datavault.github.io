import { readFile, writeFile } from "node:fs/promises";

const playlists = [
  { key: "guides", category: "Обучающие", playlistId: "PLj8zm_UB5g_Cd-vl8dIjjYhqD7Lt91Fs9" },
  { key: "updates", category: "Обновления", playlistId: "PLj8zm_UB5g_Db8d1OtxiL_Jz-jU8NnbqM" },
  { key: "events", category: "Игровые события", playlistId: "PLj8zm_UB5g_BGShZYq5-NjcF07CeENZvy" },
  { key: "masters", category: "Art of War Masters", playlistId: "PLj8zm_UB5g_CfwV6wh6b_0beseo9pG6B5" },
];
const excludedGuide = "1fTAc2w6eWI";
const isRussian = (item) => (item.language || "ru") === "ru";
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

export const syncVideoCatalog = async (videos, getText = fetchText) => {
  const russian = videos.filter(isRussian);
  const managed = new Set(["Трейлеры", "Updates", "Trailers", ...playlists.filter(({ key }) => key !== "guides").map(({ category }) => category)]);
  const result = videos.filter((item) => !isRussian(item) || (!managed.has(item.category) && !(item.category === "Обучающие" && youtubeId(item.video) === excludedGuide)));
  const usedIds = new Set(result.map(({ id }) => id));
  for (const { key, category, playlistId } of playlists) {
    const entries = readPlaylist(await getText(`https://www.youtube.com/playlist?list=${playlistId}&hl=ru`), playlistId);
    const matchesCategory = (item) => item.category === category || (key === "events" && item.category === "Трейлеры");
    const existing = new Map(russian.filter(matchesCategory).map((item) => [youtubeId(item.video), item]));
    const newItems = await Promise.all(entries
      .filter(({ id }) => key !== "guides" || (id !== excludedGuide && !existing.has(id)))
      .map(async ({ id, title }) => {
        const source = existing.get(id) || russian.find((item) => youtubeId(item.video) === id);
        if (source) return { ...source, language: "ru", category, ...(key !== "guides" && { playlistId }) };
        const video = `https://www.youtube.com/watch?v=${id}`;
        const page = await getText(video);
        const timestamp = page.match(/"publishDate":"([^"\s]+)"/)?.[1];
        if (!timestamp || Number.isNaN(Date.parse(timestamp))) throw new Error(`Missing publication date for ${id}`);
        const publishedAt = new Date(timestamp).toISOString();
        return { typeKey: "video", id: `video-${id}`, title, language: "ru", category,
          date: publishedAt.slice(0, 10), video, publishedAt, ...(key !== "guides" && { playlistId }) };
      }));
    for (const item of newItems) {
      if (usedIds.has(item.id)) item.id = `video-${youtubeId(item.video)}-ru-${key}`;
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
  const catalogUrl = new URL("../data/published-content.json", import.meta.url);
  const original = await readFile(catalogUrl, "utf8");
  const catalog = JSON.parse(original);
  const video = await syncVideoCatalog(catalog.video);
  if (JSON.stringify(video) !== JSON.stringify(catalog.video)) {
    const eol = original.includes("\r\n") ? "\r\n" : "\n";
    const updated = JSON.stringify({ ...catalog, video }, null, 2).replaceAll("\n", eol) + (original.endsWith("\n") ? eol : "");
    await writeFile(catalogUrl, updated, "utf8");
    console.log("Russian video playlists updated.");
  } else console.log("Russian video playlists are up to date.");
}
