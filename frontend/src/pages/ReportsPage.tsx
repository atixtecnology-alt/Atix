import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { StatCard } from '../components/StatCard';
import { ReportsPatientList } from '../components/ReportsPatientList';
import { PatientRow, PatientStatus } from '../lib/types';
import { getPatients } from '../api/patients';
import './ReportsPage.css';

export function ReportsPage() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState<PatientRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        setLoading(true);
        const patientsList = await getPatients();
        
        // Convert PatientDto to PatientRow
        const convertedPatients: PatientRow[] = patientsList.map((patient, index) => {
          const birthDate = new Date(patient.dateOfBirth);
          const today = new Date();
          let age = today.getFullYear() - birthDate.getFullYear();
          const monthDiff = today.getMonth() - birthDate.getMonth();
          if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
          }

          // Determine status based on orders
          let status: PatientStatus = 'PENDING';
          let testsCount = 0;
          
          if (patient.orders && patient.orders.length > 0) {
            const latestOrder = patient.orders[0];
            const allTests = latestOrder.tests || [];
            testsCount = allTests.length;
            
            if (latestOrder.status === 'COMPLETED') {
              status = 'REPORT_READY';
            } else if (latestOrder.status === 'SAMPLE_COLLECTED') {
              status = 'SAMPLE_COLLECTED';
            } else {
              status = 'PENDING';
            }
          }

          return {
            id: patient.id,
            patientId: patient.patientIdentifier || patient.id,
            name: `${patient.firstName} ${patient.lastName}`,
            email: patient.email,
            guardian: patient.emergencyContact || patient.fatherName || '',
            age,
            gender: patient.gender,
            mobile: patient.phone || '',
            tests: testsCount.toString(),
            status,
            payment: 'UNPAID',
            createdAt: patient.createdAt,
          };
        });

        setPatients(convertedPatients);
      } catch (error) {
        console.error('Failed to fetch patients:', error);
        setPatients([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPatients();
  }, []);

  const statCards = [
    {
      title: 'Total Reports',
      value: patients.length.toString(),
      change: '+8.2%',
      compare: 'vs last month',
      icon: 'file-text',
      accent: 'from-blue-500 to-indigo-500',
    },
    {
      title: 'Completed',
      value: patients.filter(p => p.status === 'REPORT_READY').length.toString(),
      change: '+5.4%',
      compare: patients.length > 0 ? `${Math.round((patients.filter(p => p.status === 'REPORT_READY').length / patients.length) * 100)}% of total` : '0% of total',
      icon: 'users',
      accent: 'from-emerald-500 to-cyan-500',
    },
    {
      title: 'Pending',
      value: patients.filter(p => p.status === 'PENDING').length.toString(),
      change: '-2.3%',
      compare: patients.length > 0 ? `${Math.round((patients.filter(p => p.status === 'PENDING').length / patients.length) * 100)}% of total` : '0% of total',
      icon: 'alert-triangle',
      accent: 'from-orange-500 to-red-500',
    },
    {
      title: 'Critical',
      value: patients.filter(p => p.status === 'CRITICAL').length.toString(),
      change: '+0.5%',
      compare: '0.2% of total',
      icon: 'alert-triangle',
      accent: 'from-red-500 to-pink-500',
    },
  ];

  return (
    <main className="reports-page-shell">
      <section className="card-panel dashboard-header-card">
        <div className="dashboard-header__top">
          <div>
            <p className="dashboard-header__label">Reports</p>
            <h1 className="dashboard-header__title page-title">
              View and manage all pathology reports
            </h1>
          </div>
        </div>

        <div className="dashboard-stats-grid">
          {statCards.map((card, index) => (
            <StatCard key={card.title} index={index} card={card} />
          ))}
        </div>
      </section>

      <ReportsPatientList
        patients={patients}
        loading={loading}
        page="reports"
        onViewPatient={(patientId) => navigate(`/reports/preview/${encodeURIComponent(patientId)}`)}
        onDownloadReport={(patientId) => navigate(`/reports/preview/${encodeURIComponent(patientId)}`)}
      />
    </main>
  );
}

