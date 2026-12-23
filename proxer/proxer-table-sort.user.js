// ==UserScript==
// @name         Proxer.Me – Sortable Tables
// @namespace    proxer-table-sort
// @version      1.0.1
// @description  Click a column header to sort tables on Proxer.Me
// @icon         data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAE00lEQVR42qWXeUhVeRTHhxiG+UNKpMWMFqzMQMKmGkikphLREAuxyAqzKULCJiiYprCBYbJSR8ftpc8lt1xHe2o2WjEqpZV75jbWiJKZk2bu6XP7ds7Fe3k+3nKfHfjg8/7e/X2/9/7O7/zO+0puBC1e/DXhSPxKqIhaop1oIyqIZOIsYS1vRvnC5oQ/0UVAJmzIk1j0peI/En0EFkglYb8QYTMil8BCUWzYgFubNvFnNeFrirgFUb1Q4T9XrkR9fDwwOyvQ29iIfG9vHguQI/4tUWGKYNT69cg9fBjPgoPRWVqKicFBcLC4GDNTU0h3ceHv/2zMgNKQWMiyZUjduxe1SiX+KypCX0uLKCRFd2Ulcg8dgmLjRqiHhyHG/TNneI4ZwkmfuHOwuTm0RSPXrcNdLy80Z2VhamIC2jExNISOkhI8DQzEXx4eCFqyRLq3NScHYpQHBIjXuwgzbfFFRPP7hgb0tbbiaVAQHl28iBcJCfjU3w/NGH77Fi9u3xYmLL9+XXgrL1NSUBsTI/yvOnZMMpB98CDEaH/4UPPBftM24EFgoKMDhqLs6lU8uXZNMJhHQm8eP8YfFhboLCsDv707+/ah1N9fEgpfvRqzc0tED6dpYIAw0zRQRKD43DnMTk9DjE8fPqC9uBj/qlTg6G9rQ1VEBOK3b+dJ+MmFvy3Z2VDa2QlvI37bNkkozMoKM3PzDXd3ay+vj2alU4sDBSdOoMDHB7H29tJ6xm3dOu9J7p06hTRnZ7Tm5grjf/v6ImLtWp2JO9jZCY6+5mZxPpF7ooH9BIzxrrpayoHnISFI3bMHoStWGLwnmAT7X70CBeeI9vgQsYgN/CLHQENyMsTIcndHsZ8f2vLzkXXggMH7/q+vB4fq6FFd49ZsIFqOgUcXLkCMTDc3NGdm4k15uVhudRK2ahVGenrQU1eH0OXLdX3nBzaQJsfAHScnKQ8qw8LwPDQUd48cwevCQinh+HpdXByiN2/ma5wXPM41RN+87mwglYAceimROJrS01lQuJawY4c0ztXvPdV+fup6qiE1CoWwq/KOH9c3pxsbCJdroC0vDxz85BU3b+IZJWNVeLggLB1GlpbobWqat50Td+7UN6cDG/hJroGKGzcwPTmJl5SQTRkZqI6KEmqHwsaGxyVyPD2hEYbyxJINOMg1wILTarWwtwtOnpSu3yID2tuvnnKBD6p3NTXQccYwXWId+IYYkGMgn4oUTzpKa9yYmorC06eFeq/cskX3UW1tbahWJGuW4kQ5Bvi047Odi0vK7t3Cqy65fBnprq48bioumga+l3NTyZUr0hHMy/HPpUvCVquKjDRV/LV2w8om7hu7UeXlJXU4dbGxSN61CzF2dmKZNQVvXQ2JDTFm4CbOds4BqfOJWLNGPHZNEX+it13n7tVgS7Z0qbANOR6cP897XliCRAcHbtW4PzQmPkBYG+sLIwkwvH24vebP3HgkOTpi/ONHcHCnNE0t2tT4OBqSkng5jImr9fWDutozhSg61tsrNJ+TY2PQDPXICPeBcp6aGSP2m/rj5Cwxznt9cnR0Xk/IJ2G0ra0pGf/dQn+a2RIP+FjNcHUVS6pcxolAoff7whDLdRoxIkO4g/idsDJVR+4vJ0fCjwgmlET0nKA3YWvqnJ8BQ2qsoH4vNaIAAAAASUVORK5CYII=
// @match        https://proxer.me/*
// @match        https://www.proxer.me/*
// @run-at       document-end
// @grant        none
// @updateURL    https://raw.githubusercontent.com/realDayaa/Tampermonkey-Scripts/main/proxer/proxer-table-sort.user.js
// @downloadURL  https://raw.githubusercontent.com/realDayaa/Tampermonkey-Scripts/main/proxer/proxer-table-sort.user.js
// ==/UserScript==

