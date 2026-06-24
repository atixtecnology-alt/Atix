import { Calendar, Plus, X, Download, Search } from 'lucide-react';
import { useState, useEffect } from 'react';
import { getDoctors, DoctorDto } from '../api/doctors';
import './PatientFilters.css';

interface PatientFiltersProps {
  onSearchChange?: (searchTerm: string) => void;
  onDateRangeChange?: (startDate: string, endDate: string) => void;
  onReferringDoctorChange?: (doctor: string) => void;
  onReset?: () => void;
  onExport?: () => void;
  onNewPatient?: () => void;
}

export function PatientFilters({
  onSearchChange,
  onDateRangeChange,
  onReferringDoctorChange,
  onReset,
  onExport,
  onNewPatient,
}: PatientFiltersProps) {
  const today = new Date();
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [dateRangeStart, setDateRangeStart] = useState(startOfMonth);
  const [dateRangeEnd, setDateRangeEnd] = useState(endOfMonth);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [tempStartDate, setTempStartDate] = useState(startOfMonth.toISOString().split('T')[0]);
  const [tempEndDate, setTempEndDate] = useState(endOfMonth.toISOString().split('T')[0]);
  const [doctors, setDoctors] = useState<DoctorDto[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);

  useEffect(() => {
    const loadDoctors = async () => {
      try {
        const doctorsList = await getDoctors();
        setDoctors(doctorsList);
      } catch (error) {
        console.error('Failed to load doctors:', error);
      } finally {
        setLoadingDoctors(false);
      }
    };

    loadDoctors();
  }, []);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const dateRangeLabel = `${formatDate(dateRangeStart)} – ${formatDate(dateRangeEnd)}`;

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    onSearchChange?.(value);
  };

  const handleDoctorChange = (value: string) => {
    setSelectedDoctor(value);
    onReferringDoctorChange?.(value);
  };

  const handleDateRangeApply = () => {
    const startDate = new Date(tempStartDate);
    const endDate = new Date(tempEndDate);
    
    if (startDate <= endDate) {
      setDateRangeStart(startDate);
      setDateRangeEnd(endDate);
      onDateRangeChange?.(tempStartDate, tempEndDate);
      setShowDatePicker(false);
    } else {
      alert('Start date must be before end date');
    }
  };

  const handleReset = () => {
    setSearchTerm('');
    setSelectedDoctor('');
    const newStart = new Date(startOfMonth);
    const newEnd = new Date(endOfMonth);
    setDateRangeStart(newStart);
    setDateRangeEnd(newEnd);
    setTempStartDate(newStart.toISOString().split('T')[0]);
    setTempEndDate(newEnd.toISOString().split('T')[0]);
    onReset?.();
  };

  const hasActiveFilters = searchTerm || selectedDoctor || 
    dateRangeStart.getTime() !== startOfMonth.getTime() || 
    dateRangeEnd.getTime() !== endOfMonth.getTime();

  return (
    <div className="patient-filters-container">
      <div className="patient-filters-bar">
        {/* Search */}
        <div className="patient-filter-search-wrapper">
          <Search className="patient-filter-search-icon" size={16} />
          <input 
            type="text"
            className="patient-filter-search-input"
            placeholder="Search patient..."
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            title="Search patients by name or ID"
          />
        </div>

        {/* Date Range */}
        <div className="patient-filter-group">
          <label className="patient-filter-label">Date Range</label>
          <button 
            className="patient-filter-button patient-filter-button--date" 
            title="Select date range"
            type="button"
            onClick={() => setShowDatePicker(true)}
          >
            <Calendar size={16} />
            <span>{dateRangeLabel}</span>
          </button>
        </div>

        {/* Referring Doctor */}
        <div className="patient-filter-group">
          <label className="patient-filter-label">Referring Doctor</label>
          <select 
            className="patient-filter-select"
            value={selectedDoctor}
            onChange={(e) => handleDoctorChange(e.target.value)}
            title="Filter by referring doctor"
          >
            <option value="">All Doctors</option>
            <option value="dr_smith">Dr. Smith</option>
            <option value="dr_patel">Dr. Patel</option>
            <option value="dr_johnson">Dr. Johnson</option>
          </select>
        </div>

        {/* Reset Button */}
        <button 
          className="patient-filter-reset" 
          onClick={handleReset} 
          title={hasActiveFilters ? 'Reset all filters' : 'No active filters'}
          type="button"
          disabled={!hasActiveFilters}
          style={{ opacity: hasActiveFilters ? 1 : 0.6, cursor: hasActiveFilters ? 'pointer' : 'not-allowed' }}
        >
          <X size={16} />
          <span>Reset</span>
        </button>

        {/* Export Button */}
        <button 
          className="patient-filter-export" 
          onClick={onExport} 
          title="Export patients"
          type="button"
        >
          <Download size={16} />
          <span>Export</span>
        </button>

        {/* New Patient Button */}
        <button 
          className="patient-filter-new-patient" 
          onClick={onNewPatient} 
          title="Add new patient"
          type="button"
        >
          <Plus size={16} />
          <span>New Patient</span>
        </button>
      </div>

      {/* Date Range Picker Modal */}
      {showDatePicker && (
        <div className="patient-filter-date-picker-backdrop" onClick={() => setShowDatePicker(false)}>
          <div className="patient-filter-date-picker-modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="patient-filter-date-picker-title">Select Date Range</h3>
            
            <div className="patient-filter-date-picker-inputs">
              <div className="patient-filter-date-input-group">
                <label>Start Date</label>
                <input
                  type="date"
                  value={tempStartDate}
                  onChange={(e) => setTempStartDate(e.target.value)}
                  className="patient-filter-date-input"
                />
              </div>
              
              <div className="patient-filter-date-input-group">
                <label>End Date</label>
                <input
                  type="date"
                  value={tempEndDate}
                  onChange={(e) => setTempEndDate(e.target.value)}
                  className="patient-filter-date-input"
                />
              </div>
            </div>

            <div className="patient-filter-date-picker-actions">
              <button
                type="button"
                className="patient-filter-date-picker-button patient-filter-date-picker-button--cancel"
                onClick={() => setShowDatePicker(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="patient-filter-date-picker-button patient-filter-date-picker-button--apply"
                onClick={handleDateRangeApply}
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
