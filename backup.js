"use strict";
const MB = 1048576,
  MAX = 100 * MB,
  dayNum = (s) => Date.parse(s + "T00:00:00Z") / 86400000,
  ymd = (x) => new Date(x * 86400000).toISOString().slice(0, 10);
const types = ["cars", "visits", "jobs", "items", "plans", "tyres", "fittings"],
  empty = () => Object.fromEntries(types.map((k) => [k, []]));
const requireOk = (ok, msg = "Некорректная или неподдерживаемая копия.") => {
  if (!ok) throw Error(msg);
};
const canonical = (s) =>
  s.trim().replace(/\s+/g, " ").toLowerCase().replaceAll("ё", "е");
const carBase = (name, km) => ({
  id: id(),
  name,
  km,
  image: 0,
  details: false,
  expenses: true,
  fuel: true,
  stock: false,
  year: null,
  engine: null,
  gearbox: null,
  archived: false,
  covered: false,
});
const newVisit = (car, kind, km) => ({
  id: id(),
  car,
  day: dayNum(today()),
  km,
  kind,
  title: "",
  cost: null,
  note: "",
  order: 0,
  photoIds: null,
});
const newJob = (visit, part, action) => ({
  id: id(),
  visit,
  part,
  action,
  result: "",
  item: null,
  units: 1,
});
function legacy(old) {
  requireOk(valid(old));
  const g = empty(),
    c = carBase(old.name, old.km);
  if (old.panther === false) c.image = 1;
  g.cars.push(c);
  const plans = new Map();
  for (const x of old.events) {
    const v = newVisit(
      c.id,
      kinds.slice(0, 3).includes(x.kind) ? "Обслуживание" : x.kind,
      x.km,
    );
    Object.assign(v, {
      id: x.id,
      day: dayNum(x.day),
      cost: x.cost || null,
      note: x.note,
      order: g.visits.length + 1,
      title: x.kind === "Заправка" ? x.litres + " л · " + x.part : "",
    });
    g.visits.push(v);
    if (v.kind === "Обслуживание") {
      g.jobs.push(newJob(v.id, x.part, x.kind));
      if (x.kind !== "Разовая работа") {
        const k = canonical(x.part),
          last = plans.get(k);
        if (!last || last.day <= v.day)
          plans.set(k, {
            day: v.day,
            p: {
              id: id(),
              car: c.id,
              part: x.part,
              action: x.kind,
              distance: x.dist || null,
              months: x.months || null,
            },
          });
      }
    }
  }
  g.plans = [...plans.values()]
    .map((x) => x.p)
    .filter((p) => p.distance || p.months);
  return g;
}
const refs = (v) => (v.photoIds === null ? [] : v.photoIds.split(",")),
  allPhotos = (g) => new Set(g.visits.flatMap(refs));
