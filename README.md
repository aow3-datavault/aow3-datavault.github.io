# AOW3 Community Wiki

Static portal prototype for the AOW3 community wiki concept.

Open `index.html` in a browser. Section pages are split into standalone HTML files, and content links are placeholders until real content and routing are added.

## Video Playlists

GitHub Actions checks the video catalogs every other Monday at 08:17 UTC, starting on 2026-12-07. Changes are tested and deployed only when a catalog changes. An incomplete playlist response leaves the affected catalog unchanged.

- RU: [Guides](https://www.youtube.com/playlist?list=PLj8zm_UB5g_Cd-vl8dIjjYhqD7Lt91Fs9) are added to the existing selection. [Updates](https://www.youtube.com/playlist?list=PLj8zm_UB5g_Db8d1OtxiL_Jz-jU8NnbqM), [Game Events](https://www.youtube.com/playlist?list=PLj8zm_UB5g_BGShZYq5-NjcF07CeENZvy), and [Masters](https://www.youtube.com/playlist?list=PLj8zm_UB5g_CfwV6wh6b_0beseo9pG6B5) mirror their playlists.
- EN: [Guides](https://www.youtube.com/playlist?list=PLV6VtM_2dBXB_RpOMYOHUagWvHWZb-LUg), [Updates](https://www.youtube.com/playlist?list=PLV6VtM_2dBXAiX21rwmtv-uMuZqya3c9A), [Game Events](https://www.youtube.com/playlist?list=PLV6VtM_2dBXCKL9tyNjv6EgvWXKD4HdbR), and [Masters](https://www.youtube.com/playlist?list=PLV6VtM_2dBXAuGgZA8STtDg-PyjI4T9bR) mirror their playlists.
- RUTUBE: Used only when the site language is Russian and the video-region Worker reports that the visitor connects from Russia. The video page and home search use the same six playlists. An unavailable region check or RUTUBE catalog falls back to YouTube.

For a manual refresh, run `node scripts/sync-video-playlists.mjs` with Node.js 24. Add `ru` or `en` to refresh just that language. Review `data/published-content.json` and run `node --test` before publishing.

Run `node scripts/sync-rutube-playlists.mjs` to refresh `data/rutube-playlists.json` independently. Deploy the region Worker with `npx wrangler deploy` from `video-region-worker/`. It has no bindings or secrets and returns only the platform decision, not an IP address. This is separate from the publisher Worker.
