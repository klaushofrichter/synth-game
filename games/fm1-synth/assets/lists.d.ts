export type Device = "fm1" | "smk37";
export const DEVICES: { id: Device; name: string }[];
export const deviceName: (d: string) => string;
export const FIRMWARE_ID: RegExp;
export const noFavorites: () => Record<Device, string[]>;
export const cleanLists: (v: unknown) => Record<Device, string[]>;
