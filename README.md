# Tampermonkey Scripts

Small collection of private Userscripts for [Tampermonkey](https://www.tampermonkey.net/).
Heavily AI-assisted. Use at your own risk.

| Script | Site | What it does |
| --- | --- | --- |
| [Proxer.Me – Sortable Tables](proxer/proxer-table-sort.user.js) | [proxer.me](https://proxer.me/) | Sorts tables when you click a column header |

## Install

1. Install [Tampermonkey](https://www.tampermonkey.net/) in your browser.
2. Open the script you want:
   - [Install Proxer.Me – Sortable Tables](https://raw.githubusercontent.com/realDayaa/Tampermonkey-Scripts/main/proxer/proxer-table-sort.user.js)
3. Tampermonkey opens an install page. Click **Install**.
4. Reload any Proxer tabs that are already open.

If the script doesn't run in Chrome, Edge or another Chromium-based browser, open the browser's
extension settings for Tampermonkey and turn on **Allow User Scripts**, or enable **Developer mode**
on the extensions page in older versions.

Tampermonkey checks for new versions and updates the script automatically.

## Proxer.Me – Sortable Tables

Sortable columns show a ⇅ next to their title. Click a header to sort by that column:

| Column | First click | Second click | Third click |
| --- | --- | --- | --- |
| Numbers, ratings, dates | Highest or newest first | Lowest or oldest first | Original order |
| Text | A to Z | Z to A | Original order |

- Equal ratings are sorted by number of votes.
- Rows without a value or rating stay at the bottom.
- Tables with merged cells or without a full header row can't be sorted and stay unchanged.
- Only the rows on the current page are sorted.

## Development

Requires [Node.js](https://nodejs.org/).

```sh
npm install
npm run check      # check formatting and lint rules
npm run check:fix  # apply automatic fixes
```

Raise `@version` in the script's header with every release, otherwise Tampermonkey won't offer the update.
