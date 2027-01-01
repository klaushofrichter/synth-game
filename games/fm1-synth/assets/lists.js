// What the rules, the board and the phone share about the devices and the players' lists of firmwares (their stars and
// down arrows, per device). No imports: the rules load it as well.

export const DEVICES = [{ id: "fm1", name: "FM-1" }, { id: "smk37", name: "SMK-37" }];
export const deviceName = (d) => DEVICES.find((x) => x.id === d)?.name ?? String(d);
/** A firmware's id, as the catalogs have them. */
export const FIRMWARE_ID = /^[a-z0-9][a-z0-9-]{0,47}$/;
/** No stars for any device. */
export const noFavorites = () => cleanLists(null);
/** Each device's list of firmware ids, each once, from whatever was kept or sent (the table's game data, a file, a phone). */
export const cleanLists = (v) =>
  Object.fromEntries(DEVICES.map(({ id: d }) => [d, Array.isArray(v?.[d]) ? [...new Set(v[d].filter((x) => typeof x === "string" && FIRMWARE_ID.test(x)))] : []]));
