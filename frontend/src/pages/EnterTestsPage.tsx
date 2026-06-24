import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Edit3, Check, X } from 'lucide-react';
import { getPatient, PatientDto, saveTestResults } from '../api/patients';
import { getTestReference, saveTestReferenceOverride } from '../lib/testReferenceData';
import './EnterTestsPage.css';

type TestParameter = {
  id: string;
  label: string;
  unit: string;
  normal: string;
  value: string;
  lookupKey?: string;
};

type TestGroup = {
  id: string;
  title: string;
  status: 'In Progress' | 'Not Started' | 'Completed';
  subtitle: string;
  parameters: TestParameter[];
};

const getReferenceForOrderTest = (orderTest: { labTest: { id?: string; code?: string; name?: string } }) => {
  const candidates = [orderTest.labTest.id, orderTest.labTest.code, orderTest.labTest.name].filter(Boolean) as string[];

  for (const candidate of candidates) {
    const reference = getTestReference(candidate);
    if (reference.unit || reference.range !== '—') {
      return reference;
    }
  }

  return { unit: '', range: '—' };
};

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

const getWidalOptions = (): string[] => {
  try {
    const stored = localStorage.getItem('axis_lis_widal_options');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Failed to parse Widal options:', e);
  }
  return ['Negative (-)', '+', '++', '+++', '++++'];
};