(() => {
  "use strict";

  const collator = new Intl.Collator("de", { numeric: true, sensitivity: "base" });
  const originalIndex = new WeakMap(); // row -> position before any sorting

  // "7", "7.82", "7,82" or a rating with votes: "7.82 (47)"
  const NUMBER = /^(-?\d+(?:[.,]\d+)?)(?:\s*\((\d+)\))?$/;
  const DATE = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/;

  /** Returns { header, rows } if the table can be sorted safely, otherwise null. */
  function inspect(table) {
    const [header, ...rows] = table.rows;
    if (!header || rows.length < 2 || header.cells.length < 2) return null;
    if ([...header.cells].some((c) => c.tagName !== "TH" || c.colSpan > 1)) return null;

    const parent = rows[0].parentNode;
    const regular = rows.every(
      (row) =>
        row.parentNode === parent &&
        row.cells.length === header.cells.length &&
        [...row.cells].every((c) => c.colSpan === 1 && c.rowSpan === 1)
    );
    return regular ? { header, rows } : null;
  }

  /** Visible text, or the image labels for icon columns (status, languages). */
  function cellText(cell) {
    const text = cell.textContent.trim().replace(/\s+/g, " ");
    if (text) return text;
    return [...cell.querySelectorAll("img")]
      .map((i) => i.alt || i.title)
      .join(" ")
      .trim();
  }

  /** Converts a column to sort keys (arrays compared in order); null means "no value". */
  function columnKeys(texts) {
    const filled = texts.filter(Boolean);
    if (filled.length && filled.every((t) => NUMBER.test(t))) {
      const keys = texts.map((t) => {
        if (!t) return null;
        const [, value, votes] = t.match(NUMBER);
        if (votes === "0") return null; // "0 (0)" = not rated yet
        return [parseFloat(value.replace(",", ".")), Number(votes || 0)];
      });
      return { keys, numeric: true };
    }
    if (filled.length && filled.every((t) => DATE.test(t))) {
      const keys = texts.map((t) => {
        if (!t) return null;
        const [, d, m, y] = t.match(DATE);
        return [y * 10000 + m * 100 + Number(d)];
      });
      return { keys, numeric: true };
    }
    return { keys: texts.map((t) => (t ? [t] : null)), numeric: false };
  }

  function compareKeys(a, b) {
    for (let i = 0; i < a.length; i++) {
      const diff = typeof a[i] === "number" ? a[i] - b[i] : collator.compare(a[i], b[i]);
      if (diff) return diff;
    }
    return 0;
  }

  function sortBy(th) {
    const info = inspect(th.closest("table"));
    if (!info) return;
    const { header, rows } = info;

    rows.forEach((row, i) => {
      if (!originalIndex.has(row)) originalIndex.set(row, i);
    });

    const column = th.cellIndex;
    const { keys, numeric } = columnKeys(rows.map((row) => cellText(row.cells[column])));

    // Numbers start with the highest, text starts with A. Third click resets.
    const cycle = numeric ? ["descending", "ascending"] : ["ascending", "descending"];
    const direction = cycle[cycle.indexOf(th.getAttribute("aria-sort")) + 1];

    const entries = rows.map((row, i) => ({ row, key: keys[i], index: originalIndex.get(row) }));
    entries.sort((a, b) => {
      if (direction) {
        // Rows without a value stay at the bottom in both directions.
        if (!a.key !== !b.key) return a.key ? -1 : 1;
        if (a.key) {
          const diff = compareKeys(a.key, b.key);
          if (diff) return direction === "ascending" ? diff : -diff;
        }
      }
      return a.index - b.index;
    });

    rows[0].parentNode.append(...entries.map((e) => e.row));

    for (const cell of header.cells) cell.removeAttribute("aria-sort");
    if (direction) th.setAttribute("aria-sort", direction);
  }

  function markTables() {
    for (const table of document.querySelectorAll("table")) {
      const info = inspect(table);
      if (!info) continue;
      for (const th of info.header.cells) th.classList.add("pts-sortable");
    }
  }

  const style = document.createElement("style");
  style.textContent = `
        th.pts-sortable { cursor: pointer; user-select: none; }
        th.pts-sortable::after { content: " \\21C5"; opacity: .4; }
        th.pts-sortable:hover::after { opacity: .8; }
        th.pts-sortable[aria-sort="ascending"]::after { content: " \\25B2"; opacity: 1; }
        th.pts-sortable[aria-sort="descending"]::after { content: " \\25BC"; opacity: 1; }
    `;
  document.head.append(style);

  document.addEventListener("click", (event) => {
    const th = event.target.closest("th.pts-sortable");
    // Leave links and controls that the site puts in headers alone.
    if (!th || event.target.closest("a, button, input, select, label")) return;
    sortBy(th);
  });

  // Proxer replaces page content via AJAX, so look for new tables after changes.
  let timer = null;
  new MutationObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(markTables, 100);
  }).observe(document.body, { childList: true, subtree: true });

  markTables();
})();
