import { readFile, writeFile } from "node:fs/promises";

const playlistId = "PLj8zm_UB5g_Cd-vl8dIjjYhqD7Lt91Fs9";
const response = await fetch(`https://www.youtube.com/feeds/videos.xml?playlist_id=${playlistId}`, {
  signal: AbortSignal.timeout(15000),
});
if (!response.ok) throw new Error(`YouTube playlist feed returned HTTP ${response.status}`);

const feed = await response.text();
const entries = [...feed.matchAll(/<entry>([\s\S]*?)<\/entry>/g)];
if (!feed.includes(`<yt:playlistId>${playlistId}</yt:playlistId>`) || !entries.length) {
  throw new Error("YouTube returned an unexpected or empty playlist feed");
}

const catalogUrl = new URL("../data/published-content.json", import.meta.url);
const original = await readFile(catalogUrl, "utf8");
const catalog = JSON.parse(original);
const knownIds = new Set(catalog.video.map(({ video }) => {
  const url = new URL(video);
  return url.searchParams.get("v") || url.pathname.split("/").filter(Boolean).at(-1);
}));
const xmlEntities = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const added = [];

for (const [, entry] of entries) {
  const youtubeId = entry.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/)?.[1];
  const title = entry.match(/<title>([\s\S]*?)<\/title>/)?.[1].trim();
  const publishedAt = new Date(entry.match(/<published>([^<]+)<\/published>/)?.[1]);
  if (!youtubeId || !title || Number.isNaN(publishedAt.getTime())) {
    throw new Error("Missing video ID, title or publication date in playlist feed");
  }
  if (knownIds.has(youtubeId)) continue;

  const decodedTitle = title.replace(/&(amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);/gi, (_, entity) =>
    entity.startsWith("#") ? String.fromCodePoint(Number(entity.replace(/^#x/i, "0x").replace(/^#/, ""))) : xmlEntities[entity]
  );
  const item = {
    typeKey: "video",
    id: `video-${youtubeId}`,
    title: decodedTitle.replace(/\s*\(Art of War 3 RTS\)$/i, ""),
    language: "ru",
    category: "Обучающие",
    date: publishedAt.toISOString().slice(0, 10),
    video: `https://www.youtube.com/watch?v=${youtubeId}`,
    publishedAt: publishedAt.toISOString(),
  };
  catalog.video.push(item);
  knownIds.add(youtubeId);
  added.push(item);
}

if (added.length) {
  const eol = original.includes("\r\n") ? "\r\n" : "\n";
  const updated = JSON.stringify(catalog, null, 2).replaceAll("\n", eol) + (original.endsWith("\n") ? eol : "");
  await writeFile(catalogUrl, updated, "utf8");
  for (const { id, title } of added) console.log(`${id}: ${title}`);
}
console.log(`Imported ${added.length} Russian guide video(s) from ${entries.length} feed entries.`);
