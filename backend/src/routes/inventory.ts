import fs from 'fs';
import path from 'path';
import { Router } from 'express';
import { prisma } from '../prisma';

const router = Router();
const useDb = Boolean(process.env.DATABASE_URL);
const db = prisma as any;
const dataDirectory = path.resolve(process.cwd(), 'data');
const inventoryFilePath = path.join(dataDirectory, 'inventory.json');

function ensureDataDirectory() {
  if (!fs.existsSync(dataDirectory)) {
    fs.mkdirSync(dataDirectory, { recursive: true });
  }
}

interface InMemoryInventoryItem {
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
  createdAt: string;
  updatedAt: string;
}

const defaultInventory: InMemoryInventoryItem[] = [
  {
    id: 'REAG-001',
    sku: 'REAG-001',
    name: 'EDTA Tubes',
    category: 'Consumables',
    description: '{"unit":"pcs","desc":"Purple top K3-EDTA tubes for hematology"}',
    quantityOnHand: 520,
    reorderLevel: 100,
    unitCost: 15.00,
    location: 'Shelf B-3',
    supplier: 'BD Diagnostics',
    status: 'In stock',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 'REAG-002',
    sku: 'REAG-002',
    name: 'Blood Culture Bottles',
    category: 'Consumables',
    description: '{"unit":"pcs","desc":"Adult aerobic blood culture vials"}',
    quantityOnHand: 52,
    reorderLevel: 60,
    unitCost: 180.00,
    location: 'Fridge 2',
    supplier: 'Abbott Labs',
    status: 'Low stock',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 'REAG-003',
    sku: 'REAG-003',
    name: 'Glucose Reagent',
    category: 'Reagents & Kits',
    description: '{"unit":"vials","desc":"Enzymatic glucose determination kit"}',
    quantityOnHand: 120,
    reorderLevel: 30,
    unitCost: 450.00,
    location: 'Fridge 1',
    supplier: 'Roche Diagnostics',
    status: 'In stock',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 'SUPP-004',
    sku: 'SUPP-004',
    name: 'Urine Collection Cups',
    category: 'Consumables',
    description: '{"unit":"pcs","desc":"Sterile cups with screw cap"}',
    quantityOnHand: 34,
    reorderLevel: 50,
    unitCost: 8.50,
    location: 'Shelf A-1',
    supplier: 'Local Supplier',
    status: 'Low stock',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 'SUPP-005',
    sku: 'SUPP-005',
    name: 'Centrifuge Tubes',
    category: 'Consumables',
    description: '{"unit":"pcs","desc":"15ml conical sterile tubes"}',
    quantityOnHand: 680,
    reorderLevel: 150,
    unitCost: 12.00,
    location: 'Cabinet C',
    supplier: 'Thermo Fisher',
    status: 'In stock',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 'TEST-006',
    sku: 'TEST-006',
    name: 'COVID PCR Kits',
    category: 'Reagents & Kits',
    description: '{"unit":"kits","desc":"Multiplex real-time RT-PCR assay kits"}',
    quantityOnHand: 14,
    reorderLevel: 20,
    unitCost: 1200.00,
    location: 'Freezer A',
    supplier: 'Qiagen',
    status: 'Critical',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
];

function loadInventoryFromFile(): InMemoryInventoryItem[] {
  try {
    if (!fs.existsSync(inventoryFilePath)) {
      return [...defaultInventory];
    }
    const raw = fs.readFileSync(inventoryFilePath, 'utf-8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [...defaultInventory];
    }
    return parsed;
  } catch {
    return [...defaultInventory];
  }
}

function saveInventoryToFile(inventory: InMemoryInventoryItem[]) {
  try {
    ensureDataDirectory();
    fs.writeFileSync(inventoryFilePath, JSON.stringify(inventory, null, 2), 'utf-8');
  } catch (error) {
    console.error('Failed to save inventory data:', error);
  }
}

function computeStatus(quantity: number, reorderLevel: number): string {
  if (quantity <= 0) return 'Critical';
  if (quantity <= reorderLevel) return 'Low stock';
  return 'In stock';
}

// Get all inventory items
router.get('/', async (req, res) => {
  try {
    if (useDb) {
      const items = await db.inventoryItem.findMany({
        orderBy: { sku: 'asc' },
      });
      return res.json({ data: items });
    }
    const items = loadInventoryFromFile();
    return res.json({ data: items });
  } catch (error) {
    console.error('Error fetching inventory:', error);
    res.status(500).json({ error: 'Failed to fetch inventory items' });
  }
});

// Get item by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (useDb) {
      const item = await db.inventoryItem.findUnique({
        where: { id },
      });
      if (!item) {
        return res.status(404).json({ error: 'Inventory item not found' });
      }
      return res.json({ data: item });
    }
    const items = loadInventoryFromFile();
    const item = items.find((i) => i.id === id);
    if (!item) {
      return res.status(404).json({ error: 'Inventory item not found' });
    }
    return res.json({ data: item });
  } catch (error) {
    console.error('Error fetching inventory item:', error);
    res.status(500).json({ error: 'Failed to fetch inventory item' });
  }
});

