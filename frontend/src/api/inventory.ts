import { ApiError, API_BASE, fetcher } from '.';

export interface InventoryItemDto {
  id: string;
  sku: string;
  name: string;
  category: string;
  description?: string;
  quantityOnHand: number;
  reorderLevel: number;
  unitCost: number;
  location?: string;
  supplier?: string;
  status: string;
  createdAt?: string;
  updatedAt?: string;
}

const INVENTORY_CACHE_KEY = 'atix_inventory_cache';

function loadInventoryCache(): InventoryItemDto[] | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(INVENTORY_CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as InventoryItemDto[];
  } catch {
    return null;
  }
}

function saveInventoryCache(items: InventoryItemDto[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(INVENTORY_CACHE_KEY, JSON.stringify(items));
  } catch {
    // ignore localStorage write errors
  }
}

export async function getInventoryItems() {
  try {
    const response = await fetcher<InventoryItemDto[]>('inventory');
    const items = response.data;
    saveInventoryCache(items);
    return items;
  } catch (error) {
    const cached = loadInventoryCache();
    if (cached) {
      return cached;
    }
    throw error;
  }
}

export async function getInventoryItem(id: string) {
  try {
    const response = await fetcher<InventoryItemDto>(`inventory/${encodeURIComponent(id)}`);
    return response.data;
  } catch (error) {
    const cached = loadInventoryCache();
    if (cached) {
      const match = cached.find((i) => i.id === id || i.sku === id);
      if (match) return match;
    }
    throw error;
  }
}

export async function createInventoryItem(payload: Partial<InventoryItemDto>) {
  const res = await fetcher<InventoryItemDto>('inventory', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  const newItem = res.data;
  const cached = loadInventoryCache() ?? [];
  saveInventoryCache([newItem, ...cached]);
  return newItem;
}

export async function updateInventoryItem(id: string, payload: Partial<InventoryItemDto>) {
  const res = await fetcher<InventoryItemDto>(`inventory/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  const updatedItem = res.data;
  const cached = loadInventoryCache() ?? [];
  saveInventoryCache(
    cached.map((item) => (item.id === id ? updatedItem : item))
  );
  return updatedItem;
}

export async function deleteInventoryItem(id: string) {
  const res = await fetcher<null>(`inventory/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  const cached = loadInventoryCache();
  if (cached) {
    saveInventoryCache(cached.filter((item) => item.id !== id));
  }
  return res.data;
}
