window.AOW = window.AOW || {};

const russianVideoPlaylists = {
  updates: "PLj8zm_UB5g_Db8d1OtxiL_Jz-jU8NnbqM",
  trailers: "PLj8zm_UB5g_BGShZYq5-NjcF07CeENZvy",
  masters: "PLj8zm_UB5g_CfwV6wh6b_0beseo9pG6B5",
};
const englishVideoPlaylists = {
  guides: "PLV6VtM_2dBXB_RpOMYOHUagWvHWZb-LUg",
  updates: "PLV6VtM_2dBXAiX21rwmtv-uMuZqya3c9A",
  trailers: "PLV6VtM_2dBXCKL9tyNjv6EgvWXKD4HdbR",
  masters: "PLV6VtM_2dBXAuGgZA8STtDg-PyjI4T9bR",
};
const videoCategoryKeys = ["guides", "tournaments", "updates", "trailers", "developers", "masters"];

const getYoutubeId = (value) => {
  try {
    const url = new URL(value);
    if (url.hostname.includes("youtu.be")) return url.pathname.slice(1);
    if (url.hostname.includes("youtube.com")) return url.searchParams.get("v") || url.pathname.split("/").filter(Boolean).pop();
  } catch {}
  return "";
};

const loadRutubeCatalog = async () => {
  if (AOW.language !== "ru" || !AOW.videoRegionUrl) return null;
  try {
    const region = await fetch(AOW.videoRegionUrl, { signal: AbortSignal.timeout(2500), cache: "no-store" });
    if (!region.ok || (await region.json()).useRutube !== true) return null;
    const response = await fetch("data/rutube-playlists.json", { signal: AbortSignal.timeout(3000) });
    if (!response.ok) return null;
    const catalog = await response.json();
    return videoCategoryKeys.every((key) => /^\d+$/.test(catalog[key]?.id) && catalog[key]?.items?.length > 0) ? catalog : null;
  } catch {
    return null;
  }
};

const initializeVideoCatalog = (rutube) => {
  const russian = AOW.language === "ru";
  const videoData = Object.fromEntries(videoCategoryKeys.map((key) => [key, { title: AOW.categoryTitle(key), items: [] }]));
  if (rutube) {
    for (const key of videoCategoryKeys) videoData[key].items = rutube[key].items;
  } else {
    AOW.getPublishedVideos().forEach((item) => {
    const category = AOW.categoryKey(item.category);
    const youtubeId = getYoutubeId(item.video);
    if (!videoCategoryKeys.includes(category) || !youtubeId) return;
    const playlist = (russian ? russianVideoPlaylists : englishVideoPlaylists)[category];
    if ((playlist && item.playlistId !== playlist) || (russian && category === "guides" && youtubeId === "1fTAc2w6eWI")) return;
    videoData[category].items.push({ ...item, youtubeId, publishedAt: Date.parse(item.publishedAt || item.date) || 0 });
    });
    Object.values(videoData).forEach(({ items }) => items.sort((a, b) => b.publishedAt - a.publishedAt));
  }

  AOW.videoSearchEntries = Object.entries(videoData).flatMap(([categoryKey, category]) => category.items.map((item) => ({
    title: item.title,
      description: AOW.language === "en" ? `Video in the ${category.title} category.` : `Видео из категории «${category.title}».`,
    url: `videos.html?category=${encodeURIComponent(categoryKey)}&video=${encodeURIComponent(item.id)}`,
      section: AOW.t("Видео")
  })));

  const videoScope = document.querySelector("[data-videos]");
  window.dispatchEvent(new Event("aow:videos-ready"));
  if (!videoScope) return;
  const player = document.querySelector("#video-player");
  const list = document.querySelector("#video-list");
  const title = document.querySelector("#video-category-title");
  const playlistLink = document.querySelector("#rutube-playlist a");
  const playVideo = (item) => {
    player.src = rutube ? `https://rutube.ru/play/embed/${item.id}` : `https://www.youtube.com/embed/${item.youtubeId}`;
  };
  if (rutube) player.title = "Видеоплеер RUTUBE";
  const renderVideos = (category, selectedId) => {
    const data = videoData[category];
    title.textContent = data.title;
    if (rutube) {
      playlistLink.href = `https://rutube.ru/plst/${rutube[category].id}/`;
      playlistLink.parentElement.hidden = false;
    }
    list.innerHTML = "";
    if (!data.items.length) {
      player.removeAttribute("src");
      const empty = document.createElement("div");
      empty.className = "video-empty";
      empty.textContent = AOW.t("Материалы появятся позже.");
      list.append(empty);
      return;
    }
    const selectedIndex = Math.max(0, data.items.findIndex((item) => item.id === selectedId));
    data.items.forEach((item, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `video-card${index === selectedIndex ? " active" : ""}`;
      const thumbnail = document.createElement("img");
      thumbnail.src = rutube ? item.thumbnail : `https://i.ytimg.com/vi/${item.youtubeId}/mqdefault.jpg`;
      thumbnail.alt = "";
      thumbnail.loading = "lazy";
      const name = document.createElement("span");
      name.textContent = item.title;
      button.append(thumbnail, name);
      button.addEventListener("click", () => {
        playVideo(item);
        list.querySelectorAll(".video-card").forEach((card) => card.classList.toggle("active", card === button));
      });
      list.append(button);
      if (!rutube && !item.playlistId && AOW.isAuthor()) list.append(...AOW.publicationControls("video", item, () => {
        data.items = data.items.filter((entry) => entry.id !== item.id);
        renderVideos(category, data.items[0]?.id);
      }));
    });
    playVideo(data.items[selectedIndex]);
  };
  const buttons = [...videoScope.querySelectorAll("[data-video-category]")];
  const selectCategory = (category, selectedId) => {
    buttons.forEach((button) => button.classList.toggle("active", button.dataset.videoCategory === category));
    renderVideos(category, selectedId);
  };
  buttons.forEach((button) => {
    const category = button.dataset.videoCategory;
    button.hidden = !videoCategoryKeys.includes(category);
    if (button.hidden) return;
    button.textContent = videoData[category].title;
    button.addEventListener("click", () => {
      selectCategory(category);
    });
  });
  const params = new URLSearchParams(window.location.search);
  const category = params.get("category");
  selectCategory(videoCategoryKeys.includes(category) ? category : "guides", params.get("video"));
};

loadRutubeCatalog().then(async (rutube) => {
  if (!rutube) await AOW.readyPublishedContent;
  initializeVideoCatalog(rutube);
});
