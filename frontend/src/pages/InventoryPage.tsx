import React, { useEffect, useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  PlusCircle, 
  MinusCircle, 
  AlertTriangle, 
  Check, 
  X, 
  Package, 
  MapPin, 
  User, 
  IndianRupee, 
  RefreshCw, 
  SlidersHorizontal,
  ChevronDown,
  Info
} from 'lucide-react';
import { StatCard } from '../components/StatCard';
import { StatusBadge } from '../components/StatusBadge';
import { GlassmorphismSelect } from '../components/GlassmorphismSelect';
import { 
  getInventoryItems, 
  createInventoryItem, 
  updateInventoryItem, 
  deleteInventoryItem, 
  InventoryItemDto 
} from '../api/inventory';
import '../components/PatientTableVariants.css';
import './InventoryPage.css';

// Helper to parse structured description
function parseDescription(desc?: string): { unit: string; descText: string } {
  if (!desc) return { unit: 'pcs', descText: '' };
  try {
    if (desc.trim().startsWith('{')) {
      const parsed = JSON.parse(desc);
      return {
        unit: parsed.unit || 'pcs',
        descText: parsed.desc || '',
      };
    }
  } catch (e) {
    // Treat as raw text
  }
  return { unit: 'pcs', descText: desc };
}

// Helper to serialize description with unit
function serializeDescription(unit: string, descText: string): string {
  return JSON.stringify({ unit, desc: descText });
}

