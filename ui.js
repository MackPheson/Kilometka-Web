"use strict";
Object.assign(icons, {
  chart: "M4 20V14M11 20V7M18 20V3",
  car: "M3 17V11L6 5H18L21 11V17H3ZM3 11H21M6 14H7M17 14H18M5 18V20M19 18V20",
  tyre: "M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12M11 12H13",
  box: "M3 7 12 3 21 7 12 11 3 7V17L12 21 21 17V7M12 11V21M8 5L16 9",
  camera: "M2 7H7L9 4H15L17 7H22V20H2ZM16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13",
  close: "M5 5L19 19M19 5L5 19",
  oil: "M2 8L8 13 12 9H17L21 6 22 9 18 12 16 18H9L2 12ZM9 6H15M12 6V9",
  filter: "M2 5H22V19H2ZM6 6V18M10 6V18M14 6V18M18 6V18",
  search: "M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L22 22",
  down: "M6 9L12 15 18 9",
  clock: "M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M12 6V12L16 14",
  plusCircle: "M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M8 12H16M12 8V16",
});
const partIcon = (s) =>
  /фильтр/i.test(s)
    ? "filter"
    : /масло/i.test(s)
      ? "oil"
      : /колод|тормоз/i.test(s)
        ? "tyre"
        : "wrench";
const by = (list, k) => list.find((x) => x.id === k),
  pick = (key, carId = c.id) => g[key].filter((x) => x.car === carId);
const val = (k) => $("#" + k)?.value.trim() || "",
  number = (k) => (val(k) ? Number(val(k)) : null),
  decimal = (k) => (val(k) ? Number(val(k).replace(",", ".")) : null);
const money = (x) => (x == null ? "" : String(x / 100).replace(".", ",")),
  sum = (a) => a.reduce((s, x) => s + (x.cost || 0), 0),
  od = (x) => (x == null ? "Пробег не указан" : km(x));
const area = (t, b) => "<section><h2>" + t + "</h2>" + b + "</section>";
const select = (k, t, arr, v) =>
  "<label>" +
  t +
  '<select id="' +
  k +
  '">' +
  arr
    .map(
      (a) =>
        "<option " + (a === v ? "selected" : "") + ">" + esc(a) + "</option>",
    )
    .join("") +
  "</select></label>";
const pair = (a, b) => '<div class="pair">' + a + b + "</div>",
  inf = (s, t) =>
    "<div><small>" + esc(s) + "</small><b>" + esc(t) + "</b></div>";
const dayField = (d = dayNum(today())) =>
  input(
    "day",
    "Дата",
    ymd(d),
    'type="date" min="1900-01-01" max="' + ymd(100000) + '" required',
  );
const field = (k, t, v, cap = 100, req = false) =>
  input(k, t, v, 'maxlength="' + cap + '" ' + (req ? "required" : ""));
const amount = (v) =>
  input(
    "price",
    "Сумма, ₽",
    money(v),
    'inputmode="decimal" placeholder="По желанию"',
  );
const iconBtn = (a, i, t) => btn(a, svg(i), "square", t);
const note = (s) => "<p>" + esc(s) + "</p>";
const blank = (s, t = "") =>
  '<div class="empty"><b>' + esc(s) + "</b><small>" + esc(t) + "</small></div>";
const action = (a, t, i = "plus") => btn(a, svg(i) + esc(t), "btn outline");
const avail = (i) =>
  i.units -
  g.jobs.filter((j) => j.item === i.id).reduce((a, b) => a + b.units, 0);
const visits = () =>
  pick("visits").sort(
    (a, b) => b.day - a.day || (b.km ?? -1) - (a.km ?? -1) || b.order - a.order,
  );
const jobs = (v) => g.jobs.filter((j) => j.visit === v.id);
const stockFor = (v) => g.items.find((i) => i.purchase === v.id);
const byName = new Map(parts.map((a) => [canonical(a[0]), a.join(" ")]));
function alias(s) {
  const x = canonical(s);
  return ["акб", "аккумуляторная батарея", "аккумулятор"].includes(x)
    ? "аккумулятор"
    : x;
}
const findPlan = (name) =>
  pick("plans").find((p) => canonical(p.part) === canonical(name)) ||
  pick("plans").find((p) => alias(p.part) === alias(name));
const serviceHistory = (name) =>
  visits().flatMap((v) =>
    jobs(v)
      .filter((j) => alias(j.part) === alias(name))
      .map((j) => ({ v, j })),
  );
const art = (x) =>
  x.covered || x.image === -1
    ? "covered"
    : imageFor(
        x.name +
          (x.year && /outlander|утлендер/i.test(x.name) ? " " + x.year : ""),
        x.image === 0,
      );
const mini = (x) => '<img alt="" class="mini" src="' + art(x) + '.png">';
const switcher = () =>
  btn(
    "garage",
    mini(c) + '<b class="grow">' + esc(c.name) + "</b>" + svg("down"),
    "row switcher",
  );
const mainTitle = (t, extra = "") =>
  '<div class="top"><h1 class="grow">' +
  esc(t) +
  "</h1>" +
  extra +
  "</div>" +
  switcher();
const pageTabs = [
  ["home", "home", "Обзор"],
  ["list", "list", "Журнал"],
  ["plus", "plus", "Добавить"],
  ["wrench", "wrench", "Сервис"],
  ["costs", "chart", "Расходы"],
];
let db,
  state,
  g,
  c,
  route,
  busy = false,
  tempFiles = {},
  draft = [],
  revoked = [],
  toastId,
  month = today().slice(0, 7),
  period = 0,
  cat = "Все",
  filter = "",
  offset = 40,
  prepared;
