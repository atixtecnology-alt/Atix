import { Edit2, Eye, Download, Trash2, Search, Plus } from 'lucide-react';
import { CSSProperties, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { PatientRow } from '../lib/types';
import { StatusBadge } from './StatusBadge';
import './ReportsPatientList.css';

interface ReportsPatientListProps {
  patients: PatientRow[];
  loading?: boolean;
  page?: 'patients' | 'reports' | 'dashboard' | 'test-entry';
  hideActions?: boolean;
  onViewPatient?: (patientId: string) => void;
  onDownloadReport?: (patientId: string) => void;
  onEditPatient?: (patientId: string) => void;
  onDeletePatient?: (patientId: string) => void;
  showSearch?: boolean;
  showExport?: boolean;
}

const getAvatarColor = (patientId: string): { bg: string; text: string } => {
  const colors = [
    { bg: 'rgb(239, 246, 255)', text: 'rgb(37, 99, 235)' },
    { bg: 'rgb(236, 253, 245)', text: 'rgb(21, 128, 61)' },
    { bg: 'rgb(255, 247, 237)', text: 'rgb(244, 114, 54)' },
    { bg: 'rgb(250, 242, 255)', text: 'rgb(168, 85, 247)' },
    { bg: 'rgb(255, 241, 242)', text: 'rgb(220, 38, 38)' },
    { bg: 'rgb(240, 253, 244)', text: 'rgb(5, 150, 105)' },
    { bg: 'rgb(255, 250, 241)', text: 'rgb(249, 115, 22)' },
    { bg: 'rgb(240, 249, 255)', text: 'rgb(14, 165, 233)' },
    { bg: 'rgb(249, 250, 251)', text: 'rgb(100, 116, 139)' },
    { bg: 'rgb(255, 245, 250)', text: 'rgb(219, 39, 119)' },
  ];

  const hash = Array.from(patientId).reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const index = hash % colors.length;
  return colors[index];
};

export function ReportsPatientList({
  patients,
  loading = false,
  page = 'patients',
  hideActions = false,
  onViewPatient,
  onDownloadReport,
  onEditPatient,
  onDeletePatient,
  showSearch = true,
  showExport = true,
}: ReportsPatientListProps) {
  const navigate = useNavigate();

  const [localSearchTerm, setLocalSearchTerm] = useState('');

  const filteredPatients = useMemo(() => {
    if (!localSearchTerm.trim()) return patients;
    const term = localSearchTerm.toLowerCase();
    return patients.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.patientId.toLowerCase().includes(term) ||
        (p.email && p.email.toLowerCase().includes(term)) ||
        (p.guardian && p.guardian.toLowerCase().includes(term))
    );
  }, [patients, localSearchTerm]);

  const handleExport = () => {
    if (filteredPatients.length === 0) {
      alert('No patients to export');
      return;
    }

    // Prepare CSV data
    const headers = ['Patient ID', 'Name', 'Age', 'Gender', 'Phone', 'Email', 'Status', 'Tests'];
    const csvContent = [
      headers.join(','),
      ...filteredPatients.map((patient) =>
        [
          patient.patientId,
          `"${patient.name}"`,
          patient.age,
          patient.gender,
          patient.mobile || patient.phone || '',
          patient.email || '',
          patient.status || '',
          patient.tests || '',
        ].join(',')
      ),
    ].join('\n');

    // Create and download file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `patients-${page}-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleView = (patientId: string) => {
    if (onViewPatient) {
      onViewPatient(patientId);
    } else {
      navigate(`/patients/${encodeURIComponent(patientId)}`);
    }
  };

  const handleDownload = (patientId: string) => {
    if (onDownloadReport) {
      onDownloadReport(patientId);
    } else {
      console.log('Download report for patient:', patientId);
    }
  };

  const handleEdit = (patientId: string) => {
    if (onEditPatient) {
      onEditPatient(patientId);
    }
  };

  const handleDelete = (patientId: string) => {
    if (onDeletePatient) {
      onDeletePatient(patientId);
    }
  };

  if (loading) {
    return (
      <div className="reports-patient-list-container">
        {/* Header elements matching actual table design */}
        <div className="reports-patient-list-header animate-pulse mb-4">
          <div className="reports-patient-list-header-left">
            <div className="h-6 w-32 bg-slate-200 rounded animate-shimmer" />
            <div className="h-6 w-16 bg-slate-200 rounded-full animate-shimmer" />
          </div>
          <div className="reports-patient-list-header-actions">
            <div className="h-9 w-40 bg-slate-200 rounded-xl animate-shimmer" />
            <div className="h-9 w-24 bg-slate-200 rounded-xl animate-shimmer" />
          </div>
        </div>

        <div className="reports-patient-list-wrapper">
          <table className="reports-patient-list-table">
            <thead className="reports-patient-list-thead">
              <tr>
                <th className="reports-patient-list-th reports-patient-list-th--id">Patient ID</th>
                <th className="reports-patient-list-th reports-patient-list-th--name">Name</th>
                <th className="reports-patient-list-th reports-patient-list-th--guardian">Guardian</th>
                <th className="reports-patient-list-th reports-patient-list-th--age">Age</th>
                <th className="reports-patient-list-th reports-patient-list-th--tests">Tests</th>
                <th className="reports-patient-list-th reports-patient-list-th--status">Status</th>
                {!hideActions && (
                  <th className="reports-patient-list-th reports-patient-list-th--actions">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="reports-patient-list-tbody">
              {Array.from({ length: 6 }).map((_, idx) => (
                <tr key={idx} className="reports-patient-list-tr pointer-events-none">
                  <td className="reports-patient-list-td reports-patient-list-td--id">
                    <div className="h-4 w-20 bg-slate-200 rounded animate-shimmer" />
                  </td>
                  <td className="reports-patient-list-td reports-patient-list-td--name">
                    <div className="reports-patient-name-cell">
                      <div className="reports-patient-avatar bg-slate-200 animate-shimmer" style={{ border: 'none' }} />
                      <div className="reports-patient-name-text">
                        <div className="h-4 w-32 bg-slate-200 rounded animate-shimmer mb-1.5" />
                        <div className="h-3 w-40 bg-slate-200 rounded animate-shimmer" />
                      </div>
                    </div>
                  </td>
                  <td className="reports-patient-list-td reports-patient-list-td--guardian">
                    <div className="h-6 w-24 bg-slate-200 rounded-full animate-shimmer" />
                  </td>
                  <td className="reports-patient-list-td reports-patient-list-td--age">
                    <div className="h-6 w-12 bg-slate-200 rounded animate-shimmer" />
                  </td>
                  <td className="reports-patient-list-td reports-patient-list-td--tests">
                    <div className="h-6 w-10 bg-slate-200 rounded animate-shimmer" />
                  </td>
                  <td className="reports-patient-list-td reports-patient-list-td--status">
                    <div className="h-6 w-20 bg-slate-200 rounded-full animate-shimmer" />
                  </td>
                  {!hideActions && (
                    <td className="reports-patient-list-td reports-patient-list-td--actions">
                      <div className="reports-patient-actions">
                        <div className="w-9 h-9 bg-slate-200 rounded-xl animate-shimmer" />
                        <div className="w-9 h-9 bg-slate-200 rounded-xl animate-shimmer" />
                        <div className="w-9 h-9 bg-slate-200 rounded-xl animate-shimmer" />
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (!patients || patients.length === 0) {
    return (
      <div className="reports-patient-list-container">
        <div className="reports-patient-list-empty">
          <p>No patients found</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`reports-patient-list-container reports-patient-list-container--${page}`}>
      <div className="reports-patient-list-header">
        <div className="reports-patient-list-header-left">
          <h3 className="reports-patient-list-title">Patient List</h3>
          <span className="reports-patient-list-count">
            {filteredPatients.length} {filteredPatients.length === 1 ? 'patient' : 'patients'}
          </span>
        </div>

        <div className="reports-patient-list-header-actions">
          {showSearch && (
            <div className="reports-patient-search-box">
              <Search size={16} className="reports-patient-search-icon" />
              <input
                type="text"
                placeholder="Search patient..."
                value={localSearchTerm}
                onChange={(e) => setLocalSearchTerm(e.target.value)}
                className="reports-patient-search-input"
              />
            </div>
          )}

          {showExport && (
            <button
              type="button"
              onClick={handleExport}
              className="reports-patient-export-btn"
              title="Export to CSV"
            >
              <Download size={16} />
              <span>Export</span>
            </button>
          )}

          {page === 'test-entry' && (
            <button
              type="button"
              onClick={() => navigate('/add-tests')}
              className="reports-patient-add-tests-btn"
              title="Add new tests for a patient"
            >
              <Plus size={16} />
              <span>Add Tests</span>
            </button>
          )}
        </div>
      </div>

      <div className="reports-patient-list-wrapper">
        <table className="reports-patient-list-table">
          <thead className="reports-patient-list-thead">
            <tr>
              <th className="reports-patient-list-th reports-patient-list-th--id">Patient ID</th>
              <th className="reports-patient-list-th reports-patient-list-th--name">Name</th>
              <th className="reports-patient-list-th reports-patient-list-th--guardian">Guardian</th>
              <th className="reports-patient-list-th reports-patient-list-th--age">Age</th>
              <th className="reports-patient-list-th reports-patient-list-th--tests">Tests</th>
              <th className="reports-patient-list-th reports-patient-list-th--status">Status</th>
              {!hideActions && (
                <th className="reports-patient-list-th reports-patient-list-th--actions">Actions</th>
              )}
            </tr>
          </thead>
          <tbody className="reports-patient-list-tbody">
            {filteredPatients.length > 0 ? (
              filteredPatients.map((patient) => {
                const avatarColor = getAvatarColor(patient.patientId);
              const initials = patient.name
                .split(' ')
                .map((part) => part.charAt(0))
                .join('')
                .slice(0, 2)
                .toUpperCase();

              const hoverColor = avatarColor.bg.replace('rgb(', 'rgba(').replace(')', ', 0.18)');
              const btnPrefix = `${page}-patient-action-ui`;

              return (
                <tr
                  key={patient.id}
                  className="reports-patient-list-tr"
                  onClick={() => handleView(patient.patientId)}
                  style={{
                    '--hover-bg': hoverColor,
                  } as CSSProperties}
                >
                  <td className="reports-patient-list-td reports-patient-list-td--id">
                    <span className="reports-patient-id">{patient.patientId}</span>
                  </td>
                  <td className="reports-patient-list-td reports-patient-list-td--name">
                    <div className="reports-patient-name-cell">
                      <div
                        className="reports-patient-avatar"
                        style={{
                          backgroundColor: avatarColor.bg,
                          color: avatarColor.text,
                        }}
                      >
                        {initials}
                      </div>
                      <div className="reports-patient-name-text">
                        <div className="reports-patient-name">{patient.name}</div>
                        <div className="reports-patient-email">{patient.email || '-'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="reports-patient-list-td reports-patient-list-td--guardian">
                    <span className="reports-patient-guardian">{patient.guardian || '—'}</span>
                  </td>
                  <td className="reports-patient-list-td reports-patient-list-td--age">
                    <span className="reports-patient-age">{patient.age} Y</span>
                  </td>
                  <td className="reports-patient-list-td reports-patient-list-td--tests">
                    <span className="reports-patient-tests">{patient.tests}</span>
                  </td>
                  <td className="reports-patient-list-td reports-patient-list-td--status">
                    <StatusBadge status={patient.status} />
                  </td>
                  {!hideActions && (
                    <td className="reports-patient-list-td reports-patient-list-td--actions">
                      <div className="reports-patient-actions">
                        <button
                          className={`patient-action-ui ${btnPrefix} ${btnPrefix}--view`}
                          type="button"
                          title="View patient details"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleView(patient.patientId);
                          }}
                        >
                          <Eye size={16} />
                        </button>
                        {onEditPatient ? (
                          <button
                            className={`patient-action-ui ${btnPrefix} ${btnPrefix}--edit`}
                            type="button"
                            title="Edit patient"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEdit(patient.patientId);
                            }}
                          >
                            <Edit2 size={16} />
                          </button>
                        ) : null}
                        {onDownloadReport ? (
                          <button
                            className={`patient-action-ui ${btnPrefix} ${btnPrefix}--download`}
                            type="button"
                            title="Download report"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDownload(patient.patientId);
                            }}
                          >
                            <Download size={16} />
                          </button>
                        ) : null}
                        {onDeletePatient ? (
                          <button
                            className={`patient-action-ui ${btnPrefix} ${btnPrefix}--delete`}
                            type="button"
                            title="Delete patient"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(patient.patientId);
                            }}
                          >
                            <Trash2 size={16} />
                          </button>
                        ) : null}
                      </div>
                    </td>
                  )}
                </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan={7} style={{ textAlign: 'center', padding: '2.5rem', color: '#64748b' }}>
                No matching patients found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
      </div>
    </div>
  );
}