const fields = [
  "id name km image details expenses fuel stock year engine gearbox archived covered",
  "id car day km kind title cost note order photoIds",
  "id visit part action result item units",
  "id purchase part units code link supply",
  "id car part action distance months",
  "id car season label dimension tread initial",
  "id car tyre km day",
];
const seasons = ["Зимние", "Летние", "Всесезонные"];
function check(g) {
  const txt = (x, l) => typeof x === "string" && x.length <= l,
    validKm = (x) => x === null || integer(x),
    positive = (x, l) => integer(x, l) && x > 0,
    day = (x) => Number.isInteger(x) && x >= -25567 && x <= 100000;
  requireOk(g && Object.keys(g).length === 7);
  const [cs, vs, js, stock, ps, ts] = types.map((k, i) => {
    const f = fields[i].split(" "),
      m = new Map();
    requireOk(Array.isArray(g[k]));
    for (const r of g[k]) {
      requireOk(
        r &&
          Object.keys(r).length === f.length &&
          f.every((x) => Object.hasOwn(r, x)) &&
          typeof r.id === "string" &&
          /^[a-zA-Z0-9-]{1,64}$/.test(r.id) &&
          !m.has(r.id),
      );
      m.set(r.id, r);
    }
    return m;
  });
  for (const c of cs.values())
    requireOk(
      title(c.name) &&
        validKm(c.km) &&
        integer(c.image + 1, 7) &&
        typeof c.image === "number" &&
        [c.details, c.expenses, c.stock, c.fuel, c.archived, c.covered].every(
          (x) => typeof x === "boolean",
        ) &&
        (c.year === null || (integer(c.year, 2200) && c.year >= 1886)) &&
        [c.engine, c.gearbox].every((x) => x === null || txt(x, 32)),
      "Проверьте данные автомобиля.",
    );
  const buys = new Set(),
    used = new Map(),
    lines = new Map(),
    plans = new Set(),
    last = new Map();
  for (const i of stock.values()) {
    requireOk(
      vs.get(i.purchase)?.kind === "Покупка" &&
        !buys.has(i.purchase) &&
        title(i.part) &&
        positive(i.units, 99999) &&
        txt(i.code, 100) &&
        txt(i.link, 1000) &&
        (!i.link || /^https?:\/\//.test(i.link)) &&
        typeof i.supply === "boolean",
      "Проверьте название, количество и ссылку на запчасть.",
    );
    buys.add(i.purchase);
  }
  for (const j of js.values()) {
    const v = vs.get(j.visit);
    requireOk(
      v?.kind === "Обслуживание" &&
        title(j.part) &&
        kinds.slice(0, 3).includes(j.action) &&
        txt(j.result, 500) &&
        positive(j.units, 99999),
    );
    const set = lines.get(j.visit) || new Set();
    requireOk(!set.has(canonical(j.part)), "Работа уже есть в этом визите.");
    set.add(canonical(j.part));
    lines.set(j.visit, set);
    if (j.item !== null) {
      const i = stock.get(j.item),
        b = vs.get(i?.purchase),
        count = (used.get(j.item) || 0) + j.units;
      requireOk(
        i &&
          b.car === v.car &&
          b.day <= v.day &&
          count <= i.units &&
          j.action === "Замена",
        "Проверьте дату покупки и остаток. Уже установленную деталь нельзя удалить из покупок.",
      );
      used.set(j.item, count);
    }
  }
  for (const v of vs.values()) {
    requireOk(
      cs.has(v.car) &&
        validKm(v.km) &&
        day(v.day) &&
        Number.isSafeInteger(v.order) &&
        v.order >= 0 &&
        txt(v.title, 100) &&
        txt(v.note, 2000) &&
        (v.cost === null || integer(v.cost, 99999999999)) &&
        [
          "Заправка",
          "Пробег",
          "Покупка",
          "Расход",
          "Обслуживание",
          "Моточасы",
        ].includes(v.kind),
    );
    requireOk(
      (v.kind === "Покупка") === buys.has(v.id) &&
        (v.kind === "Обслуживание") === lines.has(v.id) &&
        (v.kind !== "Пробег" || v.km !== null) &&
        (v.kind !== "Расход" || (title(v.title) && v.cost !== null)) &&
        (v.kind !== "Моточасы" ||
          (v.km === null && v.cost === null && title(v.title))),
    );
    if (v.photoIds !== null) {
      requireOk(typeof v.photoIds === "string");
      const a = refs(v);
      requireOk(
        !["Пробег", "Моточасы"].includes(v.kind) &&
          a.length <= 6 &&
          a.every((k) => /^[0-9a-f]{64}$/.test(k)) &&
          new Set(a).size === a.length,
      );
    }
  }
  for (const p of ps.values()) {
    requireOk(
      cs.has(p.car) &&
        title(p.part) &&
        kinds.slice(0, 2).includes(p.action) &&
        (p.distance || p.months) &&
        (p.distance === null || positive(p.distance, 9999999)) &&
        (p.months === null || positive(p.months, 600)),
      "Проверьте интервал.",
    );
    const k = p.car + ":" + canonical(p.part);
    requireOk(!plans.has(k));
    plans.add(k);
  }
  for (const t of ts.values())
    requireOk(
      cs.has(t.car) &&
        seasons.includes(t.season) &&
        txt(t.label, 50) &&
        txt(t.dimension, 40) &&
        integer(t.initial) &&
        txt(t.tread, 5) &&
        (!t.tread || /^\d{1,2}([.,]\d{1,2})?$/.test(t.tread)),
      "Проверьте данные шин и глубину протектора.",
    );
  for (const f of g.fittings) {
    const l = last.get(f.car);
    requireOk(
      cs.has(f.car) &&
        (f.tyre === null || ts.get(f.tyre)?.car === f.car) &&
        f.tyre !== (l?.tyre ?? null) &&
        integer(f.km) &&
        day(f.day) &&
        f.day >= (l?.day ?? -25567) &&
        f.km >= (l?.km ?? 0),
      "Дата и пробег не могут быть меньше, чем при предыдущей смене шин.",
    );
    last.set(f.car, f);
  }
  return g;
}
function decodeJson(bytes, zipped) {
  const root = JSON.parse(
    new TextDecoder("utf-8", { fatal: true }).decode(bytes),
  );
  if (!zipped && root.format === "KM-Web-1") return check(legacy(root));
  const { version: v, data: g } = root;
  requireOk(
    root.format === "kilometka" &&
      [zipped ? 2 : 1, 3, 4].includes(v) &&
      Object.keys(root).length === 3,
  );
  if (v < 4)
    for (const c of g.cars) {
      requireOk(!("archived" in c || "covered" in c));
      Object.assign(c, { archived: false, covered: true });
    }
  if (v < 3) {
    requireOk(!("tyres" in g || "fittings" in g));
    g.tyres = [];
    g.fittings = [];
    for (const c of g.cars) {
      requireOk(!("year" in c || "engine" in c || "gearbox" in c));
      Object.assign(c, { year: null, engine: null, gearbox: null });
    }
  }
  if (v === 1)
    for (const e of g.visits) {
      requireOk(!("photoIds" in e));
      e.photoIds = null;
    }
  check(g);
  requireOk(!!allPhotos(g).size === zipped);
  return g;
}
const hash = async (b) =>
  Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", b)), (v) =>
    v.toString(16).padStart(2, "0"),
  ).join("");