const clone = (x) => JSON.parse(JSON.stringify(x));
function message(s) {
  clearTimeout(toastId);
  $("#toast").textContent = s;
  toastId = setTimeout(() => ($("#toast").textContent = ""), 4700);
}
function fail(e) {
  const s =
    e?.name === "QuotaExceededError"
      ? "Мало места. Сохраните копию и освободите память."
      : /^[А-ЯЁ]/.test(e.message)
        ? e.message
        : "Не удалось выполнить действие. Проверьте данные и свободное место.";
  alert(s);
}
async function guard(fn) {
  if (busy) return;
  busy = true;
  try {
    await fn();
  } catch (e) {
    fail(e);
  } finally {
    busy = false;
  }
}
function dbOpen() {
  return new Promise((ok, no) => {
    const a = indexedDB.open("kilometka-web-2", 1);
    a.onupgradeneeded = () => a.result.createObjectStore("garage");
    a.onsuccess = () => ok(a.result);
    a.onerror = () => no(a.error);
  });
}
function readState(key = "main") {
  return new Promise((ok, no) => {
    const a = db.transaction("garage").objectStore("garage").get(key);
    a.onsuccess = () => ok(a.result);
    a.onerror = () => no(a.error);
  });
}
function load(s) {
  state = s;
  g = check(s.g);
  c =
    g.cars.find((x) => x.id === s.active && !x.archived) ||
    g.cars.find((x) => !x.archived);
}
async function save(
  next,
  to = "home",
  active = c?.id,
  media = state.photos,
  mode = "change",
) {
  check(next);
  const photos = {};
  let size = 0;
  for (const k of allPhotos(next)) {
    const b = media[k];
    requireOk(b && b.size, "Фото недоступно. Запись не изменена.");
    photos[k] = b;
    size += b.size;
  }
  const jsonSize = enc(JSON.stringify(next)).length;
  requireOk(
    jsonSize < 16 * MB - 128 &&
      size + jsonSize + Object.keys(photos).length * 300 < MAX - 256,
    "Достигнут лимит копии 100 МБ. Удалите лишние фотографии.",
  );
  const updated = {
    g: next,
    active,
    photos,
    rev: id(),
    saved:
      mode === "backup" ? today() : mode === "restore" ? null : state.saved,
    dirty: mode === "backup" ? false : mode === "select" ? state.dirty : true,
  };
  await new Promise((ok, no) => {
    const tx = db.transaction("garage", "readwrite"),
      os = tx.objectStore("garage"),
      r = os.get("main");
    let conflict = false;
    tx.oncomplete = ok;
    tx.onabort = () =>
      no(
        conflict
          ? Error(
              "Журнал изменён в другой вкладке. Откройте приложение заново.",
            )
          : tx.error || Error("Не удалось записать данные."),
      );
    r.onsuccess = () => {
      if ((r.result?.rev || null) !== state.rev) {
        conflict = true;
        tx.abort();
        return;
      }
      if (mode === "restore" && g.cars.length) os.put(state, "undo");
      os.put(updated, "main");
    };
  });
  load(updated);
  render(to);
}
const urlFor = (b) => {
  const s = URL.createObjectURL(b);
  revoked.push(s);
  return s;
};
const current = (x) => x === c?.id;
function render(a = "home") {
  if (!c && !["newcar", "import", "garage", "about", "backup"].includes(a))
    a = g.cars.length ? "garage" : "newcar";
  clearTimeout(toastId);
  $("#toast").textContent = "";
  route = a;
  const [k, v] = a.split(":");
  window.scrollTo(0, 0);
  for (const u of revoked) URL.revokeObjectURL(u);
  revoked = [];
  draft = [];
  tempFiles = {};
  prepared = null;
  nav.innerHTML =
    c && pageTabs.some((t) => t[0] === k)
      ? pageTabs
          .map(([r, i, t]) =>
            btn(
              r,
              svg(i) + (r === "plus" ? "" : t),
              r === "plus" ? "plus" : r === k ? "on" : "",
              t,
            ),
          )
          .join("")
      : "";
  main.onsubmit = null;
  main.oninput = null;
  const pages = {
    home,
    garage,
    newcar: () => carForm(false),
    car: () => carForm(true),
    list: journal,
    wrench: service,
    plus,
    more,
    about,
    costs,
    backup,
    tyres,
    tire: tireForm,
    fit,
    stock,
    record: editVisit,
    work: () => record("Обслуживание"),
    fuel: () => record("Заправка"),
    buy: () => record("Покупка"),
    expense: () => record("Расход"),
    odo: () => record("Пробег"),
    install: (k) => record("Обслуживание", null, by(g.items, k)),
    history: partHistory,
    interval,
    again: (k) => record("Обслуживание", null, null, by(g.plans, k)),
    import: backup,
  };
  pages[k](v);
}
function submit(fn) {
  main.onsubmit = (e) => {
    e.preventDefault();
    guard(fn);
  };
}
function carForm(edit) {
  const x = edit ? c : carBase("", null);
  main.innerHTML =
    (!g.cars.length
      ? '<div class="top"><img class="logo" src="icon.png"><b class="grow">Километка</b><small>Web · 0.2.1</small></div>'
      : "") +
    heading(
      edit ? "Мой автомобиль" : "Добавить автомобиль",
      g.cars.length ? "garage" : "",
    ) +
    '<div id="preview"></div>' +
    form(
      input(
        "title",
        "Марка и модель",
        x.name,
        'placeholder="Начните вводить название" maxlength="100" required',
      ) +
        '<div id="opts"></div><div id="gift">' +
        select(
          "art",
          "Оформление",
          ["Белый с чёрной пантерой", "Синий без фона"],
          x.image === 0 ? "Белый с чёрной пантерой" : "Синий без фона",
        ) +
        "</div>" +
        num("odo", "Текущий пробег, км", x.km ?? "") +
        "<details><summary>Добавить подробности</summary>" +
        input(
          "year",
          "Год выпуска",
          x.year,
          'type="number" inputmode="numeric" min="1886" max="2200"',
        ) +
        pair(
          field("engine", "Двигатель", x.engine, 32),
          field("gearbox", "Коробка", x.gearbox, 32),
        ) +
        "</details>",
      edit ? "Сохранить" : "Добавить в гараж",
    ) +
    (!g.cars.length
      ? action("import", "Восстановить из копии", "copy") +
        note(
          "Данные хранятся на устройстве. На iPhone сначала добавьте приложение на экран «Домой» и откройте с иконки.",
        ) +
        btn("about", "Об авторе", "a")
      : "") +
    (edit ? btn("archive:" + x.id, "В архив", "quiet") : "");
  const pic = () => {
    const name = val("title") + (val("year") ? " " + val("year") : "");
    $("#gift").hidden = !isOutlander3(name);
    $("#preview").innerHTML = hero(name, $("#art").selectedIndex === 0);
  };
  suggest(models, pic);
  main.oninput = pic;
  pic();
  submit(async () => {
    const next = clone(g),
      y = edit ? by(next.cars, x.id) : x;
    const name = val("title");
    if (!$("#gift").hidden) y.image = $("#art").selectedIndex;
    else if (name !== x.name) y.image = 0;
    Object.assign(y, {
      name,
      km: number("odo"),
      engine: val("engine") || null,
      gearbox: val("gearbox") || null,
      year: number("year"),
      covered: false,
    });
    if (!edit) next.cars.push(y);
    requireOk(
      y.km === null || y.km >= (pick("fittings", y.id).at(-1)?.km || 0),
      "Пробег меньше, чем при последней смене шин.",
    );
    await save(next, "home", y.id);
  });
}
function garage() {
  main.innerHTML =
    heading("Мой гараж", c ? "home" : "") +
    g.cars
      .filter((x) => !x.archived)
      .map((x) =>
        btn(
          "select:" + x.id,
          '<div class="row"><b class="grow">' +
            esc(x.name) +
            "</b>" +
            (current(x.id) ? '<span class="a">✓</span>' : "") +
            "</div><small>" +
            [x.year, od(x.km)].filter(Boolean).join(" · ") +
            '</small><img alt="" src="' +
            art(x) +
            '.png">',
          "vehicle " + (current(x.id) ? "chosen" : ""),
        ),
      )
      .join("") +
    action("newcar", "Добавить автомобиль") +
    (c ? line("car", "edit", "Изменить автомобиль", c.name) : "") +
    (g.cars.some((x) => x.archived)
      ? area(
          "Архив",
          g.cars
            .filter((x) => x.archived)
            .map(
              (x) =>
                line("restorecar:" + x.id, "car", x.name, "Вернуть в гараж") +
                btn("deletecar:" + x.id, "Удалить навсегда", "bad"),
            )
            .join(""),
        )
      : "") +
    line("backup", "copy", "Резервные копии");
}
function due(p) {
  const base = serviceHistory(p.part).find(
    ({ j }) => j.action === p.action || j.action === "Замена",
  )?.v;
  const target = base?.km != null && p.distance ? base.km + p.distance : null,
    remain = c.km != null && target != null ? target - c.km : null,
    when = base && p.months ? after(ymd(base.day), p.months) : null,
    days = when ? dayNum(when) - dayNum(today()) : null;
  const rank = Math.min(
    remain == null ? Infinity : remain / 1000,
    days == null ? Infinity : days / 14,
  );
  const status =
    [
      remain === null
        ? ""
        : remain < 0
          ? "Перепробег " + km(-remain)
          : remain === 0
            ? "Пора сейчас"
            : "Через " + km(remain),
      days === null
        ? ""
        : days < 0
          ? "Просрочено на " + -days + " дн."
          : days === 0
            ? "Сегодня"
            : days + " дн.",
    ]
      .filter(Boolean)
      .join(" · ") || "Нет показания";
  const progress = Math.max(
    remain == null ? 0 : 1 - remain / p.distance,
    days == null ? 0 : 1 - days / (dayNum(when) - base.day),
  );
  const brief = status.includes(" · ")
    ? status.split(" · ")[remain / 1000 <= days / 14 ? 0 : 1]
    : status;
  return {
    p,
    target,
    when,
    rank,
    status,
    brief,
    progress,
    cls: rank <= 0 ? "bad" : rank <= 1 ? "warn" : "a",
  };
}
function dueRows(full) {
  const rows = pick("plans")
    .map(due)
    .sort((a, b) => a.rank - b.rank);
  return rows.length
    ? rows
        .slice(0, full ? undefined : 2)
        .map(({ p, rank, target, when, status, brief, progress, cls }) =>
          btn(
            "history:" + p.id,
            svg(partIcon(p.part)) +
              '<div class="grow"><b>' +
              esc(p.part) +
              "</b>" +
              (full
                ? '<strong class="' +
                  cls +
                  '">' +
                  status +
                  '</strong><div class="track"><div class="' +
                  cls +
                  '" style="width:' +
                  Math.min(100, Math.max(0, progress * 100)) +
                  '%"></div></div><small>' +
                  [
                    p.action,
                    target == null ? "" : km(target),
                    when ? date(when) : "",
                  ]
                    .filter(Boolean)
                    .join(" · ") +
                  "</small>"
                : "") +
              "</div>" +
              (full
                ? svg("go")
                : '<span class="right ' + cls + '">' + brief + "</span>"),
            full ? "line card" : "line",
          ),
        )
        .join("")
    : line(
        "work",
        "plusCircle",
        "Добавить первую работу",
        "Укажите пробег и интервал",
      );
}
const reminder = () =>
  state.dirty &&
  g.visits.length &&
  (!state.saved || dayNum(today()) - dayNum(state.saved) >= 7)
    ? line(
        "backup",
        "copy",
        state.saved ? "Обновите резервную копию" : "Сохраните первую копию",
        "Храните файл отдельно от приложения",
      )
    : "";
