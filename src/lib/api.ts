import type {
  CatalogCategory,
  ClearBloomCategory,
  FishSex,
  FishSpecies,
  Product,
  ProductFilters,
  ProductGrade,
  PublicProduct,
  SaleUnit,
} from '@/types/product';
import { resolveStore, type StoreId } from '@/types/store';
import { CLEARBLOOM_SAMPLE_PRODUCTS, CLEARBLOOM_SAMPLE_STOCK } from '@/lib/clearbloom/catalog';
import { globalBox, globalSingleton } from '@/lib/globalStore';
import { redis, isRedisConfigured } from '@/lib/redis';
import { DurableStoreUnavailable, memoryFallbackAllowed } from '@/lib/durable/errors';

const PAGE_SIZE = 20;
const DEFAULT_LOW_STOCK_THRESHOLD = 5;
const STOCK_KEY = 'catalog:stock';

type ProductRecord = Omit<Product, 'stock' | 'lowStockThreshold'>;

const stockOverrides = globalSingleton(
  'stockOverrides',
  () => new Map<string, number>(Object.entries(CLEARBLOOM_SAMPLE_STOCK))
);
const lowStockThresholdOverrides = globalSingleton('lowStockThresholdOverrides', () => new Map<string, number>());
const productOverrides = globalSingleton('productOverrides', () => new Map<string, Partial<ProductRecord>>());
const createdProducts = globalSingleton('createdProducts', (): ProductRecord[] => []);
const deletedProductIds = globalSingleton('deletedProductIds', () => new Set<string>());
const nextProductIdBox = globalBox('nextProductId', () => 1000);

async function loadStockMap(): Promise<Map<string, number>> {
  const map = new Map<string, number>(Object.entries(CLEARBLOOM_SAMPLE_STOCK));
  if (isRedisConfigured()) {
    const stored = await redis.hgetall<Record<string, number | string>>(STOCK_KEY);
    if (stored) {
      for (const [id, value] of Object.entries(stored)) {
        const stock = typeof value === 'number' ? value : Number(value);
        if (Number.isFinite(stock)) map.set(id, stock);
      }
    }
    return map;
  }
  for (const [id, stock] of stockOverrides) map.set(id, stock);
  return map;
}

async function writeStock(id: string, stock: number): Promise<void> {
  const value = Math.max(0, stock);
  if (isRedisConfigured()) {
    await redis.hset(STOCK_KEY, { [id]: value });
    return;
  }
  if (!memoryFallbackAllowed()) {
    throw new DurableStoreUnavailable('Stock');
  }
  stockOverrides.set(id, value);
}

function withStock(record: ProductRecord, stocks: Map<string, number>): Product {
  const overrides = productOverrides.get(record.id);
  const merged = overrides ? { ...record, ...overrides } : record;
  return {
    ...merged,
    store: resolveStore(merged.store),
    stock: stocks.get(record.id) ?? 0,
    lowStockThreshold: lowStockThresholdOverrides.get(record.id) ?? DEFAULT_LOW_STOCK_THRESHOLD,
  };
}

function allRecords(): ProductRecord[] {
  return [...CLEARBLOOM_SAMPLE_PRODUCTS, ...createdProducts].filter((record) => !deletedProductIds.has(record.id));
}

function toPublicProduct(product: Product): PublicProduct {
  const { stock, lowStockThreshold, ...rest } = product;
  const availability: PublicProduct['availability'] =
    stock <= 0 ? 'out-of-stock' : stock <= lowStockThreshold ? 'low-stock' : 'in-stock';
  return { ...rest, availability };
}

