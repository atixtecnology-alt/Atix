import { Eye, Edit2, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PatientRow } from '../lib/types';
import { StatusBadge } from './StatusBadge';
import { getPatientColor } from '../lib/colorUtils';
import './PatientTable.css';
import './PatientTableVariants.css';

interface PatientTableProps {
  rows: PatientRow[];
  showDownloadButton?: boolean;
  showEditButton?: boolean;
  showDeleteButton?: boolean;
  hideActions?: boolean;
  hideCheckboxes?: boolean;
  hidePhone?: boolean;
  variant?: 'dashboard-recent-patients' | 'patients-list';
  onViewRow?: (row: PatientRow) => void;
  onRowClick?: (row: PatientRow) => void;
  onDeleteRow?: (row: PatientRow) => void;
  onPageChange?: (page: number) => void;
  currentPage?: number;
  itemsPerPage?: number;
  totalItems?: number;
}

export function PatientTable({ 
  rows, 
  showDownloadButton, 
  showEditButton = true, 
  showDeleteButton = false, 
  hideActions = false,
  hideCheckboxes = false,
  hidePhone = false,
  variant = 'patients-list',
  onViewRow,
  onRowClick,
  onDeleteRow,
  onPageChange,
  currentPage = 1,
  itemsPerPage = 10,
  totalItems = 0
}: PatientTableProps) {
  const navigate = useNavigate();

  // Create prefix based on variant
  const classPrefix = variant === 'dashboard-recent-patients' ? 'dashboard-recent-patients' : 'patients-list';
  
  // Helper function to generate class names based on variant
  const getClassName = (suffix: string) => `${classPrefix}${suffix}`;

  const handleView = (row: PatientRow) => {
    if (onViewRow) {
      onViewRow(row);
      return;
    }
    navigate(`/patients/${encodeURIComponent(row.patientId)}`);
  };

  const handleRowClick = (row: PatientRow) => {
    if (onRowClick) {
      onRowClick(row);
      return;
    }
    handleView(row);
  };

  const handleEdit = (row: PatientRow) => {
    navigate(`/patients/${encodeURIComponent(row.patientId)}/edit`);
  };

  const handleDelete = (row: PatientRow) => {
    if (onDeleteRow) {
      onDeleteRow(row);
    }
  };

  const startIndex = (currentPage - 1) * itemsPerPage + 1;
  const endIndex = Math.min(currentPage * itemsPerPage, totalItems);
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const getPaginationPages = () => {
    const pages: (number | string)[] = [];
    const maxPagesToShow = 5;
    
    if (totalPages <= maxPagesToShow) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      
      if (currentPage > 3) {
        pages.push('...');
      }
      
      const startPage = Math.max(2, currentPage - 1);
      const endPage = Math.min(totalPages - 1, currentPage + 1);
      
      for (let i = startPage; i <= endPage; i++) {
        if (!pages.includes(i)) {
          pages.push(i);
        }
      }
      
      if (currentPage < totalPages - 2) {
        pages.push('...');
      }
      
      pages.push(totalPages);
    }
    
    return pages;
  };

  return (
    <div className={getClassName("__wrapper")}>
      <div className={getClassName("__card")}>
        {showDownloadButton ? (
          <div className={getClassName("__toolbar")}>
            {/* Toolbar content if needed */}
          </div>
        ) : null}
        <div className={getClassName("__container")}>
          <table className={getClassName("__table")}>
            <thead className={getClassName("__header")}>
              <tr>
                {!hideCheckboxes && (
                  <th className={getClassName("__header-cell __header-cell--checkbox")}>
                    <input type="checkbox" className={getClassName("__checkbox")} />
                  </th>
                )}
                <th className={getClassName("__header-cell __header-cell--id")}>Patient ID</th>
                <th className={getClassName("__header-cell __header-cell--patient")}>Patient</th>
                <th className={getClassName("__header-cell __header-cell--age")}>Age / Gender</th>
                {!hidePhone && (
                  <th className={getClassName("__header-cell __header-cell--phone")}>Phone</th>
                )}
                <th className={getClassName("__header-cell __header-cell--status")}>Status</th>
                {!hideActions && (
                  <th className={getClassName("__header-cell __header-cell--actions")}>Actions</th>
                )}
              </tr>
            </thead>
            <tbody className={getClassName("__body")}>
              {rows.map((row) => (
                <tr key={row.id} className={getClassName("__row")} onClick={() => handleRowClick(row)}>
                  {!hideCheckboxes && (
                    <td className={getClassName("__cell __cell--checkbox")}>
                      <input type="checkbox" className={getClassName("__checkbox")} />
                    </td>
                  )}
                  <td className={getClassName("__cell __cell--id")}>
                    <span className={getClassName("__id")}>{row.patientId}</span>
                  </td>
                  <td className={getClassName("__cell __cell--patient")}>
                    <div className={getClassName("__patient-info")}>
                      <div 
                        className={getClassName("__avatar")}
                        style={{
                          backgroundColor: getPatientColor(row.patientId).bg,
                          color: getPatientColor(row.patientId).text,
                        }}
                      >
                        {row.name.split(' ').map((part) => part.charAt(0)).join('').slice(0, 2).toUpperCase()}
                      </div>
                      <div className={getClassName("__patient-details")}>
                        <div className={getClassName("__patient-name")}>{row.name}</div>
                        <div className={getClassName("__patient-address")}>{row.address || row.email || '-'}</div>
                      </div>
                    </div>
                  </td>
                  <td className={getClassName("__cell __cell--age")}>
                    <div className={getClassName("__age-gender")}>
                      {row.age}{row.age < 2 ? 'M' : 'Y'}
                      <div className={getClassName("__gender-badge")} data-gender={row.gender.toLowerCase()}>
                        {row.gender === 'Male' ? 'M' : row.gender === 'Female' ? 'F' : '-'}
                      </div>
                    </div>
                  </td>
                  {!hidePhone && (
                    <td className={getClassName("__cell __cell--phone")}>
                      <div className={getClassName("__phone")}>
                        {row.mobile ? (
                          <>
                            <span className={getClassName("__phone-icon")}>📞</span>
                            <span>{row.mobile}</span>
                          </>
                        ) : '-'}
                      </div>
                    </td>
                  )}
                  <td className={getClassName("__cell __cell--status")}>
                    <StatusBadge status={row.status} />
                  </td>
                  {!hideActions && (
                    <td className={getClassName("__cell __cell--actions")}>
                      <div className={getClassName("__actions")}>
                        <button
                          className={getClassName("__action-button __action-button--view")}
                          type="button"
                          title="View"
                          onClick={(event) => {
                            event.stopPropagation();
                            handleView(row);
                          }}
                        >
                          <Eye size={16} />
                        </button>
                        {showEditButton && (
                          <button
                            className={getClassName("__action-button __action-button--edit")}
                            type="button"
                            title="Edit"
                            onClick={(event) => {
                              event.stopPropagation();
                              handleEdit(row);
                            }}
                          >
                            <Edit2 size={16} />
                          </button>
                        )}
                        {showDeleteButton && (
                          <button
                            className={getClassName("__action-button __action-button--delete")}
                            type="button"
                            title="Delete"
                            onClick={(event) => {
                              event.stopPropagation();
                              handleDelete(row);
                            }}
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        {totalItems > itemsPerPage && (
          <div className={getClassName("__footer")}>
            <div className={getClassName("__pagination-info")}>
              Showing {startIndex} to {endIndex} of {totalItems} patients
            </div>
            <div className={getClassName("__pagination")}>
              <button 
                className={getClassName("__pagination-button")} 
                type="button"
                onClick={() => onPageChange?.(currentPage - 1)}
                disabled={currentPage === 1}
              >
                ‹
              </button>
              {getPaginationPages().map((page, idx) => (
                <button
                  key={idx}
                  className={getClassName(`__pagination-button ${page === currentPage ? '__pagination-button--active' : ''}`)}
                  type="button"
                  onClick={() => typeof page === 'number' && onPageChange?.(page)}
                  disabled={page === '...'}
                >
                  {page}
                </button>
              ))}
              <button 
                className={getClassName("__pagination-button")} 
                type="button"
                onClick={() => onPageChange?.(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                ›
              </button>
            </div>
            <div className={getClassName("__rows-per-page")}>
              <span>Page {currentPage} of {totalPages}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