export function InventoryPage() {
  const [items, setItems] = useState<InventoryItemDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter and Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItemDto | null>(null);
  const [itemToDelete, setItemToDelete] = useState<InventoryItemDto | null>(null);

  // Quick Inline Adjustment state
  const [adjustingItemId, setAdjustingItemId] = useState<string | null>(null);
  const [adjustQty, setAdjustQty] = useState<number>(0);
  const [adjustType, setAdjustType] = useState<'in' | 'out'>('in'); // 'in' = Stock In (+), 'out' = Stock Out (-)
  const [adjustingInProgress, setAdjustingInProgress] = useState(false);

  // Form states (Add/Edit)
  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    category: 'Reagents & Kits',
    quantityOnHand: 0,
    reorderLevel: 10,
    unitCost: 0,
    unit: 'pcs',
    location: '',
    supplier: '',
    descText: '',
  });

  const categories = ['Reagents & Kits', 'Consumables', 'Equipment/Accessories', 'Controls/Calibrators'];

  // Fetch inventory data
  const fetchItems = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getInventoryItems();
      setItems(data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load inventory items.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const categoryOptions = useMemo(() => [
    { value: 'All', label: 'All Categories' },
    ...categories.map(c => ({ value: c, label: c }))
  ], [categories]);

  const statusOptions = useMemo(() => [
    { value: 'All', label: 'All Statuses' },
    { value: 'In stock', label: 'In Stock' },
    { value: 'Low stock', label: 'Low Stock' },
    { value: 'Critical', label: 'Critical' }
  ], []);

  const modalCategoryOptions = useMemo(() => 
    categories.map(c => ({ value: c, label: c })),
    [categories]
  );

  const unitOptions = useMemo(() => [
    { value: 'pcs', label: 'pcs (pieces)' },
    { value: 'vials', label: 'vials' },
    { value: 'kits', label: 'kits' },
    { value: 'boxes', label: 'boxes' },
    { value: 'packs', label: 'packs' }
  ], []);

  // Compute stats metrics dynamically
  const stats = useMemo(() => {
    const totalItems = items.length;
    const totalValue = items.reduce((sum, item) => sum + (item.quantityOnHand * item.unitCost), 0);
    const lowStock = items.filter(i => {
      const s = (i.status || '').toLowerCase();
      return s === 'low stock' || s === 'low-stock';
    }).length;
    const critical = items.filter(i => {
      const s = (i.status || '').toLowerCase();
      return s === 'critical';
    }).length;

    return [
      {
        title: 'Total Items',
        value: String(totalItems),
        change: '+1.5%',
        compare: 'unique SKU codes',
        icon: 'package',
        accent: 'from-blue-500 to-indigo-500',
      },
      {
        title: "Total Value",
        value: `₹ ${Math.round(totalValue).toLocaleString()}`,
        change: '+4.2%',
        compare: 'stock valuation',
        icon: 'rupee',
        accent: 'from-violet-500 to-fuchsia-500',
      },
      {
        title: 'Low Stock',
        value: String(lowStock),
        change: '-5.1%',
        compare: 'near reorder point',
        icon: 'alert-triangle',
        accent: 'from-orange-500 to-amber-500',
      },
      {
        title: 'Critical',
        value: String(critical),
        change: '+8.3%',
        compare: 'out of stock/exhausted',
        icon: 'alert-triangle',
        accent: 'from-red-500 to-pink-500',
      },
    ];
  }, [items]);

  // Handle Add Submit
  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const description = serializeDescription(formData.unit, formData.descText);
      const payload = {
        sku: formData.sku,
        name: formData.name,
        category: formData.category,
        quantityOnHand: Number(formData.quantityOnHand),
        reorderLevel: Number(formData.reorderLevel),
        unitCost: Number(formData.unitCost),
        location: formData.location,
        supplier: formData.supplier,
        description,
      };

      await createInventoryItem(payload);
      setIsAddModalOpen(false);
      resetForm();
      fetchItems();
    } catch (err: any) {
      alert(err.message || 'Failed to add item');
    }
  };

  // Handle Edit Submit
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    try {
      const description = serializeDescription(formData.unit, formData.descText);
      const payload = {
        sku: formData.sku,
        name: formData.name,
        category: formData.category,
        quantityOnHand: Number(formData.quantityOnHand),
        reorderLevel: Number(formData.reorderLevel),
        unitCost: Number(formData.unitCost),
        location: formData.location,
        supplier: formData.supplier,
        description,
      };

      await updateInventoryItem(editingItem.id, payload);
      setIsEditModalOpen(false);
      resetForm();
      fetchItems();
    } catch (err: any) {
      alert(err.message || 'Failed to update item');
    }
  };

  // Inline Quick Stock Adjustment
  const handleQuickAdjust = async (item: InventoryItemDto) => {
    if (adjustQty <= 0) return;
    try {
      setAdjustingInProgress(true);
      const diff = adjustType === 'in' ? adjustQty : -adjustQty;
      const nextQty = Math.max(0, item.quantityOnHand + diff);

      await updateInventoryItem(item.id, {
        quantityOnHand: nextQty,
      });

      setAdjustingItemId(null);
      setAdjustQty(0);
      fetchItems();
    } catch (err: any) {
      alert(err.message || 'Failed to adjust stock');
    } finally {
      setAdjustingInProgress(false);
    }
  };

  // Delete Action
  const handleDeleteItem = async () => {
    if (!itemToDelete) return;
    try {
      await deleteInventoryItem(itemToDelete.id);
      setItemToDelete(null);
      fetchItems();
    } catch (err: any) {
      alert(err.message || 'Failed to delete item');
    }
  };

  const resetForm = () => {
    setFormData({
      sku: '',
      name: '',
      category: 'Reagents & Kits',
      quantityOnHand: 0,
      reorderLevel: 10,
      unitCost: 0,
      unit: 'pcs',
      location: '',
      supplier: '',
      descText: '',
    });
    setEditingItem(null);
  };

  // Populate edit form
  const startEdit = (item: InventoryItemDto) => {
    const { unit, descText } = parseDescription(item.description);
    setEditingItem(item);
    setFormData({
      sku: item.sku,
      name: item.name,
      category: item.category,
      quantityOnHand: item.quantityOnHand,
      reorderLevel: item.reorderLevel,
      unitCost: item.unitCost,
      unit,
      location: item.location || '',
      supplier: item.supplier || '',
      descText,
    });
    setIsEditModalOpen(true);
  };

  // Search and filters filter-logic
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const { unit, descText } = parseDescription(item.description);
      const matchesSearch = 
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.location || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.supplier || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        descText.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
      const itemStatusLower = (item.status || '').toLowerCase();
      const selectedStatusLower = selectedStatus.toLowerCase();
      const matchesStatus = selectedStatus === 'All' || 
        itemStatusLower === selectedStatusLower ||
        (selectedStatusLower === 'low stock' && itemStatusLower === 'low-stock') ||
        (selectedStatusLower === 'low-stock' && itemStatusLower === 'low stock');

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [items, searchQuery, selectedCategory, selectedStatus]);

  // Extract Critical Items for the Warning Box
  const criticalItems = useMemo(() => {
    return items.filter(item => {
      const s = (item.status || '').toLowerCase();
      return s === 'critical' || s === 'low stock' || s === 'low-stock';
    });
  }, [items]);

  return (
    <div className="inventory-page-shell">
      {/* Header section */}
      <section className="card-panel dashboard-header-card">
        <div className="dashboard-header__top">
          <div>
            <p className="dashboard-header__label">LIS Inventory</p>
            <h1 className="dashboard-header__title page-title">
              Manage Laboratory Reagents & Consumables
            </h1>
          </div>
          <div className="dashboard-header__right">
            <button 
              className="patients-page-button patients-page-button--primary inventory-add-button"
              type="button"
              onClick={() => {
                resetForm();
                setIsAddModalOpen(true);
              }}
            >
              <Plus size={18} />
              <span>Add Stock Item</span>
            </button>
          </div>
        </div>

        {/* Dynamic KPI Stats Grid */}
        <div className="inventory-stats-grid">
          {stats.map((card, index) => (
            <StatCard key={card.title} index={index} card={card} />
          ))}
        </div>
      </section>

      {/* Main Layout Grid */}
      <div className="inventory-main-grid">
        {/* Left Side: Table & Filters */}
        <div className="inventory-table-container">
          {/* Table Card */}
          <div className="inventory-items-card card-panel">
            <div className="card-header-row">
              <div>
                <h2 className="card-section-title">Stock Overview</h2>
                <p className="card-section-subtitle">
                  Showing {filteredItems.length} items of {items.length} total.
                </p>
              </div>
            </div>

            {/* Filters Bar */}
            <div className="inventory-filters-card">
              <div className="inventory-search-box">
                <Search className="search-icon" size={18} />
                <input 
                  type="text" 
                  placeholder="Search by name, SKU code, supplier..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input"
                />
                {searchQuery && (
                  <button className="clear-search" onClick={() => setSearchQuery('')}>
                    <X size={16} />
                  </button>
                )}
              </div>

              <div className="inventory-dropdown-filters">
                <div className="filter-group">
                  <label className="filter-label">Category</label>
                  <GlassmorphismSelect
                    options={categoryOptions}
                    value={selectedCategory}
                    onChange={(val) => setSelectedCategory(val as string)}
                    isSearchable={false}
                    isClearable={false}
                    size="sm"
                  />
                </div>

                <div className="filter-group">
                  <label className="filter-label">Stock Status</label>
                  <GlassmorphismSelect
                    options={statusOptions}
                    value={selectedStatus}
                    onChange={(val) => setSelectedStatus(val as string)}
                    isSearchable={false}
                    isClearable={false}
                    size="sm"
                  />
                </div>

                <button 
                  className="reset-filters-button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                    setSelectedStatus('All');
                  }}
                  title="Reset Filters"
                >
                  <RefreshCw size={16} />
                </button>
              </div>
            </div>

            {loading ? (
              <div className="inventory-table-wrapper scrollbar-thin">
                <table className="inventory-table">
                  <thead>
                    <tr>
                      <th>Item Code / SKU</th>
                      <th>Item Name</th>
                      <th>Category</th>
                      <th>Storage Location</th>
                      <th>Quantity in Stock</th>
                      <th>Unit Cost</th>
                      <th>Total Value</th>
                      <th>Status</th>
                      <th className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: 6 }).map((_, idx) => (
                      <tr key={idx} className="pointer-events-none">
                        <td className="sku-cell font-mono">
                          <div className="h-4 w-20 bg-slate-200 rounded animate-shimmer" />
                        </td>
                        <td className="name-cell">
                          <div className="h-4 w-40 bg-slate-200 rounded animate-shimmer mb-1.5" />
                          <div className="h-3 w-28 bg-slate-100 rounded animate-shimmer" />
                        </td>
                        <td>
                          <div className="h-6 w-20 bg-slate-200 rounded-full animate-shimmer" />
                        </td>
                        <td>
                          <div className="h-4 w-24 bg-slate-200 rounded animate-shimmer" />
                        </td>
                        <td>
                          <div className="h-4 w-12 bg-slate-200 rounded animate-shimmer mb-1.5" />
                          <div className="h-2 w-20 bg-slate-200 rounded animate-shimmer" />
                        </td>
                        <td className="price-cell">
                          <div className="h-4 w-16 bg-slate-200 rounded animate-shimmer" />
                        </td>
                        <td className="price-cell">
                          <div className="h-4 w-20 bg-slate-200 rounded animate-shimmer" />
                        </td>
                        <td>
                          <div className="h-6 w-16 bg-slate-200 rounded-full animate-shimmer" />
                        </td>
                        <td className="actions-cell">
                          <div className="actions-buttons-group">
                            <div className="w-8 h-8 bg-slate-200 rounded-lg animate-shimmer" />
                            <div className="w-8 h-8 bg-slate-200 rounded-lg animate-shimmer" />
                            <div className="w-8 h-8 bg-slate-200 rounded-lg animate-shimmer" />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : error ? (
              <div className="inventory-error-state">
                <AlertTriangle size={32} />
                <p>{error}</p>
                <button className="retry-btn" onClick={fetchItems}>Retry Loading</button>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="inventory-empty-state">
                <Package size={48} />
                <p>No inventory items match your search criteria.</p>
                <button 
                  className="retry-btn" 
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                    setSelectedStatus('All');
                  }}
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="inventory-table-wrapper scrollbar-thin">
                <table className="inventory-table">
                  <thead>
                    <tr>
                      <th>Item Code / SKU</th>
                      <th>Item Name</th>
                      <th>Category</th>
                      <th>Storage Location</th>
                      <th>Quantity in Stock</th>
                      <th>Unit Cost</th>
                      <th>Total Value</th>
                      <th>Status</th>
                      <th className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredItems.map((item) => {
                      const { unit, descText } = parseDescription(item.description);
                      const itemStatusLower = (item.status || '').toLowerCase();
                      const isAdjusting = adjustingItemId === item.id;
                      const stockPercentage = Math.min(100, Math.max(0, (item.quantityOnHand / (item.reorderLevel * 2)) * 100));
                      
                      return (
                        <React.Fragment key={item.id}>
                          <tr className={
                            itemStatusLower === 'critical' ? 'row-critical' : 
                            (itemStatusLower === 'low stock' || itemStatusLower === 'low-stock') ? 'row-warning' : ''
                          }>
                            <td className="sku-cell font-mono">{item.sku}</td>
                            <td className="name-cell">
                              <div className="item-name">{item.name}</div>
                              {descText && <div className="item-desc-sub" title={descText}>{descText}</div>}
                            </td>
                            <td>
                              <span className="category-badge">{item.category}</span>
                            </td>
                            <td>
                              <div className="flex items-center gap-1 text-slate-500 text-xs">
                                <MapPin size={12} />
                                <span>{item.location || 'N/A'}</span>
                              </div>
                            </td>
                            <td>
                              <div className="qty-cell">
                                <div className="qty-numbers">
                                  <span className="qty-val font-semibold">{item.quantityOnHand}</span>
                                  <span className="qty-unit text-slate-400 text-xs ml-1">{unit}</span>
                                </div>
                                {/* Visual Stock Level Bar */}
                                <div className="stock-level-bar-bg">
                                  <div 
                                    className={`stock-level-bar-fill ${
                                      itemStatusLower === 'critical' ? 'bg-rose-500' : 
                                      (itemStatusLower === 'low stock' || itemStatusLower === 'low-stock') ? 'bg-amber-500' : 'bg-emerald-500'
                                    }`}
                                    style={{ width: `${stockPercentage}%` }}
                                  />
                                </div>
                                <span className="reorder-sub text-slate-400 text-[10px]">Min Level: {item.reorderLevel}</span>
                              </div>
                            </td>
                            <td className="price-cell font-semibold text-slate-800">₹ {item.unitCost.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</td>
                            <td className="price-cell font-bold text-slate-950">₹ {(item.quantityOnHand * item.unitCost).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</td>
                            <td>
                              <StatusBadge status={item.status} />
                            </td>
                            <td className="actions-cell">
                              <div className="actions-buttons-group">
                                <button 
                                  className={`patients-list__action-button patients-list__action-button--view ${isAdjusting ? 'active' : ''}`}
                                  title="Quick Adjust Stock"
                                  onClick={() => {
                                    if (isAdjusting) {
                                      setAdjustingItemId(null);
                                    } else {
                                      setAdjustingItemId(item.id);
                                      setAdjustQty(1);
                                      setAdjustType('in');
                                    }
                                  }}
                                >
                                  {isAdjusting ? <X size={15} /> : <PlusCircle size={15} />}
                                </button>
                                <button 
                                  className="patients-list__action-button patients-list__action-button--edit"
                                  title="Edit Item Details"
                                  onClick={() => startEdit(item)}
                                >
                                  <Edit size={14} />
                                </button>
                                <button 
                                  className="patients-list__action-button patients-list__action-button--delete"
                                  title="Delete Item"
                                  onClick={() => setItemToDelete(item)}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>

                          {/* Quick Adjust Inline panel */}
                          {isAdjusting && (
                            <tr className="quick-adjust-row">
                              <td colSpan={9}>
                                <div className="quick-adjust-panel">
                                  <div className="quick-adjust-title">
                                    <Info size={14} className="text-slate-400" />
                                    <span>Quick Stock Adjust for <strong>{item.name}</strong></span>
                                  </div>
                                  <div className="quick-adjust-controls">
                                    <div className="type-toggle">
                                      <button 
                                        className={`toggle-btn in ${adjustType === 'in' ? 'selected' : ''}`}
                                        onClick={() => setAdjustType('in')}
                                        type="button"
                                      >
                                        <PlusCircle size={14} />
                                        <span>Stock In (Add)</span>
                                      </button>
                                      <button 
                                        className={`toggle-btn out ${adjustType === 'out' ? 'selected' : ''}`}
                                        onClick={() => setAdjustType('out')}
                                        type="button"
                                      >
                                        <MinusCircle size={14} />
                                        <span>Stock Out (Consume)</span>
                                      </button>
                                    </div>
                                    <div className="input-group">
                                      <input 
                                        type="number" 
                                        min="1"
                                        value={adjustQty || ''}
                                        onChange={(e) => setAdjustQty(Math.max(0, parseInt(e.target.value) || 0))}
                                        placeholder="Quantity"
                                        className="adjust-qty-input"
                                      />
                                      <span className="unit-label text-slate-500">{unit}</span>
                                    </div>
                                    <button 
                                      className="btn-confirm-adjust"
                                      onClick={() => handleQuickAdjust(item)}
                                      disabled={adjustQty <= 0 || adjustingInProgress}
                                    >
                                      {adjustingInProgress ? '...' : <Check size={16} />}
                                    </button>
                                    <button 
                                      className="btn-cancel-adjust"
                                      onClick={() => setAdjustingItemId(null)}
                                      disabled={adjustingInProgress}
                                    >
                                      <X size={16} />
                                    </button>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Reorder Center */}
        <div className="inventory-sidebar-container">
          <section className="card-panel reorder-alerts-card">
            <div className="sidebar-header">
              <AlertTriangle className="text-amber-500" size={20} />
              <div>
                <h3 className="sidebar-title">Reorder Alert Center</h3>
                <p className="sidebar-subtitle">Items requiring urgent stock replenishment.</p>
              </div>
            </div>

            <div className="alerts-list scrollbar-thin">
              {criticalItems.length === 0 ? (
                <div className="sidebar-empty">
                  <Check className="text-emerald-500" size={32} />
                  <p>All laboratory supplies are currently well-stocked. No actions needed.</p>
                </div>
              ) : (
                criticalItems.map((item) => {
                  const { unit } = parseDescription(item.description);
                  const isCritical = (item.status || '').toLowerCase() === 'critical';
                  
                  return (
                    <div key={item.id} className={`alert-item-box ${isCritical ? 'critical' : 'warning'}`}>
                      <div className="alert-item-top">
                        <span className="alert-item-name font-semibold text-slate-800">{item.name}</span>
                        <span className={`alert-badge ${isCritical ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                          {item.status}
                        </span>
                      </div>
                      <div className="alert-item-meta">
                        <span>SKU: {item.sku}</span>
                        <span>Location: {item.location || 'N/A'}</span>
                      </div>
                      <div className="alert-item-qty">
                        <span>Stock: <strong className={isCritical ? 'text-red-600' : 'text-amber-600'}>{item.quantityOnHand} {unit}</strong></span>
                        <span>Min Reorder Level: <strong>{item.reorderLevel} {unit}</strong></span>
                      </div>
                      <div className="alert-item-action">
                        <button 
                          className="replenish-btn"
                          onClick={() => {
                            setAdjustingItemId(item.id);
                            setAdjustQty(item.reorderLevel * 2 - item.quantityOnHand);
                            setAdjustType('in');
                          }}
                        >
                          Quick Restock
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* Supplier Directory Panel */}
          <section className="card-panel supplier-directory-card">
            <h3 className="sidebar-title flex items-center gap-2">
              <User size={18} className="text-indigo-500" />
              <span>Lab Vendors & Suppliers</span>
            </h3>
            <p className="sidebar-subtitle mb-4">Quick references for lab supplier contacts.</p>
            <div className="supplier-list">
              <div className="supplier-row">
                <div className="supplier-logo-placeholder bg-blue-100 text-blue-700 font-bold">BD</div>
                <div>
                  <h4 className="supplier-name">BD Diagnostics</h4>
                  <p className="supplier-contact">+1 800 238 2300 | bd.support@diagnostics.com</p>
                </div>
              </div>
              <div className="supplier-row">
                <div className="supplier-logo-placeholder bg-purple-100 text-purple-700 font-bold">RD</div>
                <div>
                  <h4 className="supplier-name">Roche Diagnostics</h4>
                  <p className="supplier-contact">+91 22 6628 8000 | support.roche@roche.com</p>
                </div>
              </div>
              <div className="supplier-row">
                <div className="supplier-logo-placeholder bg-emerald-100 text-emerald-700 font-bold">AL</div>
                <div>
                  <h4 className="supplier-name">Abbott Laboratories</h4>
                  <p className="supplier-contact">+1 800 227 0100 | support@abbottdiagnostics.com</p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Add Item Modal */}
      {isAddModalOpen && createPortal(
        <div className="inventory-modal-backdrop" onClick={() => setIsAddModalOpen(false)}>
          <div className="inventory-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2 className="modal-title">Add New Inventory Item</h2>
                <p className="modal-subtitle">Create a new lab supply record in the stock system.</p>
              </div>
              <button className="modal-close-btn" onClick={() => setIsAddModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="modal-form">
              <div className="form-grid">
                <div className="form-group-item">
                  <label className="form-label">SKU / Item Code *</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.sku} 
                    onChange={(e) => setFormData({...formData, sku: e.target.value})}
                    placeholder="e.g. REAG-007" 
                    className="form-input"
                  />
                </div>
                <div className="form-group-item">
                  <label className="form-label">Item Name *</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.name} 
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="e.g. EDTA Purple Tubes" 
                    className="form-input"
                  />
                </div>
                <div className="form-group-item">
                  <label className="form-label">Category *</label>
                  <GlassmorphismSelect
                    options={modalCategoryOptions}
                    value={formData.category}
                    onChange={(val) => setFormData({...formData, category: val as string})}
                    isSearchable={false}
                    isClearable={false}
                    size="md"
                  />
                </div>
                <div className="form-group-item">
                  <label className="form-label">Quantity on Hand *</label>
                  <input 
                    type="number" 
                    min="0" 
                    required 
                    value={formData.quantityOnHand} 
                    onChange={(e) => setFormData({...formData, quantityOnHand: Number(e.target.value)})}
                    className="form-input"
                  />
                </div>
                <div className="form-group-item">
                  <label className="form-label">Reorder Level *</label>
                  <input 
                    type="number" 
                    min="0" 
                    required 
                    value={formData.reorderLevel} 
                    onChange={(e) => setFormData({...formData, reorderLevel: Number(e.target.value)})}
                    className="form-input"
                  />
                </div>
                <div className="form-group-item">
                  <label className="form-label">Unit Cost (₹) *</label>
                  <input 
                    type="number" 
                    min="0" 
                    step="0.01" 
                    required 
                    value={formData.unitCost} 
                    onChange={(e) => setFormData({...formData, unitCost: Number(e.target.value)})}
                    className="form-input"
                  />
                </div>
                <div className="form-group-item">
                  <label className="form-label">Stock Unit *</label>
                  <GlassmorphismSelect
                    options={unitOptions}
                    value={formData.unit}
                    onChange={(val) => setFormData({...formData, unit: val as string})}
                    isSearchable={false}
                    isClearable={false}
                    size="md"
                  />
                </div>
                <div className="form-group-item">
                  <label className="form-label">Storage Location</label>
                  <input 
                    type="text" 
                    value={formData.location} 
                    onChange={(e) => setFormData({...formData, location: e.target.value})}
                    placeholder="e.g. Fridge 1, Shelf B" 
                    className="form-input"
                  />
                </div>
                <div className="form-group-item col-span-2">
                  <label className="form-label">Vendor / Supplier</label>
                  <input 
                    type="text" 
                    value={formData.supplier} 
                    onChange={(e) => setFormData({...formData, supplier: e.target.value})}
                    placeholder="e.g. Roche Diagnostics" 
                    className="form-input"
                  />
                </div>
                <div className="form-group-item col-span-2">
                  <label className="form-label">Description & Usage Details</label>
                  <textarea 
                    value={formData.descText} 
                    onChange={(e) => setFormData({...formData, descText: e.target.value})}
                    placeholder="Add description and laboratory instructions for this supply..." 
                    className="form-textarea"
                    rows={3}
                  />
                </div>
              </div>
              <div className="modal-actions-bar">
                <button type="button" className="btn-modal-cancel" onClick={() => setIsAddModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-modal-save">
                  Add Supply Item
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Edit Item Modal */}
      {isEditModalOpen && createPortal(
        <div className="inventory-modal-backdrop" onClick={() => setIsEditModalOpen(false)}>
          <div className="inventory-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2 className="modal-title">Edit Supply Details</h2>
                <p className="modal-subtitle">Modify inventory details for item {editingItem?.sku}.</p>
              </div>
              <button className="modal-close-btn" onClick={() => setIsEditModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="modal-form">
              <div className="form-grid">
                <div className="form-group-item">
                  <label className="form-label">SKU / Item Code *</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.sku} 
                    onChange={(e) => setFormData({...formData, sku: e.target.value})}
                    className="form-input"
                    disabled
                  />
                </div>
                <div className="form-group-item">
                  <label className="form-label">Item Name *</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.name} 
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="form-input"
                  />
                </div>
                <div className="form-group-item">
                  <label className="form-label">Category *</label>
                  <GlassmorphismSelect
                    options={modalCategoryOptions}
                    value={formData.category}
                    onChange={(val) => setFormData({...formData, category: val as string})}
                    isSearchable={false}
                    isClearable={false}
                    size="md"
                  />
                </div>
                <div className="form-group-item">
                  <label className="form-label">Quantity on Hand *</label>
                  <input 
                    type="number" 
                    min="0" 
                    required 
                    value={formData.quantityOnHand} 
                    onChange={(e) => setFormData({...formData, quantityOnHand: Number(e.target.value)})}
                    className="form-input"
                  />
                </div>
                <div className="form-group-item">
                  <label className="form-label">Reorder Level *</label>
                  <input 
                    type="number" 
                    min="0" 
                    required 
                    value={formData.reorderLevel} 
                    onChange={(e) => setFormData({...formData, reorderLevel: Number(e.target.value)})}
                    className="form-input"
                  />
                </div>
                <div className="form-group-item">
                  <label className="form-label">Unit Cost (₹) *</label>
                  <input 
                    type="number" 
                    min="0" 
                    step="0.01" 
                    required 
                    value={formData.unitCost} 
                    onChange={(e) => setFormData({...formData, unitCost: Number(e.target.value)})}
                    className="form-input"
                  />
                </div>
                <div className="form-group-item">
                  <label className="form-label">Stock Unit *</label>
                  <GlassmorphismSelect
                    options={unitOptions}
                    value={formData.unit}
                    onChange={(val) => setFormData({...formData, unit: val as string})}
                    isSearchable={false}
                    isClearable={false}
                    size="md"
                  />
                </div>
                <div className="form-group-item">
                  <label className="form-label">Storage Location</label>
                  <input 
                    type="text" 
                    value={formData.location} 
                    onChange={(e) => setFormData({...formData, location: e.target.value})}
                    className="form-input"
                  />
                </div>
                <div className="form-group-item col-span-2">
                  <label className="form-label">Vendor / Supplier</label>
                  <input 
                    type="text" 
                    value={formData.supplier} 
                    onChange={(e) => setFormData({...formData, supplier: e.target.value})}
                    className="form-input"
                  />
                </div>
                <div className="form-group-item col-span-2">
                  <label className="form-label">Description & Usage Details</label>
                  <textarea 
                    value={formData.descText} 
                    onChange={(e) => setFormData({...formData, descText: e.target.value})}
                    className="form-textarea"
                    rows={3}
                  />
                </div>
              </div>
              <div className="modal-actions-bar">
                <button type="button" className="btn-modal-cancel" onClick={() => setIsEditModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-modal-save">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Delete Confirmation Modal */}
      {itemToDelete && createPortal(
        <div className="inventory-modal-backdrop" onClick={() => setItemToDelete(null)}>
          <div className="inventory-delete-modal" onClick={(e) => e.stopPropagation()}>
            <div className="delete-modal-icon">
              <AlertTriangle size={36} />
            </div>
            <h3 className="delete-modal-title">Delete Inventory Item</h3>
            <p className="delete-modal-text">
              Are you sure you want to delete <strong>{itemToDelete.name}</strong> ({itemToDelete.sku})? 
              This action cannot be undone and will remove it from LIS stock databases.
            </p>
            <div className="delete-modal-actions">
              <button className="btn-delete-cancel" onClick={() => setItemToDelete(null)}>
                Cancel
              </button>
              <button className="btn-delete-confirm" onClick={handleDeleteItem}>
                Delete Item
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
