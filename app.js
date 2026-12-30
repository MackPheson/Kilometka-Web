"use strict";
const $ = (q) => document.querySelector(q),
  main = $("main"),
  nav = $("nav"),
  file = $("#file");
const key = "kilometka.pilot.1",
  icons = {
    home: "M3 10 12 3 21 10V21H15V14H9V21H3Z",
    list: "M8 5H21M8 12H21M8 19H21M3 5H4M3 12H4M3 19H4",
    plus: "M4 12H20M12 4V20",
    back: "M10 4 2 12 10 20 M2 12H22",
    edit: "M3 21 8 20 21 7 17 3 4 16ZM14 6 18 10",
    go: "M9 5 16 12 9 19",
    more: "M3 6H21M3 12H21M3 18H21",
    fuel: "M3 21V4H14V21M1 21H16M3 11H14M14 13Q17 12 17 15V17Q17 21 21 19V8L17 4M19 6V10H21",
    wrench:
      "M21 5 17 9 14 6 18 2A6 6 0 0 0 10 10L2.7 17.3A2.8 2.8 0 0 0 6.7 21.3L14 14A6.5 6.5 0 0 0 21 5Z",
    copy: "M5 3H15L20 8V21H5ZM14 3V9H20M9 13H16M9 17H14",
    km: "M3 18A10 10 0 1 1 21 18ZM12 15 17 8M6 12 7 13M12 6V8",
  };
const svg = (n) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  icons[n] +
  '"/></svg>';
const esc = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const n = (v) => Number(v).toLocaleString("ru-RU"),
  km = (v) => n(v) + " км",
  cash = (v) =>
    (v / 100).toLocaleString("ru-RU", {
      minimumFractionDigits: v % 100 ? 2 : 0,
    }) + " ₽",
  norm = (v) =>
    v
      .toLowerCase()
      .replaceAll("ё", "е")
      .replace(/[^a-zа-я0-9]/g, "");
const iso = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
const today = () => iso(new Date()),
  date = (s) => s.split("-").reverse().join(".");
function after(s, m) {
  let d = new Date(s + "T12:00:00"),
    last = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + m);
  d.setDate(
    Math.min(last, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()),
  );
  return iso(d);
}
const btn = (action, text, css = "", label = "") =>
  '<button type="button" class="' +
  css +
  '" data-go="' +
  action +
  '" ' +
  (label ? 'aria-label="' + label + '"' : "") +
  ">" +
  text +
  "</button>";
const line = (a, i, t, s = "", end = svg("go")) =>
  btn(
    a,
    svg(i) +
      '<div class="grow"><b>' +
      esc(t) +
      "</b><small>" +
      esc(s) +
      "</small></div>" +
      end,
    "line",
  );
const input = (id, title, val = "", extra = "") =>
  "<label>" +
  title +
  '<input autocomplete="off" id="' +
  id +
  '" value="' +
  esc(val) +
  '" ' +
  extra +
  "></label>";
const num = (id, t, v = "", max = 9999999, req = "") =>
  input(
    id,
    t,
    v,
    'type="number" inputmode="numeric" min="' +
      (id === "odo" ? 0 : 1) +
      '" max="' +
      max +
      '" step="1" ' +
      req,
  );
