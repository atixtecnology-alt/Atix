import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus } from 'lucide-react';
import { getPatient, getPatients, PatientDto } from '../api/patients';
import { PatientRow } from '../lib/types';
import { buildPatientRow } from '../lib/patientUtils';
import { getTestReference } from '../lib/testReferenceData';
import { StatCard } from '../components/StatCard';
import { ReportsPatientList } from '../components/ReportsPatientList';
import './TestEntryPage.css';

type TestParameter = {
  id: string;
  label: string;
  unit: string;
  normal: string;
  value: string;
};

type TestGroup = {
  id: string;
  title: string;
  status: 'In Progress' | 'Not Started' | 'Completed';
  subtitle: string;
  parameters: TestParameter[];
};

const DEFAULT_TEST_GROUPS: TestGroup[] = [
  {
    id: 'cbc',
    title: '1. Complete Blood Count (CBC)',
    status: 'In Progress',
    subtitle: 'Hematology panel with red and white blood cell markers',
    parameters: [
      { id: 'hemoglobin', label: 'Hemoglobin (Hb)', unit: 'g/dL', normal: '13.0 - 17.0', value: '' },
      { id: 'tlc', label: 'Total Leucocyte Count (TLC)', unit: 'cells/cumm', normal: '4,000 - 11,000', value: '' },
      { id: 'platelet', label: 'Platelet Count', unit: 'lakhs/cumm', normal: '1.50 - 4.50', value: '' },
    ],
  },
  {
    id: 'fbs',
    title: '2. Blood Sugar (Fasting)',
    status: 'In Progress',
    subtitle: 'Glucose measurement taken after fasting for accurate baseline',
    parameters: [
      { id: 'fasting-blood-sugar', label: 'Fasting Blood Sugar', unit: 'mg/dL', normal: '70 - 110', value: '' },
    ],
  },
  {
    id: 'lft',
    title: '3. Liver Function Test (LFT)',
    status: 'Not Started',
    subtitle: 'Key liver enzymes and bilirubin levels for hepatology',
    parameters: [
      { id: 'sgpt', label: 'SGPT (ALT)', unit: 'U/L', normal: '0 - 40', value: '' },
      { id: 'sgot', label: 'SGOT (AST)', unit: 'U/L', normal: '0 - 40', value: '' },
      { id: 'bilirubin', label: 'Total Bilirubin', unit: 'mg/dL', normal: '0.2 - 1.2', value: '' },
      { id: 'alkaline-phosphatase', label: 'Alkaline Phosphatase', unit: 'U/L', normal: '30 - 120', value: '' },
    ],
  },
];

