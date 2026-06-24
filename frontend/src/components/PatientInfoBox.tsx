import { User, Calendar, Phone } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { getPatientColor } from '../lib/colorUtils';
import './PatientInfoBox.css';

interface Test {
  id: string;
  name: string;
  status: 'pending' | 'completed';
}

interface PatientInfoBoxProps {
  patientId: string;
  name: string;
  age: number;
  gender: string;
  phone?: string;
  tests: Test[];
  onViewTests?: () => void;
}

export function PatientInfoBox({
  patientId,
  name,
  age,
  gender,
  phone,
  tests,
  onViewTests,
}: PatientInfoBoxProps) {
  const pendingTests = tests.filter(t => t.status === 'pending').length;
  const completedTests = tests.filter(t => t.status === 'completed').length;

  return (
    <div className="patient-info-box">
      {/* Header with avatar and basic info */}
      <div className="patient-info-box__header">
        <div
          className="patient-info-box__avatar"
          style={{
            backgroundColor: getPatientColor(patientId).bg,
            color: getPatientColor(patientId).text,
          }}
        >
          {name.split(' ').map((part) => part.charAt(0)).join('').slice(0, 2).toUpperCase()}
        </div>
        <div className="patient-info-box__info">
          <h3 className="patient-info-box__name">{name}</h3>
          <p className="patient-info-box__id">ID: {patientId}</p>
        </div>
      </div>

      {/* Details section */}
      <div className="patient-info-box__details">
        <div className="patient-info-box__detail-item">
          <Calendar size={16} />
          <span>{age} years</span>
        </div>
        <div className="patient-info-box__detail-item">
          <User size={16} />
          <span>{gender}</span>
        </div>
        {phone && (
          <div className="patient-info-box__detail-item">
            <Phone size={16} />
            <span>{phone}</span>
          </div>
        )}
      </div>

      {/* Tests section */}
      <div className="patient-info-box__tests">
        <div className="patient-info-box__tests-header">
          <h4 className="patient-info-box__tests-title">Tests ({tests.length})</h4>
        </div>

        <div className="patient-info-box__tests-summary">
          <div className="patient-info-box__test-count">
            <span className="patient-info-box__test-count-label">Pending:</span>
            <span className="patient-info-box__test-count-value pending">{pendingTests}</span>
          </div>
          <div className="patient-info-box__test-count">
            <span className="patient-info-box__test-count-label">Completed:</span>
            <span className="patient-info-box__test-count-value completed">{completedTests}</span>
          </div>
        </div>

        {tests.length > 0 && (
          <div className="patient-info-box__tests-list">
            {tests.map((test) => (
              <div key={test.id} className="patient-info-box__test-item">
                <span className="patient-info-box__test-name">{test.name}</span>
                <StatusBadge status={test.status} />
              </div>
            ))}
          </div>
        )}

        {tests.length === 0 && (
          <p className="patient-info-box__no-tests">No tests assigned</p>
        )}

        {tests.length > 0 && (
          <button
            className="patient-info-box__view-tests-btn"
            onClick={onViewTests}
            type="button"
          >
            View All Tests
          </button>
        )}
      </div>
    </div>
  );
}
