import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ApiError } from '../api';
import { getPatient, updatePatient, deletePatient, PatientDto } from '../api/patients';
import { getStoredSettings } from '../lib/settings';
import { StatusBadge } from '../components/StatusBadge';
import { WhatsappIcon } from '../icons';
import './PatientDetailsPage.css';

export function PatientDetailsPage() {
  const navigate = useNavigate();
  const { patientId } = useParams<{ patientId: string }>();
  const [patient, setPatient] = useState<PatientDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [showInvoicePreview, setShowInvoicePreview] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const settings = useMemo(() => getStoredSettings(), []);

  const loadPatientDetails = async (id: string) => {
    setLoading(true);
    setNotFound(false);
    setError(null);

    try {
      const patientData = await getPatient(id);
      setPatient(patientData);
    } catch (err: any) {
      if (err instanceof ApiError && err.status === 404) {
        setNotFound(true);
        return;
      }
      setError(err?.message || 'Unable to load patient details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!patientId) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    loadPatientDetails(patientId);
  }, [patientId]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [patientId]);

  const fullName = useMemo(() => {
    if (!patient) return '';
    return [patient.firstName, patient.lastName].filter(Boolean).join(' ');
  }, [patient]);

  const initials = useMemo(() => {
    if (!fullName) return 'PN';
    return fullName
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }, [fullName]);

  const email = patient?.email ?? `${patient?.firstName?.toLowerCase() || 'patient'}.${patient?.lastName?.toLowerCase() || 'profile'}@email.com`;
  const phone = patient?.phone ?? 'N/A';
  const address = patient?.address ?? 'Not available';
  const dob = patient?.dateOfBirth
    ? new Date(patient.dateOfBirth).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '—';

  const age = patient?.dateOfBirth
    ? Math.max(0, new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear())
    : undefined;

  const doctorName = patient?.doctor ? `${patient.doctor.firstName} ${patient.doctor.lastName}` : 'Dr. Neha Verma';
  const bloodGroup = patient?.bloodGroup ?? 'N/A';
  const patientOrders = patient?.orders ?? [];
  const tests = patientOrders.flatMap((order) => order.tests.map((test) => test.labTest.name));
  const uniqueTests = Array.from(new Set(tests));
  const totalTests = uniqueTests.length;
  const completedTests = patientOrders.filter((order) => order.status.toLowerCase() === 'completed').length;
  const pendingTests = totalTests - completedTests;
  const latestInvoice = patient?.invoices?.[0];
  const totalAmount = latestInvoice?.totalAmount ?? 0;
  const paidAmount = latestInvoice?.status?.toLowerCase() === 'paid' ? totalAmount : 0;
  const pendingAmount = totalAmount - paidAmount;
  const statusValue = patientOrders.some((order) => order.status.toLowerCase() === 'completed') ? 'REPORT_READY' : 'PENDING';
  const paymentStatus = latestInvoice?.status ?? 'UNPAID';
  const showActionBar =
    statusValue === 'REPORT_READY' &&
    ['paid', 'done'].includes(paymentStatus.toLowerCase());

  const handlePrint = () => window.print();
  const handleAvatarEditClick = () => {
    const input = document.getElementById('patient-photo-input') as HTMLInputElement | null;
    if (input) input.click();
  };

  const handlePhotoSelected = async (e: any) => {
    const file = e.target.files?.[0];
    if (!file || !patient) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      try {
        setUploadingPhoto(true);
        const updated = await updatePatient(patient.patientIdentifier || patient.id, { photo: dataUrl });
        setPatient(updated);
      } catch (err: any) {
        window.alert(err?.message || 'Failed to upload photo');
      } finally {
        setUploadingPhoto(false);
      }
    };
    reader.readAsDataURL(file);
  };
  const handleWhatsApp = () => {
    if (!patient?.phone) {
      window.alert('Phone number is not available for WhatsApp.');
      return;
    }
    const digits = patient.phone.replace(/\D/g, '');
    window.open(
      `https://wa.me/${digits}?text=${encodeURIComponent(`Hello ${fullName}, your patient report and lab updates are ready.`)}`,
      '_blank'
    );
  };

  const handleEmail = () => {
    if (!patient?.email) {
      window.alert('Email is not available.');
      return;
    }
    window.location.href = `mailto:${patient.email}?subject=${encodeURIComponent('Patient report update')}&body=${encodeURIComponent(`Hello ${fullName},%0D%0A%0D%0AYour patient summary is available. Please log in to view the full details.`)}`;
  };

  const handleMessage = () => {
    if (!patient?.phone) {
      window.alert('Phone number is not available for messaging.');
      return;
    }
    window.location.href = `sms:${patient.phone}`;
  };

  const handleDownload = () => {
    if (!patient) return;
    const fileName = `${patient.patientIdentifier || patientId}-details.json`;
    const blob = new Blob([JSON.stringify(patient, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatDate = (value?: string) =>
    value
      ? new Date(value).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : '—';

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);

  const closeInvoicePreview = () => setShowInvoicePreview(false);

  const handleQrCode = async () => {
    const url = window.location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(url);
      window.alert('Patient profile link copied to clipboard.');
      return;
    }
    window.prompt('Copy patient profile link', url);
  };

  const handleViewAllHistory = () => navigate('/patients');
  const handleViewTestResults = () => navigate(`/reports/preview/${encodeURIComponent(patientId ?? '')}`);
  const handleViewInvoice = () => {
    if (latestInvoice) {
      setShowInvoicePreview(true);
      return;
    }
    navigate('/billing');
  };

  const handlePayBill = () => {
    navigate('/billing');
  };

  const handleDeleteClick = () => {
    setShowDeleteConfirm(true);
  };

  const handleConfirmDelete = async () => {
    if (!patient) return;
    try {
      setDeleting(true);
      await deletePatient(patient.patientIdentifier || patient.id);
      navigate('/patients');
    } catch (err: any) {
      window.alert(err?.message || 'Failed to delete patient');
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteConfirm(false);
  };

  if (loading) {
    return (
      <div className="patient-details-container animate-pulse">
        {/* Header Page Title Skeleton */}
        <div className="patient-details-header flex justify-between items-center mb-6">
          <div className="space-y-2">
            <div className="h-7 w-48 bg-slate-200 rounded animate-shimmer" />
            <div className="h-4 w-80 bg-slate-200 rounded animate-shimmer" />
          </div>
          <div className="flex gap-2">
            <div className="h-10 w-36 bg-slate-200 rounded-xl animate-shimmer" />
            <div className="h-10 w-24 bg-slate-200 rounded-xl animate-shimmer" />
          </div>
        </div>

        {/* Details Grid Skeleton */}
        <div className="patient-details-layout">
          {/* Left Card Skeleton */}
          <div className="patient-left-card card-panel bg-white/80 p-5 rounded-3xl border border-slate-200/50">
            <div className="flex items-start gap-5 mb-6">
              <div className="h-20 w-20 rounded-full bg-slate-200 animate-shimmer flex-shrink-0" />
              <div className="space-y-3 flex-1">
                <div className="flex gap-2 items-center">
                  <div className="h-6 w-48 bg-slate-200 rounded animate-shimmer" />
                  <div className="h-5 w-16 bg-slate-200 rounded-full animate-shimmer" />
                  <div className="h-5 w-20 bg-slate-200 rounded-full animate-shimmer" />
                </div>
                <div className="h-4 w-32 bg-slate-200 rounded animate-shimmer" />
                <div className="flex gap-2">
                  <div className="h-6 w-16 bg-slate-200 rounded-full animate-shimmer" />
                  <div className="h-6 w-16 bg-slate-200 rounded-full animate-shimmer" />
                </div>
              </div>
            </div>
            <div className="h-12 w-full bg-slate-100 rounded-xl animate-shimmer mb-4" />
            <div className="h-12 w-full bg-slate-100 rounded-xl animate-shimmer" />
          </div>

          {/* Right Card Skeleton */}
          <div className="patient-details-right-column">
            <div className="patient-information-card card-panel bg-white/80 p-5 rounded-3xl border border-slate-200/50">
              <div className="flex justify-between items-center mb-6">
                <div className="h-5 w-40 bg-slate-200 rounded animate-shimmer" />
                <div className="h-6 w-12 bg-slate-200 rounded animate-shimmer" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div className="h-10 w-full bg-slate-100 rounded-xl animate-shimmer" />
                  <div className="h-10 w-full bg-slate-100 rounded-xl animate-shimmer" />
                </div>
                <div className="space-y-4">
                  <div className="h-10 w-full bg-slate-100 rounded-xl animate-shimmer" />
                  <div className="h-10 w-full bg-slate-100 rounded-xl animate-shimmer" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Records Section Skeleton */}
        <div className="patient-bottom-container mt-6">
          <div className="patient-bottom-card card-panel bg-white/80 p-5 rounded-3xl border border-slate-200/50">
            <div className="h-5 w-56 bg-slate-200 rounded animate-shimmer mb-6" />
            <div className="grid grid-cols-3 gap-6">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="space-y-4 p-4 border border-slate-100 rounded-2xl">
                  <div className="h-5 w-32 bg-slate-200 rounded animate-shimmer" />
                  <div className="space-y-2">
                    <div className="h-4 w-full bg-slate-200 rounded animate-shimmer" />
                    <div className="h-4 w-5/6 bg-slate-200 rounded animate-shimmer" />
                    <div className="h-4 w-2/3 bg-slate-200 rounded animate-shimmer" />
                  </div>
                  <div className="h-8 w-24 bg-slate-200 rounded-lg animate-shimmer" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="patient-details-container">
        <div className="card-panel dashboard-header-card">
          <div className="dashboard-header__top">
            <div>
              <p className="dashboard-header__label">Patient Details</p>
              <h1 className="dashboard-header__title page-title">Unable to load patient details</h1>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !patient) {
    return (
      <div className="patient-details-container">
        <div className="card-panel dashboard-header-card">
          <div className="dashboard-header__top">
            <div>
              <p className="dashboard-header__label">Patient Details</p>
              <h1 className="dashboard-header__title page-title">Patient record not found</h1>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="patient-details-header">
        <div>
          <h1 className="page-title text-3xl font-semibold text-slate-950">Patient Details</h1>
          <p className="page-description mt-2 text-sm text-slate-600">Patient profile and information overview.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="patients-page-button patients-page-button--secondary" type="button" onClick={() => navigate('/patients')}>
            Back to Patients
          </button>
          <button
            className="patients-page-button patients-page-button--delete"
            type="button"
            onClick={handleDeleteClick}
            style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' }}
          >
            <i className="ri-delete-bin-line" style={{ marginRight: '6px' }} />
            Delete
          </button>
        </div>
      </div>

      <div className="patient-details-container">
        <div className="patient-details-layout">
          <div className="patient-left-card">
            <div className="patient-profile-header">
              <div className="patient-avatar">
                {patient?.photo ? (
                  <img src={patient.photo} alt="avatar" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                ) : (
                  initials
                )}
                <button className="avatar-edit-button" type="button" onClick={handleAvatarEditClick}>
                  <i className="ri-edit-line" style={{ color: '#a855f7' }} />
                </button>
                <input id="patient-photo-input" type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhotoSelected} />
              </div>
              <div className="patient-profile-content">
                <div className="patient-profile-top-row">
                  <div className="patient-name-section">
                    <h1>{fullName}</h1>
                    <StatusBadge status={paymentStatus} />
                    <StatusBadge status={statusValue} />
                  </div>
                </div>
                <div className="patient-id-section">
                  <span>PID: {patient.patientIdentifier}</span>
                  <i className="ri-file-copy-line" style={{ color: '#3b82f6' }} />
                </div>
                <div className="patient-stats-container">
                  <div className="patient-stat-card">
                    <i className="ri-calendar-line" style={{ color: '#f59e0b' }} />
                    <span>{age ?? '—'} Years</span>
                  </div>
                  <div className="patient-stat-card">
                    <i className="ri-men-line" style={{ color: '#ec4899' }} />
                    <span>{patient.gender}</span>
                  </div>
                  <div className="patient-stat-card patient-stat-card--blood-group">
                    <div className="stat-blood-group">
                      <i className="ri-drop-line" style={{ color: '#ef4444' }} />
                      <span>Blood Group: {bloodGroup}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="patient-contact-group">
              <div className="patient-contact-bar">
                <div className="contact-info-item">
                  <i className="ri-phone-line" style={{ color: '#10b981' }} />
                  <span>{phone}</span>
                </div>
                <div className="contact-info-item">
                  <i className="ri-mail-line" style={{ color: '#3b82f6' }} />
                  <span>{email}</span>
                </div>
                <div className="contact-info-item">
                  <i className="ri-user-line" style={{ color: '#ef4444' }} />
                  <span>{patient.emergencyContact ?? patient.fatherName ?? '—'}</span>
                </div>
              </div>
              {showActionBar && (
                <div className="patient-action-bar patient-action-bar--with-contact">
                  <button className="action-button" type="button" onClick={handlePrint}>
                    <i className="ri-printer-line" style={{ color: '#6366f1' }} />
                    <span>Print</span>
                  </button>
                  <button className="action-button" type="button" onClick={handleWhatsApp}>
                    <WhatsappIcon width={20} height={20} style={{ color: '#10b981' }} />
                    <span>WhatsApp</span>
                  </button>
                  <button className="action-button" type="button" onClick={handleEmail}>
                    <i className="ri-mail-line" style={{ color: '#3b82f6' }} />
                    <span>Email</span>
                  </button>
                  <button className="action-button" type="button" onClick={handleMessage}>
                    <i className="ri-message-2-line" style={{ color: '#06b6d4' }} />
                    <span>Message</span>
                  </button>
                  <button className="action-button" type="button" onClick={handleDownload}>
                    <i className="ri-download-line" style={{ color: '#f59e0b' }} />
                    <span>Download</span>
                  </button>
                  <button className="action-button" type="button" onClick={handleQrCode}>
                    <i className="ri-qr-code-line" style={{ color: '#a855f7' }} />
                    <span>QR Code</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="patient-details-right-column">
            <div className="patient-information-card">
              <div className="patient-information-header">
                <h2>Patient Information</h2>
                <button
                  className="section-edit-button"
                  type="button"
                  onClick={() => navigate(`/patients/${encodeURIComponent(patientId ?? '')}/edit`)}
                  disabled={!patientId}
                >
                  <i className="ri-edit-line" style={{ color: '#a855f7' }} />
                  Edit
                </button>
              </div>
              <div className="information-grid">
                <div className="information-column">
                  <div className="information-item">
                    <div className="information-icon">
                      <i className="ri-user-follow-line" style={{ color: '#6366f1' }} />
                    </div>
                    <div>
                      <label>Father / Guardian</label>
                      <p>{patient.emergencyContact ?? '—'}</p>
                    </div>
                  </div>
                  <div className="information-item">
                    <div className="information-icon">
                      <i className="ri-map-pin-line" style={{ color: '#ef4444' }} />
                    </div>
                    <div>
                      <label>Address</label>
                      <p>{address.split('\n').map((line, index) => (<span key={index}>{line}<br /></span>))}</p>
                    </div>
                  </div>
                </div>
                <div className="information-column">
                  <div className="information-item">
                    <div className="information-icon">
                      <i className="ri-time-line" style={{ color: '#f59e0b' }} />
                    </div>
                    <div>
                      <label>Registered On</label>
                      <p>{patient.createdAt ? new Date(patient.createdAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }) : '—'}</p>
                    </div>
                  </div>
                  <div className="information-item">
                    <div className="information-icon">
                      <i className="ri-user-star-line" style={{ color: '#fbbf24' }} />
                    </div>
                    <div>
                      <label>Referred By</label>
                      <p>{doctorName}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      <div className="patient-bottom-container">
        <div className="patient-bottom-card">
          <div className="notes-quick-actions-header">
            <h3>Patient Records & Transactions</h3>
          </div>
          <div className="patient-bottom-content">
            <div className="patient-details-grid">
              <div className="patient-info-box patient-info-box--history">
                <div className="patient-history-header">
                  <div className="info-box-icon">
                    <i className="ri-history-line" style={{ color: '#6366f1' }} />
                  </div>
                  <h3>Patient History</h3>
                </div>
                <div className="info-box-content">
                  {patientOrders.length ? (
                    patientOrders.slice(0, 3).map((order) => (
                      <div key={order.id} className="history-item">
                        <span className="history-date">{new Date(order.requestedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                        <span className="history-text">{order.orderNumber} — {order.status}</span>
                      </div>
                    ))
                  ) : (
                    <div className="history-item">
                      <span className="history-text">No history available for this patient.</span>
                    </div>
                  )}
                  <button className="view-all-btn" type="button" onClick={handleViewAllHistory}>
                    View All History
                  </button>
                </div>
              </div>

              <div className="patient-info-box patient-info-box--tests">
                <div className="total-tests-header">
                  <div className="info-box-icon">
                    <i className="ri-flask-line" style={{ color: '#10b981' }} />
                  </div>
                  <h3>Total Tests</h3>
                </div>
                <div className="info-box-content">
                  <div className="stats-row">
                    <div className="stat-number">{totalTests}</div>
                    <div className="stat-label">Total Tests</div>
                  </div>
                  <div className="stats-row">
                    <div className="stat-number">{pendingTests}</div>
                    <div className="stat-label">Pending</div>
                  </div>
                  <div className="stats-row">
                    <div className="stat-number">{completedTests}</div>
                    <div className="stat-label">Completed</div>
                  </div>
                  {uniqueTests.length > 0 && (
                    <div className="test-names-list-wrapper" style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '12px 14px', borderRadius: '14px', background: '#f8fafc', border: '1px solid #edf0ff', marginTop: '4px' }}>
                      <span style={{ fontSize: '11px', color: '#9ca2c3', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Tests Prescribed</span>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {uniqueTests.map((testName, i) => (
                          <span key={i} style={{ display: 'inline-flex', padding: '4px 10px', borderRadius: '8px', background: '#eef2ff', color: '#3b4de1', fontSize: '12px', fontWeight: 600 }}>
                            {testName}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  <button className="view-all-btn" type="button" onClick={handleViewTestResults}>
                    View Test Results
                  </button>
                </div>
              </div>

              <div className="patient-info-box patient-info-box--billing">
                <div className="billing-details-header">
                  <div className="info-box-icon">
                    <i className="ri-wallet-line" style={{ color: '#f59e0b' }} />
                  </div>
                  <h3>Billing Details</h3>
                </div>
                <div className="info-box-content">
                  <div className="billing-item">
                    <span className="billing-label">Total Amount</span>
                    <span className="billing-amount">₹ {totalAmount.toLocaleString()}</span>
                  </div>
                  <div className="billing-item">
                    <span className="billing-label">Paid Amount</span>
                    <span className="billing-amount paid">₹ {paidAmount.toLocaleString()}</span>
                  </div>
                  <div className="billing-item">
                    <span className="billing-label">Pending</span>
                    <span className="billing-amount pending">₹ {pendingAmount.toLocaleString()}</span>
                  </div>
                  {latestInvoice?.status?.toLowerCase() === 'paid' ? (
                    <button className="view-all-btn" type="button" onClick={handleViewInvoice}>
                      View Invoice
                    </button>
                  ) : (
                    <button className="view-all-btn" type="button" onClick={handlePayBill}>
                      Pay Bill
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showInvoicePreview && latestInvoice && (
        <div className="invoice-preview-overlay" onClick={closeInvoicePreview}>
          <div className="invoice-preview-modal" onClick={(e) => e.stopPropagation()}>
            <div className="invoice-preview-header">
              <div>
                <h2>{settings.labDetails.labName}</h2>
                <p>Invoice data for {fullName}</p>
              </div>
              <button type="button" className="invoice-preview-close-button" onClick={closeInvoicePreview}>
                Close
              </button>
            </div>

            <div className="invoice-preview-body">
              <div className="invoice-preview-row">
                <div>
                  <span>Invoice Number</span>
                  <strong>{latestInvoice.invoiceNumber}</strong>
                </div>
                <div>
                  <span>Status</span>
                  <strong>{latestInvoice.status}</strong>
                </div>
              </div>
              <div className="invoice-preview-row">
                <div>
                  <span>Issue Date</span>
                  <strong>{formatDate(latestInvoice.issuedAt)}</strong>
                </div>
                <div>
                  <span>Due Date</span>
                  <strong>{formatDate(latestInvoice.dueDate)}</strong>
                </div>
              </div>
              <div className="invoice-preview-row invoice-preview-summary">
                <div>
                  <span>Amount</span>
                  <strong>{formatCurrency(latestInvoice.amount)}</strong>
                </div>
                <div>
                  <span>Tax</span>
                  <strong>{formatCurrency(latestInvoice.tax)}</strong>
                </div>
                <div>
                  <span>Total</span>
                  <strong>{formatCurrency(latestInvoice.totalAmount)}</strong>
                </div>
              </div>
              <div className="invoice-preview-notes">
                <p>
                  This preview shows the selected invoice details for the patient. For full billing management, open Billing.
                </p>
              </div>
              <div className="invoice-preview-actions">
                <button className="view-all-btn" type="button" onClick={() => { closeInvoicePreview(); navigate('/billing'); }}>
                  Open Billing Page
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showDeleteConfirm && (
        <div className="apple-modal-overlay" onClick={handleCancelDelete}>
          <div className="apple-modal" onClick={(e) => e.stopPropagation()}>
            <div className="apple-modal-content">
              <div className="apple-modal-icon-wrapper">
                <div className="apple-modal-icon">
                  <i className="ri-alert-line"></i>
                </div>
              </div>

              <h2 className="apple-modal-title">Delete Patient Record?</h2>

              <p className="apple-modal-description">
                This will permanently delete {fullName}'s profile and all associated data including orders, invoices, and test results. This action cannot be undone.
              </p>

              <div className="apple-modal-actions">
                <button
                  type="button"
                  className="apple-btn apple-btn-secondary"
                  onClick={handleCancelDelete}
                  disabled={deleting}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="apple-btn apple-btn-danger"
                  onClick={handleConfirmDelete}
                  disabled={deleting}
                >
                  {deleting ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