const kinds = ["Замена", "Осмотр", "Разовая работа", "Заправка", "Пробег"];
models.unshift([
  "Mitsubishi Outlander III",
  "Мицубиси Аутлендер 3",
  "Митсубиси Аутлендер III",
  "Оутлендер 3",
  "Mitsubishi Outlander 3",
  "Аутлэндер 3",
  "Аутландер 3",
  ...[2012, 2013, 2014, 2015].flatMap((y) => [
    "Mitsubishi Outlander " + y,
    "Аутлендер " + y,
  ]),
]);
function isOutlander3(name) {
  const clean = name
    .toLowerCase()
    .replace(/[^a-zа-я0-9]+/g, " ")
    .trim();
  const hit = clean.match(
    /(?:^| )(?:outlander|[ао]утл[еэа]ндер)(?= |iii(?: |$)|3(?: |$)|$)/,
  );
  if (!hit) return false;
  const suffix = clean.slice(hit.index + hit[0].length).trim();
  if (
    /(?:^| )(?:sport|спорт|xl|хл|i|ii|iv|phev|рестайлинг|рестайл|facelift)(?: |$)/.test(
      suffix,
    ) ||
    /^(?:1|2|4)(?: (?![0-9](?: |$))|$)/.test(suffix)
  )
    return false;
  const years = suffix.split(" ").filter((t) => /^(?:19|20)[0-9]{2}$/.test(t));
  return (
    years.every((y) => +y >= 2012 && +y <= 2015) &&
    (years.length > 0 || /^(?:iii|3|3е)(?: |$)/.test(suffix))
  );
}
const imageFor = (name, panther = true) => {
  if (isOutlander3(name)) return panther ? "outlander_panther" : "outlander3";
  let m = norm(name);
  return /^(mazda|мазда)cx5(?!\d)/.test(m)
    ? "cx5"
    : /^(opel|опель)(astra|астра)/.test(m)
      ? "astra"
      : /^(nissan|ниссан)(avenir|авенир)/.test(m)
        ? "avenir"
        : "covered";
};
const hero = (name, panther = true) =>
  '<div class="hero"><img alt="" src="' +
  imageFor(name, panther) +
  '.png"></div>';
const id = () =>
  crypto.randomUUID
    ? crypto.randomUUID()
    : Array.from(crypto.getRandomValues(new Uint8Array(18)), (b) =>
        b.toString(16).padStart(2, "0"),
      ).join("");
const integer = (v, max = 9999999) => Number.isInteger(v) && v >= 0 && v <= max;
const title = (v) => typeof v === "string" && v.trim() && v.length <= 100;
function valid(g) {
  return (
    g?.format === "KM-Web-1" &&
    title(g.name) &&
    integer(g.km) &&
    Array.isArray(g.events) &&
    new Set(g.events.map((e) => e.id)).size === g.events.length &&
    g.events.every(
      (e) =>
        typeof e.id === "string" &&
        /^[a-f0-9-]{36}$/.test(e.id) &&
        kinds.includes(e.kind) &&
        title(e.part) &&
        integer(e.km) &&
        e.km <= g.km &&
        typeof e.day === "string" &&
        /^\d{4}-\d\d-\d\d$/.test(e.day) &&
        e.day >= "1900-01-01" &&
        iso(new Date(e.day + "T12:00:00")) === e.day &&
        integer(e.cost, 99999999999) &&
        integer(e.dist) &&
        integer(e.months, 600) &&
        Number.isFinite(e.litres) &&
        e.litres >= 0 &&
        e.litres <= 5000 &&
        typeof e.note === "string" &&
        e.note.length <= 600,
    )
  );
}
const heading = (text, to = "") =>
  '<div class="top">' +
  (to ? btn(to, svg("back"), "", "Назад") : "") +
  '<h1 class="grow">' +
  esc(text) +
  "</h1></div>";
const form = (body, submit = "Сохранить") =>
  "<form>" + body + '<button class="btn">' + submit + "</button></form>";
function suggest(list, onpick) {
  const q = $("#title"),
    box = $("#opts");
  q.oninput = () => {
    let x = norm(q.value);
    const score = (row) =>
      norm(row[0]) === x
        ? 10
        : (list === parts && Object.hasOwn(templates, row[0]) ? 5 : 0) +
          (norm(row[0]).startsWith(x) ? 3 : 0);
    const found = x
      ? list
          .filter((row) => row.some((v) => norm(v).includes(x)))
          .sort((a, b) => score(b) - score(a))
          .slice(0, 5)
      : [];
    box.innerHTML = found
      .map(
        ([s], i) =>
          '<button type="button" class="line" data-idx="' +
          i +
          '">' +
          esc(s) +
          (s === "Mitsubishi Outlander III" ? "<small>2012–2015</small>" : "") +
          "</button>",
      )
      .join("");
    box.onclick = (e) => {
      let i = e.target.closest("button")?.dataset.idx;
      if (i === undefined) return;
      q.value = found[i][0];
      box.innerHTML = "";
      onpick(q.value);
    };
  };
}