export default function EnterTestsPage() {
  const { patientId } = useParams<{ patientId: string }>();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<PatientDto | null>(null);
  const [testGroups, setTestGroups] = useState<TestGroup[]>([]);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [editingNormalId, setEditingNormalId] = useState<string | null>(null);
  const [editingNormalValue, setEditingNormalValue] = useState<string>('');

  const widalOptions = getWidalOptions();

  const handleNormalSave = (groupId: string, parameterId: string, lookupKey: string, newValue: string) => {
    if (lookupKey) {
      saveTestReferenceOverride(lookupKey, newValue);
    }

    setTestGroups((current) =>
      current.map((group) => ({
        ...group,
        parameters: group.parameters.map((param) =>
          param.lookupKey === lookupKey ? { ...param, normal: newValue } : param
        ),
      }))
    );

    setEditingNormalId(null);
    setEditingNormalValue('');
  };

  useEffect(() => {
    if (!patientId) {
      navigate('/test-entry');
      return;
    }

    setLoading(true);
    setError(null);

    getPatient(patientId)
      .then((patientData) => {
        setPatient(patientData);

        if (Array.isArray(patientData.orders) && patientData.orders.length > 0) {
          const groups = patientData.orders.map((order, index) => ({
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
              const reference = getReferenceForOrderTest(orderTest);
              const lookupKey = orderTest.labTest.code?.toLowerCase() || orderTest.labTest.name?.toLowerCase() || '';
              return {
                id: orderTest.id,
                label: orderTest.labTest.name,
                unit: reference.unit,
                normal: reference.range,
                value: orderTest.resultData ?? '',
                lookupKey,
              };
            }),
          }));

          setTestGroups(groups.length > 0 ? groups : []);
          setExpandedGroups(groups.reduce((acc, group) => ({ ...acc, [group.id]: true }), {}));
        } else {
          setTestGroups([]);
        }
      })
      .catch((err: any) => {
        setError(err?.message || 'Unable to load patient tests.');
      })
      .finally(() => setLoading(false));
  }, [patientId, navigate]);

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

  const toggleGroup = (groupId: string) => {
    setExpandedGroups((state) => ({ ...state, [groupId]: !state[groupId] }));
  };

  const handleSave = async () => {
    if (!patientId) {
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await Promise.all(
        testGroups.map((group) =>
          saveTestResults(
            patientId,
            group.id,
            group.parameters.map((parameter) => ({
              testId: parameter.id,
              value: parameter.value,
            }))
          )
        )
      );

      setTestGroups((current) =>
        current.map((group) => ({
          ...group,
          status: 'Completed',
        }))
      );

      alert('Test results saved successfully!');
      navigate('/test-entry');
    } catch (err: any) {
      console.error('Failed to save test results:', err);
      setError(err?.message || 'Failed to save test results');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setTestGroups((current) =>
      current.map((group) => ({
        ...group,
        parameters: group.parameters.map((param) => ({ ...param, value: '' })),
      }))
    );
  };

  const handleBack = () => {
    navigate('/test-entry');
  };

  if (loading) {
    return (
      <div className="enter-tests-page animate-pulse">
        {/* Header Card Skeleton */}
        <div className="enter-tests-header mb-6">
          <div className="h-11 w-11 bg-slate-200 rounded-xl animate-shimmer flex-shrink-0" />
          <div className="flex items-center gap-4 flex-1">
            <div className="h-14 w-14 bg-slate-200 rounded-2xl animate-shimmer flex-shrink-0" />
            <div className="space-y-2 flex-1">
              <div className="h-6 w-48 bg-slate-200 rounded animate-shimmer" />
              <div className="h-4 w-80 bg-slate-200 rounded animate-shimmer" />
            </div>
          </div>
        </div>

        {/* Accordion Group Skeletons (3 cards representing DEFAULT_TEST_GROUPS) */}
        <div className="enter-tests-groups">
          {Array.from({ length: 3 }).map((_, gIdx) => (
            <div key={gIdx} className="enter-tests-group card-panel bg-white/80 p-5 rounded-3xl border border-slate-200/50">
              <div className="flex justify-between items-center mb-4">
                <div className="space-y-2 flex-1">
                  <div className="h-5 w-64 bg-slate-200 rounded animate-shimmer" />
                  <div className="h-4 w-96 bg-slate-200 rounded animate-shimmer" />
                </div>
                <div className="flex gap-2">
                  <div className="h-6 w-20 bg-slate-200 rounded-full animate-shimmer" />
                  <div className="h-8 w-8 bg-slate-200 rounded-lg animate-shimmer" />
                </div>
              </div>
              <div className="border-t border-slate-100 pt-4 space-y-4">
                {Array.from({ length: 2 }).map((_, rIdx) => (
                  <div key={rIdx} className="flex justify-between items-center py-2">
                    <div className="h-4 w-48 bg-slate-200 rounded animate-shimmer" />
                    <div className="h-9 w-40 bg-slate-200 rounded-xl animate-shimmer" />
                    <div className="h-4 w-12 bg-slate-200 rounded animate-shimmer" />
                    <div className="h-4 w-24 bg-slate-200 rounded animate-shimmer" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="enter-tests-page">
        <div className="enter-tests-error">
          <p>{error}</p>
          <button className="enter-tests-button" onClick={handleBack}>
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="enter-tests-page">
        <div className="enter-tests-error">
          <p>Patient not found</p>
          <button className="enter-tests-button" onClick={handleBack}>
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const age = patient.dateOfBirth
    ? new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear()
    : 'N/A';

  const patientName = `${patient.firstName} ${patient.lastName}`.trim();

  return (
    <div className="enter-tests-page">
      <div className="enter-tests-header">
        <button className="enter-tests-back-button" onClick={handleBack} aria-label="Go back">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>

        <div className="enter-tests-patient-info">
          <div className="enter-tests-patient-avatar">
            {patientName
              .split(' ')
              .map((part) => part.charAt(0))
              .join('')
              .slice(0, 2)
              .toUpperCase()}
          </div>

          <div className="enter-tests-patient-details">
            <h1 className="enter-tests-patient-name">{patientName}</h1>
            <div className="enter-tests-patient-meta">
              <span>ID: {patient.patientIdentifier}</span>
              <span>•</span>
              <span>{age} Y</span>
              <span>•</span>
              <span>{patient.gender}</span>
              <span>•</span>
              <span>{patient.phone}</span>
            </div>
          </div>

          <div className="enter-tests-status">
            <span className="enter-tests-tests-count">
              {testGroups.reduce((acc, group) => acc + group.parameters.length, 0)} Tests
            </span>
          </div>
        </div>
      </div>

      <div className="enter-tests-content">
        {testGroups.length === 0 ? (
          <div className="enter-tests-empty">
            <p>No tests found for this patient.</p>
            <button className="enter-tests-button" onClick={handleBack}>
              Go Back
            </button>
          </div>
        ) : (
          <>
            <div className="enter-tests-groups">
              {testGroups.map((group) => (
                <div key={group.id} className="enter-tests-group">
                  <button
                    type="button"
                    className="enter-tests-group-header"
                    onClick={() => toggleGroup(group.id)}
                  >
                    <div className="enter-tests-group-info">
                      <h2 className="enter-tests-group-title">{group.title}</h2>
                      <p className="enter-tests-group-subtitle">{group.subtitle}</p>
                    </div>

                    <div className="enter-tests-group-meta">
                      <span className={`enter-tests-status-pill enter-tests-status-pill--${group.status.replace(' ', '-').toLowerCase()}`}>
                        {group.status}
                      </span>
                      <span className={`enter-tests-chevron ${expandedGroups[group.id] ? 'open' : ''}`}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="6 9 12 15 18 9"></polyline>
                        </svg>
                      </span>
                    </div>
                  </button>

                  {expandedGroups[group.id] && (
                    <div className="enter-tests-group-body">
                      <div className="enter-tests-table">
                        <div className="enter-tests-table-header">
                          <div className="enter-tests-table-cell">Test Parameter</div>
                          <div className="enter-tests-table-cell">Result</div>
                          <div className="enter-tests-table-cell">Unit</div>
                          <div className="enter-tests-table-cell">Normal Range</div>
                        </div>

                        {group.parameters.map((parameter) => (
                          <div key={parameter.id} className="enter-tests-table-row">
                            <div className="enter-tests-table-cell" data-label="Test Parameter">
                              <span className="enter-tests-param-label">{parameter.label}</span>
                            </div>
                            <div className="enter-tests-table-cell" data-label="Result">
                              {parameter.lookupKey === 'widal' ? (
                                <div className="widal-entry-grid">
                                  {['TO', 'TH', 'AH', 'BH'].map((paramKey) => {
                                    const labelMap: Record<string, string> = {
                                      TO: 'S. Typhi O (TO)',
                                      TH: 'S. Typhi H (TH)',
                                      AH: 'S. Paratyphi A (AH)',
                                      BH: 'S. Paratyphi B (BH)',
                                    };
                                    const currentWidal = parseWidalValue(parameter.value);
                                    const currentValue = currentWidal[paramKey] ?? '';

                                    return (
                                      <div key={paramKey} className="widal-entry-field">
                                        <span className="widal-entry-label">{labelMap[paramKey]}</span>
                                        <select
                                          value={currentValue}
                                          onChange={(e) => {
                                            const updatedWidal = {
                                              ...currentWidal,
                                              [paramKey]: e.target.value,
                                            };
                                            handleParameterChange(group.id, parameter.id, JSON.stringify(updatedWidal));
                                          }}
                                          className="widal-select"
                                        >
                                          <option value="">-- Select --</option>
                                          {widalOptions.map((opt) => (
                                            <option key={opt} value={opt}>
                                              {opt}
                                            </option>
                                          ))}
                                        </select>
                                      </div>
                                    );
                                  })}
                                </div>
                              ) : (
                                <input
                                  type="text"
                                  value={parameter.value}
                                  onChange={(event) =>
                                    handleParameterChange(group.id, parameter.id, event.target.value)
                                  }
                                  className="enter-tests-input"
                                  placeholder="Enter value"
                                />
                              )}
                            </div>
                            <div className="enter-tests-table-cell" data-label="Unit">
                              <span className="enter-tests-unit">{parameter.unit || '—'}</span>
                            </div>
                            <div className="enter-tests-table-cell" data-label="Normal Range">
                              {editingNormalId === parameter.id ? (
                                <div className="enter-tests-range-edit-row">
                                  <input
                                    type="text"
                                    value={editingNormalValue}
                                    onChange={(e) => setEditingNormalValue(e.target.value)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        handleNormalSave(group.id, parameter.id, parameter.lookupKey || '', editingNormalValue);
                                      } else if (e.key === 'Escape') {
                                        setEditingNormalId(null);
                                        setEditingNormalValue('');
                                      }
                                    }}
                                    className="enter-tests-range-input"
                                    autoFocus
                                  />
                                  <button
                                    type="button"
                                    className="enter-tests-range-btn enter-tests-range-btn--confirm"
                                    onClick={() => handleNormalSave(group.id, parameter.id, parameter.lookupKey || '', editingNormalValue)}
                                  >
                                    <Check size={14} />
                                  </button>
                                  <button
                                    type="button"
                                    className="enter-tests-range-btn enter-tests-range-btn--cancel"
                                    onClick={() => {
                                      setEditingNormalId(null);
                                      setEditingNormalValue('');
                                    }}
                                  >
                                    <X size={14} />
                                  </button>
                                </div>
                              ) : (
                                <div className="enter-tests-range-display">
                                  <span className="enter-tests-range">{parameter.normal || '—'}</span>
                                  <button
                                    type="button"
                                    className="enter-tests-range-edit-trigger"
                                    onClick={() => {
                                      setEditingNormalId(parameter.id);
                                      setEditingNormalValue(parameter.normal);
                                    }}
                                    title="Edit normal range"
                                  >
                                    <Edit3 size={14} />
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="enter-tests-footer">
              <button
                className="enter-tests-button enter-tests-button--primary"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Results'}
              </button>
              <button
                className="enter-tests-button enter-tests-button--secondary"
                onClick={handleReset}
                disabled={saving}
              >
                Reset Values
              </button>
              <button
                className="enter-tests-button enter-tests-button--tertiary"
                onClick={handleBack}
                disabled={saving}
              >
                Cancel
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
