import React, { useEffect, useState, useMemo, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  ArrowLeft, 
  Printer, 
  Download, 
  Save, 
  Plus, 
  Trash2, 
  User, 
  Calculator, 
  Info, 
  CheckCircle,
  FileText
} from 'lucide-react';
import { getPatient, getPatients, PatientDto } from '../api/patients';
import { createInvoice } from '../api/invoices';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { GlassmorphismSelect } from '../components/GlassmorphismSelect';
import './GenerateBillPage.css';

interface InvoiceItem {
  id: string;
  description: string;
  rate: number;
  amount: number;
  code?: string;
}

const POPULAR_TEST_SUGGESTIONS = [
  { name: 'Complete Blood Count (CBC)', code: 'CBC', price: 350 },
  { name: 'Liver Function Test (LFT)', code: 'LFT', price: 750 },
  { name: 'Kidney Function Test (KFT)', code: 'KFT', price: 650 },
  { name: 'Lipid Profile', code: 'LIPID', price: 550 },
  { name: 'Thyroid Profile (T3, T4, TSH)', code: 'THYROID', price: 600 },
  { name: 'Hemoglobin A1c (HbA1c)', code: 'HBA1C', price: 400 },
  { name: 'Urine Routine & Microscopy', code: 'URINE', price: 200 },
  { name: 'Blood Sugar Fasting (FBS)', code: 'FBS', price: 100 },
  { name: 'Blood Sugar Postprandial (PPBS)', code: 'PPBS', price: 100 },
  { name: 'Vitamin D3 (25-Hydroxy)', code: 'VITD', price: 1200 },
  { name: 'Vitamin B12', code: 'VITB12', price: 900 },
  { name: 'C-Reactive Protein (CRP)', code: 'CRP', price: 350 },
  { name: 'Dengue Serology (IgM/IgG/NS1)', code: 'DENGUE', price: 800 },
  { name: 'Malaria Parasite (MP) Test', code: 'MALARIA', price: 250 },
];

const DISCOUNT_TYPE_OPTIONS = [
  { value: 'percent', label: 'Percentage (%)' },
  { value: 'flat', label: 'Flat Amount (₹)' }
];

const PAYMENT_METHOD_OPTIONS = [
  { value: 'Cash', label: 'Cash Payment' },
  { value: 'UPI', label: 'UPI / QR Scan' },
  { value: 'Card', label: 'Credit/Debit Card' },
  { value: 'Net Banking', label: 'Net Banking' }
];

const PAYMENT_STATUS_OPTIONS = [
  { value: 'Unpaid', label: 'Unpaid / Outstanding' },
  { value: 'Paid', label: 'Paid / Collected' }
];

const TEST_CATEGORY_OPTIONS = [
  { value: -1, label: '-- Choose test category --' },
  ...POPULAR_TEST_SUGGESTIONS.map((item, idx) => ({
    value: idx,
    label: `${item.name} (₹${item.price})`
  })),
  { value: -2, label: '-- Enter Custom Item --' }
];

