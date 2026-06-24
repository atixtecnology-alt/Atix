import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import {
  IndianRupee,
  CheckCircle,
  Clock,
  AlertTriangle,
  Search,
  Trash2,
  Download,
  Mail,
  RefreshCw,
  X,
  ChevronRight,
  Printer,
  Check,
  Filter,
  FilePlus,
  FileMinus,
  History,
  Plus,
  MoreHorizontal,
  ArrowUpDown
} from 'lucide-react';
import { getStoredSettings } from '../lib/settings';
import {
  getInvoices,
  markInvoiceAsPaid,
  deleteInvoice,
  calculateBillingStats,
  InvoiceDto,
  createInvoice
} from '../api/invoices';
import { getPatients, PatientDto } from '../api/patients';
import { StatCard } from '../components/StatCard';
import { GlassmorphismSelect } from '../components/GlassmorphismSelect';
import '../pages/DashboardPage-Components.css';
import './BillingPage.css';

// Helper to format Date string cleanly
function formatDate(isoString?: string) {
  if (!isoString) return 'N/A';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return isoString;
  }
}

// Helper to calculate due date subtext badge style
function calculateDueSubtext(invoice: InvoiceDto) {
  if (invoice.status.toLowerCase() === 'paid') {
    return <div className="due-subtext paid">(Paid)</div>;
  }
  const dueDate = new Date(invoice.due);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  dueDate.setHours(0, 0, 0, 0);
  const diffTime = dueDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays < 0) {
    const absDays = Math.abs(diffDays);
    return <div className="due-subtext overdue">{absDays} {absDays === 1 ? 'day' : 'days'} overdue</div>;
  } else if (diffDays === 0) {
    return <div className="due-subtext warning">Due today</div>;
  } else {
    return <div className="due-subtext warning">{diffDays} {diffDays === 1 ? 'day' : 'days'} left</div>;
  }
}