export async function getProducts(filters: ProductFilters = {}): Promise<{
  products: PublicProduct[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  const {
    category,
    aquaticCategory,
    priceMin,
    priceMax,
    search,
    sort = 'newest',
    page: requestedPage,
    fishSex,
    saleUnit,
  } = filters;

  let results = allRecords();

  if (category) results = results.filter((product) => product.category === category);
  if (aquaticCategory) {
    results = results.filter((product) => (product.aquaticCategory ?? product.category) === aquaticCategory);
  }
  if (fishSex) results = results.filter((product) => product.fishSex === fishSex);
  if (saleUnit) results = results.filter((product) => product.saleUnit === saleUnit);
  if (priceMin !== undefined) results = results.filter((product) => product.price >= priceMin);
  if (priceMax !== undefined) results = results.filter((product) => product.price <= priceMax);
  if (search) {
    const query = search.trim().toLowerCase();
    if (query) {
      results = results.filter((product) => product.title.toLowerCase().includes(query));
    }
  }

  const sorted = [...results].sort((a, b) => {
    switch (sort) {
      case 'price-asc':
        return a.price - b.price;
      case 'price-desc':
        return b.price - a.price;
      case 'popular':
        return b.popularity - a.popularity;
      case 'newest':
      default:
        return b.dateAdded.localeCompare(a.dateAdded);
    }
  });

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(Math.max(requestedPage ?? 1, 1), totalPages);
  const start = (page - 1) * PAGE_SIZE;
  const stocks = await loadStockMap();
  const products = sorted.slice(start, start + PAGE_SIZE).map((record) => withStock(record, stocks)).map(toPublicProduct);

  return { products, total, page, pageSize: PAGE_SIZE, totalPages };
}

export interface ProductInput {
  title: string;
  category: CatalogCategory;
  grade: ProductGrade;
  price: number;
  originalPrice?: number;
  stock: number;
  lowStockThreshold?: number;
  store?: StoreId;
  aquaticCategory?: ClearBloomCategory;
  fishSpecies?: FishSpecies;
  fishSex?: FishSex;
  saleUnit?: SaleUnit;
  liveAnimal?: boolean;
  sample?: boolean;
  description?: string;
}

function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export async function getProductById(id: string): Promise<Product | null> {
  const record = allRecords().find((p) => p.id === id);
  if (!record) return null;
  return withStock(record, await loadStockMap());
}

export async function getProductBySlug(slug: string, store: StoreId = 'clearbloom'): Promise<PublicProduct | null> {
  void store;
  const record = allRecords().find((product) => product.slug === slug);
  if (!record) return null;
  return toPublicProduct(withStock(record, await loadStockMap()));
}

export async function getAllProductsAdmin(store?: StoreId): Promise<Product[]> {
  void store;
  const stocks = await loadStockMap();
  return allRecords().map((record) => withStock(record, stocks));
}

export async function getLowStockProducts(): Promise<Product[]> {
  const stocks = await loadStockMap();
  return allRecords()
    .map((record) => withStock(record, stocks))
    .filter((product) => product.stock <= product.lowStockThreshold);
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const id = String(nextProductIdBox.current++);
  const record: ProductRecord = {
    id: `cb-${id}`,
    slug: `${slugify(input.title)}-${id}`,
    title: input.title,
    category: input.category,
    grade: input.grade,
    price: input.price,
    originalPrice: input.originalPrice,
    imageAlt: input.title,
    imageColor: 'from-emerald-800/50 to-emerald-950',
    dateAdded: new Date().toISOString().slice(0, 10),
    popularity: 0,
    store: 'clearbloom',
    aquaticCategory: input.aquaticCategory,
    fishSpecies: input.fishSpecies,
    fishSex: input.fishSex,
    saleUnit: input.saleUnit,
    liveAnimal: input.liveAnimal,
    sample: input.sample,
    description: input.description,
  };
  await writeStock(record.id, input.stock);
  createdProducts.push(record);
  if (input.lowStockThreshold !== undefined) lowStockThresholdOverrides.set(record.id, input.lowStockThreshold);
  return withStock(record, await loadStockMap());
}

export async function updateProduct(id: string, patch: Partial<ProductInput>): Promise<Product | null> {
  const record = allRecords().find((p) => p.id === id);
  if (!record) return null;

  const { stock, lowStockThreshold, ...rest } = patch;
  if (stock !== undefined) await writeStock(id, stock);
  if (Object.keys(rest).length > 0) {
    productOverrides.set(id, { ...productOverrides.get(id), ...rest });
  }
  if (lowStockThreshold !== undefined) lowStockThresholdOverrides.set(id, lowStockThreshold);

  return withStock({ ...record, ...productOverrides.get(id) }, await loadStockMap());
}

export async function updateProductStock(id: string, stock: number): Promise<Product | null> {
  const record = allRecords().find((p) => p.id === id);
  if (!record) return null;
  await writeStock(id, stock);
  return withStock({ ...record, ...productOverrides.get(id) }, await loadStockMap());
}

export async function deleteProduct(id: string): Promise<boolean> {
  const exists = [...CLEARBLOOM_SAMPLE_PRODUCTS, ...createdProducts].some((p) => p.id === id);
  if (!exists) return false;
  deletedProductIds.add(id);
  return true;
}