function home() {
  const list = visits().filter((v) =>
      ymd(v.day).startsWith(today().slice(0, 7)),
    ),
    fuel = list
      .filter((x) => x.kind === "Заправка")
      .reduce(
        (s, x) =>
          s +
          (Number(x.title.match(/^([\d.,]+) л/)?.[1]?.replace(",", ".")) || 0),
        0,
      );
  main.innerHTML =
    '<div class="top">' +
    btn(
      "garage",
      '<h1 class="' +
        (c.name.length > 20 ? "longName" : "") +
        '">' +
        esc(c.name) +
        "</h1>" +
        svg("down"),
      "row grow left",
    ) +
    iconBtn("more", "more", "Меню") +
    "</div><small>" +
    esc(
      [c.year, c.engine, c.gearbox].filter(Boolean).join(" · ") ||
        "Мой автомобиль",
    ) +
    '</small><div class="hero"><img src="' +
    art(c) +
    '.png" alt=""></div>' +
    btn(
      "odo",
      '<small>Пробег</small><span class="stat">' +
        od(c.km) +
        "</span> " +
        svg("edit"),
      "left mileage",
    ) +
    btn(
      "costs",
      inf(new Date().toLocaleString("ru", { month: "long" }), cash(sum(list))) +
        inf("Заправлено", n(+fuel.toFixed(2)) + " л"),
      "panel pair wide",
    ) +
    '<div class="row sub"><h2 class="grow">Ближайшие работы</h2>' +
    btn("wrench", "Все", "a") +
    "</div>" +
    dueRows(false) +
    btn("fuel", svg("fuel") + "Заправка", "btn") +
    reminder();
}
function service() {
  main.innerHTML =
    mainTitle("Сервис", iconBtn("more", "more", "Меню")) +
    btn(
      "odo",
      "<small>Пробег</small><b>" + od(c.km) + "</b> " + svg("edit"),
      "line card",
    ) +
    pair(action("tyres", "Шины", "tyre"), action("stock", "Запчасти", "box")) +
    area("По плану", dueRows(true)) +
    action("work", "Добавить работу");
}
const intervalFields = (p) =>
  '<div id="intervals">' +
  pair(
    num("dist", "Интервал, км", p?.distance ?? ""),
    num("months", "Месяцы", p?.months ?? "", 600),
  ) +
  '<small id="hint">Оставьте оба поля пустыми для учёта без напоминаний.</small></div>';
