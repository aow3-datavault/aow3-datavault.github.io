# AOW3 Community Wiki

Static portal prototype for the AOW3 community wiki concept.

Open `index.html` in a browser. Section pages are split into standalone HTML files, and content links are placeholders until real content and routing are added.

## Russian Video Playlists

GitHub Actions checks the official RU [Guides](https://www.youtube.com/playlist?list=PLj8zm_UB5g_Cd-vl8dIjjYhqD7Lt91Fs9), [Updates](https://www.youtube.com/playlist?list=PLj8zm_UB5g_Db8d1OtxiL_Jz-jU8NnbqM), [Game Events](https://www.youtube.com/playlist?list=PLj8zm_UB5g_BGShZYq5-NjcF07CeENZvy) and [Art of War Masters](https://www.youtube.com/playlist?list=PLj8zm_UB5g_CfwV6wh6b_0beseo9pG6B5) playlists every other Monday at 08:17 UTC, starting on 2026-12-07. Guides are added to the existing selection; Updates, Game Events and Masters mirror their playlists. English entries are untouched. Changes are tested and deployed only when the catalog changes. An incomplete playlist response aborts the sync rather than deleting entries.

For a manual refresh, run `node scripts/sync-ru-video-playlists.mjs` with Node.js 24. It updates `data/published-content.json` locally; review the diff and run `node --test` before publishing.
