import { MoreVertical, AlertCircle } from 'lucide-react';
import './SampleTable.css';

export type SampleStatusType = 'In Progress' | 'Under Review' | 'Completed' | 'On Hold';
export type PriorityType = 'High' | 'Medium' | 'Low';

export interface Sample {
  id: string;
  accessionNo: string;
  patientName: string;
  patientInfo: string; // Gender, Age
  sampleType: string;
  collectionDate: string;
  collectionTime: string;
  status: SampleStatusType;
  priority: PriorityType;
  lastUpdated: string;
  lastUpdatedTime: string;
}

interface SampleTableProps {
  samples: Sample[];
  currentPage?: number;
  itemsPerPage?: number;
  totalItems?: number;
  onViewSample?: (sample: Sample) => void;
  onMoreActions?: (sample: Sample) => void;
}

const getStatusColor = (status: SampleStatusType) => {
  switch (status) {
    case 'In Progress':
      return 'status-badge--in-progress';
    case 'Under Review':
      return 'status-badge--under-review';
    case 'Completed':
      return 'status-badge--completed';
    case 'On Hold':
      return 'status-badge--on-hold';
    default:
      return 'status-badge--default';
  }
};

const getPriorityColor = (priority: PriorityType) => {
  switch (priority) {
    case 'High':
      return 'priority-badge--high';
    case 'Medium':
      return 'priority-badge--medium';
    case 'Low':
      return 'priority-badge--low';
    default:
      return 'priority-badge--default';
  }
};

const getPriorityIcon = (priority: PriorityType) => {
  switch (priority) {
    case 'High':
      return '↑';
    case 'Medium':
      return '−';
    case 'Low':
      return '↓';
    default:
      return '−';
  }
};

export function SampleTable({
  samples,
  currentPage = 1,
  itemsPerPage = 8,
  totalItems = 0,
  onViewSample,
  onMoreActions,
}: SampleTableProps) {
  const startIndex = (currentPage - 1) * itemsPerPage + 1;
  const endIndex = Math.min(currentPage * itemsPerPage, totalItems || samples.length);

  const handleSampleIdClick = (sample: Sample) => {
    if (onViewSample) {
      onViewSample(sample);
    }
  };

  const handleMoreActions = (sample: Sample) => {
    if (onMoreActions) {
      onMoreActions(sample);
    }
  };

  return (
    <div className="sample-table-wrapper">
      <div className="sample-table-card">
        <div className="sample-table-container">
          <table className="sample-table">
            <thead className="sample-table-header">
              <tr>
                <th className="sample-table-header-cell sample-table-header-cell--checkbox">
                  <input type="checkbox" className="sample-table-checkbox" />
                </th>
                <th className="sample-table-header-cell sample-table-header-cell--id">Sample ID</th>
                <th className="sample-table-header-cell sample-table-header-cell--accession">Accession No.</th>
                <th className="sample-table-header-cell sample-table-header-cell--patient">Patient Name</th>
                <th className="sample-table-header-cell sample-table-header-cell--sampletype">Sample Type</th>
                <th className="sample-table-header-cell sample-table-header-cell--collection">Collection Date</th>
                <th className="sample-table-header-cell sample-table-header-cell--status">Status</th>
                <th className="sample-table-header-cell sample-table-header-cell--priority">Priority</th>
                <th className="sample-table-header-cell sample-table-header-cell--updated">Last Updated</th>
                <th className="sample-table-header-cell sample-table-header-cell--actions">Actions</th>
              </tr>
            </thead>
            <tbody className="sample-table-body">
              {samples.map((sample) => (
                <tr 
                  key={sample.id} 
                  className="sample-table-row"
                  onClick={() => handleSampleIdClick(sample)}
                  style={{ cursor: 'pointer' }}
                >
                  <td 
                    className="sample-table-cell sample-table-cell--checkbox"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input type="checkbox" className="sample-table-checkbox" />
                  </td>
                  <td className="sample-table-cell sample-table-cell--id">
                    <button
                      type="button"
                      className="sample-id-link"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSampleIdClick(sample);
                      }}
                      title="View sample details"
                      style={{ border: 'none', background: 'none', padding: 0 }}
                    >
                      {sample.id}
                    </button>
                  </td>
                  <td className="sample-table-cell sample-table-cell--accession">
                    {sample.accessionNo}
                  </td>
                  <td className="sample-table-cell sample-table-cell--patient">
                    <div className="sample-patient-info">
                      <div className="sample-patient-name">{sample.patientName}</div>
                      <div className="sample-patient-details">{sample.patientInfo}</div>
                    </div>
                  </td>
                  <td className="sample-table-cell sample-table-cell--sampletype">
                    <span className="sample-type-badge">{sample.sampleType}</span>
                  </td>
                  <td className="sample-table-cell sample-table-cell--collection">
                    <div className="sample-date-time">
                      <div className="sample-date">{sample.collectionDate}</div>
                      <div className="sample-time">{sample.collectionTime}</div>
                    </div>
                  </td>
                  <td className="sample-table-cell sample-table-cell--status">
                    <span className={`status-badge ${getStatusColor(sample.status)}`}>
                      <span className={`status-dot status-dot--${sample.status.replace(/\s+/g, '-').toLowerCase()}`}></span>
                      {sample.status}
                    </span>
                  </td>
                  <td className="sample-table-cell sample-table-cell--priority">
                    <span className={`priority-badge ${getPriorityColor(sample.priority)}`}>
                      <span className="priority-icon">{getPriorityIcon(sample.priority)}</span>
                      {sample.priority}
                    </span>
                  </td>
                  <td className="sample-table-cell sample-table-cell--updated">
                    <div className="sample-date-time">
                      <div className="sample-date">{sample.lastUpdated}</div>
                      <div className="sample-time">{sample.lastUpdatedTime}</div>
                    </div>
                  </td>
                  <td className="sample-table-cell sample-table-cell--actions">
                    <button
                      type="button"
                      className="sample-action-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMoreActions(sample);
                      }}
                      title="More actions"
                    >
                      <MoreVertical size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