function partHistory(k) {
  const p = by(g.plans, k),
    log = serviceHistory(p.part);
  main.innerHTML =
    heading(p.part, "wrench") +
    switcher() +
    dueRowsFor(p) +
    line(
      "interval:" + p.id,
      "edit",
      "Изменить интервал",
      [p.distance ? km(p.distance) : "", p.months ? p.months + " мес." : ""]
        .filter(Boolean)
        .join(" · "),
    ) +
    action("again:" + p.id, "Записать работу") +
    area(
      "История",
      log
        .map(({ v, j }) =>
          line(
            "record:" + v.id,
            "wrench",
            j.action + " · " + date(ymd(v.day)),
            [od(v.km), j.result].filter(Boolean).join(" · "),
          ),
        )
        .join("") || blank("Пока нет записей"),
    );
}
function dueRowsFor(p) {
  const d = due(p);
  return (
    '<div class="panel"><small>' +
    p.action +
    '</small><b class="' +
    d.cls +
    '">' +
    d.status +
    "</b></div>"
  );
}
function interval(k) {
  const p = by(g.plans, k);
  main.innerHTML =
    heading("Интервал", "history:" + k) +
    form(
      "<h2>" +
        esc(p.part) +
        "</h2>" +
        select("type", "Действие", kinds.slice(0, 2), p.action) +
        intervalFields(p),
    ) +
    btn("noplan:" + k, "Отключить напоминание", "bad");
  submit(() => {
    const next = clone(g);
    Object.assign(by(next.plans, k), {
      distance: number("dist"),
      months: number("months"),
      action: val("type"),
    });
    return save(next, "history:" + k);
  });
}
function photoBlock(v) {
  draft = v ? refs(v) : [];
  return (
    '<div id="thumbs"></div><label class="a row attach">' +
    svg("camera") +
    'Добавить фото или чек<input id="images" type="file" accept="image/*" multiple hidden></label>'
  );
}
function thumbnails() {
  $("#thumbs").innerHTML = draft
    .map(
      (k, i) =>
        "<div>" +
        btn(
          "photo:" + k,
          '<img alt="Открыть фото" src="' +
            urlFor(tempFiles[k] || state.photos[k]) +
            '">',
        ) +
        iconBtn("removephoto:" + i, "close", "Убрать фото") +
        "</div>",
    )
    .join("");
}
async function addPhotos(files) {
  const fresh = {};
  for (const f of files) {
    requireOk(f.size <= 35 * MB, "Фотография больше 35 МБ.");
    const im = await loadImage(f),
      s = Math.min(1, 1600 / Math.max(im.naturalHeight, im.naturalWidth)),
      canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(im.naturalWidth * s));
    canvas.height = Math.max(1, Math.round(im.naturalHeight * s));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(im, 0, 0, canvas.width, canvas.height);
    const b = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.84));
    requireOk(b && b.size <= 5 * MB, "Не удалось подготовить фотографию.");
    const k = await hash(await b.arrayBuffer());
    if (!draft.includes(k)) fresh[k] = b;
    requireOk(
      draft.length + Object.keys(fresh).length <= 6,
      "К одной записи можно прикрепить до шести фотографий.",
    );
  }
  Object.assign(tempFiles, fresh);
  draft.push(...Object.keys(fresh));
  thumbnails();
}
function record(kind, prev = null, stock = null, repeat = null) {
  const work = kind === "Обслуживание",
    buy = kind === "Покупка",
    fuel = kind === "Заправка",
    odo = kind === "Пробег",
    cost = kind === "Расход";
  const lines = prev ? jobs(prev) : [],
    one = lines[0],
    multi = lines.length > 1,
    oldItem = prev ? stockFor(prev) : null,
    linked = stock || by(g.items, one?.item);
  const name = one?.part || repeat?.part || linked?.part || oldItem?.part || "",
    p = findPlan(name),
    lit = prev?.title.match(
      /^([\d.,]+) л(?: · (.*?))? · (неполный бак|полный бак)$/,
    ),
    volume = prev?.title.match(/^([\d.,]+) л/)?.[1] || "";
  const label = prev
    ? "Изменить запись"
    : odo
      ? "Обновить пробег"
      : work
        ? "Новая работа"
        : buy
          ? "Купить запчасть"
          : kind;
  let startedWith = name;
  const kmField = num(
    "odo",
    odo ? "Новый пробег, км" : "Пробег, км",
    prev ? (prev.km ?? "") : (c.km ?? ""),
    9999999,
    odo ? "required" : "",
  );
  const titleField =
    work || buy
      ? input(
          "title",
          buy ? "Запчасть" : "Деталь или работа",
          name,
          'maxlength="100" required placeholder="Начните вводить название" ' +
            (linked ? "readonly" : ""),
        ) + '<div id="opts"></div>'
      : "";
  let specific = "";
  if (work && !multi)
    specific =
      titleField +
      (linked
        ? "<p>Со склада · " +
          esc(linked.part) +
          "</p>" +
          num(
            "units",
            "Установить, шт.",
            one?.units || 1,
            avail(linked) + (one?.units || 0),
            "required",
          )
        : "") +
      select(
        "type",
        "Действие",
        linked ? ["Замена"] : kinds.slice(0, 3),
        one?.action || repeat?.action || p?.action || "Замена",
      ) +
      field("result", "Результат / комментарий", one?.result, 500) +
      intervalFields(p);
  if (multi)
    specific =
      blank(
        "Работы одного визита",
        lines
          .map(
            (j) =>
              j.action + " · " + j.part + (j.result ? " — " + j.result : ""),
          )
          .join(" / "),
      ) + note("Состав этого визита можно изменить в Android.");
  if (buy)
    specific =
      titleField +
      pair(
        num("units", "Количество", oldItem?.units || 1, 99999, "required"),
        field("code", "Артикул", oldItem?.code),
      ) +
      input(
        "link",
        "Ссылка на товар",
        oldItem?.link,
        'maxlength="1000" type="url" placeholder="https://"',
      );
  if (fuel)
    specific =
      pair(
        input(
          "volume",
          "Литры",
          volume,
          'inputmode="decimal" ' + (!prev ? "required" : ""),
        ),
        input("rate", "Цена, ₽/л", "", 'inputmode="decimal"'),
      ) +
      field("grade", "Топливо", lit?.[2] || (!prev ? "АИ-95" : ""), 40) +
      '<label class="row check">Полный бак<input id="full" type="checkbox" ' +
      (lit?.[3] === "полный бак" ? "checked" : "") +
      "></label>" +
      (prev ? note(prev.title) : "");
  if (cost) specific = field("title", "Название", prev?.title, 100, true);
  main.innerHTML =
    heading(
      label,
      prev
        ? "list"
        : stock || buy
          ? "stock"
          : repeat
            ? "history:" + repeat.id
            : "home",
    ) +
    switcher() +
    form(
      specific +
        pair(dayField(prev?.day), kmField) +
        (odo
          ? note(
              "Если пробег уменьшился, проверьте показание в карточке автомобиля.",
            )
          : (work && !prev && !linked
              ? "<details><summary>Добавить подробности</summary>"
              : "") +
            amount(prev?.cost) +
            field("note", "Заметка", prev?.note, 2000) +
            (work && !prev && !linked ? "</details>" : "") +
            photoBlock(prev)),
    ) +
    (prev ? btn("delete:" + prev.id, "Удалить запись", "quiet bad") : "");
  if (work && !multi) {
    const update = () => {
      const t = val("type");
      $("#intervals").hidden = t === "Разовая работа";
      $("#result").parentNode.hidden = t !== "Осмотр" && !one?.result;
      const plan = findPlan(val("title")),
        base = templates[val("title")];
      $("#hint").textContent = plan
        ? plan.action === "Осмотр" && t === "Замена"
          ? "После замены напомним об осмотре. Действие можно изменить в плане ТО."
          : "Ваш интервал. Изменения обновят план ТО."
        : base
          ? "Ориентировочный интервал. Сверьте с регламентом автомобиля."
          : "По желанию. Пустые поля отключают напоминание.";
      if (plan && t === "Осмотр" && plan.action === "Замена") {
        $("#intervals").hidden = true;
      }
    };
    const choose = (t) => {
      const plan = findPlan(t),
        [act, d, m] = Object.hasOwn(templates, t)
          ? templates[t]
          : ["Замена", "", ""];
      $("#type").value = linked ? "Замена" : plan?.action || act;
      $("#dist").value = plan ? (plan.distance ?? "") : d;
      $("#months").value = plan ? (plan.months ?? "") : m;
      startedWith = t;
      update();
    };
    if (!prev && name) choose(name);
    else update();
    if (!linked) {
      suggest(parts, choose);
      $("#title").addEventListener("input", () => {
        if (startedWith !== val("title")) choose(val("title"));
      });
    }
    $("#type").onchange = update;
  } else if (buy) suggest(parts, () => {});
  let fuelModified = false;
  if (fuel) {
    const total = $("#price");
    let manual = !!total.value, calculated = false;
    total.oninput = () => {
      manual = !!val("price");
      calculated = false;
    };
    for (const i of ["volume", "rate", "grade", "full"])
      $("#" + i).oninput = () => {
        fuelModified = true;
        if (!["rate", "volume"].includes(i) || manual) return;
        if (decimal("rate") > 0 && decimal("volume") > 0) {
          total.value = (decimal("rate") * decimal("volume")).toFixed(2);
          calculated = true;
        } else if (calculated) {
          total.value = "";
          calculated = false;
        }
      };
  }
  if (!odo) {
    thumbnails();
    $("#images").onchange = (e) => {
      const files = [...e.target.files];
      e.target.value = "";
      guard(() => addPhotos(files));
    };
  }
  submit(async () => {
    const nG = clone(g),
      car = by(nG.cars, c.id),
      reading = number("odo"),
      v = prev ? by(nG.visits, prev.id) : newVisit(c.id, kind, reading);
    if (odo && !prev)
      requireOk(
        reading >= (c.km || 0),
        "Для исправления показания откройте «Мой гараж» → «Изменить автомобиль».",
      );
    if (!prev) {
      v.order = nG.visits.reduce((m, x) => Math.max(m, x.order), 0) + 1;
      nG.visits.push(v);
    }
    v.day = dayNum(val("day"));
    v.km = reading;
    if (reading !== null && (!prev || prev.km !== reading))
      car.km = Math.max(car.km ?? 0, reading);
    if (!odo) {
      requireOk(
        !val("price") || /^\d+([.,]\d{1,2})?$/.test(val("price")),
        "Введите сумму с точностью до копеек.",
      );
      v.cost = val("price") ? Math.round(decimal("price") * 100) : null;
      v.note = val("note");
      v.photoIds = draft.join(",") || null;
    }
    if (fuel && (!prev || fuelModified)) {
      requireOk(
        decimal("volume") > 0 &&
          decimal("volume") <= 5000 &&
          (!val("rate") || decimal("rate") > 0),
        "Проверьте объём и цену.",
      );
      v.title = [
        val("volume") + " л",
        val("grade"),
        $("#full").checked ? "полный бак" : "неполный бак",
      ]
        .filter(Boolean)
        .join(" · ");
    }
    if (cost) {
      v.title = val("title");
      requireOk(v.cost != null, "Укажите сумму расхода.");
    }
    if (buy) {
      const i = oldItem
        ? by(nG.items, oldItem.id)
        : { id: id(), purchase: v.id, supply: false };
      Object.assign(i, {
        part: val("title"),
        units: number("units"),
        code: val("code"),
        link: val("link"),
      });
      if (!oldItem) nG.items.push(i);
      if (!oldItem || oldItem.part !== i.part) v.title = i.part;
      car.stock = true;
    }
    if (work && !multi) {
      const name = val("title"),
        act = val("type"),
        j = one ? by(nG.jobs, one.id) : newJob(v.id, name, act);
      Object.assign(j, {
        part: name,
        action: act,
        result: val("result"),
        item: linked?.id || null,
        units: linked ? number("units") : one?.units || 1,
      });
      if (!one) nG.jobs.push(j);
      if (!$("#intervals").hidden) {
        const old = findPlan(name),
          distance = number("dist"),
          months = number("months");
        if (
          old &&
          !distance &&
          !months &&
          !confirm("Отключить напоминание для «" + old.part + "»?")
        )
          return;
        if (distance || months) {
          const plan = old
            ? by(nG.plans, old.id)
            : { id: id(), car: c.id, part: name };
          Object.assign(plan, {
            distance,
            months,
            action: old?.action ?? act,
          });
          if (!old) nG.plans.push(plan);
        } else if (old) nG.plans = nG.plans.filter((p) => p.id !== old.id);
      }
    }
    await save(nG, prev ? "list" : linked || buy ? "stock" : "home", c.id, {
      ...state.photos,
      ...tempFiles,
    });
  });
}
function editVisit(k) {
  const v = by(g.visits, k);
  if (v.kind === "Моточасы") {
    main.innerHTML = heading("Моточасы", "list") + note(v.title) + note(v.note);
    return;
  }
  record(v.kind, v);
}
const labelVisit = (v) =>
  jobs(v)
    .map((j) => j.part)
    .join(" · ") ||
  stockFor(v)?.part ||
  (v.kind === "Заправка" ? v.title.replace(/ · (не)?полный бак$/, "") : "") ||
  v.title ||
  v.kind;
