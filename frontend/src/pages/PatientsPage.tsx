import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { ReportsPatientList } from '../components/ReportsPatientList';
import { StatCard } from '../components/StatCard';
import { deletePatient, getPatients } from '../api/patients';
import { PatientRow } from '../lib/types';
import { buildPatientRow } from '../lib/patientUtils';
import './PatientsPage.css';

export function PatientsPage() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState<PatientRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [patientToDelete, setPatientToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    getPatients()
      .then((response) => {
        const rows = response.map((patient) => {
          const row = buildPatientRow(patient);
          const testCount = Array.isArray(patient.orders?.[0]?.tests)
            ? patient.orders[0].tests.length
            : 0;

          return {
            ...row,
            tests: String(testCount),
          };
        });

        setPatients(rows);
      })
      .catch((err: any) => {
        setError(err?.message || 'Unable to load patients.');
      })
      .finally(() => setLoading(false));
  }, []);

  const statCards = [
    {
      title: 'Total Patients',
      value: String(patients.length),
      change: '+2.4%',
      compare: 'vs last month',
      icon: 'users',
      accent: 'from-sky-500 to-indigo-500',
    },
    {
      title: 'New This Month',
      value: String(Math.floor(patients.length * 0.15)),
      change: '+8.2%',
      compare: 'vs last month',
      icon: 'users',
      accent: 'from-violet-500 to-fuchsia-500',
    },
    {
      title: 'Pending Samples',
      value: String(Math.floor(patients.length * 0.12)),
      change: '-3.1%',
      compare: 'vs last month',
      icon: 'file-text',
      accent: 'from-orange-500 to-red-500',
    },
    {
      title: 'Active Cases',
      value: String(Math.floor(patients.length * 0.68)),
      change: '+5.3%',
      compare: 'vs last month',
      icon: 'alert-triangle',
      accent: 'from-emerald-500 to-cyan-500',
    },
  ];

  const handleExport = () => {
    if (patients.length === 0) {
      alert('No patients to export');
      return;
    }

    // Prepare CSV data
    const headers = ['Patient ID', 'Name', 'Age', 'Gender', 'Phone', 'Email', 'Status', 'Tests'];
    const csvContent = [
      headers.join(','),
      ...patients.map((patient) =>
        [
          patient.patientId,
          `"${patient.name}"`,
          patient.age,
          patient.gender,
          patient.phone || '',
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
    link.setAttribute('download', `patients-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDeletePatient = (patientId: string) => {
    setPatientToDelete(patientId);
    setDeleteError(null);
  };

  const confirmDeletePatient = async () => {
    if (!patientToDelete) return;
    try {
      setIsDeleting(true);
      setDeleteError(null);
      await deletePatient(patientToDelete);
      const updatedPatients = patients.filter((item) => item.patientId !== patientToDelete);
      setPatients(updatedPatients);
      setPatientToDelete(null);
    } catch (err: any) {
      setDeleteError(err?.message || 'Unable to delete patient.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="patients-page-shell">
      <section className="card-panel dashboard-header-card">
        <div className="dashboard-header__top">
          <div>
            <p className="dashboard-header__label">Patients</p>
            <h1 className="dashboard-header__title page-title">
              Manage all patient records and registrations
            </h1>
          </div>
          
          <div className="dashboard-header__right">
            <button 
              className="patients-page-button patients-page-button--primary"
              onClick={() => navigate('/patients/new')}
            >
              <Plus size={16} />
              New Patient
            </button>
          </div>
        </div>

        <div className="patients-page-stats-grid">
          {statCards.map((card, index) => (
            <StatCard key={card.title} index={index} card={card} />
          ))}
        </div>
      </section>

      <section className="patients-page-table">
        {error ? (
          <div className="patients-page-error">{error}</div>
        ) : (
          <ReportsPatientList
            patients={patients}
            loading={loading}
            onViewPatient={(patientId) => navigate(`/patients/${encodeURIComponent(patientId)}`)}
            onEditPatient={(patientId) => navigate(`/patients/${encodeURIComponent(patientId)}/edit`)}
            onDeletePatient={handleDeletePatient}
          />
        )}
      </section>

      {patientToDelete && createPortal(
        <div className="patient-delete-modal-backdrop" onClick={() => setPatientToDelete(null)}>
          <div className="patient-delete-modal" onClick={(e) => e.stopPropagation()}>
            <div className="patient-delete-modal-icon-container">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2C11.3 2 10.6 2.4 10.3 3L2.3 17C1.6 18.2 2.5 19.8 4 19.8H20C21.5 19.8 22.4 18.2 21.7 17L13.7 3C13.4 2.4 12.7 2 12 2Z" fill="#ef4444" />
                <rect x="11.25" y="8" width="1.5" height="5" rx="0.75" fill="white" />
                <circle cx="12" cy="15.5" r="1" fill="white" />
              </svg>
            </div>
            <h2 className="patient-delete-modal-title">Delete Patient</h2>
            <p className="patient-delete-modal-text">
              This will delete the patient record and all associated data
            </p>
            {deleteError && (
              <div className="patients-page-modal-error">{deleteError}</div>
            )}
            <div className="patient-delete-modal-actions">
              <button 
                className="patient-delete-modal-btn patient-delete-modal-btn--cancel"
                onClick={() => setPatientToDelete(null)}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button 
                className="patient-delete-modal-btn patient-delete-modal-btn--delete"
                onClick={confirmDeletePatient}
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