export default function TestEntryPage() {
  const { patientId } = useParams<{ patientId?: string }>();
  const navigate = useNavigate();
  const [patients, setPatients] = useState<PatientRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPatient, setSelectedPatient] = useState<PatientRow | null>(null);
  const [selectedPatientDetails, setSelectedPatientDetails] = useState<PatientDto | null>(null);
  const [testGroups, setTestGroups] = useState<TestGroup[]>(DEFAULT_TEST_GROUPS);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(
    DEFAULT_TEST_GROUPS.reduce((acc, group) => ({ ...acc, [group.id]: true }), {})
  );

  useEffect(() => {
    setLoading(true);
    getPatients()
      .then((response) => {
        const rows = response.map((patient) => {
          const row = buildPatientRow(patient);
          const latestOrderTests = Array.isArray(patient.orders?.[0]?.tests)
            ? patient.orders[0].tests.length
            : 0;

          return {
            ...row,
            tests: String(latestOrderTests),
          };
        });

        setPatients(rows);
        if (patientId) {
          const match = rows.find(
            (row) => encodeURIComponent(row.patientId) === patientId || row.patientId === patientId
          );
          if (match) {
            setSelectedPatient(match);
          }
        }
      })
      .catch((err: any) => {
        setError(err?.message || 'Unable to load patients.');
      })
      .finally(() => setLoading(false));
  }, [patientId]);

  useEffect(() => {
    if (!patientId) {
      setSelectedPatientDetails(null);
      setTestGroups(DEFAULT_TEST_GROUPS);
      return;
    }

    setSelectedPatientDetails(null);
    setError(null);
    getPatient(patientId)
      .then((patient) => {
        setSelectedPatientDetails(patient);
        if (Array.isArray(patient.orders) && patient.orders.length > 0) {
          const groups = patient.orders.map((order, index) => ({
            id: order.id,
            title: `${index + 1}. ${order.orderNumber} ${order.status ? `(${order.status.replace('_', ' ')})` : ''}`.trim(),
            status:
              order.status && order.status.toLowerCase() === 'completed'
                ? 'Completed'
                : order.status && order.status.toLowerCase() === 'report_ready'
                ? 'Completed'
                : 'In Progress',
            subtitle: `Requested ${new Date(order.requestedAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}`,
            parameters: (order.tests ?? []).map((orderTest) => {
              const lookupKey = orderTest.labTest.code?.toLowerCase() || orderTest.labTest.name?.toLowerCase();
              const reference = getTestReference(lookupKey);
              return {
                id: orderTest.id,
                label: orderTest.labTest.name,
                unit: reference.unit,
                normal: reference.range,
                value: '',
              };
            }),
          }));

          setTestGroups(groups.length > 0 ? groups : DEFAULT_TEST_GROUPS);
          setExpandedGroups(groups.reduce((acc, group) => ({ ...acc, [group.id]: true }), {}));
        } else {
          setTestGroups(DEFAULT_TEST_GROUPS);
          setExpandedGroups(DEFAULT_TEST_GROUPS.reduce((acc, group) => ({ ...acc, [group.id]: true }), {}));
        }
      })
      .catch((err: any) => {
        setError(err?.message || 'Unable to load patient tests.');
      });
  }, [patientId]);

  const handlePrint = (patient: PatientRow) => {
    window.print();
  };

  const toggleGroup = (groupId: string) => {
    setExpandedGroups((state) => ({ ...state, [groupId]: !state[groupId] }));
  };

  const handleParameterChange = (groupId: string, parameterId: string, nextValue: string) => {
    setTestGroups((current) =>
      current.map((group) =>
        group.id !== groupId
          ? group
          : {
              ...group,
              parameters: group.parameters.map((parameter) =>
                parameter.id !== parameterId ? parameter : { ...parameter, value: nextValue }
              ),
            }
      )
    );
  };


  return (
    <div className="test-entry-page">
      {(() => {
        const statCards = [
          {
            title: 'Total Patients',
            value: String(patients.length),
            change: '+2.3%',
            compare: 'vs last week',
            icon: 'users',
            accent: 'from-blue-500 to-indigo-500',
          },
          {
            title: 'Tests Pending',
            value: String(patients.filter(p => p.status !== 'Completed').length),
            change: '+4.1%',
            compare: 'awaiting entry',
            icon: 'file-text',
            accent: 'from-emerald-500 to-cyan-500',
          },
          {
            title: 'Completed',
            value: String(patients.filter(p => p.status === 'Completed').length),
            change: '+8.2%',
            compare: 'in progress',
            icon: 'users',
            accent: 'from-violet-500 to-fuchsia-500',
          },
          {
            title: 'Active Worksheets',
            value: '12',
            change: '+1',
            compare: 'this session',
            icon: 'alert-triangle',
            accent: 'from-orange-500 to-red-500',
          },
        ];

        return (
          <section className="card-panel dashboard-header-card">
            <div className="dashboard-header__top">
              <div>
                <p className="dashboard-header__label">Test Entry</p>
                <h1 className="dashboard-header__title page-title">
                  Enter test results for patients
                </h1>
              </div>
            </div>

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
        );
      })()}


      <div className="test-entry-grid">
        <aside className="patient-list-card card-panel rounded-[32px] border border-white/20 bg-white/80 p-5 shadow-glass backdrop-blur-xl">
          <ReportsPatientList
            patients={patients}
            loading={loading}
            page="test-entry"
            onViewPatient={(patientId) => navigate(`/enter-tests/${encodeURIComponent(patientId)}`)}
          />
        </aside>

        <main>
          <div className="workspace-placeholder">
          </div>
        </main>
      </div>
    </div>
  );
}