const visitLine = (v) =>
  line(
    "record:" + v.id,
    { Заправка: "fuel", Пробег: "km", Расход: "chart", Покупка: "box" }[
      v.kind
    ] || "wrench",
    labelVisit(v),
    [
      date(ymd(v.day)).slice(0, 5),
      v.km == null ? "" : km(v.km),
      v.kind === "Покупка"
        ? "Покупка"
        : jobs(v)
            .map((j) => j.action)
            .join(", "),
      v.photoIds ? "Фото" : "",
    ]
      .filter(Boolean)
      .join(" · "),
    v.cost == null ? svg("go") : "<strong>" + cash(v.cost) + "</strong>",
  );
function segments(arr, sel, a) {
  return (
    '<div class="seg">' +
    arr.map((t, i) => btn(a + ":" + i, t, i === sel ? "active" : "")).join("") +
    "</div>"
  );
}
const cats = ["Все", "Заправки", "Сервис", "Прочее"];
function journal() {
  main.innerHTML =
    mainTitle("Журнал", iconBtn("more", "more", "Меню")) +
    segments(cats, cats.indexOf(cat), "cat") +
    '<div class="search">' +
    svg("search") +
    '<input id="query" placeholder="Работа, артикул, заметка" value="' +
    esc(filter) +
    '" aria-label="Поиск по журналу"></div><div id="results"></div>';
  $("#query").oninput = (e) => {
    filter = e.target.value;
    offset = 40;
    results();
  };
  results();
}
function results() {
  const q = norm(filter);
  const list = visits().filter((v) => {
    const group = v.kind === "Заправка" ? 1 : v.kind === "Обслуживание" ? 2 : 3;
    if (cat !== "Все" && cats[group] !== cat) return false;
    const i = stockFor(v);
    return (
      !q ||
      norm(
        [
          v.title,
          v.kind,
          v.note,
          i?.part,
          i?.code,
          ...jobs(v).flatMap((j) => [
            j.part,
            j.action,
            j.result,
            byName.get(alias(j.part)),
            alias(j.part) === "аккумулятор" ? "акб аккумулятор" : "",
          ]),
        ].join(" "),
      ).includes(q)
    );
  });
  let s = "",
    last = "";
  for (const v of list.slice(0, offset)) {
    const m = ymd(v.day).slice(0, 7);
    if (m !== last) {
      s += "<h2>" + monthLabel(m) + "</h2>";
      last = m;
    }
    s += visitLine(v);
  }
  $("#results").innerHTML =
    (s ||
      blank(
        q ? "Ничего не найдено" : "Здесь появятся записи",
        "Измените фильтр или добавьте запись",
      )) + (list.length > offset ? action("next", "Показать ещё", "down") : "");
}
const monthLabel = (m) =>
  new Date(m + "-01T12:00:00")
    .toLocaleString("ru-RU", { year: "numeric", month: "long" })
    .replace(/ г\.$/, "");