const crcTable = Array.from({ length: 256 }, (_, x) => {
  for (let k = 0; k < 8; k++) x = x & 1 ? 0xedb88320 ^ (x >>> 1) : x >>> 1;
  return x >>> 0;
});
function crc(a) {
  let c = -1;
  for (let i = 0; i < a.length; i++) c = crcTable[(c ^ a[i]) & 255] ^ (c >>> 8);
  return ~c >>> 0;
}
const enc = (s) => new TextEncoder().encode(s);
function header(size, short, long) {
  const a = new Uint8Array(size),
    v = new DataView(a.buffer);
  for (const [i, x] of Object.entries(short)) v.setUint16(+i, x, true);
  for (const [i, x] of Object.entries(long)) v.setUint32(+i, x, true);
  return a;
}
// Store JPEGs directly. Android reads the manifest from the very first ZIP entry.
async function bundle(g, photos) {
  const meta = enc(
    JSON.stringify({ format: "kilometka", version: 4, data: check(g) }),
  );
  requireOk(meta.length <= 16 * MB, "Журнал больше 16 МБ.");
  const ids = allPhotos(g);
  if (!ids.size) return new Blob([meta], { type: "application/json" });
  let pos = 0,
    dir = 0;
  const local = [],
    central = [];
  for (const key of [null, ...ids]) {
    const name = enc(key ? "photos/" + key + ".jpg" : "kilometka.json"),
      bytes = key ? new Uint8Array(await photos[key].arrayBuffer()) : meta;
    if (key) requireOk((await hash(bytes)) === key, "Повреждена фотография.");
    const len = bytes.length,
      ck = crc(bytes),
      w = name.length;
    local.push(
      header(
        30,
        { 4: 20, 12: 33, 26: w },
        { 0: 0x04034b50, 14: ck, 18: len, 22: len },
      ),
      name,
      bytes,
    );
    central.push(
      header(
        46,
        { 4: 20, 6: 20, 14: 33, 28: w },
        { 0: 0x02014b50, 16: ck, 20: len, 24: len, 42: pos },
      ),
      name,
    );
    pos += 30 + w + len;
    dir += 46 + w;
  }
  requireOk(ids.size < 65534 && pos + dir + 22 <= MAX, "Копия больше 100 МБ.");
  return new Blob(
    [
      ...local,
      ...central,
      header(
        22,
        { 8: ids.size + 1, 10: ids.size + 1 },
        { 0: 0x06054b50, 12: dir, 16: pos },
      ),
    ],
    { type: "application/zip" },
  );
}
async function loadImage(blob) {
  const url = URL.createObjectURL(blob),
    im = new Image();
  try {
    im.src = url;
    await im.decode();
    return im;
  } finally {
    URL.revokeObjectURL(url);
  }
}
async function readBundle(file) {
  requireOk(
    file.size > 0 && file.size <= MAX,
    "Выберите JSON или ZIP до 100 МБ.",
  );
  const a = new Uint8Array(await file.arrayBuffer()),
    v = new DataView(a.buffer),
    u = (i) => v.getUint16(i, true),
    w = (i) => v.getUint32(i, true),
    photos = {};
  if (w(0) !== 0x04034b50) {
    requireOk(a.length <= 16 * MB);
    return { g: decodeJson(a, false), photos };
  }
  const end = a.length - 22;
  requireOk(
    end > 0 && w(end) === 0x06054b50 && u(end + 10) > 1 && u(end + 10) < 65535,
  );
  let i = w(end + 16),
    g,
    required,
    total = 0,
    next = 0;
  const boundary = i;
  for (let j = 0; j < u(end + 10); j++) {
    requireOk(w(i) === 0x02014b50);
    const method = u(i + 10),
      len = w(i + 24),
      compressed = w(i + 20),
      ck = w(i + 16),
      pos = w(i + 42),
      name = new TextDecoder().decode(a.slice(i + 46, i + 46 + u(i + 28)));
    requireOk(
      pos === next &&
        w(pos) === 0x04034b50 &&
        u(pos + 8) === method &&
        !(u(pos + 6) & 1) &&
        name ===
          new TextDecoder().decode(a.slice(pos + 30, pos + 30 + u(pos + 26))),
    );
    const start = pos + 30 + u(pos + 26) + u(pos + 28);
    next = start + compressed;
    if (u(pos + 6) & 8) next += w(next) === 0x08074b50 ? 16 : 12;
    i += 46 + u(i + 28) + u(i + 30) + u(i + 32);
    total += len;
    requireOk(
      next <= boundary &&
        i <= end &&
        total <= MAX &&
        len > 0 &&
        len <= (j ? 5 : 16) * MB &&
        (method === 0 || method === 8),
    );
    const src = a.subarray(start, start + compressed);
    let out = src;
    if (method === 8) {
      let ds;
      try {
        ds = new DecompressionStream("deflate-raw");
      } catch {
        throw Error(
          "Для ZIP с Android обновите iOS или откройте копию на компьютере в свежем браузере и экспортируйте её заново.",
        );
      }
      const reader = new Blob([src]).stream().pipeThrough(ds).getReader();
      out = new Uint8Array(len);
      let off = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if (off + value.length > len) {
          await reader.cancel();
          throw Error("Неверный размер записи ZIP.");
        }
        out.set(value, off);
        off += value.length;
      }
      requireOk(off === len);
    }
    requireOk(out.length === len && crc(out) === ck);
    if (!j) {
      requireOk(name === "kilometka.json");
      g = decodeJson(out, true);
      required = allPhotos(g);
      continue;
    }
    const key = name.slice(7, -4);
    requireOk(
      name === "photos/" + key + ".jpg" &&
        required.delete(key) &&
        (await hash(out)) === key &&
        out[0] === 255 &&
        out[1] === 216,
    );
    const b = new Blob([out], { type: "image/jpeg" }),
      img = await loadImage(b);
    requireOk(Math.max(img.naturalWidth, img.naturalHeight) <= 1920);
    photos[key] = b;
  }
  requireOk(!required.size && next === boundary && i === end);
  return { g, photos };
}