export function GenerateBillPage() {
  const { patientId } = useParams<{ patientId?: string }>();
  const navigate = useNavigate();

  // Reference to invoice preview element for PDF capture
  const invoicePreviewRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // --- States ---
  const [patients, setPatients] = useState<PatientDto[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  const [selectedPatient, setSelectedPatient] = useState<PatientDto | null>(null);
  
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([]);
  
  // Zoom and Pan States
  const [zoomScale, setZoomScale] = useState<number>(0.65);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [startY, setStartY] = useState(0);
  const [scrollLeftState, setScrollLeftState] = useState(0);
  const [scrollTopState, setScrollTopState] = useState(0);

  // Zoom handlers
  const handleZoomIn = () => setZoomScale(prev => Math.min(prev + 0.05, 2.0));
  const handleZoomOut = () => setZoomScale(prev => Math.max(prev - 0.05, 0.3));
  const handleResetZoom = () => setZoomScale(0.65);

  // Wheel Zoom Effect (with non-passive event listener to allow preventDefault)
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const zoomFactor = 0.05;
      if (e.deltaY < 0) {
        setZoomScale(prev => Math.min(prev + zoomFactor, 2.0));
      } else {
        setZoomScale(prev => Math.max(prev - zoomFactor, 0.3));
      }
    };

    wrapper.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      wrapper.removeEventListener('wheel', handleWheel);
    };
  }, []);

  // Click & Drag to Pan handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0 && e.button !== 1) return; // Left or middle click
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    
    setIsDragging(true);
    setStartX(e.pageX - wrapper.offsetLeft);
    setStartY(e.pageY - wrapper.offsetTop);
    setScrollLeftState(wrapper.scrollLeft);
    setScrollTopState(wrapper.scrollTop);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    
    const x = e.pageX - wrapper.offsetLeft;
    const y = e.pageY - wrapper.offsetTop;
    const walkX = (x - startX) * 1.5; // Drag speed multiplier
    const walkY = (y - startY) * 1.5;
    wrapper.scrollLeft = scrollLeftState - walkX;
    wrapper.scrollTop = scrollTopState - walkY;
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
  };
  
  // Custom test adder fields
  const [customTestName, setCustomTestName] = useState('');
  const [customTestPrice, setCustomTestPrice] = useState('');
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState('-1');

  // Billing configurations
  const [taxRate, setTaxRate] = useState<number>(18);
  const [discountType, setDiscountType] = useState<'percent' | 'flat'>('percent');
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [paymentStatus, setPaymentStatus] = useState<'Paid' | 'Unpaid'>('Unpaid');
  const [paymentMethod, setPaymentMethod] = useState<string>('Cash');
  const [notes, setNotes] = useState('');
  
  // Operations States
  const [loadingPatients, setLoadingPatients] = useState(true);
  const [loadingPatientDetails, setLoadingPatientDetails] = useState(false);
  const [savingInvoice, setSavingInvoice] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);
  
  // Generated Invoice ID for Preview
  const tempInvoiceNumber = useMemo(() => {
    return `INV-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
  }, [selectedPatientId]);

  const patientOptions = useMemo(() => {
    return patients.map(p => ({
      value: p.id,
      label: `${p.firstName} ${p.lastName} (${p.patientIdentifier || 'N/A'})`
    }));
  }, [patients]);

  // --- Load all patients ---
  useEffect(() => {
    setLoadingPatients(true);
    getPatients()
      .then((data) => {
        setPatients(data);
        if (patientId) {
          // Find matching patient by ID or identifier
          const matched = data.find(p => p.id === patientId || p.patientIdentifier === patientId);
          if (matched) {
            setSelectedPatientId(matched.id);
          }
        }
      })
      .catch((err) => {
        console.error('Failed to load patients:', err);
        setError('Failed to load patient records. Check if the server is running.');
      })
      .finally(() => setLoadingPatients(false));
  }, [patientId]);

  // --- Load details of selected patient ---
  useEffect(() => {
    if (!selectedPatientId) {
      setSelectedPatient(null);
      setInvoiceItems([]);
      return;
    }

    setLoadingPatientDetails(true);
    getPatient(selectedPatientId)
      .then((patient) => {
        setSelectedPatient(patient);
        
        // Auto-load tests from the patient's latest order
        if (patient.orders && patient.orders.length > 0) {
          const latestOrder = patient.orders[0];
          const items: InvoiceItem[] = (latestOrder.tests ?? []).map((orderTest, idx) => ({
            id: `order-test-${orderTest.id}-${idx}`,
            description: orderTest.labTest.name,
            code: orderTest.labTest.code,
            rate: orderTest.labTest.price,
            amount: orderTest.labTest.price
          }));
          setInvoiceItems(items);
        } else {
          // If no order exists, start with an empty invoice items list
          setInvoiceItems([]);
        }
      })
      .catch((err) => {
        console.error('Failed to load patient details:', err);
        setError('Could not retrieve patient details.');
      })
      .finally(() => setLoadingPatientDetails(false));
  }, [selectedPatientId]);

  // --- Calculations ---
  const subtotal = useMemo(() => {
    return invoiceItems.reduce((sum, item) => sum + (item.amount || 0), 0);
  }, [invoiceItems]);

  const discountAmount = useMemo(() => {
    if (discountType === 'percent') {
      return parseFloat(((subtotal * (discountValue || 0)) / 100).toFixed(2));
    }
    return Math.min(discountValue || 0, subtotal);
  }, [subtotal, discountType, discountValue]);

  const taxableAmount = useMemo(() => {
    return Math.max(0, subtotal - discountAmount);
  }, [subtotal, discountAmount]);

  const taxAmount = useMemo(() => {
    return parseFloat(((taxableAmount * (taxRate || 0)) / 100).toFixed(2));
  }, [taxableAmount, taxRate]);

  const grandTotal = useMemo(() => {
    return parseFloat((taxableAmount + taxAmount).toFixed(2));
  }, [taxableAmount, taxAmount]);

  // --- Add Test Actions ---
  const handleSelectCategoryChange = (val: string | number) => {
    const stringVal = String(val);
    setSelectedSuggestionIndex(stringVal);
    const idx = parseInt(stringVal);
    if (idx >= 0 && idx < POPULAR_TEST_SUGGESTIONS.length) {
      const suggestion = POPULAR_TEST_SUGGESTIONS[idx];
      setCustomTestName(suggestion.name);
      setCustomTestPrice(String(suggestion.price));
    } else {
      setCustomTestName('');
      setCustomTestPrice('');
    }
  };

  const handleAddTestItem = () => {
    if (!customTestName.trim()) {
      alert('Please select or enter a test description.');
      return;
    }
    const rate = parseFloat(customTestPrice) || 0;
    
    const newItem: InvoiceItem = {
      id: `custom-item-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      description: customTestName.trim(),
      rate: rate,
      amount: rate
    };

    setInvoiceItems(prev => [...prev, newItem]);
    
    // Reset inputs
    setCustomTestName('');
    setCustomTestPrice('');
    setSelectedSuggestionIndex('-1');
  };

  const handleRemoveTestItem = (id: string) => {
    setInvoiceItems(prev => prev.filter(item => item.id !== id));
  };

  // --- Download PDF Action ---
  const handleDownloadInvoice = async () => {
    if (!invoicePreviewRef.current) return;
    if (!selectedPatient) {
      alert('Please select a patient first.');
      return;
    }

    try {
      const element = invoicePreviewRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const imgWidth = 210; // A4 size width (210mm)
      const pageHeight = 297; // A4 size height (297mm)
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;
      
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
      
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      
      const fileName = `Invoice_${selectedPatient.firstName}_${selectedPatient.lastName}_${tempInvoiceNumber}.pdf`;
      pdf.save(fileName);
    } catch (err) {
      console.error('Error generating PDF:', err);
      alert('Failed to generate PDF invoice. Try printing to PDF instead.');
    }
  };

  // --- Print Action ---
  const handlePrintInvoice = () => {
    window.print();
  };

  // --- Save Invoice to backend registry ---
  const handleSaveInvoice = async () => {
    if (!selectedPatient) {
      alert('Please select a patient first.');
      return;
    }
    if (invoiceItems.length === 0) {
      alert('Please add at least one test item to the invoice.');
      return;
    }

    setSavingInvoice(true);
    setError(null);
    try {
      const invoicePayload = {
        patient: `${selectedPatient.firstName} ${selectedPatient.lastName}`,
        patientId: selectedPatient.patientIdentifier || selectedPatient.id,
        amount: subtotal,
        tax: taxAmount,
        totalAmount: grandTotal,
        status: paymentStatus,
        notes: notes + (paymentMethod ? ` | Mode: ${paymentMethod}` : ''),
        date: new Date().toISOString(),
        due: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        invoiceNumber: tempInvoiceNumber
      };

      const newInv = await createInvoice(invoicePayload);
      if (newInv) {
        setSuccess(true);
        alert('Invoice saved and recorded successfully!');
        // Go back to the Billing Ledger Page
        navigate('/billing');
      }
    } catch (err: any) {
      console.error('Save invoice failed:', err);
      setError(err?.message || 'Failed to save invoice to ledger.');
    } finally {
      setSavingInvoice(false);
    }
  };

  // Helper date formats
  const formattedInvoiceDate = useMemo(() => {
    return new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }, []);

  const formattedDueDate = useMemo(() => {
    return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }, []);

  return (
    <div className="generate-bill-page min-h-screen text-slate-900 pb-10">
      
      {/* HEADER PANELS */}
      <header className="generate-bill-header">
        <div className="generate-bill-header-row">
          <button 
            type="button" 
            className="generate-bill-back-btn"
            onClick={() => navigate(-1)}
            title="Go back"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="generate-bill-title-block">
            <h1 className="generate-bill-title page-title">Generate Billing Invoice</h1>
            <p className="generate-bill-subtitle">Select patient, configure test prices, tax rates, discounts, and print or download receipt.</p>
          </div>
        </div>
      </header>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-2xl mb-6 flex items-center gap-3">
          <Info size={18} className="text-rose-600 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* MAIN CONTENT SPLIT GRID */}
      <div className="generate-bill-container">
        
        {/* LEFT COLUMN: CONTROLS & FORMS */}
        <div className="generate-bill-left-panel">
          
          {/* Card 1: Patient Selection */}
          <section className="generate-bill-card">
            <h2 className="generate-bill-card-title">
              <User size={20} className="text-blue-500" />
              1. Selected Patient Information
            </h2>
            
            <div className="generate-bill-form-group">
              <label htmlFor="patient-select">Select Patient</label>
              {loadingPatients ? (
                <div className="h-10 w-full bg-slate-100 rounded-xl animate-pulse" />
              ) : (
                <GlassmorphismSelect
                  options={patientOptions}
                  value={selectedPatientId}
                  onChange={(val) => setSelectedPatientId(String(val))}
                  placeholder="-- Choose Patient --"
                  isSearchable={true}
                  isClearable={false}
                  size="md"
                />
              )}
            </div>

            {loadingPatientDetails ? (
              <div className="space-y-3 mt-4">
                <div className="h-5 w-40 bg-slate-100 rounded animate-pulse" />
                <div className="grid grid-cols-2 gap-4">
                  <div className="h-12 bg-slate-100 rounded-xl animate-pulse" />
                  <div className="h-12 bg-slate-100 rounded-xl animate-pulse" />
                </div>
              </div>
            ) : selectedPatient ? (
              <div className="patient-details-card-info mt-4">
                <div className="patient-info-grid">
                  <div className="patient-info-item">
                    <span className="patient-info-label">Name</span>
                    <span className="patient-info-value">{selectedPatient.firstName} {selectedPatient.lastName}</span>
                  </div>
                  <div className="patient-info-item">
                    <span className="patient-info-label">Patient ID</span>
                    <span className="patient-info-value">{selectedPatient.patientIdentifier || 'N/A'}</span>
                  </div>
                  <div className="patient-info-item">
                    <span className="patient-info-label">Age & Gender</span>
                    <span className="patient-info-value">
                      {selectedPatient.dateOfBirth ? (
                        `${new Date().getFullYear() - new Date(selectedPatient.dateOfBirth).getFullYear()} Yrs`
                      ) : 'N/A'} / {selectedPatient.gender}
                    </span>
                  </div>
                  {selectedPatient.phone && (
                    <div className="patient-info-item">
                      <span className="patient-info-label">Phone</span>
                      <span className="patient-info-value">{selectedPatient.phone}</span>
                    </div>
                  )}
                  {selectedPatient.email && (
                    <div className="patient-info-item">
                      <span className="patient-info-label">Email</span>
                      <span className="patient-info-value">{selectedPatient.email}</span>
                    </div>
                  )}
                  {selectedPatient.bloodGroup && (
                    <div className="patient-info-item">
                      <span className="patient-info-label">Blood Group</span>
                      <span className="patient-info-value">{selectedPatient.bloodGroup}</span>
                    </div>
                  )}
                  {selectedPatient.doctor && (
                    <div className="patient-info-item">
                      <span className="patient-info-label">Referred Doctor</span>
                      <span className="patient-info-value">Dr. {selectedPatient.doctor.firstName} {selectedPatient.doctor.lastName}</span>
                    </div>
                  )}
                  {selectedPatient.address && (
                    <div className="patient-info-item" style={{ gridColumn: 'span 2' }}>
                      <span className="patient-info-label">Address</span>
                      <span className="patient-info-value">{selectedPatient.address}</span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-slate-400 text-sm mt-2 text-center p-4 border border-dashed border-slate-200 rounded-2xl">
                Please search/select a patient to view details and load test orders.
              </div>
            )}
          </section>

          {/* Card 2: Tests Selector & Builder */}
          <section className="generate-bill-card">
            <h2 className="generate-bill-card-title">
              <Calculator size={20} className="text-purple-500" />
              2. Selected Tests & Prices
            </h2>

            {/* Test Selector controls */}
            <div className="test-selection-controls">
              <div className="generate-bill-form-group" style={{ marginBottom: 0 }}>
                <label>Add Popular Pathology Test</label>
                <GlassmorphismSelect
                  options={TEST_CATEGORY_OPTIONS}
                  value={selectedSuggestionIndex ? Number(selectedSuggestionIndex) : -1}
                  onChange={(val) => handleSelectCategoryChange(val)}
                  placeholder="-- Choose test category --"
                  isSearchable={true}
                  isClearable={false}
                  isDisabled={!selectedPatient}
                  size="md"
                />
              </div>

              {selectedSuggestionIndex === '-2' && (
                <div className="generate-bill-form-group" style={{ marginBottom: 0, gridColumn: 'span 2' }}>
                  <label>Custom Test Name</label>
                  <input
                    type="text"
                    className="generate-bill-input"
                    placeholder="e.g. Special Pathology Culture"
                    value={customTestName}
                    onChange={e => setCustomTestName(e.target.value)}
                  />
                </div>
              )}

              <div className="generate-bill-form-group" style={{ marginBottom: 0 }}>
                <label>Price (₹)</label>
                <input
                  type="number"
                  className="generate-bill-input"
                  placeholder="0.00"
                  value={customTestPrice}
                  onChange={e => setCustomTestPrice(e.target.value)}
                  disabled={!selectedPatient || selectedSuggestionIndex !== '-2' && selectedSuggestionIndex === '-1'}
                />
              </div>

              <button
                type="button"
                className="add-test-btn"
                onClick={handleAddTestItem}
                disabled={!selectedPatient}
                title="Add test to invoice list"
              >
                <Plus size={16} /> Add
              </button>
            </div>

            {/* Selected Tests Listing Table */}
            {invoiceItems.length === 0 ? (
              <div className="text-slate-400 text-sm text-center p-6 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                No tests added to invoice yet. Select a patient to load existing orders, or use the panel above to add items.
              </div>
            ) : (
              <div className="tests-builder-table-container">
                <table className="tests-builder-table">
                  <thead>
                    <tr>
                      <th>Test / Item Description</th>
                      <th style={{ width: '120px', textAlign: 'right' }}>Price (₹)</th>
                      <th style={{ width: '60px', textAlign: 'center' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoiceItems.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div className="font-medium text-slate-800">{item.description}</div>
                          {item.code && <div className="text-[10px] text-slate-400 uppercase font-semibold">Code: {item.code}</div>}
                        </td>
                        <td style={{ textAlign: 'right' }} className="font-semibold text-slate-800">
                          ₹{item.rate.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <button
                            type="button"
                            className="delete-test-row-btn"
                            onClick={() => handleRemoveTestItem(item.id)}
                            title="Remove test"
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Card 3: Tax, Discount & Payment configuration */}
          <section className="generate-bill-card">
            <h2 className="generate-bill-card-title">
              <Info size={20} className="text-emerald-500" />
              3. Tax, Discount & Ledger Status
            </h2>

            <div className="calculations-form-grid">
              
              {/* Discount Input */}
              <div className="generate-bill-form-group">
                <label>Discount Type</label>
                <GlassmorphismSelect
                  options={DISCOUNT_TYPE_OPTIONS}
                  value={discountType}
                  onChange={(val) => {
                    setDiscountType(val as any);
                    setDiscountValue(0);
                  }}
                  isSearchable={false}
                  isClearable={false}
                  isDisabled={!selectedPatient}
                  size="md"
                />
              </div>

              <div className="generate-bill-form-group">
                <label>
                  {discountType === 'percent' ? 'Discount Percentage (%)' : 'Discount Amount (₹)'}
                </label>
                <input
                  type="number"
                  className="generate-bill-input"
                  min="0"
                  max={discountType === 'percent' ? '100' : String(subtotal)}
                  value={discountValue || ''}
                  placeholder="0"
                  onChange={(e) => setDiscountValue(Math.max(0, parseFloat(e.target.value) || 0))}
                  disabled={!selectedPatient}
                />
              </div>

              {/* Tax Input */}
              <div className="generate-bill-form-group">
                <label>Tax Rate (GST %)</label>
                <input
                  type="number"
                  className="generate-bill-input"
                  min="0"
                  max="100"
                  value={taxRate || ''}
                  placeholder="18"
                  onChange={(e) => setTaxRate(Math.max(0, parseFloat(e.target.value) || 0))}
                  disabled={!selectedPatient}
                />
              </div>

              {/* Payment Method */}
              <div className="generate-bill-form-group">
                <label>Payment Method</label>
                <GlassmorphismSelect
                  options={PAYMENT_METHOD_OPTIONS}
                  value={paymentMethod}
                  onChange={(val) => setPaymentMethod(String(val))}
                  isSearchable={false}
                  isClearable={false}
                  isDisabled={!selectedPatient}
                  size="md"
                />
              </div>

              {/* Ledger Status */}
              <div className="generate-bill-form-group">
                <label>Invoice Payment Status</label>
                <GlassmorphismSelect
                  options={PAYMENT_STATUS_OPTIONS}
                  value={paymentStatus}
                  onChange={(val) => setPaymentStatus(val as any)}
                  isSearchable={false}
                  isClearable={false}
                  isDisabled={!selectedPatient}
                  size="md"
                />
              </div>

              {/* Notes */}
              <div className="generate-bill-form-group" style={{ gridColumn: 'span 2' }}>
                <label htmlFor="notes-textarea">Notes / Observations</label>
                <textarea
                  id="notes-textarea"
                  className="generate-bill-textarea"
                  placeholder="Add additional specifications, comments, or payment references..."
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  disabled={!selectedPatient}
                />
              </div>

            </div>
          </section>

        </div>

        {/* RIGHT COLUMN: LIVE INVOICE RECEIPT PREVIEW */}
        <div className="generate-bill-right-panel">
          
          {/* Invoice Paper preview container with wheel-zoom and panning */}
          <div 
            className="invoice-receipt-wrapper"
            ref={wrapperRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUpOrLeave}
            onMouseLeave={handleMouseUpOrLeave}
          >
            {/* Zoom Controls Overlay */}
            <div className="invoice-zoom-controls">
              <button 
                type="button" 
                className="invoice-zoom-btn" 
                onClick={handleZoomOut} 
                title="Zoom Out"
                disabled={!selectedPatient}
              >
                -
              </button>
              <span className="invoice-zoom-value">{Math.round(zoomScale * 100)}%</span>
              <button 
                type="button" 
                className="invoice-zoom-btn" 
                onClick={handleZoomIn} 
                title="Zoom In"
                disabled={!selectedPatient}
              >
                +
              </button>
              <button 
                type="button" 
                className="invoice-zoom-btn" 
                style={{ fontSize: '0.625rem', marginLeft: '0.2rem', padding: '0.1rem 0.35rem', borderRadius: '4px', border: '1px solid rgba(255, 255, 255, 0.2)' }}
                onClick={handleResetZoom} 
                title="Reset Zoom"
                disabled={!selectedPatient}
              >
                Reset
              </button>
            </div>

            <div 
              className="invoice-scroll-container"
              style={{
                width: `${210 * zoomScale}mm`,
                height: `${297 * zoomScale}mm`
              }}
            >
              <div 
                className="invoice-zoom-container"
                style={{
                  transform: `scale(${zoomScale})`,
                  transformOrigin: 'top center'
                }}
              >
                <div 
                  id="invoice-receipt-preview" 
                  ref={invoicePreviewRef} 
                  className="invoice-receipt-paper"
                >
              
              {/* BRAND HEADER */}
              <div className="invoice-receipt-header">
                <div className="lab-brand-info">
                  <h2>ATIX Diagnostics Lab</h2>
                  <p>123 Healthcare Boulevard, South Extension II</p>
                  <p>New Delhi, Delhi - 110049</p>
                  <p>Phone: +91 11 4567 8901 | info@atixlabs.com</p>
                </div>
                <div className="invoice-meta-info">
                  <div className="invoice-meta-title">TAX INVOICE</div>
                  <div className="invoice-number-tag">{tempInvoiceNumber}</div>
                  <div className="invoice-meta-date">Date: {formattedInvoiceDate}</div>
                  <div className="invoice-meta-date">Due: {formattedDueDate}</div>
                  <div className={`invoice-status-pill ${paymentStatus.toLowerCase()}`}>
                    {paymentStatus}
                  </div>
                </div>
              </div>

              {/* PATIENT & DOCTOR INFO */}
              <div className="invoice-bill-to-section">
                <div className="bill-to-block">
                  <h4>Bill To Patient</h4>
                  {selectedPatient ? (
                    <>
                      <p><strong>{selectedPatient.firstName} {selectedPatient.lastName}</strong></p>
                      <p>PID: {selectedPatient.patientIdentifier || selectedPatient.id.slice(0, 10).toUpperCase()}</p>
                      <p>Age/Gender: {selectedPatient.dateOfBirth ? `${new Date().getFullYear() - new Date(selectedPatient.dateOfBirth).getFullYear()} Yrs` : 'N/A'} / {selectedPatient.gender}</p>
                      {selectedPatient.phone && <p>Phone: {selectedPatient.phone}</p>}
                    </>
                  ) : (
                    <p style={{ color: '#94a3b8', fontStyle: 'italic' }}>No patient selected</p>
                  )}
                </div>
                <div className="referred-by-block">
                  <h4>Referral Reference</h4>
                  <p><strong>Referring Source:</strong></p>
                  {selectedPatient && selectedPatient.doctor ? (
                    <p>Dr. {selectedPatient.doctor.firstName} {selectedPatient.doctor.lastName}</p>
                  ) : (
                    <p>Self Referral / Walk-In</p>
                  )}
                  {selectedPatient && (
                    <p style={{ marginTop: '0.4rem' }}>
                      <strong>Payment Mode:</strong> {paymentMethod}
                    </p>
                  )}
                </div>
              </div>

              {/* ITEMIZED SERVICES TABLE */}
              <table className="invoice-receipt-table">
                <thead>
                  <tr>
                    <th>Diagnostics Investigation / Services</th>
                    <th className="amount-col" style={{ width: '130px' }}>Amount (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {invoiceItems.length > 0 ? (
                    invoiceItems.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <strong>{item.description}</strong>
                        </td>
                        <td className="amount-col font-semibold">
                          ₹{item.rate.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={2} style={{ color: '#94a3b8', textAlign: 'center', padding: '2rem' }}>
                        No items added to invoice table.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              {/* CALCULATIONS AND TOTALS */}
              <div className="invoice-receipt-summary">
                <div className="summary-row">
                  <span>Subtotal</span>
                  <span>₹ {subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="summary-row" style={{ color: '#059669' }}>
                    <span>Discount {discountType === 'percent' ? `(${discountValue}%)` : ''}</span>
                    <span>- ₹ {discountAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                )}
                {discountAmount > 0 && (
                  <div className="summary-row">
                    <span>Taxable Value</span>
                    <span>₹ {taxableAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                )}
                <div className="summary-row">
                  <span>GST ({taxRate}%)</span>
                  <span>₹ {taxAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="summary-row total">
                  <span>Grand Total</span>
                  <span>₹ {grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>

              {/* NOTES / REMARKS (IF ANY) */}
              {notes.trim() && (
                <div style={{ marginTop: 'auto', marginBottom: '1.5rem', borderTop: '1px solid #f1f5f9', paddingTop: '1rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Remarks / Instructions</span>
                  <p style={{ fontSize: '0.8rem', color: '#475569', marginTop: '0.25rem', lineHeight: '1.4' }}>{notes}</p>
                </div>
              )}

              {/* RECEIPT FOOTER */}
              <div className="invoice-receipt-footer">
                <div className="terms-note">
                  <strong>Terms & Conditions:</strong>
                  <p>1. This is a computer generated invoice and requires no physical signature.</p>
                  <p>2. Reports will be shared electronically via SMS/Email once tests are completed.</p>
                  <p>3. Thank you for choosing ATIX Diagnostics!</p>
                </div>
                <div className="signature-block">
                  <div className="signature-line"></div>
                  <p>Authorized Signatory</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

          {/* PAGE ACTIONS PANEL */}
          <div className="generate-bill-actions">
            <button
              type="button"
              className="btn-print"
              onClick={handlePrintInvoice}
              disabled={!selectedPatient || invoiceItems.length === 0}
              title="Print invoice receipt"
            >
              <Printer size={18} /> Print Invoice
            </button>
            <button
              type="button"
              className="btn-download"
              onClick={handleDownloadInvoice}
              disabled={!selectedPatient || invoiceItems.length === 0}
              title="Download invoice as PDF"
            >
              <Download size={18} /> Download PDF
            </button>
            <button
              type="button"
              className="btn-save"
              onClick={handleSaveInvoice}
              disabled={savingInvoice || !selectedPatient || invoiceItems.length === 0}
              title="Save invoice transaction to ledger"
            >
              {savingInvoice ? (
                <span>Saving...</span>
              ) : (
                <>
                  <Save size={18} /> Save & Record Bill
                </>
              )}
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
