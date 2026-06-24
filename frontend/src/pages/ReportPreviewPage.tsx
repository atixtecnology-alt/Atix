import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Download, Maximize2, Minus, Plus, Printer, Share2 } from 'lucide-react';
import * as JsBarcodeModule from 'jsbarcode';
import { ApiError } from '../api';
import { getPatient, PatientDto } from '../api/patients';
import { getStoredSettings } from '../lib/settings';
import { getTestReference } from '../lib/testReferenceData';
import { ShareReportModal } from '../components/ShareReportModal';
import { WhatsappIcon } from '../icons';
import './ReportPreviewPage.css';

const parseWidalValue = (valStr: string) => {
  try {
    if (valStr && valStr.trim().startsWith('{')) {
      return JSON.parse(valStr);
    }
  } catch (e) {
    // ignore
  }
  return { TO: '', TH: '', AH: '', BH: '' };
};

export function ReportPreviewPage() {
  const { patientId } = useParams<{ patientId: string }>();
  const [patient, setPatient] = useState<PatientDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const settings = useMemo(() => getStoredSettings(), []);
  const labDetails = settings.labDetails;
  const billingSettings = settings.billing;

  useEffect(() => {
    if (!patientId) {
      setError('No patient selected for report preview.');
      setLoading(false);
      return;
    }

    const loadPatient = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getPatient(patientId);
        setPatient(data);
      } catch (err: any) {
        if (err instanceof ApiError && err.status === 404) {
          setError('Patient report not found.');
        } else {
          setError(err?.message || 'Unable to load patient report.');
        }
      } finally {
        setLoading(false);
      }
    };

    loadPatient();
  }, [patientId]);

  const patientIdentifier = patient?.patientIdentifier || patient?.id || patientId || 'UNKNOWN';

  const reportDate = useMemo(() => {
    if (!patient) return '';
    return new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }, [patient]);

  const age = useMemo(() => {
    if (!patient?.dateOfBirth) return 'N/A';
    const birthDate = new Date(patient.dateOfBirth);
    const today = new Date();
    let years = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      years--;
    }
    return `${Math.max(years, 0)} years`;
  }, [patient]);

  const guardian = patient?.emergencyContact || 'N/A';

  const latestOrder = useMemo(() => {
    if (!patient?.orders?.length) return null;
    return patient.orders[0];
  }, [patient]);

  const sampleId = latestOrder?.orderNumber || latestOrder?.id || 'N/A';

  const sampleCollectionDate = useMemo(() => {
    if (!latestOrder?.requestedAt) return 'N/A';
    return new Date(latestOrder.requestedAt).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }, [latestOrder]);

  const parseNumericValue = (value?: string): number | null => {
    if (!value) return null;
    const match = value.replace(/,/g, '').match(/-?\d+(?:\.\d+)?/);
    return match ? Number(match[0]) : null;
  };

  const parseReferenceRange = (range: string) => {
    const match = range.match(/(-?\d+(?:\.\d+)?)\s*[-–to]+\s*(-?\d+(?:\.\d+)?)/i);
    if (!match) return null;
    return {
      min: Number(match[1]),
      max: Number(match[2]),
    };
  };

  const getResultIndicator = (result: string, range: string) => {
    if (!result || result.toLowerCase() === 'pending' || result === '—') {
      return 'Pending';
    }

    const value = parseNumericValue(result);
    const bounds = parseReferenceRange(range);
    if (value === null || !bounds) {
      return 'N/A';
    }

    if (value < bounds.min) return 'Low';
    if (value > bounds.max) return 'High';
    return 'Normal';
  };

  const testItems = useMemo(() => {
    if (!patient?.orders?.length) return [];
    return patient.orders.flatMap((order) =>
      order.tests.map((test) => {
        const lookupKey = (test.labTest.code || test.labTest.name || '').toLowerCase();
        const reference = getTestReference(lookupKey);
        const result = test.resultData?.trim() || 'Pending';
        const indicator = getResultIndicator(result, reference.range);

        return {
          id: test.id,
          name: test.labTest.name,
          code: test.labTest.code,
          price: test.labTest.price,
          status: order.status,
          result,
          referenceRange: reference.range,
          unit: reference.unit,
          indicator,
        };
      })
    );
  }, [patient]);

  const currentUrl = typeof window !== 'undefined' ? window.location.href : patientIdentifier;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(currentUrl)}`;

  const [barcodeDataUrl, setBarcodeDataUrl] = useState<string>('');
  const [shareStatus, setShareStatus] = useState<string | null>(null);
  const [isShareModalOpen, setShareModalOpen] = useState(false);
  const [zoom, setZoom] = useState(0.5);
  const [showHeaderFooter, setShowHeaderFooter] = useState(false);
  const [withoutHeaderFooter, setWithoutHeaderFooter] = useState(false);
  const [showLetterhead, setShowLetterhead] = useState(false);
  const [showDoctorSignature, setShowDoctorSignature] = useState(true);
  const [signaturePreviewUrl, setSignaturePreviewUrl] = useState<string>('');
  const [signatureFileName, setSignatureFileName] = useState('No signature selected');
  const [signatureFileSize, setSignatureFileSize] = useState('');
  const hasCustomHeader = Boolean(settings.brandAssets.headerData && settings.brandAssets.header !== 'No file chosen');
  const hasCustomFooter = Boolean(settings.brandAssets.footerData && settings.brandAssets.footer !== 'No file chosen');
  const docRef = useRef<HTMLElement | null>(null);
  const signatureInputRef = useRef<HTMLInputElement | null>(null);
  const viewerPanelRef = useRef<HTMLDivElement | null>(null);

  const toggleHeaderFooter = () => {
    setShowHeaderFooter((value) => {
      const nextValue = !value;
      if (nextValue) {
        setWithoutHeaderFooter(false);
        setShowLetterhead(false);
      }
      return nextValue;
    });
  };

  const toggleWithoutHeaderFooter = () => {
    setWithoutHeaderFooter((value) => {
      const nextValue = !value;
      if (nextValue) {
        setShowHeaderFooter(false);
      }
      return nextValue;
    });
  };

  useEffect(() => {
    if (!patientIdentifier) return;

    const JsBarcode = (JsBarcodeModule as any).default || JsBarcodeModule;
    const canvas = document.createElement('canvas');

    try {
      JsBarcode(canvas, patientIdentifier, {
        format: 'CODE128',
        displayValue: true,
        width: 2.5,
        height: 72,
        fontOptions: 'bold',
        fontSize: 12,
        textMargin: 2,
        margin: 0,
      });
      setBarcodeDataUrl(canvas.toDataURL('image/png'));
    } catch (error) {
      console.error('Barcode render failed', error);
      setBarcodeDataUrl('');
    }
  }, [patientIdentifier]);

  useEffect(() => {
    const viewer = viewerPanelRef.current;
    if (!viewer) return;

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();

      const isZoomingIn = event.deltaY < 0;
      if (isZoomingIn) {
        setZoom((value) => Math.min(value + 0.1, 1.5));
      } else {
        setZoom((value) => Math.max(value - 0.1, 0.1));
      }
    };

    viewer.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      viewer.removeEventListener('wheel', handleWheel);
    };
  }, [loading, patient]);

  const handleDownload = async () => {
    if (typeof window === 'undefined') return;
    const doc = docRef.current;
    if (!doc) return;

    const html2canvasModule = await import('html2canvas');
    const jspdfModule = await import('jspdf');
    const html2canvas = html2canvasModule.default || html2canvasModule;
    const { jsPDF } = jspdfModule;

    const waitForImagesToLoad = async (root: HTMLElement) => {
      const images = Array.from(root.querySelectorAll('img'));
      await Promise.all(
        images.map((image) => {
          if (image.complete) return Promise.resolve();
          return new Promise<void>((resolve) => {
            image.onload = image.onerror = () => resolve();
          });
        })
      );
    };

    await waitForImagesToLoad(doc);

    const canvas = await html2canvas(doc, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      width: doc.scrollWidth,
      height: doc.scrollHeight,
      scrollX: 0,
      scrollY: 0,
    });

    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const padding = 0;
    const pdfWidth = pageWidth;
    const pdfHeight = pageHeight;

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    const pagePixelHeight = Math.floor((pdfHeight * canvasWidth) / pdfWidth);

    let yOffset = 0;
    let pageIndex = 0;

    while (yOffset < canvasHeight) {
      const pageCanvas = document.createElement('canvas');
      const currentPageHeight = Math.min(pagePixelHeight, canvasHeight - yOffset);
      pageCanvas.width = canvasWidth;
      pageCanvas.height = currentPageHeight;

      const pageCtx = pageCanvas.getContext('2d');
      if (!pageCtx) break;

      pageCtx.drawImage(
        canvas,
        0,
        yOffset,
        canvasWidth,
        currentPageHeight,
        0,
        0,
        canvasWidth,
        currentPageHeight
      );

      const pageData = pageCanvas.toDataURL('image/png');
      const pageImageHeight = (currentPageHeight * pdfWidth) / canvasWidth;

      if (pageIndex > 0) {
        pdf.addPage();
      }

      pdf.addImage(pageData, 'PNG', 0, 0, pdfWidth, pageImageHeight);
      yOffset += currentPageHeight;
      pageIndex += 1;
    }

    pdf.save(`report-${patientIdentifier}.pdf`);
  };

  const handleZoomIn = () => {
    setZoom((value) => Math.min(value + 0.1, 1.5));
  };

  const handleZoomOut = () => {
    setZoom((value) => Math.max(value - 0.1, 0.1));
  };

  const handleToggleFullscreen = async () => {
    if (!docRef.current) return;

    try {
      if (!document.fullscreenElement) {
        await docRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error('Fullscreen toggle failed', error);
    }
  };

  const handleSignatureUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'];
    const isAllowed = allowedTypes.includes(file.type) || /\.(png|jpe?g|pdf)$/i.test(file.name);

    if (!isAllowed) {
      setShareStatus('Please select a PNG, JPG, or PDF signature file.');
      window.setTimeout(() => setShareStatus(null), 3000);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setShareStatus('Signature file must be 5 MB or smaller.');
      window.setTimeout(() => setShareStatus(null), 3000);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setSignaturePreviewUrl(objectUrl);
    setSignatureFileName(file.name);
    setSignatureFileSize(`${(file.size / 1024).toFixed(0)} KB`);
    setShareStatus('Signature updated successfully.');
    window.setTimeout(() => setShareStatus(null), 3000);
  };

  const handleShare = () => {
    setShareModalOpen(true);
  };

  const closeShareModal = () => {
    setShareModalOpen(false);
  };

  const copyShareLink = async (target: 'patient' | 'doctor') => {
    if (typeof navigator === 'undefined' || typeof navigator.clipboard === 'undefined') {
      setShareStatus('Copy link manually to send to the selected recipient.');
      window.setTimeout(() => setShareStatus(null), 3000);
      return;
    }

    try {
      await navigator.clipboard.writeText(currentUrl);
      setShareStatus(`Report link copied for ${target}.`);
    } catch {
      setShareStatus('Unable to copy link.');
    }

    window.setTimeout(() => setShareStatus(null), 3000);
  };

  const openWhatsAppShare = () => {
    const message = encodeURIComponent(`Please view the patient report here: ${currentUrl}`);
    window.open(`https://wa.me/?text=${message}`, '_blank');
  };

  const openEmailShare = () => {
    const subject = encodeURIComponent('Patient Report');
    const body = encodeURIComponent(`Please view the patient report here: ${currentUrl}`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  const openSmsShare = () => {
    const body = encodeURIComponent(`Please view the patient report here: ${currentUrl}`);
    window.location.href = `sms:?body=${body}`;
  };

  const renderDocumentContent = () => (
    <section
      className={`report-preview-document-panel report-preview-document${showLetterhead ? '' : ' report-preview-document-panel--no-letterhead'}`}
      ref={docRef}
      style={{ transform: `scale(${zoom})` }}
    >
      {!withoutHeaderFooter && (
        <>
          {hasCustomHeader ? (
            <div className="report-preview-custom-header-wrapper">
              <img
                src={settings.brandAssets.headerData}
                alt="Report header"
                style={{ width: '100%', maxHeight: 180, objectFit: 'contain' }}
              />
            </div>
          ) : (
            <div className="report-preview-header-panel">
              <div>
                <h2 className="report-preview-doc-title">{labDetails.labName}</h2>
                <p>{labDetails.address}</p>
                <p>
                  Phone: {labDetails.phone} {labDetails.email ? `| Email: ${labDetails.email}` : ''}
                  {labDetails.website ? ` | Website: ${labDetails.website}` : ''}
                </p>
              </div>
            </div>
          )}
        </>
      )}

      <div className="report-preview-patient-section">
        <div>
          <h3>Patient Details</h3>
          <div className="report-preview-patient-summary-card">
            <div className="report-preview-patient-summary-body">
              <div className="report-preview-patient-meta-group">
                <div className="report-preview-patient-meta-row report-preview-patient-meta-row--compact">
                  <div>
                    <span>Patient ID</span>
                    <strong>{patientIdentifier}</strong>
                  </div>
                  <div>
                    <span>Sample ID</span>
                    <strong>{sampleId}</strong>
                  </div>
                  <div>
                    <span>Sample Collection</span>
                    <strong>{sampleCollectionDate}</strong>
                  </div>
                  <div>
                    <span>Report Date</span>
                    <strong>{reportDate}</strong>
                  </div>
                </div>
              </div>
              <div className="report-preview-patient-meta-row">
                <div>
                  <span>Name</span>
                  <strong>{`${patient.firstName} ${patient.lastName}`}</strong>
                </div>
                <div>
                  <span>Guardian</span>
                  <strong>{guardian}</strong>
                </div>
                <div>
                  <span>Age</span>
                  <strong>{age}</strong>
                </div>
                <div>
                  <span>Gender</span>
                  <strong>{patient.gender || 'N/A'}</strong>
                </div>
              </div>
              <div className="report-preview-patient-address-row">
                <div>
                  <span>Mobile</span>
                  <strong>{patient.phone || 'N/A'}</strong>
                </div>
                <div>
                  <span>Address</span>
                  <strong>{patient.address || 'Not available'}</strong>
                </div>
              </div>
            </div>
            <div className="report-preview-patient-qr-panel">
              <img src={qrCodeUrl} alt="Patient report QR code" />
            </div>
          </div>
        </div>
      </div>

      <div className="report-preview-results-table-panel">
        <h3>Test Results</h3>
        <table className="report-preview-results-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Test Name</th>
              <th>Flag</th>
              <th>Result</th>
              <th>Ref. Range</th>
              <th>Unit</th>
            </tr>
          </thead>
          <tbody>
            {testItems.length > 0 ? (
              testItems.map((item, index) => {
                if (item.code?.toUpperCase() === 'WIDAL') {
                  const currentWidal = parseWidalValue(item.result);
                  const displayVal = (val: string) => {
                    if (!val || val === '-- Select --') return '-';
                    if (val.toLowerCase().includes('negative') || val === '-') return '-';
                    return val;
                  };

                  return (
                    <tr key={item.id || `${item.name}-${index}`}>
                      <td colSpan={6} style={{ padding: '0.5rem 0' }}>
                        <div className="widal-report-card">
                          <h4 className="widal-report-title">{item.name.toUpperCase()}</h4>
                          <div className="widal-report-grid">
                            <div className="widal-report-item">
                              <span className="widal-report-param">S. Typhi O (TO)</span>
                              <span className="widal-report-sep">:</span>
                              <strong className="widal-report-value">{displayVal(currentWidal.TO)}</strong>
                            </div>
                            <div className="widal-report-item">
                              <span className="widal-report-param">S. Typhi H (TH)</span>
                              <span className="widal-report-sep">:</span>
                              <strong className="widal-report-value">{displayVal(currentWidal.TH)}</strong>
                            </div>
                            <div className="widal-report-item">
                              <span className="widal-report-param">S. Paratyphi A (AH)</span>
                              <span className="widal-report-sep">:</span>
                              <strong className="widal-report-value">{displayVal(currentWidal.AH)}</strong>
                            </div>
                            <div className="widal-report-item">
                              <span className="widal-report-param">S. Paratyphi B (BH)</span>
                              <span className="widal-report-sep">:</span>
                              <strong className="widal-report-value">{displayVal(currentWidal.BH)}</strong>
                            </div>
                          </div>
                          <div className="widal-report-method">
                            <span>Method:</span> Slide Agglutination
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                }

                return (
                  <tr key={item.id || `${item.name}-${index}`}>
                    <td>{index + 1}</td>
                    <td>{item.name}</td>
                    <td>
                      <span className={`test-indicator test-indicator--${item.indicator.toLowerCase().replace(/[^a-z0-9-]+/g, '-')}`}>
                        {item.indicator}
                      </span>
                    </td>
                    <td>{item.result}</td>
                    <td>{item.referenceRange}</td>
                    <td>{item.unit || '—'}</td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={6}>No test details available for this patient.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="report-preview-baarcode-doctor-footer-panel">
        {hasCustomFooter ? (
          <img
            src={settings.brandAssets.footerData}
            alt="Report footer"
            style={{ width: '100%', maxHeight: 180, objectFit: 'contain' }}
          />
        ) : (
          <>
            <div className="report-preview-footer-barcode-panel">
              <span>Patient Barcode</span>
              {barcodeDataUrl ? (
                <img src={barcodeDataUrl} alt="Patient barcode" width={240} height={90} />
              ) : (
                <div className="report-preview-barcode-placeholder">Generating...</div>
              )}
            </div>
            <div className="report-preview-doctor-signature-panel">
              <span>Doctor's Signature</span>
              {showDoctorSignature ? (
                <>
                  {signaturePreviewUrl ? (
                    <img
                      src={signaturePreviewUrl}
                      alt="Doctor signature"
                      className="report-preview-signature-image"
                    />
                  ) : null}
                  <strong>
                    Dr. {patient.doctor ? `${patient.doctor.firstName} ${patient.doctor.lastName}` : 'Authorized Signatory'}
                  </strong>
                </>
              ) : (
                <span className="report-preview-signature-placeholder">Signature hidden</span>
              )}
              <p style={{ marginTop: '0.5rem', fontSize: '0.78rem', color: '#5b6472' }}>
                {billingSettings.reportFooterText}
              </p>
            </div>
          </>
        )}
      </div>
    </section>
  );

  return (
    <main className="report-preview-shell">
      <ShareReportModal
        isOpen={isShareModalOpen}
        qrCodeUrl={qrCodeUrl}
        onClose={closeShareModal}
        onWhatsApp={openWhatsAppShare}
        onEmail={openEmailShare}
        onMessage={openSmsShare}
        onCopyLink={() => copyShareLink('patient')}
        onInvite={() => copyShareLink('doctor')}
      />

      {loading ? (
        <div className="report-preview-message">Loading report preview…</div>
      ) : error ? (
        <div className="report-preview-error">{error}</div>
      ) : patient ? (
        <div className="report-preview-layout-wrapper">
          <div className="report-preview-viewer-panel" ref={viewerPanelRef}>
            {renderDocumentContent()}

            <div className="report-preview-zoom-toolbar">
              <button type="button">{zoom.toFixed(1)}x</button>
              <div className="report-preview-zoom-controls">
                <button type="button" aria-label="Zoom out" onClick={handleZoomOut}>
                  <Minus size={18} />
                </button>
                <span>{Math.round(zoom * 100)}%</span>
                <button type="button" aria-label="Zoom in" onClick={handleZoomIn}>
                  <Plus size={18} />
                </button>
              </div>
              <button type="button" aria-label="Fullscreen" onClick={handleToggleFullscreen}>
                <Maximize2 size={18} />
              </button>
            </div>
          </div>

          <aside className="report-preview-sidebar-panel">
            <div className="report-preview-sidebar-card report-preview-actions-card">
              <div className="report-preview-sidebar-card-title">Quick Actions</div>
              <div className="report-preview-actions-row">
                <button type="button" className="report-preview-actions-btn" onClick={() => window.print()}>
                  <Printer size={28} />
                  <span>Print</span>
                </button>
                <button type="button" className="report-preview-actions-btn" onClick={handleDownload}>
                  <Download size={28} />
                  <span>Download</span>
                </button>
                <button type="button" className="report-preview-actions-btn" onClick={openWhatsAppShare}>
                  <WhatsappIcon width={28} height={28} />
                  <span>WhatsApp</span>
                </button>
                <button type="button" className="report-preview-actions-btn" onClick={handleShare}>
                  <Share2 size={28} />
                  <span>Share</span>
                </button>
              </div>
            </div>

            {shareStatus && <p className="report-preview-status-message">{shareStatus}</p>}

            <div className="report-preview-sidebar-card report-preview-layout-card">
              <div className="report-preview-sidebar-card-title">Report Layout</div>
              <div className="report-preview-layout-option">
                <span>With Header Footer</span>
                <label className="report-preview-toggle-switch">
                  <input
                    type="checkbox"
                    checked={showHeaderFooter}
                    onChange={toggleHeaderFooter}
                  />
                  <span className="report-preview-toggle-slider" />
                </label>
              </div>
              <div className="report-preview-layout-option">
                <span>Without Header Footer</span>
                <label className="report-preview-toggle-switch">
                  <input
                    type="checkbox"
                    checked={withoutHeaderFooter}
                    onChange={toggleWithoutHeaderFooter}
                  />
                  <span className="report-preview-toggle-slider" />
                </label>
              </div>
              <div className="report-preview-layout-option">
                <span>With Letterhead</span>
                <label className="report-preview-toggle-switch">
                  <input
                    type="checkbox"
                    checked={showLetterhead}
                    onChange={() => setShowLetterhead((value) => !value)}
                  />
                  <span className="report-preview-toggle-slider" />
                </label>
              </div>
              <div className="report-preview-layout-option">
                <span>Show Doctor Signature</span>
                <label className="report-preview-toggle-switch">
                  <input
                    type="checkbox"
                    checked={showDoctorSignature}
                    onChange={() => setShowDoctorSignature((value) => !value)}
                  />
                  <span className="report-preview-toggle-slider" />
                </label>
              </div>
            </div>

            <div className="report-preview-sidebar-card report-preview-signature-card">
              <div className="report-preview-signature-header">
                <div className="report-preview-signature-icon">
                  <Share2 size={18} />
                </div>
                <div>
                  <h4 className="report-preview-sidebar-card-title">Doctor Signature</h4>
                  <p>Upload a signature to appear on the report</p>
                </div>
              </div>

              <div
                className="report-preview-signature-dropzone"
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  const file = event.dataTransfer.files?.[0];
                  if (file) {
                    const input = signatureInputRef.current;
                    if (input) {
                      const dataTransfer = new DataTransfer();
                      dataTransfer.items.add(file);
                      input.files = dataTransfer.files;
                      handleSignatureUpload({ target: input } as React.ChangeEvent<HTMLInputElement>);
                    }
                  }
                }}
              >
                <p>Choose a signature file or drag & drop it here.</p>
                <small>PNG, JPG or PDF formats up to 5 MB.</small>
                <button type="button" onClick={() => signatureInputRef.current?.click()}>
                  Browse Files
                </button>
                <input
                  ref={signatureInputRef}
                  type="file"
                  accept=".png,.jpg,.jpeg,.pdf,image/png,image/jpeg,application/pdf"
                  hidden
                  onChange={handleSignatureUpload}
                />
              </div>

              <div className="report-preview-signature-file-panel">
                <div className="report-preview-signature-file-meta">
                  <h4>{signatureFileName}</h4>
                  <p>{signatureFileSize}</p>
                </div>
              </div>
            </div>

          </aside>
        </div>
      ) : null}
    </main>
  );
}
