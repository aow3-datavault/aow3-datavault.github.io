import { readFile, writeFile } from "node:fs/promises";

export const rutubePlaylistIds = {
  guides: "597035",
  tournaments: "597041",
  updates: "597039",
  trailers: "597086",
  developers: "597037",
  masters: "1952843",
};

const fetchJson = async (url) => {
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.json();
};

export const readRutubePlaylist = async (id, getJson = fetchJson) => {
  const base = `https://rutube.ru/api/playlist/custom/${id}`;
  const limit = 20;
  const { videos_count: count } = await getJson(`${base}/?format=json`);
  if (!Number.isSafeInteger(count) || count < 1 || count > 1000) throw new Error(`Unexpected RUTUBE playlist size: ${id}`);
  const items = [];
  const seen = new Set();
  const pages = Math.ceil(count / limit);
  for (let page = 1; page <= pages; page += 1) {
    const data = await getJson(`${base}/videos/?format=json&limit=${limit}&page=${page}`);
    if (data.page !== page || !Array.isArray(data.results) || data.has_next !== (page < pages) ||
        data.results.length !== Math.min(limit, count - (page - 1) * limit)) {
      throw new Error(`Incomplete RUTUBE playlist: ${id} (page ${page})`);
    }
    for (const { id: videoId, title, thumbnail_url: thumbnail } of data.results) {
      if (!/^[a-f0-9]{32}$/.test(videoId) || seen.has(videoId) || typeof title !== "string" || !title.trim() ||
          typeof thumbnail !== "string" || !/^https:\/\/pic\.rtbcdn\.ru\/video\//.test(thumbnail)) {
        throw new Error(`Invalid video in RUTUBE playlist: ${id}`);
      }
      seen.add(videoId);
      items.push({ id: videoId, title: title.replace(/\s*\(Art of War 3(?: RTS)?\)\s*$/i, "").trim() || title.trim(), thumbnail });
    }
  }
  return { id, items };
};

if (import.meta.main) {
  const path = new URL("../data/rutube-playlists.json", import.meta.url);
  const current = await readFile(path, "utf8").catch((error) => {
    if (error.code !== "ENOENT") throw error;
    return "";
  });
  const playlists = await Promise.all(Object.entries(rutubePlaylistIds).map(async ([category, id]) => [category, await readRutubePlaylist(id)]));
  const updated = JSON.stringify(Object.fromEntries(playlists), null, 2) + "\n";
  if (updated !== current.replaceAll("\r\n", "\n")) {
    await writeFile(path, updated, "utf8");
    console.log("RUTUBE playlists updated.");
  } else console.log("RUTUBE playlists are up to date.");
}
