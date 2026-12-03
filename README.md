# AOW3 Community Wiki

Static portal prototype for the AOW3 community wiki concept.

Open `index.html` in a browser. Section pages are split into standalone HTML files, and content links are placeholders until real content and routing are added.

## Russian Guide Videos

Run `node scripts/import-ru-guide-playlist.mjs` to add new entries from the [official RU guides playlist](https://www.youtube.com/playlist?list=PLj8zm_UB5g_Cd-vl8dIjjYhqD7Lt91Fs9) to the Russian guide tab. The importer uses YouTube's public feed (a limited window of playlist entries), skips known YouTube IDs, and leaves existing entries and the English catalog untouched. It updates `data/published-content.json` locally; review the diff and run `node --test` before publishing.
