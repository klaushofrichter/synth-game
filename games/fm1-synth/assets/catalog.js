// What the board and the phone share about the devices and their firmware lists: the devices, each device's catalog
// (assets/emu/firmwares-<device>.json, made by tools/build_game.sh), which of them can be downloaded now, and the
// lists' order with the player's stars.
import { availability, eachLimited } from "./packages.js";

export const DEVICES = [{ id: "fm1", name: "FM-1" }, { id: "smk37", name: "SMK-37" }];
export const deviceName = (d) => DEVICES.find((x) => x.id === d)?.name ?? String(d);
/** No stars for any device. */
export const noFavorites = () => Object.fromEntries(DEVICES.map((d) => [d.id, []]));
/** Each device's list of ids, from whatever was kept (the table's game data, a phone's browser). */
export const cleanLists = (v) => Object.fromEntries(DEVICES.map(({ id: d }) => [d, Array.isArray(v?.[d]) ? v[d].filter((x) => typeof x === "string") : []]));

const catalogs = new Map(); // device -> Promise<{ device, default, firmwares, byId, gone, checked, settled, check }>
const loaded = new Map(); // device -> the catalog, once it is here

/** A device's catalog, fetched once per page (again after a failure). */
export function loadCatalog(assetUrl, device) {
  if (!catalogs.has(device)) {
    const p = fetch(assetUrl(`emu/firmwares-${device}.json`))
      .then((r) => {
        if (!r.ok) throw new Error(`the ${deviceName(device)}'s firmware list could not be loaded (${r.status})`);
        return r.json();
      })
      .then((c) => {
        const cat = { device, ...c, byId: new Map(c.firmwares.map((f) => [f.id, f])) };
        startChecks(cat);
        loaded.set(device, cat);
        return cat;
      });
    p.catch(() => catalogs.delete(device)); // (fetched again next time)
    catalogs.set(device, p);
  }
  return catalogs.get(device);
}

/**
 * Every firmware's package is asked about once per page, in the background, the device's first firmware first (E-016):
 * `cat.check(id)` says how one stands ("ok", "gone", "unknown"), `cat.gone` holds those that cannot be had, and
 * `cat.checked` settles (and `cat.settled` is true) when all are asked. Gone: its site says the package is not there,
 * or its site gives this browser no answer while others do (a site that refuses other pages' downloads, CORS). Without
 * any answer (no internet) every firmware stays listed.
 */
function startChecks(cat) {
  const answers = new Map(); // id -> Promise<"ok" | "gone" | "unknown">
  const waiting = new Map(); // id -> resolve, until its turn comes
  cat.gone = new Set();
  cat.check = (id) => answers.get(id) ?? Promise.resolve("unknown");
  for (const f of cat.firmwares) answers.set(f.id, new Promise((resolve) => waiting.set(f.id, resolve)));
  const order = [cat.byId.get(cat.default), ...cat.firmwares].filter((f, i, all) => f && all.indexOf(f) === i);
  const noAnswer = [];
  let answered = false;
  cat.checked = eachLimited(order, 8, async (f) => {
    const a = await availability(f);
    if (a === "gone") cat.gone.add(f.id);
    if (a === "unknown") noAnswer.push(f.id);
    else answered = true;
    waiting.get(f.id)(a);
  }).then(() => {
    if (answered) for (const id of noAnswer) cat.gone.add(id);
    cat.settled = true; // (the list is final: the board's window says so, E-031)
  });
}

/** A device's catalog if it has been loaded, else undefined (for a tap, which cannot wait). */
export const loadedCatalog = (device) => loaded.get(device);

/** The catalog's firmware ids: starred ones first, newest star first, then the catalog's order (E-013), then the
 * unliked ones, newest last (E-020); without those that are gone (E-016). */
export function orderedIds(catalog, stars = [], unliked = []) {
  const first = stars.filter((id) => catalog.byId.has(id));
  const starred = new Set(first);
  const last = unliked.filter((id) => catalog.byId.has(id) && !starred.has(id));
  const down = new Set(last);
  return [...first, ...catalog.firmwares.map((f) => f.id).filter((id) => !starred.has(id) && !down.has(id)), ...last].filter((id) => !catalog.gone.has(id));
}

/** A name as the firmware window's filter compares it (E-030): without any spaces, in lower case. */
const squeezed = (s) => String(s ?? "").replace(/\s+/gu, "").toLowerCase();
/**
 * Whether a firmware's name matches the window's filter (E-030): the filter's letters anywhere in the name, spaces left
 * out on both sides, upper and lower case alike. "ABC" matches "ABC Firmware", "FirmABCware" and "Firm A B C Ware". An
 * empty filter (or one of spaces only) matches every name.
 */
export function nameMatches(name, filter) {
  const q = squeezed(filter);
  return !q || squeezed(name).includes(q);
}