function costs() {
  const list = visits().filter(
    (v) =>
      v.cost != null &&
      (period === 2 ||
        ymd(v.day).startsWith(period ? month.slice(0, 4) : month)),
  );
  const groups = ["Топливо", "Обслуживание", "Запчасти", "Прочее"],
    colors = ["#5cefc8", "#cfb7ff", "#ffd06a", "#74bcff"];
  const a = groups.map((_, i) =>
      sum(
        list.filter(
          (v) =>
            (({ Заправка: 0, Обслуживание: 1, Покупка: 2 })[v.kind] ?? 3) === i,
        ),
      ),
    ),
    total = sum(list);
  let start = 0;
  const grad = a
    .map((v, i) => {
      const prev = start;
      start += (v * 100) / (total || 1);
      return colors[i] + " " + prev + "% " + start + "%";
    })
    .join(",");
  main.innerHTML =
    mainTitle("Расходы", iconBtn("more", "more", "Меню")) +
    segments(["Месяц", "Год", "Всё время"], period, "period") +
    (period < 2
      ? '<div class="top">' +
        iconBtn("prev", "back", "Раньше") +
        "<b>" +
        esc(period ? month.slice(0, 4) : monthLabel(month)) +
        "</b>" +
        iconBtn("forward", "go", "Позже") +
        "</div>"
      : "") +
    '<div class="ring" style="background:' +
    (total ? "conic-gradient(" + grad + ")" : "#252c37") +
    '"><div><small>Всего</small><b>' +
    cash(total) +
    "</b></div></div>" +
    a
      .map(
        (v, i) =>
          '<div class="line"><i style="background:' +
          colors[i] +
          '"></i><span class="grow">' +
          groups[i] +
          "</span><b>" +
          cash(v) +
          "</b></div>",
      )
      .join("") +
    action("expense", "Добавить расход") +
    area(
      "Последние расходы",
      list.slice(0, 8).map(visitLine).join("") || blank("Расходов пока нет"),
    );
}
function stock() {
  const rows = g.items.filter((i) => by(g.visits, i.purchase).car === c.id);
  const group = (left) =>
    rows
      .filter((i) => avail(i) > 0 === left)
      .map((i) => {
        const v = by(g.visits, i.purchase),
          count = avail(i);
        return (
          '<div class="card">' +
          line(
            "record:" + v.id,
            "box",
            i.part,
            [
              i.code,
              count + " из " + i.units + " шт.",
              v.cost != null ? cash(v.cost) : "",
              v.photoIds ? "Фото" : "",
            ]
              .filter(Boolean)
              .join(" · "),
            svg("edit"),
          ) +
          (i.link
            ? '<a rel="noopener noreferrer" target="_blank" href="' +
              esc(i.link) +
              '">Открыть товар ↗</a>'
            : "") +
          (count
            ? btn(
                "install:" + i.id,
                svg("wrench") + "Записать установку",
                "btn outline",
              )
            : "") +
          g.jobs
            .filter((j) => j.item === i.id)
            .map((j) =>
              line(
                "record:" + j.visit,
                "wrench",
                "Установлено · " + j.units + " шт.",
                date(ymd(by(g.visits, j.visit).day)),
              ),
            )
            .join("") +
          "</div>"
        );
      })
      .join("");
  const done = group(false);
  main.innerHTML =
    heading("Запчасти", "wrench") +
    switcher() +
    area(
      "В наличии",
      group(true) ||
        blank(
          "На складе пока пусто",
          "Добавьте купленные запчасти. При установке укажите только стоимость работы.",
        ),
    ) +
    btn("buy", svg("plus") + "Добавить запчасть", "btn") +
    (done ? area("Установлено", done) : "");
}
function tyres() {
  const changes = pick("fittings"),
    cur = changes.at(-1)?.tyre;
  const rows = pick("tyres")
    .sort((a, b) => Number(b.id === cur) - Number(a.id === cur))
    .map((t) => {
      const dist = changes.reduce(
        (s, f, i) =>
          s +
          (f.tyre === t.id
            ? Math.max(0, (changes[i + 1]?.km ?? c.km ?? f.km) - f.km)
            : 0),
        t.initial,
      );
      return (
        '<div class="card">' +
        line(
          "tire:" + t.id,
          "tyre",
          t.label || t.season,
          [t.label ? t.season : "", t.dimension, t.tread ? t.tread + " мм" : ""]
            .filter(Boolean)
            .join(" · "),
          svg("edit"),
        ) +
        '<div class="row"><span class="grow ' +
        (cur === t.id ? "a" : "") +
        '">' +
        (cur === t.id ? "На машине" : "На хранении") +
        "</span><b>" +
        km(dist) +
        "</b></div>" +
        (cur !== t.id
          ? action("fit:" + t.id, "Установить", "tyre")
          : btn("fit", "Снять комплект", "a")) +
        "</div>"
      );
    })
    .join("");
  main.innerHTML =
    heading("Шины", "wrench") +
    switcher() +
    (rows ||
      blank(
        "Добавьте первый комплект",
        "Пробег шин считается с момента установки.",
      )) +
    action("tire", "Добавить комплект") +
    (changes.length
      ? area(
          "История установок",
          [...changes]
            .reverse()
            .map((f) => {
              const t = by(g.tyres, f.tyre);
              return (
                '<div class="line"><div class="grow">' +
                esc(t ? t.label || t.season : "Снятие") +
                "<small>" +
                date(ymd(f.day)) +
                "</small></div><b>" +
                km(f.km) +
                "</b></div>"
              );
            })
            .join("") + btn("undoFit", "Отменить последнее действие", "bad"),
        )
      : "");
}
function tireForm(k) {
  const t = by(g.tyres, k) || { id: id(), car: c.id, initial: 0 };
  main.innerHTML =
    heading("Комплект шин", "tyres") +
    form(
      select("season", "Сезон", seasons, t.season) +
        field("label", "Название", t.label, 50) +
        pair(
          field("dimension", "Размер", t.dimension, 40),
          input(
            "tread",
            "Протектор, мм",
            t.tread,
            'inputmode="decimal" maxlength="5"',
          ),
        ) +
        input(
          "initial",
          "Пробег до начала учёта, км",
          t.initial,
          'type="number" inputmode="numeric" min="0" max="9999999"',
        ),
    ) +
    (k && !g.fittings.some((f) => f.tyre === k)
      ? btn("delTire:" + k, "Удалить комплект", "bad")
      : "");
  submit(() => {
    const next = clone(g);
    next.tyres = next.tyres.filter((x) => x.id !== t.id);
    next.tyres.push({
      ...t,
      season: val("season"),
      label: val("label"),
      dimension: val("dimension"),
      tread: val("tread"),
      initial: number("initial") || 0,
    });
    return save(next, "tyres");
  });
}
function fit(k) {
  const t = by(g.tyres, k);
  main.innerHTML =
    heading(t ? "Установить шины" : "Снять шины", "tyres") +
    (t
      ? note(t.label || t.season) +
        note("Предыдущий комплект будет снят автоматически.")
      : "") +
    form(
      dayField() +
        num("odo", "Пробег автомобиля, км", c.km ?? "", 9999999, "required"),
    );
  submit(() => {
    const next = clone(g),
      reading = number("odo");
    next.fittings.push({
      id: id(),
      car: c.id,
      tyre: k || null,
      km: reading,
      day: dayNum(val("day")),
    });
    by(next.cars, c.id).km = Math.max(c.km || 0, reading);
    return save(next, "tyres");
  });
}
function plus() {
  main.innerHTML =
    heading("Добавить", "home") +
    switcher() +
    line("work", "wrench", "Работа", "Замена, осмотр или разовая работа") +
    line("fuel", "fuel", "Заправка") +
    line("expense", "chart", "Расход") +
    line("odo", "km", "Пробег") +
    line("buy", "box", "Покупка запчасти") +
    line("tyres", "tyre", "Шины");
}
function more() {
  main.innerHTML =
    heading("Ещё", "home") +
    line("garage", "car", "Мой гараж", c.name) +
    line("car", "edit", "Мой автомобиль") +
    line("stock", "box", "Запчасти") +
    line("tyres", "tyre", "Шины") +
    line(
      "backup",
      "copy",
      "Резервные копии",
      state.saved
        ? "Последняя · " + date(state.saved)
        : "Сохранить или восстановить",
    ) +
    line("about", "more", "О приложении", "Километка Web · 0.2.1") +
    '<p class="by" id="offline"></p>';
  const el = $("#offline"),
    show = () =>
      (el.textContent = navigator.serviceWorker?.controller
        ? "Можно работать без интернета"
        : "Офлайн-режим ещё не готов. Откройте приложение при наличии сети.");
  show();
  navigator.serviceWorker?.ready.then(() =>
    navigator.serviceWorker.addEventListener("controllerchange", show, {
      once: true,
    }),
  );
  navigator.serviceWorker
    ?.getRegistration()
    .then((r) => r?.update().catch(() => {}));
}
function about() {
  main.innerHTML =
    heading("О приложении", c ? "more" : "newcar") +
    '<img class="logo" src="icon.png"><h2>Километка Web · 0.2.1</h2>' +
    note(
      "Я Алексей Задорожний, электроэнергетик и автор «Километки». Я выбирал функции и дизайн, проверял Android-версию на телефоне. Значительную часть работы выполнил ИИ, включая написание кода, тесты и иллюстрации автомобилей.",
    ) +
    note("Открыт к сотрудничеству в области ИИ и энергетики.") +
    '<a href="mailto:mackpheson@gmail.com">Написать разработчику</a><a href="https://cars-base.ru/">Справочник автомобилей · Cars Base</a><a href="Manrope-OFL.txt">Шрифт Manrope · OFL</a>' +
    note(
      "Тестовая версия. Журнал и фото хранятся на устройстве. После очистки данных сайта или удаления приложения записи могут исчезнуть. Сохраняйте копии в «Файлы».",
    );
}
function backup() {
  main.innerHTML =
    heading(
      "Резервные копии",
      c ? "more" : g.cars.length ? "garage" : "newcar",
    ) +
    (g.cars.length
      ? '<div class="panel"><small>Весь гараж · ' +
        g.cars.length +
        " авто</small><b>" +
        g.visits.length +
        " записей · " +
        allPhotos(g).size +
        " фото</b><small>" +
        (state.saved
          ? "Подтверждена копия от " + date(state.saved)
          : "Копия ещё не подтверждена") +
        "</small></div>" +
        btn("export", svg("copy") + "Подготовить копию", "btn") +
        '<div id="download"></div>' +
        note(
          "При изменениях раз в неделю напомним сохранить копию. Автоматической выгрузки нет. Файл содержит все ваши записи и фотографии без шифрования.",
        )
      : "") +
    area(
      "Восстановление",
      action("open", "Выбрать файл", "copy") +
        note(
          "Копия «Километки» для Android или Web. JSON до 16 МБ, ZIP с фото до 100 МБ. Восстановление заменит весь гараж.",
        ) +
        '<div id="undo"></div>',
    );
  const box = $("#undo");
  readState("undo").then((s) => {
    if (s)
      box.innerHTML =
        btn("undo", "Вернуть гараж до восстановления", "a") +
        btn("clearUndo", "Удалить страховочную копию", "quiet");
  });
}
async function prepare() {
  const el = $("#download");
  el.innerHTML = note("Подготовка файла…");
  try {
    const b = await bundle(g, state.photos),
      name =
        "Kilometka-" +
        today() +
        "-" +
        Date.now() +
        (b.type === "application/zip" ? ".zip" : ".json");
    prepared = new File([b], name, { type: b.type });
    el.innerHTML =
      '<a class="btn outline" href="' +
      urlFor(b) +
      '" download="' +
      name +
      '" id="getFile">Скачать · ' +
      n(Math.ceil(b.size / 1024)) +
      " КБ</a>" +
      (navigator.canShare?.({ files: [prepared] })
        ? btn("share", "Поделиться → Сохранить в Файлы", "btn outline")
        : "") +
      note(
        "Проверьте, что файл появился в «Файлах», затем подтвердите сохранение.",
      ) +
      btn("saved", "Файл сохранён", "a");
  } catch (e) {
    el.textContent = "";
    throw e;
  }
}
async function restore(s) {
  const x = s.g;
  if (
    confirm(
      "Машин: " +
        x.cars.length +
        " · записей: " +
        x.visits.length +
        " · фото: " +
        allPhotos(x).size +
        "\n" +
        x.cars
          .slice(0, 4)
          .map((t) => t.name)
          .join(", ") +
        "\n" +
        (g.cars.length
          ? "Заменить весь гараж? Текущие данные можно будет вернуть в разделе копий."
          : "Восстановить гараж?"),
    )
  ) {
    await save(
      x,
      "home",
      s.active ||
        x.cars.find((t) => current(t.id) && !t.archived)?.id ||
        x.cars.find((t) => !t.archived)?.id,
      s.photos,
      "restore",
    );
    filter = "";
    cat = "Все";
    message("Гараж восстановлен");
  }
}
file.onchange = () => {
  const f = file.files[0];
  file.value = "";
  if (f)
    guard(async () => {
      let x;
      try {
        x = await readBundle(f);
      } catch (e) {
        throw Error(
          /^[А-ЯЁ]/.test(e.message)
            ? e.message
            : "Файл повреждён или имеет неподдерживаемый формат. Журнал не изменён.",
        );
      }
      await restore(x);
    });
};
async function dispatch(a) {
  const [k, v] = a.split(":");
  if (k === "select") {
    cat = "Все";
    filter = "";
    month = today().slice(0, 7);
    return save(g, "home", v, state.photos, "select");
  }
  if (k === "archive" || k === "restorecar") {
    if (
      k === "archive" &&
      !confirm(
        "Убрать автомобиль в архив вместе с журналом? Его можно вернуть.",
      )
    )
      return;
    const next = clone(g);
    by(next.cars, v).archived = k === "archive";
    return save(next, "garage", v);
  }
  if (k === "deletecar") {
    const x = by(g.cars, v);
    if (
      !x.archived ||
      prompt(
        "Будут удалены автомобиль «" +
          x.name +
          "», его журнал и фото. Для удаления введите УДАЛИТЬ",
      ) !== "УДАЛИТЬ"
    )
      return;
    const next = clone(g),
      ids = new Set(pick("visits", v).map((x) => x.id));
    next.cars = next.cars.filter((x) => x.id !== v);
    for (const t of ["visits", "plans", "tyres", "fittings"])
      next[t] = next[t].filter((x) => x.car !== v);
    next.items = next.items.filter((x) => !ids.has(x.purchase));
    next.jobs = next.jobs.filter((x) => !ids.has(x.visit));
    return save(next, next.cars.length ? "garage" : "newcar");
  }
  if (k === "delete") {
    if (!confirm("Удалить запись? Текущий пробег и план ТО сохранятся."))
      return;
    const next = clone(g);
    next.visits = next.visits.filter((x) => x.id !== v);
    next.jobs = next.jobs.filter((x) => x.visit !== v);
    next.items = next.items.filter((x) => x.purchase !== v);
    return save(next, "list");
  }
  if (k === "delTire" || k === "noplan") {
    if (!confirm("Подтвердите удаление.")) return;
    const next = clone(g),
      t = k === "delTire" ? "tyres" : "plans";
    next[t] = next[t].filter((x) => x.id !== v);
    return save(next, k === "delTire" ? "tyres" : "wrench");
  }
  if (k === "undoFit") {
    if (
      !confirm(
        "Отменить последнее действие с шинами? Показание одометра останется прежним.",
      )
    )
      return;
    const next = clone(g);
    next.fittings = next.fittings.filter(
      (x) => x.id !== pick("fittings").at(-1).id,
    );
    return save(next, "tyres");
  }
  if (k === "period") {
    period = +v;
    return render("costs");
  }
  if (k === "forward" || k === "prev") {
    const m = after(
      month + "-01",
      (k === "forward" ? 1 : -1) * (period ? 12 : 1),
    );
    if (m >= "1900" && m < "2245") month = m.slice(0, 7);
    return render("costs");
  }
  if (k === "cat") {
    cat = cats[+v];
    offset = 40;
    return render("list");
  }
  if (k === "next") {
    offset += 40;
    return results();
  }
  if (k === "photo") {
    const dialog = $("#zoom");
    dialog.innerHTML =
      '<img alt="Фото записи" src="' +
      urlFor(tempFiles[v] || state.photos[v]) +
      '">' +
      iconBtn("close", "close", "Закрыть");
    dialog.showModal();
    return;
  }
  if (k === "close") return $("#zoom").close();
  if (k === "removephoto") {
    draft.splice(+v, 1);
    return thumbnails();
  }
  if (k === "open") return file.click();
  if (k === "export") return prepare();
  if (k === "share") {
    try {
      await navigator.share({ files: [prepared] });
    } catch (e) {
      if (e.name !== "AbortError") throw e;
    }
    return;
  }
  if (k === "saved") return save(g, "more", c?.id, state.photos, "backup");
  if (k === "undo") return restore(await readState("undo"));
  if (k === "clearUndo") {
    if (!confirm("Удалить локальную копию предыдущего гаража?")) return;
    await new Promise((ok, no) => {
      const tx = db.transaction("garage", "readwrite");
      tx.oncomplete = ok;
      tx.onabort = () => no(tx.error);
      tx.objectStore("garage").delete("undo");
    });
    return render("backup");
  }
  render(a);
}
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-go]")?.dataset.go;
  if (a) guard(() => dispatch(a));
});
async function start() {
  if (location.protocol === "file:" || !window.isSecureContext) {
    main.innerHTML =
      heading("Километка Web") +
      note(
        "Откройте приложение по ссылке HTTPS. Из папки на устройстве оно не работает.",
      );
    return;
  }
  if ("serviceWorker" in navigator)
    navigator.serviceWorker
      .register("./sw.js", { updateViaCache: "none" })
      .catch(() => message("Не удалось подготовить офлайн-режим."));
  db = await dbOpen();
  const s = await readState();
  load(s || { rev: null, g: empty(), photos: {}, saved: null, dirty: false });
  if (!s) {
    let old;
    try {
      old = localStorage.getItem(key);
    } catch {}
    if (old) {
      try {
        const next = check(legacy(JSON.parse(old)));
        await save(next, "home", next.cars[0].id);
        message("Данные Web 0.1 перенесены");
        return;
      } catch {
        message("Не удалось перенести старый журнал. Оригинал сохранён.");
      }
    }
  }
  render();
}
start().catch((e) => {
  main.innerHTML =
    heading("Гараж не открыт") +
    note(
      "Обновите страницу. Не очищайте данные сайта. Проверьте доступность хранилища и свободное место.",
    );
  fail(e);
});
