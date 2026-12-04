import sourceProducts from "./source-products.json";
import catalogImages from "./catalog-images.json";

export interface ProductOption {
  name: string;
  values: string[];
}

export interface ProductVariant {
  title: string;
  available: boolean;
  selectedOptions: { name: string; value: string }[];
}

export interface Product {
  id: string;
  name: string;
  price: number;
  oldPrice?: number;
  tag?: string;
  sourceUrl: string;
  sourcePrice?: number;
  kind: "watch" | "addon";
  availability: "in_stock" | "out_of_stock" | "unavailable";
  family: string;
  options: ProductOption[];
  variants: ProductVariant[];
  image?: string;
}

type SourceProduct = Omit<Product, "oldPrice" | "tag" | "family"> & {
  oldPrice?: number | null;
  tag?: string | null;
  family?: string;
};

function familyFor(name: string) {
  if (name.includes("|")) return name.split("|")[0].trim();
  return name.split(/\s+/)[0];
}

export const PRODUCTS: Product[] = (sourceProducts as SourceProduct[]).map((product) => {
  const name = product.name.replace(/^Seitona(?=\s*[|])/i, "WMC").replace(/^Seitona(?=\s)/i, "WMC");
  return {
  ...product,
  name,
  oldPrice: product.oldPrice ?? undefined,
  tag: product.tag ?? undefined,
  family: product.family ?? familyFor(name),
  image: (catalogImages as Record<string, string>)[product.id],
  };
});

export const WATCH_PRODUCTS = PRODUCTS.filter((product) => product.kind === "watch");
export const IN_STOCK_PRODUCTS = WATCH_PRODUCTS.filter((product) => product.availability === "in_stock");
export const ACCESSORY_PRODUCTS = PRODUCTS.filter((product) => product.kind === "addon");
export const BEST_SELLERS = IN_STOCK_PRODUCTS.slice(0, 4);
export const RELATED = IN_STOCK_PRODUCTS.slice(4, 16);