export function BillingPage() {
  const navigate = useNavigate();
  const settings = useMemo(() => getStoredSettings(), []);
  const labDetails = settings.labDetails;
  const billing = settings.billing;
  const taxRateValue = useMemo(() => parseFloat(billing.taxRate) || 18, [billing.taxRate]);


  // State Variables
  const [invoices, setInvoices] = useState<InvoiceDto[]>([]);
  const [patients, setPatients] = useState<PatientDto[]>([]);
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceDto | null>(null);

  // Loading & Error States
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Paid' | 'Unpaid' | 'Overdue'>('All');

  // Create Invoice Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [invoiceNotes, setInvoiceNotes] = useState('');
  const [invoiceItems, setInvoiceItems] = useState<Array<{ description: string; rate: number; amount: number }>>([
    { description: 'Diagnostics Services', rate: 0, amount: 0 }
  ]);
  const [isSavingInvoice, setIsSavingInvoice] = useState(false);
  const [invoiceErrors, setInvoiceErrors] = useState<Record<string, string>>({});
  const [activeActionMenuId, setActiveActionMenuId] = useState<string | null>(null);

  // Fetch Invoices and Patients
  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const [invoiceData, patientData] = await Promise.all([
        getInvoices(),
        getPatients().catch(() => [])
      ]);
      setInvoices(invoiceData);
      setPatients(patientData);

      // Auto-select first invoice if available and none selected
      if (invoiceData.length > 0 && !selectedInvoice) {
        setSelectedInvoice(invoiceData[0]);
      } else if (selectedInvoice) {
        // Refresh selected invoice data if it exists in refreshed list
        const updated = invoiceData.find(inv => inv.id === selectedInvoice.id);
        if (updated) setSelectedInvoice(updated);
      }
    } catch (err: any) {
      console.error('Failed to load billing data', err);
      setError(err?.message || 'Failed to fetch billing records. Please check backend server.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedInvoice]);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (isCreateModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isCreateModalOpen]);

  useEffect(() => {
    const handleDocumentClick = () => {
      setActiveActionMenuId(null);
    };
    document.addEventListener('click', handleDocumentClick);
    return () => {
      document.removeEventListener('click', handleDocumentClick);
    };
  }, []);

  // Actions
  const handleMarkAsPaid = async (invoiceId: string) => {
    try {
      const updated = await markInvoiceAsPaid(invoiceId);
      if (updated) {
        setInvoices(prev => prev.map(inv => inv.id === invoiceId ? { ...inv, status: 'Paid', paidAt: new Date().toISOString() } : inv));
        if (selectedInvoice && selectedInvoice.id === invoiceId) {
          setSelectedInvoice(prev => prev ? { ...prev, status: 'Paid', paidAt: new Date().toISOString() } : null);
        }
      }
    } catch (err: any) {
      alert(err?.message || 'Failed to mark invoice as paid');
    }
  };

  const handleDeleteInvoice = async (invoiceId: string) => {
    if (!window.confirm('Are you sure you want to permanently delete this invoice? This cannot be undone.')) {
      return;
    }
    try {
      await deleteInvoice(invoiceId);
      setInvoices(prev => prev.filter(inv => inv.id !== invoiceId));
      if (selectedInvoice && selectedInvoice.id === invoiceId) {
        setSelectedInvoice(null);
      }
    } catch (err: any) {
      alert(err?.message || 'Failed to delete invoice');
    }
  };

  const handleReceivePaymentClick = async () => {
    if (!selectedInvoice) {
      alert('Please select an unpaid invoice from the list first.');
      return;
    }
    if (selectedInvoice.status.toLowerCase() === 'paid') {
      alert('This invoice is already fully paid.');
      return;
    }
    if (window.confirm(`Receive payment of ₹${selectedInvoice.amount} for ${selectedInvoice.patient}?`)) {
      await handleMarkAsPaid(selectedInvoice.id);
    }
  };

  const handleCreditNoteClick = () => {
    alert('Credit Note / Adjustment tool is not available in the offline demo. In a live system, this registers a transaction credit against the patient account.');
  };

  const handlePaymentHistoryClick = () => {
    setStatusFilter('Paid');
    const element = document.querySelector('.billing-invoices-section');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleCreateInvoiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientId) {
      setInvoiceErrors(prev => ({ ...prev, patient: 'Please select a patient' }));
      return;
    }
    const patient = patients.find(p => p.id === selectedPatientId || p.patientIdentifier === selectedPatientId);
    if (!patient) return;

    const validItems = invoiceItems.filter(item => item.description.trim() !== '');
    if (validItems.length === 0) {
      alert('Please add at least one item description');
      return;
    }

    setIsSavingInvoice(true);
    try {
      const grandTotal = validItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
      const sub = parseFloat((grandTotal / (1 + taxRateValue / 100)).toFixed(2));
      const tx = parseFloat((grandTotal - sub).toFixed(2));

      const invoicePayload = {
        patient: `${patient.firstName} ${patient.lastName}`,
        patientId: patient.patientIdentifier || patient.id,
        amount: grandTotal,
        tax: tx,
        status: 'Unpaid',
        notes: invoiceNotes,
        date: new Date().toISOString(),
        due: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      };

      const newInv = await createInvoice(invoicePayload);
      if (newInv) {
        // Reset form
        setSelectedPatientId('');
        setInvoiceNotes('');
        setInvoiceItems([{ description: 'Diagnostics Services', rate: 0, amount: 0 }]);
        setIsCreateModalOpen(false);
        setInvoiceErrors({});
        // Refresh list
        await loadData();
        alert('Invoice created successfully!');
      }
    } catch (err: any) {
      alert(err?.message || 'Failed to create invoice');
    } finally {
      setIsSavingInvoice(false);
    }
  };



  // Calculations
  const stats = useMemo(() => {
    const defaultStats = { total: 0, paid: 0, outstanding: 0, overdue: 0 };
    if (!invoices.length) return defaultStats;

    return invoices.reduce((acc, inv) => {
      const statusLower = inv.status.toLowerCase();
      acc.total += inv.amount;
      if (statusLower === 'paid') {
        acc.paid += inv.amount;
      } else if (statusLower === 'overdue') {
        acc.overdue += inv.amount;
      } else {
        acc.outstanding += inv.amount;
      }
      return acc;
    }, defaultStats);
  }, [invoices]);

  const filteredInvoices = useMemo(() => {
    return invoices.filter(inv => {
      const numberMatches = (inv.invoiceNumber || inv.id || '').toLowerCase().includes(searchQuery.toLowerCase());
      const patientMatches = (inv.patient || '').toLowerCase().includes(searchQuery.toLowerCase());
      const queryMatches = numberMatches || patientMatches;

      if (!queryMatches) return false;
      if (statusFilter === 'All') return true;

      const statusLower = inv.status.toLowerCase();
      if (statusFilter === 'Paid') return statusLower === 'paid';
      if (statusFilter === 'Unpaid') return statusLower === 'unpaid';
      if (statusFilter === 'Overdue') return statusLower === 'overdue';
      return true;
    });
  }, [invoices, searchQuery, statusFilter]);

  // Selected Invoice Subtotal Calculations
  const currentInvoiceDetails = useMemo(() => {
    if (!selectedInvoice) return null;
    const total = selectedInvoice.amount;
    const subtotal = parseFloat((total / (1 + taxRateValue / 100)).toFixed(2));
    const tax = parseFloat((total - subtotal).toFixed(2));
    return {
      subtotal,
      tax,
      total
    };
  }, [selectedInvoice, taxRateValue]);

  // Stats cards definition for StatCard component
  const statCards = useMemo(
    () => [
      {
        title: 'Total Volume',
        value: `₹ ${stats.total}`,
        change: `+${invoices.length}`,
        compare: 'Total invoices generated',
        icon: 'rupee',
        accent: 'from-blue-500 to-indigo-500',
      },
      {
        title: 'Collected',
        value: `₹ ${stats.paid}`,
        change: stats.total > 0 ? `+${Math.round((stats.paid / stats.total) * 100)}%` : '0%',
        compare: 'Collection rate',
        icon: 'check-circle',
        accent: 'from-emerald-500 to-cyan-500',
      },
      {
        title: 'Outstanding',
        value: `₹ ${stats.outstanding}`,
        change: stats.total > 0 ? `${Math.round((stats.outstanding / stats.total) * 100)}%` : '0%',
        compare: 'Receivables rate',
        icon: 'file-text',
        accent: 'from-orange-500 to-red-500',
      },
      {
        title: 'Overdue',
        value: `₹ ${stats.overdue}`,
        change: `+${invoices.filter(i => i.status.toLowerCase() === 'overdue').length}`,
        compare: 'Overdue accounts',
        icon: 'alert-triangle',
        accent: 'from-rose-500 to-orange-400',
      },
    ],
    [stats, invoices]
  );

  return (
    <div className="billing-page-shell">
      {/* HEADER SECTION WITH NESTED STATS */}
      <section className="card-panel dashboard-header-card">
        <div className="dashboard-header__top">
          <div>
            <p className="dashboard-header__label">Financial Ledger</p>
            <h1 className="dashboard-header__title page-title">Billing & Invoices</h1>
          </div>
          <div className="dashboard-header__right">
            <button
              className={`billing-refresh-btn ${refreshing ? 'spinning' : ''}`}
              onClick={() => loadData(true)}
              title="Refresh ledger data"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </div>

        {/* NESTED STATS METRICS GRID */}
        <div className="dashboard-stats-grid">
          {loading ? (
            Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="stat-card card-panel rounded-3xl p-5 bg-white/80 border border-white/20 animate-pulse">
                <div className="flex justify-between items-start mb-4">
                  <div className="h-4 w-24 bg-slate-200 rounded animate-shimmer" />
                  <div className="h-10 w-10 rounded-xl bg-slate-200 animate-shimmer" />
                </div>
                <div className="h-8 w-20 bg-slate-200 rounded animate-shimmer mb-3" />
                <div className="flex gap-2">
                  <div className="h-3.5 w-8 bg-slate-200 rounded animate-shimmer" />
                  <div className="h-3.5 w-24 bg-slate-200 rounded animate-shimmer" />
                </div>
              </div>
            ))
          ) : (
            statCards.map((card, index) => (
              <StatCard key={card.title} index={index} card={card} />
            ))
          )}
        </div>
      </section>

      {/* MAIN TWO-COLUMN CONTENT GRID */}
      {loading ? (
        <div className="billing-main-grid animate-pulse">
          {/* Left Panel List Skeleton */}
          <div className="billing-invoices-section card-panel p-5 bg-white/80 border border-slate-200/50 rounded-3xl">
            <div className="h-12 w-full bg-slate-100 rounded-2xl animate-shimmer mb-4" />
            <div className="h-10 w-full bg-slate-100 rounded-2xl animate-shimmer mb-6" />
            <div className="space-y-4">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="flex justify-between items-center py-3.5 border-b border-slate-100">
                  <div className="h-4 w-28 bg-slate-200 rounded animate-shimmer" />
                  <div className="h-4 w-44 bg-slate-200 rounded animate-shimmer" />
                  <div className="h-4 w-16 bg-slate-200 rounded animate-shimmer" />
                  <div className="h-6 w-20 bg-slate-200 rounded-full animate-shimmer" />
                </div>
              ))}
            </div>
          </div>
          {/* Right Panel Preview Skeleton */}
          <div className="billing-invoice-preview card-root p-5 bg-white/80 border border-slate-200/50 rounded-3xl">
            <div className="flex justify-between items-center mb-6">
              <div className="h-5 w-40 bg-slate-200 rounded animate-shimmer" />
              <div className="h-8 w-8 bg-slate-200 rounded-full animate-shimmer" />
            </div>
            <div className="space-y-6">
              <div className="h-24 w-full bg-slate-100 rounded-2xl animate-shimmer" />
              <div className="h-16 w-full bg-slate-100 rounded-2xl animate-shimmer" />
              <div className="space-y-3">
                <div className="h-4 w-full bg-slate-200 rounded animate-shimmer" />
                <div className="h-4 w-5/6 bg-slate-200 rounded animate-shimmer" />
                <div className="h-4 w-4/6 bg-slate-200 rounded animate-shimmer" />
              </div>
              <div className="h-12 w-full bg-slate-200 rounded-xl animate-shimmer" />
            </div>
          </div>
        </div>
      ) : error ? (
        <div className="billing-empty-container">
          <AlertTriangle className="billing-empty-icon" style={{ color: '#ef4444' }} />
          <h3 className="billing-empty-title">Failed to load billing</h3>
          <p className="billing-empty-desc">{error}</p>
          <button className="billing-btn secondary" onClick={() => loadData()}>
            Retry Connection
          </button>
        </div>
      ) : (
        <div className="billing-main-grid">
          {/* LEFT PANEL: TABLE LIST */}
          <div className="billing-invoices-section">
            {/* Search and Filters */}
            <div className="billing-controls-card">
              <div className="billing-search-box">
                <Search className="billing-search-icon" />
                <input
                  type="text"
                  placeholder="Search invoice by ID, patient name..."
                  className="billing-search-input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="billing-filter-row">
                <div className="billing-filter-tabs">
                  {(['All', 'Paid', 'Unpaid', 'Overdue'] as const).map(tab => (
                    <button
                      key={tab}
                      className={`filter-tab ${statusFilter === tab ? 'active' : ''}`}
                      onClick={() => setStatusFilter(tab)}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
                <span className="billing-count-label">
                  Showing {filteredInvoices.length} of {invoices.length} invoices
                </span>
              </div>

              {/* Table */}
              {filteredInvoices.length === 0 ? (
                <div className="billing-empty-container">
                  <div className="billing-empty-icon">📄</div>
                  <h3 className="billing-empty-title">No invoices found</h3>
                  <p className="billing-empty-desc">
                    Try adjusting your filters or search keywords.
                  </p>
                </div>
              ) : (
                <div className="billing-table-wrapper">
                  <table className="billing-invoices-table">
                    <thead>
                      <tr>
                        <th style={{ width: '40px' }}>
                          <input type="checkbox" className="billing-header-checkbox" disabled />
                        </th>
                        <th>Invoice No.</th>
                        <th>Patient / Client</th>
                        <th>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            Invoice Date <ArrowUpDown size={13} style={{ opacity: 0.7 }} />
                          </div>
                        </th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Due Date</th>
                        <th style={{ textAlign: 'center' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredInvoices.map((invoice) => {
                        const statusLower = invoice.status.toLowerCase();
                        const isSelected = selectedInvoice?.id === invoice.id;
                        const isMenuOpen = activeActionMenuId === invoice.id;
                        return (
                          <tr
                            key={invoice.id}
                            className={`billing-table-row ${isSelected ? 'selected' : ''}`}
                            onClick={() => setSelectedInvoice(invoice)}
                          >
                            <td onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                className="billing-row-checkbox"
                                checked={isSelected}
                                onChange={() => setSelectedInvoice(invoice)}
                              />
                            </td>
                            <td className="billing-table-invoice-number">
                              {invoice.invoiceNumber || invoice.id.slice(0, 12)}
                            </td>
                            <td>
                              <div className="billing-patient-name">{invoice.patient}</div>
                              <div className="billing-patient-id">PID: {invoice.patientId || 'P-000000'}</div>
                            </td>
                            <td className="billing-table-bold-text">
                              {formatDate(invoice.date)}
                            </td>
                            <td className="billing-table-amount-bold">
                              ₹{invoice.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </td>
                            <td>
                              <span className={`invoice-status-badge ${statusLower}`}>
                                {invoice.status}
                              </span>
                            </td>
                            <td>
                              <div className="billing-table-bold-text">{formatDate(invoice.due)}</div>
                              {calculateDueSubtext(invoice)}
                            </td>
                            <td onClick={(e) => e.stopPropagation()} style={{ position: 'relative', textAlign: 'center' }}>
                              <button
                                type="button"
                                className={`billing-row-btn actions-menu-trigger ${isMenuOpen ? 'active' : ''}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveActionMenuId(isMenuOpen ? null : invoice.id);
                                }}
                                title="Invoice Actions"
                              >
                                <MoreHorizontal size={16} />
                              </button>

                              {isMenuOpen && (
                                <div className="actions-menu-dropdown">
                                  <button
                                    type="button"
                                    className="dropdown-item"
                                    onClick={() => {
                                      setSelectedInvoice(invoice);
                                      setActiveActionMenuId(null);
                                    }}
                                  >
                                    View Details
                                  </button>
                                  {statusLower !== 'paid' && (
                                    <button
                                      type="button"
                                      className="dropdown-item pay"
                                      onClick={() => {
                                        handleMarkAsPaid(invoice.id);
                                        setActiveActionMenuId(null);
                                      }}
                                    >
                                      Mark as Paid
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    className="dropdown-item delete"
                                    onClick={() => {
                                      handleDeleteInvoice(invoice.id);
                                      setActiveActionMenuId(null);
                                    }}
                                  >
                                    Delete Invoice
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT PANEL COLUMN: QUICK ACTIONS & RECEIPT PREVIEW */}
          <div className="billing-right-column">
            
            {/* Quick Actions Panel */}
            <div className="billing-quick-actions-card">
              <h3>Quick Actions</h3>
              <div className="quick-actions-grid">
                
                {/* Create Invoice */}
                <button
                  type="button"
                  className="quick-action-item"
                  onClick={() => {
                    navigate('/generate-bill');
                  }}
                  title="Create a new invoice"
                >
                  <div className="quick-action-icon-wrap purple">
                    <FilePlus size={22} />
                  </div>
                  <span className="quick-action-label">Create<br />Invoice</span>
                </button>

                {/* Receive Payment */}
                <button
                  type="button"
                  className="quick-action-item"
                  onClick={handleReceivePaymentClick}
                  title="Mark selected invoice as paid"
                >
                  <div className="quick-action-icon-wrap green">
                    <IndianRupee size={22} />
                  </div>
                  <span className="quick-action-label">Receive<br />Payment</span>
                </button>

                {/* Credit Note */}
                <button
                  type="button"
                  className="quick-action-item"
                  onClick={handleCreditNoteClick}
                  title="Issue credit note/adjustment"
                >
                  <div className="quick-action-icon-wrap orange">
                    <FileMinus size={22} />
                  </div>
                  <span className="quick-action-label">Credit<br />Note</span>
                </button>

                {/* Payment History */}
                <button
                  type="button"
                  className="quick-action-item"
                  onClick={handlePaymentHistoryClick}
                  title="View paid invoices history"
                >
                  <div className="quick-action-icon-wrap blue">
                    <History size={22} />
                  </div>
                  <span className="quick-action-label">Payment<br />History</span>
                </button>
                
              </div>
            </div>


          </div>
        </div>
      )}

      {/* CREATE INVOICE MODAL */}
      {isCreateModalOpen && createPortal(
        <div className="invoice-modal-overlay">
          <div className="invoice-modal">
            <div className="invoice-modal-header">
              <h2>Create New Invoice</h2>
              <button
                className="billing-close-btn"
                onClick={() => {
                  setIsCreateModalOpen(false);
                  setInvoiceErrors({});
                }}
                type="button"
              >
                <X />
              </button>
            </div>
            
            <form onSubmit={handleCreateInvoiceSubmit}>
              <div className="invoice-modal-content">
                <div className="invoice-modal-grid">
                  
                  {/* Left Column: Patient Selection & Notes */}
                  <div className="invoice-modal-left">
                    <div className="form-group">
                      <label htmlFor="patient-select">Patient</label>
                      <select
                        id="patient-select"
                        className={`form-select ${invoiceErrors.patient ? 'error' : ''}`}
                        value={selectedPatientId}
                        onChange={(e) => {
                          setSelectedPatientId(e.target.value);
                          setInvoiceErrors(prev => ({ ...prev, patient: '' }));
                        }}
                      >
                        <option value="">-- Select Patient --</option>
                        {patients.map(p => (
                          <option key={p.id} value={p.id}>
                            {p.firstName} {p.lastName} ({p.patientIdentifier || 'N/A'})
                          </option>
                        ))}
                      </select>
                      {invoiceErrors.patient && (
                        <span className="form-error-msg">{invoiceErrors.patient}</span>
                      )}
                    </div>

                    {selectedPatientId && (
                      <div className="patient-brief-card" style={{ marginTop: '0.5rem' }}>
                        {(() => {
                          const patient = patients.find(p => p.id === selectedPatientId);
                          if (!patient) return null;
                          return (
                            <div className="patient-brief-info">
                              <div className="patient-brief-item">
                                <strong>Gender:</strong> {patient.gender}
                              </div>
                              <div className="patient-brief-item">
                                <strong>DOB:</strong> {formatDate(patient.dateOfBirth)}
                              </div>
                              {patient.phone && (
                                <div className="patient-brief-item">
                                  <strong>Phone:</strong> {patient.phone}
                                </div>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    )}

                    <div className="form-group" style={{ marginTop: '0.75rem' }}>
                      <label htmlFor="invoice-notes">Notes / Observations</label>
                      <textarea
                        id="invoice-notes"
                        className="form-input"
                        rows={3}
                        style={{ resize: 'vertical', minHeight: '80px', fontFamily: 'inherit' }}
                        placeholder="Add special instructions, comments, or references..."
                        value={invoiceNotes}
                        onChange={(e) => setInvoiceNotes(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Right Column: Items Builder & Subtotals */}
                  <div className="invoice-modal-right">
                    <div className="invoice-items-builder">
                      <div className="builder-header-row">
                        <h3>Services & Charges</h3>
                        <button
                          type="button"
                          className="add-item-trigger"
                          onClick={() => setInvoiceItems(prev => [...prev, { description: '', rate: 0, amount: 0 }])}
                        >
                          <Plus size={14} /> Add Item
                        </button>
                      </div>

                      <div style={{ maxHeight: '180px', overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
                        <table className="items-builder-table">
                          <thead>
                            <tr>
                              <th>Description</th>
                              <th style={{ width: '100px' }}>Rate (₹)</th>
                              <th style={{ width: '40px' }}></th>
                            </tr>
                          </thead>
                          <tbody>
                            {invoiceItems.map((item, idx) => (
                              <tr key={idx}>
                                <td>
                                  <input
                                    type="text"
                                    className="builder-item-input"
                                    placeholder="e.g. CBC Test, Consultant Fee"
                                    value={item.description}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setInvoiceItems(prev => prev.map((it, i) => i === idx ? { ...it, description: val } : it));
                                    }}
                                    required
                                  />
                                </td>
                                <td>
                                  <input
                                    type="number"
                                    className="builder-item-input"
                                    style={{ textAlign: 'right' }}
                                    placeholder="0.00"
                                    value={item.rate || ''}
                                    onChange={(e) => {
                                      const val = parseFloat(e.target.value) || 0;
                                      setInvoiceItems(prev => prev.map((it, i) => i === idx ? { ...it, rate: val, amount: val } : it));
                                    }}
                                    min="0"
                                    required
                                  />
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                  {invoiceItems.length > 1 && (
                                    <button
                                      type="button"
                                      className="builder-delete-btn"
                                      onClick={() => setInvoiceItems(prev => prev.filter((_, i) => i !== idx))}
                                      title="Remove Item"
                                    >
                                      <Trash2 />
                                    </button>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Calculations Summary */}
                    <div className="modal-pricing-summary" style={{ marginTop: '0.75rem' }}>
                      {(() => {
                        const grandTotal = invoiceItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
                        const subtotal = parseFloat((grandTotal / (1 + taxRateValue / 100)).toFixed(2));
                        const tax = parseFloat((grandTotal - subtotal).toFixed(2));
                        return (
                          <>
                            <div className="pricing-summary-row">
                              <span>Subtotal</span>
                              <span>₹ {subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                            </div>
                            <div className="pricing-summary-row">
                              <span>Tax ({taxRateValue}%)</span>
                              <span>₹ {tax.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                            </div>
                            <div className="pricing-summary-row total">
                              <span>Grand Total</span>
                              <strong>₹ {grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="invoice-modal-footer">
                <button
                  type="button"
                  className="billing-btn secondary"
                  onClick={() => {
                    setIsCreateModalOpen(false);
                    setInvoiceErrors({});
                  }}
                  disabled={isSavingInvoice}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="billing-btn primary"
                  disabled={isSavingInvoice}
                >
                  {isSavingInvoice ? 'Generating...' : 'Generate Invoice'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
