import { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { 
  Search, 
  Download, 
  X, 
  PlusCircle, 
  Check, 
  Clock, 
  AlertTriangle, 
  Printer, 
  QrCode, 
  Activity, 
  FileText, 
  Scan, 
  User, 
  RefreshCw, 
  MapPin, 
  Calendar,
  AlertCircle,
  HelpCircle,
  ClipboardList
} from 'lucide-react';
import { getSamples, updateSample, createSample, type Sample, type SampleStatusType, type PriorityType } from '../api/samples';
import { GlassmorphismSelect } from '../components/GlassmorphismSelect';
import './SampleTrackingPage.css';

// Derived mock metadata generator for a sample to enhance details premium experience
function getSampleDetails(sample: Sample, sessionRemarks: Record<string, string[]>) {
  // Generate deterministic patient ID from name hash
  const hash = sample.patientName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const patientId = `PAT-2026-${String((hash * 7) % 9000 + 1000)}`;
  
  // Mobile
  const mobile = `+1 (555) 019-${String(1000 + (hash * 13) % 9000)}`;
  
  // Container type
  let containerType = "Serum Separator Gold Tube";
  if (sample.sampleType.toLowerCase() === 'blood') {
    containerType = "EDTA Lavender Top Tube (3ml)";
  } else if (sample.sampleType.toLowerCase() === 'urine') {
    containerType = "Sterile Specimen Container (50ml)";
  } else if (sample.sampleType.toLowerCase() === 'serum') {
    containerType = "SST Gel Gold Top Tube (5ml)";
  } else if (sample.sampleType.toLowerCase() === 'biopsy') {
    containerType = "Formalin 10% Specimen Jar";
  } else if (sample.sampleType.toLowerCase() === 'cytology') {
    containerType = "PreservCyt Vials";
  } else if (sample.sampleType.toLowerCase() === 'fluid') {
    containerType = "Sterile Urine Container";
  }
  
  // Collector
  const collectors = ["Tech. Sarah Jenkins", "Tech. Alex Carter", "Dr. Emily Stone", "Tech. Michael Vance"];
  const collectorName = collectors[hash % collectors.length];
  
  // Location
  const locations = ["Hematology Lab - Sector B", "Centrifugation Station 3", "Microbiology Suite 1", "Pathology Desk 2", "Review Desk A"];
  const currentLocation = locations[hash % locations.length];
  
  // Tests
  let tests = ["CBC", "LFT", "KFT", "Thyroid Profile"];
  if (sample.sampleType.toLowerCase() === 'blood') {
    tests = ["CBC", "HbA1c", "Lipid Profile", "ESR"];
  } else if (sample.sampleType.toLowerCase() === 'urine') {
    tests = ["Urine Routine", "Urine Culture", "Microalbumin"];
  } else if (sample.sampleType.toLowerCase() === 'biopsy') {
    tests = ["Histopathology", "Immunohistochemistry", "H&E Staining"];
  } else if (sample.sampleType.toLowerCase() === 'serum') {
    tests = ["LFT", "KFT", "Amylase", "Lipase"];
  }

  // Priority Label
  let displayPriority = "Normal";
  if (sample.priority === 'High') {
    displayPriority = "Emergency";
  } else if (sample.priority === 'Medium') {
    displayPriority = "Urgent";
  }
  
  // Status Index Mapping
  // 1: Registered, 2: Collected, 3: Received, 4: Processing, 5: Testing, 6: Verification, 7: Report Ready, 8: Delivered
  let statusIndex = 3; // Default at least Received in Lab
  if (sample.status === 'Completed') {
    statusIndex = 8;
  } else if (sample.status === 'Under Review') {
    statusIndex = 6;
  } else if (sample.status === 'In Progress') {
    statusIndex = 4;
  } else if (sample.status === 'On Hold') {
    statusIndex = 3;
  }

  // Relative timeline timings based on collection date
  const dateStr = sample.collectionDate;
  const timeStr = sample.collectionTime || "09:30 AM";
  
  const timelineSteps = [
    { name: "Registered", timestamp: "08:15 AM", technician: "Admin Receptionist", completed: true },
    { name: "Sample Collected", timestamp: timeStr, technician: collectorName, completed: statusIndex >= 2 },
    { name: "Received in Lab", timestamp: "10:30 AM", technician: "Tech. Alex Carter", completed: statusIndex >= 3 },
    { name: "Processing", timestamp: "11:45 AM", technician: "Tech. Sarah Jenkins", completed: statusIndex >= 4 },
    { name: "Testing", timestamp: "01:15 PM", technician: "Dr. Emily Stone", completed: statusIndex >= 5 },
    { name: "Verification", timestamp: "03:00 PM", technician: "Dr. Robert Smith", completed: statusIndex >= 6 },
    { name: "Report Ready", timestamp: "04:30 PM", technician: "Dr. Robert Smith", completed: statusIndex >= 7 },
    { name: "Delivered", timestamp: "05:00 PM", technician: "System Courier", completed: statusIndex >= 8 },
  ];
  
  // Activity Log
  const activities = [
    { event: "Sample scanned", timestamp: "08:20 AM", operator: "Admin Receptionist", remarks: "Accession barcode created successfully." },
    { event: "Sample collected", timestamp: timeStr, operator: collectorName, remarks: "Sample drawn from patient. Tube labeled." },
    { event: "Received in Lab", timestamp: "10:30 AM", operator: "Tech. Alex Carter", remarks: "Delivered in cold container. Checked integrity." },
  ];

  if (statusIndex >= 4) {
    activities.push({ event: "Status updated", timestamp: "11:45 AM", operator: "Tech. Sarah Jenkins", remarks: "Sample loaded to centrifuge. Centrifugation complete." });
  }
  if (statusIndex >= 5) {
    activities.push({ event: "Status updated", timestamp: "01:15 PM", operator: "Dr. Emily Stone", remarks: "Testing phase initiated. Calibration validated." });
  }
  if (statusIndex >= 6) {
    activities.push({ event: "Status updated", timestamp: "03:00 PM", operator: "Dr. Robert Smith", remarks: "Verification checklist completed. Results validated." });
  }
  if (statusIndex >= 7) {
    activities.push({ event: "Report ready", timestamp: "04:30 PM", operator: "Dr. Robert Smith", remarks: "Report signed off and sent for distribution." });
  }
  if (statusIndex >= 8) {
    activities.push({ event: "Delivered", timestamp: "05:00 PM", operator: "System Courier", remarks: "Report successfully emailed and SMS link dispatched." });
  }
  
  if (sample.status === 'On Hold') {
    activities.push({ event: "Status updated", timestamp: "11:00 AM", operator: "Tech. Sarah Jenkins", remarks: "Sample placed on hold: awaiting verification of patient demographics." });
  }

  // Prepend session remarks
  const custom = sessionRemarks[sample.id] || [];
  custom.forEach((remark, index) => {
    activities.push({
      event: remark.startsWith("REJECT:") ? "Sample rejected" : remark.startsWith("RECOLLECT:") ? "Re-collect ordered" : "Technician remarks",
      timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
      operator: "Current User (Tech)",
      remarks: remark.replace("REJECT:", "").replace("RECOLLECT:", "")
    });
  });

  // Reverse to show latest first
  const reversedActivities = [...activities].reverse();

  return {
    patientId,
    mobile,
    containerType,
    collectorName,
    currentLocation,
    tests,
    statusIndex,
    timelineSteps,
    displayPriority,
    activities: reversedActivities
  };
}

export function SampleTrackingPage() {
  const [samples, setSamples] = useState<Sample[]>([]);
  const [allSamples, setAllSamples] = useState<Sample[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<SampleStatusType | ''>('');
  const [priorityFilter, setPriorityFilter] = useState<'High' | 'Medium' | 'Low' | ''>('');
  const [sampleTypeFilter, setSampleTypeFilter] = useState('');
  const [selectedSample, setSelectedSample] = useState<Sample | null>(null);
  
  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showScanModal, setShowScanModal] = useState(false);
  const [showActionModal, setShowActionModal] = useState<'recollect' | 'reject' | null>(null);
  const [actionRemarks, setActionRemarks] = useState('');
  const [scanInput, setScanInput] = useState('');
  
  // Status and Alerts
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' | 'warning' } | null>(null);

  // Session remarks to track modifications locally
  const [sessionRemarks, setSessionRemarks] = useState<Record<string, string[]>>({});

  // Active filter chip: 'All' | 'Urgent' | 'Pending' | 'Processing' | 'Completed'
  const [activeFilterChip, setActiveFilterChip] = useState<'All' | 'Urgent' | 'Pending' | 'Processing' | 'Completed'>('All');

  const [addForm, setAddForm] = useState({
    patientName: '',
    patientInfo: '',
    sampleType: 'Blood',
    priority: 'Medium',
    status: 'In Progress',
  });

  const modalSampleTypeOptions = useMemo(() => [
    { value: 'Blood', label: 'Blood' },
    { value: 'Urine', label: 'Urine' },
    { value: 'Serum', label: 'Serum' },
    { value: 'Biopsy', label: 'Biopsy' },
    { value: 'Cytology', label: 'Cytology' },
    { value: 'Fluid', label: 'Fluid' },
  ], []);

  const modalPriorityOptions = useMemo(() => [
    { value: 'Low', label: 'Low (Routine)' },
    { value: 'Medium', label: 'Medium (Urgent)' },
    { value: 'High', label: 'High (Emergency)' },
  ], []);

  const modalStatusOptions = useMemo(() => [
    { value: 'In Progress', label: 'In Progress' },
    { value: 'Under Review', label: 'Under Review' },
    { value: 'Completed', label: 'Completed' },
    { value: 'On Hold', label: 'On Hold' },
  ], []);

  // Toast Auto-dismiss
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3500);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Fetch samples on mount and when filters change
  useEffect(() => {
    const fetchSamples = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        let apiStatusFilter = statusFilter;
        let apiPriorityFilter = priorityFilter;
        
        // Chip Filters Override
        if (activeFilterChip === 'Urgent') {
          apiPriorityFilter = 'High';
          apiStatusFilter = '';
        } else if (activeFilterChip === 'Pending') {
          apiStatusFilter = 'On Hold';
          apiPriorityFilter = '';
        } else if (activeFilterChip === 'Processing') {
          apiStatusFilter = 'In Progress';
          apiPriorityFilter = '';
        } else if (activeFilterChip === 'Completed') {
          apiStatusFilter = 'Completed';
          apiPriorityFilter = '';
        } else if (activeFilterChip === 'All') {
          // Normal filter values
        }

        const response = await getSamples({
          search: searchTerm || undefined,
          status: apiStatusFilter || undefined,
          priority: apiPriorityFilter || undefined,
          sampleType: sampleTypeFilter || undefined,
        });
        
        setAllSamples(response.data);
        setSamples(response.data);
      } catch (err) {
        console.error('Failed to fetch samples:', err);
        setError('Failed to load samples. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchSamples();
  }, [searchTerm, statusFilter, priorityFilter, sampleTypeFilter, activeFilterChip, refreshTrigger]);

  // Highlight first sample in list by default on load/filter
  useEffect(() => {
    if (samples.length > 0) {
      // Keep selection if it's still in the list, otherwise select the first one
      const exists = samples.some(s => s.id === selectedSample?.id);
      if (!exists || !selectedSample) {
        setSelectedSample(samples[0]);
      }
    } else {
      setSelectedSample(null);
    }
  }, [samples]);

  const handleAddFormChange = (field: string, value: string) => {
    setAddForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const resetAddForm = () => {
    setAddForm({
      patientName: '',
      patientInfo: '',
      sampleType: 'Blood',
      priority: 'Medium',
      status: 'In Progress',
    });
  };

  const handleCreateSample = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addForm.patientName.trim() || !addForm.sampleType.trim()) {
      setToast({ message: 'Patient name and sample type are required.', type: 'error' });
      return;
    }

    try {
      setIsSaving(true);
      setError(null);
      
      const payload = {
        patientName: addForm.patientName.trim(),
        patientInfo: addForm.patientInfo.trim() || 'N/A',
        sampleType: addForm.sampleType,
        priority: addForm.priority as any,
        status: addForm.status as any,
      };

      const response = await createSample(payload);
      
      resetAddForm();
      setShowAddModal(false);
      setToast({ message: `Sample registered successfully for ${payload.patientName}!`, type: 'success' });
      setRefreshTrigger(prev => prev + 1);
    } catch (err: any) {
      console.error('Failed to create sample:', err);
      setToast({ message: err.message || 'Failed to create sample.', type: 'error' });
    } finally {
      setIsSaving(false);
    }
  };

  // Status trigger action update
  const handleUpdateStatus = async (sample: Sample, newStatus: SampleStatusType, logText?: string) => {
    try {
      await updateSample(sample.id, { status: newStatus });
      
      // Update local state
      const updated = { ...sample, status: newStatus };
      setSamples(prev =>
        prev.map(s => (s.id === sample.id ? updated : s))
      );
      setAllSamples(prev =>
        prev.map(s => (s.id === sample.id ? updated : s))
      );
      setSelectedSample(updated);

      if (logText) {
        setSessionRemarks(prev => ({
          ...prev,
          [sample.id]: [...(prev[sample.id] || []), logText]
        }));
      }

      setToast({ message: `Sample status updated to "${newStatus}"`, type: 'success' });
    } catch (err) {
      console.error('Failed to update sample:', err);
      setToast({ message: 'Failed to update sample status. Please try again.', type: 'error' });
    }
  };

  // Actions click handlers
  const handleScanBarcode = () => {
    setShowScanModal(true);
  };

  const handleScanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanInput.trim()) return;

    const barcode = scanInput.trim().toUpperCase();
    const found = allSamples.find(s => s.id.toUpperCase() === barcode || s.accessionNo.toUpperCase() === barcode);

    if (found) {
      setSelectedSample(found);
      setShowScanModal(false);
      setToast({ message: `Successfully scanned and selected sample "${found.id}"`, type: 'success' });
      
      // Log Scan event
      setSessionRemarks(prev => ({
        ...prev,
        [found.id]: [...(prev[found.id] || []), `Barcode scanned at analyzer.`]
      }));

      setScanInput('');
    } else {
      setToast({ message: `Sample "${barcode}" not found in registry.`, type: 'error' });
    }
  };

  const handlePrintLabel = () => {
    if (!selectedSample) return;
    setToast({ message: `Label printed on Zebra ZD420 spool for sample ${selectedSample.id}`, type: 'success' });
    
    // Add print event log
    setSessionRemarks(prev => ({
      ...prev,
      [selectedSample.id]: [...(prev[selectedSample.id] || []), `Barcode label re-printed.`]
    }));
  };

  const handleActionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSample || !showActionModal) return;

    const type = showActionModal;
    const remark = actionRemarks.trim() || (type === 'recollect' ? "Insufficient sample volume" : "Hemolysis detected");
    
    if (type === 'recollect') {
      handleUpdateStatus(selectedSample, 'On Hold', `RECOLLECT: Ordered Re-collect: ${remark}`);
      setToast({ message: `Re-collect order submitted for ${selectedSample.patientName}`, type: 'warning' });
    } else {
      handleUpdateStatus(selectedSample, 'On Hold', `REJECT: Rejected sample: ${remark}`);
      setToast({ message: `Sample ${selectedSample.id} rejected. Reason: ${remark}`, type: 'error' });
    }

    setActionRemarks('');
    setShowActionModal(null);
  };

  const handleGenerateReport = () => {
    if (!selectedSample) return;
    setToast({ message: `PDF report compile request queued for ${selectedSample.patientName}`, type: 'info' });
    
    setTimeout(() => {
      setToast({ message: `Report generated successfully. Emailed to patient's address.`, type: 'success' });
      setSessionRemarks(prev => ({
        ...prev,
        [selectedSample.id]: [...(prev[selectedSample.id] || []), `PDF pathology report compiled and dispatched.`]
      }));
    }, 1800);
  };

  const handleExport = () => {
    const headers = ['Sample ID', 'Accession No.', 'Patient Name', 'Sample Type', 'Collection Date', 'Status', 'Priority'];
    const csvContent = [
      headers.join(','),
      ...samples.map(s =>
        [s.id, s.accessionNo, s.patientName, s.sampleType, s.collectionDate, s.status, s.priority].join(',')
      ),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sample-tracking-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    setToast({ message: 'CSV export downloaded successfully', type: 'success' });
  };

  // Get details for currently selected sample
  const details = useMemo(() => {
    if (!selectedSample) return null;
    return getSampleDetails(selectedSample, sessionRemarks);
  }, [selectedSample, sessionRemarks]);

  // Unique sample types list for sidebar filter dropdown
  const sampleTypes = useMemo(() => {
    return Array.from(new Set(allSamples.map(s => s.sampleType)));
  }, [allSamples]);

  const sampleTypeOptions = useMemo(() => [
    { value: '', label: 'All Types' },
    ...sampleTypes.map(t => ({ value: t, label: t }))
  ], [sampleTypes]);

  return (
    <div className="sample-tracking-shell page-transition page-transition-entered">
      
      {/* Dynamic Glassmorphic Toasts */}
      {toast && (
        <div className={`glass-toast glass-toast--${toast.type}`}>
          <div className="toast-glow"></div>
          <div className="toast-content">
            {toast.type === 'success' && <Check size={18} className="toast-icon success" />}
            {toast.type === 'error' && <AlertTriangle size={18} className="toast-icon error" />}
            {toast.type === 'info' && <RefreshCw size={18} className="toast-icon info spin" />}
            {toast.type === 'warning' && <AlertTriangle size={18} className="toast-icon warning" />}
            <span className="toast-msg">{toast.message}</span>
          </div>
        </div>
      )}

      {/* Page Header */}
      <section className="card-panel dashboard-header-card">
        <div className="dashboard-header__top">
          <div>
            <p className="dashboard-header__label">Specimen Operations & Tracking</p>
            <h1 className="dashboard-header__title page-title">Sample Tracking Hub</h1>
          </div>
          <div className="dashboard-header__right">
            <button className="sample-tracking-page-header-add-btn" onClick={() => { resetAddForm(); setShowAddModal(true); }}>
              <PlusCircle size={16} />
              <span>Add Specimen</span>
            </button>
            <button className="sample-tracking-page-header-export-btn" onClick={handleExport} title="Export CSV list">
              <Download size={16} />
              <span>Export Registry</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main 3-Panel Layout Grid */}
      <div className="sample-hub-grid">
        
        {/* ========================================================
            LEFT PANEL (30%) - SAMPLE QUEUE
           ======================================================== */}
        <section className="glass-panel queue-panel">
          <div className="panel-glow"></div>
          
          <div className="panel-header-compact">
            <h2>Sample Queue</h2>
            <span className="queue-count">{samples.length} items</span>
          </div>

          {/* Search bar inside left panel */}
          <div className="panel-search-box">
            <Search size={16} className="search-box-icon" />
            <input 
              type="text" 
              placeholder="Search Barcode, Patient Name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Filter Chips */}
          <div className="filter-chips-row scrollbar-hidden">
            {(['All', 'Urgent', 'Pending', 'Processing', 'Completed'] as const).map((chip) => (
              <button
                key={chip}
                className={`sample-tracking-page-queue-filter-chip ${activeFilterChip === chip ? 'active' : ''}`}
                onClick={() => setActiveFilterChip(chip)}
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Inline Advanced Filters */}
          <div className="advanced-filter-row">
            <div className="filter-select-group">
              <label htmlFor="sample-type-filter" className="filter-select-label">Specimen Type</label>
              <GlassmorphismSelect
                options={sampleTypeOptions}
                value={sampleTypeFilter}
                onChange={(val) => setSampleTypeFilter(val as string)}
                isSearchable={false}
                isClearable={false}
                size="sm"
              />
            </div>
          </div>

          {/* Queue list container */}
          <div className="queue-list-container scrollbar-thin">
            {isLoading ? (
              <div className="flex flex-col gap-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div key={idx} className="queue-card pointer-events-none">
                    <div className="card-top-row">
                      <div className="h-4 w-16 bg-slate-200 rounded animate-shimmer" />
                      <div className="h-4.5 w-12 bg-slate-200 rounded-full animate-shimmer" />
                    </div>
                    <h3 className="card-patient-name mt-2" style={{ border: 'none', background: 'none' }}>
                      <div className="h-5 w-3/4 bg-slate-200 rounded animate-shimmer" />
                    </h3>
                    <div className="card-mid-row mt-2">
                      <div className="h-4 w-20 bg-slate-200 rounded animate-shimmer" />
                      <div className="h-4 w-12 bg-slate-200 rounded animate-shimmer" />
                    </div>
                    <div className="card-bottom-row mt-2">
                      <div className="h-5.5 w-24 bg-slate-200 rounded-full animate-shimmer" />
                      <div className="h-4 w-12 bg-slate-200 rounded animate-shimmer" />
                    </div>
                  </div>
                ))}
              </div>
            ) : samples.length === 0 ? (
              <div className="empty-queue">
                <AlertCircle size={24} />
                <p>No specimens match filters.</p>
              </div>
            ) : (
              samples.map((s) => {
                const isSelected = selectedSample?.id === s.id;
                // Generate short mockup tests for card
                const cardTests = s.sampleType === 'Blood' ? 'CBC, HbA1c' : s.sampleType === 'Urine' ? 'Urine Analysis' : 'Pathology Panel';
                
                return (
                  <div 
                    key={s.id} 
                    className={`queue-card ${isSelected ? 'selected-glow' : ''}`}
                    onClick={() => setSelectedSample(s)}
                  >
                    <div className="card-top-row">
                      <span className="card-barcode">{s.id}</span>
                      <span className={`badge-priority priority--${s.priority.toLowerCase()}`}>
                        {s.priority}
                      </span>
                    </div>

                    <h3 className="card-patient-name">{s.patientName}</h3>
                    
                    <div className="card-mid-row">
                      <span className="card-test-label">{cardTests}</span>
                      <span className="card-sample-type">{s.sampleType}</span>
                    </div>

                    <div className="card-bottom-row">
                      <span className={`card-status card-status--${s.status.replace(/\s+/g, '-').toLowerCase()}`}>
                        <span className="status-dot"></span>
                        {s.status}
                      </span>
                      <span className="card-time">{s.collectionTime}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* ========================================================
            CENTER PANEL (35%) - PATIENT & SAMPLE DETAILS
           ======================================================== */}
        <section className="glass-panel details-panel">
          <div className="panel-glow"></div>
          
          <div className="panel-header-compact border-bottom">
            <h2>Specimen Details</h2>
            {selectedSample && <span className="specimen-id-badge">{selectedSample.id}</span>}
          </div>

          {!selectedSample ? (
            <div className="panel-unselected">
              <ClipboardList size={40} />
              <p>Select a sample from the queue to view information.</p>
            </div>
          ) : (
            <div className="details-content scrollbar-thin">
              
              {/* Patient Information Section */}
              <div className="details-section">
                <span className="section-meta-label">Patient Information</span>
                <div className="patient-avatar-card">
                  <div className="patient-avatar">
                    <span>{selectedSample.patientName.split(' ').map(n=>n[0]).join('')}</span>
                    <div className="avatar-shimmer"></div>
                  </div>
                  <div className="patient-text-details">
                    <h3>{selectedSample.patientName}</h3>
                    <p className="patient-id">ID: {details?.patientId}</p>
                    <p className="patient-meta-row">
                      <span>{selectedSample.patientInfo}</span>
                      <span className="divider-dot"></span>
                      <span>{details?.mobile}</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Sample Information Section */}
              <div className="details-section">
                <span className="section-meta-label">Sample Information</span>
                
                {/* QR and Barcode Mockup */}
                <div className="barcode-mockup-card">
                  <div className="svg-barcode-wrap">
                    <svg viewBox="0 0 160 50" className="svg-barcode">
                      <rect width="160" height="50" fill="transparent" />
                      <g fill="#1e293b">
                        <rect x="10" y="5" width="2" height="35" />
                        <rect x="14" y="5" width="3" height="35" />
                        <rect x="19" y="5" width="1" height="35" />
                        <rect x="22" y="5" width="4" height="35" />
                        <rect x="28" y="5" width="1" height="35" />
                        <rect x="31" y="5" width="2" height="35" />
                        <rect x="35" y="5" width="3" height="35" />
                        <rect x="41" y="5" width="1" height="35" />
                        <rect x="44" y="5" width="4" height="35" />
                        <rect x="50" y="5" width="2" height="35" />
                        <rect x="54" y="5" width="2" height="35" />
                        <rect x="58" y="5" width="1" height="35" />
                        <rect x="62" y="5" width="3" height="35" />
                        <rect x="67" y="5" width="1" height="35" />
                        <rect x="70" y="5" width="4" height="35" />
                        <rect x="76" y="5" width="2" height="35" />
                        <rect x="80" y="5" width="3" height="35" />
                        <rect x="85" y="5" width="1" height="35" />
                        <rect x="88" y="5" width="4" height="35" />
                        <rect x="94" y="5" width="1" height="35" />
                        <rect x="97" y="5" width="2" height="35" />
                        <rect x="101" y="5" width="3" height="35" />
                        <rect x="107" y="5" width="1" height="35" />
                        <rect x="110" y="5" width="4" height="35" />
                        <rect x="116" y="5" width="2" height="35" />
                        <rect x="120" y="5" width="2" height="35" />
                        <rect x="124" y="5" width="1" height="35" />
                        <rect x="128" y="5" width="3" height="35" />
                        <rect x="133" y="5" width="1" height="35" />
                        <rect x="136" y="5" width="4" height="35" />
                        <rect x="142" y="5" width="2" height="35" />
                        <rect x="146" y="5" width="3" height="35" />
                      </g>
                      <text x="80" y="46" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#64748b" letterSpacing="2">
                        {selectedSample.accessionNo}
                      </text>
                    </svg>
                  </div>
                  <div className="qr-code-wrap">
                    <QrCode size={44} className="qr-code-svg" />
                    <span className="qr-text">L.I.S. VERIFIED</span>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="specimen-details-grid">
                  <div className="grid-item">
                    <span className="grid-label">Sample ID</span>
                    <span className="grid-val font-monospace">{selectedSample.id}</span>
                  </div>
                  <div className="grid-item">
                    <span className="grid-label">Sample Type</span>
                    <span className="grid-val">{selectedSample.sampleType}</span>
                  </div>
                  <div className="grid-item">
                    <span className="grid-label">Container Type</span>
                    <span className="grid-val">{details?.containerType}</span>
                  </div>
                  <div className="grid-item">
                    <span className="grid-label">Collected On</span>
                    <span className="grid-val">{selectedSample.collectionDate} {selectedSample.collectionTime}</span>
                  </div>
                  <div className="grid-item">
                    <span className="grid-label">Collector</span>
                    <span className="grid-val">{details?.collectorName}</span>
                  </div>
                  <div className="grid-item">
                    <span className="grid-label">Priority Tier</span>
                    <span className={`grid-val priority-text--${selectedSample.priority.toLowerCase()}`}>
                      {details?.displayPriority}
                    </span>
                  </div>
                  <div className="grid-item">
                    <span className="grid-label">Current Location</span>
                    <span className="grid-val">
                      <MapPin size={12} className="location-icon" />
                      {details?.currentLocation}
                    </span>
                  </div>
                </div>
              </div>

              {/* Selected Tests Section */}
              <div className="details-section">
                <span className="section-meta-label">Selected Tests</span>
                <div className="pill-chips-container">
                  {details?.tests.map((test) => (
                    <span key={test} className="test-pill-chip">
                      <span className="chip-indicator"></span>
                      {test}
                    </span>
                  ))}
                </div>
              </div>

            </div>
          )}
        </section>

        {/* ========================================================
            RIGHT PANEL (35%) - SAMPLE TRACKING TIMELINE
           ======================================================== */}
        <section className="glass-panel timeline-panel">
          <div className="panel-glow"></div>

          <div className="panel-header-compact border-bottom">
            <h2>Process Timeline</h2>
            <span className="timeline-activity-pulse"></span>
          </div>

          {!selectedSample ? (
            <div className="panel-unselected">
              <Calendar size={40} />
              <p>Select a sample from the queue to view timeline tracking.</p>
            </div>
          ) : (
            <div className="timeline-content scrollbar-thin">
              
              <div className="timeline-scroller">
                {/* Connecting Progress Line with Apple-style Animation */}
                <div className="progress-line-track">
                  <div 
                    className="progress-line-fill"
                    style={{
                      height: `${Math.max(0, Math.min(100, ((details!.statusIndex - 1) / 7) * 100))}%`
                    }}
                  ></div>
                </div>

                {/* Steps List */}
                <div className="timeline-steps-list">
                  {details?.timelineSteps.map((step, idx) => {
                    const isCompleted = step.completed;
                    const isActive = details.statusIndex === idx + 1;
                    const isUpcoming = !isCompleted && !isActive;

                    return (
                      <div 
                        key={step.name} 
                        className={`timeline-step-item ${isCompleted ? 'step--completed' : ''} ${isActive ? 'step--active' : ''} ${isUpcoming ? 'step--upcoming' : ''}`}
                      >
                        <div className="step-node-outer">
                          <div className="step-node-inner">
                            {isCompleted ? (
                              <Check size={10} className="step-check" />
                            ) : isActive ? (
                              <Clock size={10} className="step-clock spin-slow" />
                            ) : (
                              <span className="step-dot-hollow"></span>
                            )}
                          </div>
                        </div>

                        <div className="step-info-block">
                          <div className="step-header-row">
                            <span className="step-name">{step.name}</span>
                            <span className="step-time">{step.timestamp}</span>
                          </div>
                          <span className="step-technician">{step.technician}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          )}
        </section>

      </div>

      {/* ========================================================
          BOTTOM SECTION - TWO GLASS CARDS
         ======================================================== */}
      <section className="sample-hub-bottom-row">
        
        {/* BOTTOM LEFT CARD - ACTIVITY LOG */}
        <article className="glass-panel activity-log-card">
          <div className="panel-glow"></div>
          
          <div className="panel-header-compact border-bottom">
            <div className="header-icon-title">
              <Activity size={16} className="text-blue" />
              <h2>Activity & Remark Log</h2>
            </div>
          </div>

          <div className="activity-list scrollbar-thin">
            {!selectedSample ? (
              <div className="empty-logs">
                <p>Awaiting sample selection...</p>
              </div>
            ) : details?.activities.length === 0 ? (
              <div className="empty-logs">
                <p>No activity logs recorded.</p>
              </div>
            ) : (
              details?.activities.map((act, index) => (
                <div key={index} className="activity-log-item">
                  <div className="activity-marker"></div>
                  <div className="activity-details">
                    <div className="activity-header">
                      <span className="activity-event">{act.event}</span>
                      <span className="activity-time">{act.timestamp}</span>
                    </div>
                    <p className="activity-remark">{act.remarks}</p>
                    <span className="activity-operator">Operated by: {act.operator}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </article>

        {/* BOTTOM RIGHT CARD - ACTION BUTTONS */}
        <article className="glass-panel actions-card">
          <div className="panel-glow"></div>

          <div className="panel-header-compact border-bottom">
            <div className="header-icon-title">
              <Printer size={16} className="text-purple" />
              <h2>Specimen Actions</h2>
            </div>
          </div>

          <div className="action-buttons-container">
            <div className="action-buttons-grid">
              
              {/* Scan Barcode */}
              <button 
                className="sample-tracking-page-action-scan-btn"
                onClick={handleScanBarcode}
              >
                <div className="btn-glow"></div>
                <Scan size={18} />
                <span>Scan Barcode</span>
              </button>

              {/* Print Label */}
              <button 
                className="sample-tracking-page-action-print-btn"
                onClick={handlePrintLabel}
                disabled={!selectedSample}
              >
                <div className="btn-glow"></div>
                <Printer size={18} />
                <span>Print Label</span>
              </button>

              {/* Re-Collect Sample */}
              <button 
                className="sample-tracking-page-action-recollect-btn"
                onClick={() => {
                  if (!selectedSample) return;
                  setShowActionModal('recollect');
                }}
                disabled={!selectedSample}
              >
                <div className="btn-glow"></div>
                <RefreshCw size={18} />
                <span>Re-Collect</span>
              </button>

              {/* Reject Sample */}
              <button 
                className="sample-tracking-page-action-reject-btn"
                onClick={() => {
                  if (!selectedSample) return;
                  setShowActionModal('reject');
                }}
                disabled={!selectedSample}
              >
                <div className="btn-glow"></div>
                <X size={18} />
                <span>Reject Sample</span>
              </button>

            </div>

            {/* Generate Report */}
            <button 
              className="sample-tracking-page-action-report-btn"
              onClick={handleGenerateReport}
              disabled={!selectedSample || selectedSample.status !== 'Completed'}
            >
              <div className="btn-glow"></div>
              <FileText size={18} />
              <span>Generate Report</span>
            </button>
          </div>
        </article>

      </section>

      {/* ========================================================
          MODALS & OVERLAYS
         ======================================================== */}
      
      {/* 1. Barcode Scanner Simulator Modal */}
      {showScanModal && createPortal(
        <div className="glass-modal-overlay" onClick={() => setShowScanModal(false)}>
          <div className="glass-modal" onClick={(e) => e.stopPropagation()}>
            <div className="glass-modal-header">
              <h2>Barcode Scanner Simulator</h2>
              <button className="sample-tracking-page-scan-modal-close-btn" onClick={() => setShowScanModal(false)}>
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleScanSubmit}>
              <div className="glass-modal-body">
                <p className="modal-description">
                  Enter a Sample ID (e.g. <code>SMP-2024-0002</code>) or Accession Number (e.g. <code>ACC-24-0002</code>) to simulate a barcode scanner trigger.
                </p>
                <div className="modal-input-wrap">
                  <Scan size={18} className="input-decorator-icon" />
                  <input 
                    type="text" 
                    required
                    placeholder="Type or paste sample barcode..."
                    value={scanInput}
                    onChange={(e) => setScanInput(e.target.value)}
                    className="modal-text-input"
                    autoFocus
                  />
                </div>

                <div className="quick-scan-list">
                  <span className="quick-scan-title">Quick Select Samples:</span>
                  <div className="quick-scan-chips">
                    {allSamples.slice(0, 4).map(s => (
                      <button
                        key={s.id}
                        type="button"
                        className="sample-tracking-page-scan-modal-quick-chip"
                        onClick={() => setScanInput(s.id)}
                      >
                        {s.id} ({s.patientName.split(' ')[0]})
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="glass-modal-actions">
                <button type="submit" className="sample-tracking-page-scan-modal-submit-btn">
                  Simulate Laser Scan
                </button>
                <button type="button" className="sample-tracking-page-scan-modal-cancel-btn" onClick={() => setShowScanModal(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* 2. Re-Collect / Reject Action Modal */}
      {showActionModal && selectedSample && createPortal(
        <div className="glass-modal-overlay" onClick={() => setShowActionModal(null)}>
          <div className="glass-modal" onClick={(e) => e.stopPropagation()}>
            <div className="glass-modal-header">
              <h2>
                {showActionModal === 'recollect' ? 'Order Specimen Re-Collect' : 'Reject Specimen Sample'}
              </h2>
              <button className="sample-tracking-page-action-modal-close-btn" onClick={() => setShowActionModal(null)}>
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleActionSubmit}>
              <div className="glass-modal-body">
                <p className="modal-description">
                  Please provide technician remarks or select a standard laboratory reason below for specimen <strong>{selectedSample.id}</strong> ({selectedSample.patientName}).
                </p>
                
                <div className="modal-input-wrap textarea-wrap">
                  <textarea 
                    placeholder={showActionModal === 'recollect' ? "Provide reason (e.g., QNS - Quantity Not Sufficient, Clotted sample)..." : "Provide reason (e.g., Hemolyzed specimen, Label mismatch)..."}
                    value={actionRemarks}
                    onChange={(e) => setActionRemarks(e.target.value)}
                    className="modal-textarea"
                    rows={4}
                    required
                  />
                </div>

                <div className="quick-scan-list">
                  <span className="quick-scan-title">Common Labs Reasons:</span>
                  <div className="quick-scan-chips">
                    {showActionModal === 'recollect' ? (
                      <>
                        <button type="button" className="sample-tracking-page-action-modal-quick-chip" onClick={() => setActionRemarks("Quantity Not Sufficient (QNS)")}>QNS (Vol. Too Low)</button>
                        <button type="button" className="sample-tracking-page-action-modal-quick-chip" onClick={() => setActionRemarks("Specimen clotted in tube")}>Tube Clotted</button>
                        <button type="button" className="sample-tracking-page-action-modal-quick-chip" onClick={() => setActionRemarks("Incorrect container type used")}>Tube Type Mismatch</button>
                      </>
                    ) : (
                      <>
                        <button type="button" className="sample-tracking-page-action-modal-quick-chip" onClick={() => setActionRemarks("Grossly hemolyzed sample")}>Hemolysis (Gross)</button>
                        <button type="button" className="sample-tracking-page-action-modal-quick-chip" onClick={() => setActionRemarks("Label name does not match order request")}>Label Mismatch</button>
                        <button type="button" className="sample-tracking-page-action-modal-quick-chip" onClick={() => setActionRemarks("Container leaked during transport")}>Specimen Leaked</button>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="glass-modal-actions">
                <button type="submit" className={`sample-tracking-page-action-modal-submit-btn ${showActionModal === 'recollect' ? 'warning' : 'danger'}`}>
                  {showActionModal === 'recollect' ? 'Submit Re-Collect' : 'Confirm Rejection'}
                </button>
                <button type="button" className="sample-tracking-page-action-cancel-btn" onClick={() => setShowActionModal(null)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* 3. Add Sample Modal (Standard DB integration) */}
      {showAddModal && createPortal(
        <div className="glass-modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="glass-modal" onClick={(e) => e.stopPropagation()}>
            <div className="glass-modal-header">
              <h2>Register New Specimen</h2>
              <button className="sample-tracking-page-register-modal-close-btn" onClick={() => setShowAddModal(false)}>
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleCreateSample}>
              <div className="glass-modal-body flex-column-gap-15">
                
                {/* Patient Name */}
                <div className="modal-form-group">
                  <label>Patient Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Robert Smith"
                    value={addForm.patientName}
                    onChange={(e) => handleAddFormChange('patientName', e.target.value)}
                    className="modal-text-input"
                  />
                </div>

                {/* Patient Info */}
                <div className="modal-form-group">
                  <label>Patient Demographics (Gender, Age) *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Male, 42Y"
                    value={addForm.patientInfo}
                    onChange={(e) => handleAddFormChange('patientInfo', e.target.value)}
                    className="modal-text-input"
                  />
                </div>

                 {/* Sample Type */}
                <div className="modal-form-group">
                  <label>Sample Specimen Type *</label>
                  <GlassmorphismSelect
                    options={modalSampleTypeOptions}
                    value={addForm.sampleType}
                    onChange={(val) => handleAddFormChange('sampleType', val as string)}
                    isSearchable={false}
                    isClearable={false}
                    size="md"
                  />
                </div>

                {/* Priority */}
                <div className="modal-form-group">
                  <label>Priority Level *</label>
                  <GlassmorphismSelect
                    options={modalPriorityOptions}
                    value={addForm.priority}
                    onChange={(val) => handleAddFormChange('priority', val as string)}
                    isSearchable={false}
                    isClearable={false}
                    size="md"
                  />
                </div>

                {/* Status */}
                <div className="modal-form-group">
                  <label>Initial Specimen Status *</label>
                  <GlassmorphismSelect
                    options={modalStatusOptions}
                    value={addForm.status}
                    onChange={(val) => handleAddFormChange('status', val as string)}
                    isSearchable={false}
                    isClearable={false}
                    size="md"
                  />
                </div>

              </div>

              <div className="glass-modal-actions">
                <button
                  type="submit"
                  className="sample-tracking-page-register-modal-submit-btn"
                  disabled={isSaving}
                >
                  {isSaving ? 'Registering...' : 'Register Specimen'}
                </button>
                <button
                  type="button"
                  className="sample-tracking-page-register-modal-cancel-btn"
                  onClick={() => setShowAddModal(false)}
                  disabled={isSaving}
                >
                  Cancel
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
