/** Подтверждённые группы опций конструктора WMC VK63. */

export type OptionKey =
  | "case"
  | "bezel"
  | "dial"
  | "bracelet"
  | "hands"
  | "second"
  | "subdial";

export interface Option {
  id: string;
  label: string;
  img: string;
  thumb: string;
}

export interface Group {
  key: OptionKey;
  label: string;
  options: Option[];
}

const ASSET_ROOT = "/assets/seitona";

const THUMB_SUFFIX: Record<OptionKey, string> = {
  case: "-sm",
  bezel: "-thumb-sm",
  dial: "-thumb-sm",
  bracelet: "-sm",
  hands: "-sm",
  second: "-sm",
  subdial: "-sm",
};

const FOLDERS: Record<OptionKey, string> = {
  case: "case",
  bezel: "bezel",
  dial: "dial",
  bracelet: "bracelet",
  hands: "hands",
  second: "second-hand",
  subdial: "subdial-hands",
};

type RawOption = Pick<Option, "id" | "label">;

function group(key: OptionKey, label: string, items: RawOption[]): Group {
  const folder = FOLDERS[key];
  return {
    key,
    label,
    options: items.map((item) => ({
      ...item,
      img: `${ASSET_ROOT}/${folder}/${item.id}.webp`,
      thumb: `${ASSET_ROOT}/${folder}/${item.id}${THUMB_SUFFIX[key]}.webp`,
    })),
  };
}

export const GROUPS: Group[] = [
  group("case", "Корпус", [
    { id: "silver", label: "Серебро" },
    { id: "yellow-gold", label: "Жёлтое золото" },
    { id: "rose-gold", label: "Розовое золото" },
    { id: "silver-yellow-gold", label: "Серебро / жёлтое золото" },
    { id: "silver-rose-gold", label: "Серебро / розовое золото" },
    { id: "black", label: "Чёрный" },
  ]),
  group("bezel", "Безель", [
    { id: "black", label: "Чёрный" },
    { id: "black-yellow", label: "Чёрный / жёлтый" },
    { id: "black-rose", label: "Чёрный / розовый" },
    { id: "silver", label: "Серебро" },
    { id: "yellow-gold", label: "Жёлтое золото" },
    { id: "rose-gold", label: "Розовое золото" },
    { id: "blue", label: "Синий" },
    { id: "green", label: "Зелёный" },
    { id: "brown", label: "Коричневый" },
    { id: "cristals", label: "Кристаллы" },
  ]),
  group("dial", "Циферблат", [
    { id: "black", label: "Чёрный" },
    { id: "blue-ocean", label: "Синий океан" },
    { id: "green", label: "Зелёный" },
    { id: "gold", label: "Золотой" },
    { id: "black-rose-gold", label: "Чёрный / розовое золото" },
    { id: "champagne", label: "Шампань" },
    { id: "panda", label: "Панда" },
    { id: "white-green", label: "Белый / зелёный" },
    { id: "black-yellow-gold", label: "Чёрный / жёлтое золото" },
    { id: "ice-blue", label: "Ледяной синий" },
    { id: "white-yellow-gold", label: "Белый / жёлтое золото" },
    { id: "meteor", label: "Метеорит" },
  ]),
  group("bracelet", "Браслет", [
    { id: "oyster-argent", label: "Oyster Argent" },
    { id: "silver-yellow-gold", label: "Серебро / жёлтое золото" },
    { id: "silver-rose-gold", label: "Серебро / розовое золото" },
    { id: "blue-silver", label: "Синий / серебро" },
    { id: "white-silver", label: "Белый / серебро" },
    { id: "brown-silver", label: "Коричневый / серебро" },
    { id: "brown-rose-gold", label: "Коричневый / розовое золото" },
    { id: "brown-yellow-gold", label: "Коричневый / жёлтое золото" },
    { id: "green-silver", label: "Зелёный / серебро" },
    { id: "black-silver", label: "Чёрный / серебро" },
  ]),
  group("hands", "Стрелки", [
    { id: "silver", label: "Серебро" },
    { id: "rose-gold", label: "Розовое золото" },
  ]),
  group("second", "Секундная стрелка", [
    { id: "silver", label: "Серебро" },
    { id: "rose-gold", label: "Розовое золото" },
  ]),
  group("subdial", "Стрелки субциферблатов", [
    { id: "silver", label: "Серебро" },
    { id: "rose-gold", label: "Розовое золото" },
  ]),
];

export type Config = Record<OptionKey, string>;

export const DEFAULT_CONFIG: Config = {
  case: "silver",
  bezel: "black",
  dial: "black",
  bracelet: "oyster-argent",
  hands: "silver",
  second: "silver",
  subdial: "silver",
};

/** Слои накладываются снизу вверх: браслет → корпус → безель → циферблат → стрелки. */
export const LAYERS: { key: OptionKey; z: number }[] = [
  { key: "bracelet", z: 1 },
  { key: "case", z: 2 },
  { key: "bezel", z: 3 },
  { key: "dial", z: 4 },
  { key: "subdial", z: 5 },
  { key: "hands", z: 6 },
  { key: "second", z: 7 },
];

export const PRICE = 199_990;
export const OLD_PRICE = 219_990;
export const DISCOUNT = Math.round((1 - PRICE / OLD_PRICE) * 100);
export const FREE_SHIPPING_FROM = 250_000;

export function optionOf(key: OptionKey, id: string): Option {
  const group = GROUPS.find((item) => item.key === key);
  return group?.options.find((option) => option.id === id) ?? group!.options[0];
}

export function labelOf(key: OptionKey, id: string) {
  return optionOf(key, id).label;
}

export function imageOf(config: Config, key: OptionKey) {
  return optionOf(key, config[key]).img;
}

export function describeConfig(config: Config) {
  return GROUPS.map((group) => `${group.label}: ${labelOf(group.key, config[group.key])}`).join(" · ");
}

export function formatPrice(value: number) {
  return `${value.toLocaleString("ru-RU").replace(/\u00A0/g, " ")} ₸`;
}

const KEYS = GROUPS.map((group) => group.key);

export function encodeConfig(config: Config) {
  const ids = KEYS.map((key) => config[key]).join(".");
  return btoa(ids).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
}

export function decodeConfig(raw: string | null): Config {
  if (!raw) return DEFAULT_CONFIG;
  try {
    const ids = atob(raw.replace(/-/g, "+").replace(/_/g, "/")).split(".");
    if (ids.length !== KEYS.length) return DEFAULT_CONFIG;
    const next = { ...DEFAULT_CONFIG };
    KEYS.forEach((key, index) => {
      const option = GROUPS.find((group) => group.key === key)?.options.find((item) => item.id === ids[index]);
      if (option) next[key] = option.id;
    });
    return next;
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function readConfigFromUrl(): Config {
  if (typeof window === "undefined") return DEFAULT_CONFIG;
  return decodeConfig(new URLSearchParams(window.location.search).get("cfg"));
}