// Create item
router.post('/', async (req, res) => {
  try {
    const { sku, name, category, description, quantityOnHand, reorderLevel, unitCost, location, supplier } = req.body;
    if (!sku || !name || !category || quantityOnHand === undefined || reorderLevel === undefined || unitCost === undefined) {
      return res.status(400).json({ error: 'Required fields are missing' });
    }

    const status = computeStatus(Number(quantityOnHand), Number(reorderLevel));
    const now = new Date().toISOString();

    if (useDb) {
      const newItem = await db.inventoryItem.create({
        data: {
          sku,
          name,
          category,
          description: description || '',
          quantityOnHand: Number(quantityOnHand),
          reorderLevel: Number(reorderLevel),
          unitCost: Number(unitCost),
          location: location || '',
          supplier: supplier || '',
          status,
        },
      });
      return res.status(201).json({ data: newItem });
    }

    const newItem: InMemoryInventoryItem = {
      id: `INV-${Date.now()}`,
      sku,
      name,
      category,
      description: description || '',
      quantityOnHand: Number(quantityOnHand),
      reorderLevel: Number(reorderLevel),
      unitCost: Number(unitCost),
      location: location || '',
      supplier: supplier || '',
      status,
      createdAt: now,
      updatedAt: now,
    };

    const items = loadInventoryFromFile();
    items.push(newItem);
    saveInventoryToFile(items);

    return res.status(201).json({ data: newItem });
  } catch (error) {
    console.error('Error creating inventory item:', error);
    res.status(500).json({ error: 'Failed to create inventory item' });
  }
});

// Update item
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { sku, name, category, description, quantityOnHand, reorderLevel, unitCost, location, supplier } = req.body;

    if (useDb) {
      // Fetch item first to compute status if quantity/reorderLevel changed
      const currentItem = await db.inventoryItem.findUnique({ where: { id } });
      if (!currentItem) {
        return res.status(404).json({ error: 'Inventory item not found' });
      }

      const nextQty = quantityOnHand !== undefined ? Number(quantityOnHand) : currentItem.quantityOnHand;
      const nextReorder = reorderLevel !== undefined ? Number(reorderLevel) : currentItem.reorderLevel;
      const status = computeStatus(nextQty, nextReorder);

      const updatedItem = await db.inventoryItem.update({
        where: { id },
        data: {
          sku: sku ?? undefined,
          name: name ?? undefined,
          category: category ?? undefined,
          description: description ?? undefined,
          quantityOnHand: quantityOnHand !== undefined ? Number(quantityOnHand) : undefined,
          reorderLevel: reorderLevel !== undefined ? Number(reorderLevel) : undefined,
          unitCost: unitCost !== undefined ? Number(unitCost) : undefined,
          location: location ?? undefined,
          supplier: supplier ?? undefined,
          status,
        },
      });
      return res.json({ data: updatedItem });
    }

    const items = loadInventoryFromFile();
    const itemIdx = items.findIndex((i) => i.id === id);
    if (itemIdx === -1) {
      return res.status(404).json({ error: 'Inventory item not found' });
    }

    const currentItem = items[itemIdx];
    const nextQty = quantityOnHand !== undefined ? Number(quantityOnHand) : currentItem.quantityOnHand;
    const nextReorder = reorderLevel !== undefined ? Number(reorderLevel) : currentItem.reorderLevel;
    const status = computeStatus(nextQty, nextReorder);

    const updatedItem: InMemoryInventoryItem = {
      ...currentItem,
      sku: sku ?? currentItem.sku,
      name: name ?? currentItem.name,
      category: category ?? currentItem.category,
      description: description ?? currentItem.description,
      quantityOnHand: nextQty,
      reorderLevel: nextReorder,
      unitCost: unitCost !== undefined ? Number(unitCost) : currentItem.unitCost,
      location: location ?? currentItem.location,
      supplier: supplier ?? currentItem.supplier,
      status,
      updatedAt: new Date().toISOString(),
    };

    items[itemIdx] = updatedItem;
    saveInventoryToFile(items);

    return res.json({ data: updatedItem });
  } catch (error) {
    console.error('Error updating inventory item:', error);
    res.status(500).json({ error: 'Failed to update inventory item' });
  }
});

// Delete item
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (useDb) {
      const deleted = await db.inventoryItem.delete({
        where: { id },
      });
      return res.json({ data: deleted });
    }

    const items = loadInventoryFromFile();
    const filtered = items.filter((i) => i.id !== id);
    if (filtered.length === items.length) {
      return res.status(404).json({ error: 'Inventory item not found' });
    }

    saveInventoryToFile(filtered);
    return res.json({ message: 'Inventory item deleted successfully' });
  } catch (error) {
    console.error('Error deleting inventory item:', error);
    res.status(500).json({ error: 'Failed to delete inventory item' });
  }
});

export default router;
