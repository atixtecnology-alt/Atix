import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Plus, 
  Trash2, 
  Info, 
  FileText,
  Save
} from 'lucide-react';
import { SingleSelect } from '../components/SelectVariants';
import './AddTestsPage.css';

interface Parameter {
  id: string;
  name: string;
  unit: string;
  normalRange: string;
  criticalRange: string;
  decimalPlaces: string;
}

export default function AddTestsPage() {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // --- Form States ---
  
  // Basic Information
  const [testCode, setTestCode] = useState('');
  const [testName, setTestName] = useState('');
  const [category, setCategory] = useState('');
  const [shortName, setShortName] = useState('');
  const [department, setDepartment] = useState('');
  const [methodology, setMethodology] = useState('');
  const [description, setDescription] = useState('');

  // Parameters Table
  const [parameters, setParameters] = useState<Parameter[]>([]);

  // Reporting
  const [reportName, setReportName] = useState('');
  const [reportTemplate, setReportTemplate] = useState('');
  const [enableInterpretation, setEnableInterpretation] = useState(false);
  const [enableAutoVerify, setEnableAutoVerify] = useState(false);

  // Test Classification
  const [testType, setTestType] = useState<'Routine' | 'Special' | 'Reference'>('Routine');
  const [sampleType, setSampleType] = useState('');
  const [container, setContainer] = useState('');
  const [volumeRequired, setVolumeRequired] = useState('');
  const [volumeUnit, setVolumeUnit] = useState('mL');
  const [transportTemp, setTransportTemp] = useState('');

  // Pricing & Turnaround
  const [price, setPrice] = useState('');
  const [turnaroundTime, setTurnaroundTime] = useState('');
  const [turnaroundUnit, setTurnaroundUnit] = useState('Hours');
  const [priority, setPriority] = useState<'Normal' | 'High' | 'Stat'>('Normal');

  // Settings
  const [isActive, setIsActive] = useState(true);
  const [visibleInTestList, setVisibleInTestList] = useState(true);
  const [requiresApproval, setRequiresApproval] = useState(false);
  const [allowRepeat, setAllowRepeat] = useState(true);

  // --- Actions ---

  const handleAddParameter = () => {
    const newParam: Parameter = {
      id: `param-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: '',
      unit: '',
      normalRange: '',
      criticalRange: '',
      decimalPlaces: '0'
    };
    setParameters(prev => [...prev, newParam]);
  };

  const handleRemoveParameter = (id: string) => {
    setParameters(prev => prev.filter(p => p.id !== id));
  };

  const handleParamChange = (id: string, field: keyof Parameter, value: string) => {
    setParameters(prev => prev.map(p => {
      if (p.id === id) {
        return { ...p, [field]: value };
      }
      return p;
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testCode.trim() || !testName.trim() || !category.trim() || !department.trim()) {
      setError('Test Code, Test Name, Category, and Department are required.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSaving(true);
    setError(null);

    // Build the test object
    const newTest = {
      id: `custom-${Date.now()}`,
      code: testCode.toUpperCase(),
      name: testName,
      shortName: shortName || testCode,
      category,
      department,
      methodology,
      description,
      parameters,
      reportName: reportName || `${testName} Report`,
      reportTemplate,
      enableInterpretation,
      enableAutoVerify,
      testType,
      sampleType,
      container,
      volumeRequired: volumeRequired ? `${volumeRequired} ${volumeUnit}` : '',
      transportTemp,
      price: parseFloat(price) || 0,
      turnaroundTime: turnaroundTime ? `${turnaroundTime} ${turnaroundUnit}` : '',
      priority,
      settings: {
        isActive,
        visibleInTestList,
        requiresApproval,
        allowRepeat
      }
    };

    try {
      // Mock saving to local storage so the UI references it
      const savedTestsRaw = localStorage.getItem('axis_lis_custom_test_definitions');
      const savedTests = savedTestsRaw ? JSON.parse(savedTestsRaw) : [];
      savedTests.push(newTest);
      localStorage.setItem('axis_lis_custom_test_definitions', JSON.stringify(savedTests));

      // Show success popup and navigate back
      alert('Pathology Test Template created successfully!');
      navigate('/test-entry');
    } catch (err: any) {
      setError('Failed to save test configuration.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="add-tests-page add-tests-theme">
      {/* Header section sitting directly on page background */}
      <header className="add-tests-header-card">
        <div className="add-tests-header-row">
          <button 
            type="button" 
            className="add-tests-back-arrow-btn back-arrow-btn"
            onClick={() => navigate('/test-entry')}
            title="Back to Test Entry"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="add-tests-header-info">
            <h1 className="add-tests-title">New Test Template</h1>
            <p className="add-tests-description">Create a new pathology test and configure all associated details.</p>
          </div>
        </div>
      </header>

      {error && (
        <div className="add-tests-error-banner">
          <Info size={16} style={{ flexShrink: 0 }} />
          <span>{error}</span>
          <button type="button" className="add-tests-close-error-btn" onClick={() => setError(null)}>&times;</button>
        </div>
      )}

      {/* Main Form Container */}
      <form onSubmit={handleSave} className="add-tests-form-container">
        
        {/* Columns Grid Layout */}
        <div className="add-tests-columns-grid">
          
          {/* Left Side Panels */}
          <div className="add-tests-main-column">
            
            {/* Card 1: Basic Information */}
            <section className="add-tests-section-card">
              <div className="add-tests-section-header">
                <div className="add-tests-section-number">1</div>
                <h2 className="add-tests-section-title">Basic Information</h2>
              </div>

              <div className="add-tests-fields-grid">
                <div className="add-tests-input-group">
                  <label className="add-tests-input-label required">Test Code</label>
                  <input 
                    type="text" 
                    className="add-tests-input-field" 
                    placeholder="e.g. CBC" 
                    value={testCode}
                    onChange={e => setTestCode(e.target.value)}
                    required
                  />
                </div>

                <div className="add-tests-input-group">
                  <label className="add-tests-input-label required">Test Name</label>
                  <input 
                    type="text" 
                    className="add-tests-input-field" 
                    placeholder="e.g. Complete Blood Count" 
                    value={testName}
                    onChange={e => setTestName(e.target.value)}
                    required
                  />
                </div>

                <div className="add-tests-input-group">
                  <label className="add-tests-input-label required">Category</label>
                  <SingleSelect
                    options={[
                      { value: 'Hematology', label: 'Hematology' },
                      { value: 'Biochemistry', label: 'Biochemistry' },
                      { value: 'Serology', label: 'Serology' },
                      { value: 'Microbiology', label: 'Microbiology' },
                      { value: 'Clinical Pathology', label: 'Clinical Pathology' },
                      { value: 'Cytology', label: 'Cytology' },
                      { value: 'Histopathology', label: 'Histopathology' }
                    ]}
                    value={category}
                    onChange={val => setCategory(String(val))}
                    placeholder="Select category"
                    size="md"
                  />
                </div>

                <div className="add-tests-input-group">
                  <label className="add-tests-input-label">Short Name</label>
                  <input 
                    type="text" 
                    className="add-tests-input-field" 
                    placeholder="e.g. CBC" 
                    value={shortName}
                    onChange={e => setShortName(e.target.value)}
                  />
                </div>

                <div className="add-tests-input-group">
                  <label className="add-tests-input-label required">Department</label>
                  <SingleSelect
                    options={[
                      { value: 'Pathology', label: 'Pathology' },
                      { value: 'Hematology Dept', label: 'Hematology' },
                      { value: 'Biochem Lab', label: 'Biochemistry' },
                      { value: 'Microbiology Dept', label: 'Microbiology' }
                    ]}
                    value={department}
                    onChange={val => setDepartment(String(val))}
                    placeholder="Select department"
                    size="md"
                  />
                </div>

                <div className="add-tests-input-group">
                  <label className="add-tests-input-label">Methodology</label>
                  <SingleSelect
                    options={[
                      { value: 'Automated Analyzer', label: 'Automated Analyzer' },
                      { value: 'Manual Microscopy', label: 'Manual Microscopy' },
                      { value: 'ELISA Test', label: 'ELISA Test' },
                      { value: 'PCR Assay', label: 'PCR Assay' }
                    ]}
                    value={methodology}
                    onChange={val => setMethodology(String(val))}
                    placeholder="Select methodology"
                    size="md"
                  />
                </div>

                <div className="add-tests-input-group add-tests-input-group--full">
                  <div className="add-tests-label-with-counter">
                    <label className="add-tests-input-label">Description</label>
                    <span className="add-tests-char-counter">{description.length}/500</span>
                  </div>
                  <textarea 
                    className="add-tests-textarea-field" 
                    placeholder="Enter test description..."
                    value={description}
                    onChange={e => setDescription(e.target.value.slice(0, 500))}
                    rows={4}
                  />
                </div>
              </div>
            </section>

            {/* Card 2: Parameters */}
            <section className="add-tests-section-card">
              <div className="add-tests-section-header flex justify-between items-center" style={{ borderBottom: '1px solid rgba(226, 232, 240, 0.6)', paddingBottom: '0.875rem' }}>
                <div className="flex items-center gap-3">
                  <div className="add-tests-section-number">2</div>
                  <h2 className="add-tests-section-title">Parameters</h2>
                </div>
                <button 
                  type="button" 
                  className="add-tests-parameter-header-btn add-parameter-header-btn"
                  onClick={handleAddParameter}
                >
                  <Plus size={14} />
                  <span>Add Parameter</span>
                </button>
              </div>

              {parameters.length === 0 ? (
                <div className="add-tests-parameters-empty-state">
                  <div className="add-tests-empty-state-icon">
                    <FileText size={28} />
                  </div>
                  <h3>No parameters added yet</h3>
                  <p>Add parameters to define measurable values for this test.</p>
                  <button 
                    type="button" 
                    className="add-tests-parameter-body-btn add-parameter-body-btn mt-4"
                    onClick={handleAddParameter}
                  >
                    <Plus size={14} />
                    <span>Add Parameter</span>
                  </button>
                </div>
              ) : (
                <div className="add-tests-parameters-table-container">
                  <table className="add-tests-parameters-editor-table">
                    <thead>
                      <tr>
                        <th>Parameter Name</th>
                        <th style={{ width: '120px' }}>Unit</th>
                        <th style={{ width: '160px' }}>Normal Range</th>
                        <th style={{ width: '160px' }}>Critical Range</th>
                        <th style={{ width: '110px' }}>Decimal Places</th>
                        <th style={{ width: '60px', textAlign: 'center' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {parameters.map((param) => (
                        <tr key={param.id}>
                          <td>
                            <input 
                              type="text" 
                              className="add-tests-param-table-input" 
                              placeholder="e.g. Hemoglobin" 
                              value={param.name}
                              onChange={e => handleParamChange(param.id, 'name', e.target.value)}
                              required
                            />
                          </td>
                          <td>
                            <input 
                              type="text" 
                              className="add-tests-param-table-input" 
                              placeholder="e.g. g/dL" 
                              value={param.unit}
                              onChange={e => handleParamChange(param.id, 'unit', e.target.value)}
                            />
                          </td>
                          <td>
                            <input 
                              type="text" 
                              className="add-tests-param-table-input" 
                              placeholder="e.g. 13.0 - 17.0" 
                              value={param.normalRange}
                              onChange={e => handleParamChange(param.id, 'normalRange', e.target.value)}
                            />
                          </td>
                          <td>
                            <input 
                              type="text" 
                              className="add-tests-param-table-input" 
                              placeholder="e.g. < 8.0" 
                              value={param.criticalRange}
                              onChange={e => handleParamChange(param.id, 'criticalRange', e.target.value)}
                            />
                          </td>
                          <td>
                            <input 
                              type="number" 
                              className="add-tests-param-table-input text-center" 
                              value={param.decimalPlaces}
                              min="0"
                              max="5"
                              onChange={e => handleParamChange(param.id, 'decimalPlaces', e.target.value)}
                            />
                          </td>
                          <td className="text-center">
                            <button 
                              type="button" 
                              className="add-tests-delete-param-row-btn"
                              onClick={() => handleRemoveParameter(param.id)}
                              title="Remove parameter"
                            >
                              <Trash2 size={15} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Card 3: Reporting */}
            <section className="add-tests-section-card">
              <div className="add-tests-section-header">
                <div className="add-tests-section-number">3</div>
                <h2 className="add-tests-section-title">Reporting</h2>
              </div>

              <div className="add-tests-fields-grid">
                <div className="add-tests-input-group">
                  <label className="add-tests-input-label">Report Name</label>
                  <input 
                    type="text" 
                    className="add-tests-input-field" 
                    placeholder="e.g. Complete Blood Count Report" 
                    value={reportName}
                    onChange={e => setReportName(e.target.value)}
                  />
                </div>

                <div className="add-tests-input-group">
                  <label className="add-tests-input-label">Report Template</label>
                  <SingleSelect
                    options={[
                      { value: 'standard', label: 'Standard Template' },
                      { value: 'biochem', label: 'Biochemistry Layout' },
                      { value: 'histo', label: 'Histopathology Report' },
                      { value: 'panel', label: 'Multi-column Panel' }
                    ]}
                    value={reportTemplate}
                    onChange={val => setReportTemplate(String(val))}
                    placeholder="Select template"
                    size="md"
                  />
                </div>

                <div className="add-tests-input-group">
                  <label className="add-tests-input-label">Interpretation</label>
                  <div className="add-tests-toggle-control-group mt-1.5">
                    <label className="add-tests-toggle-switch">
                      <input 
                        type="checkbox" 
                        checked={enableInterpretation}
                        onChange={e => setEnableInterpretation(e.target.checked)}
                      />
                      <span className="add-tests-toggle-slider"></span>
                    </label>
                    <span className="add-tests-toggle-label-text">Enable interpretation</span>
                  </div>
                </div>

                <div className="add-tests-input-group">
                  <label className="add-tests-input-label">Auto Verify</label>
                  <div className="add-tests-toggle-control-group mt-1.5">
                    <label className="add-tests-toggle-switch">
                      <input 
                        type="checkbox" 
                        checked={enableAutoVerify}
                        onChange={e => setEnableAutoVerify(e.target.checked)}
                      />
                      <span className="add-tests-toggle-slider"></span>
                    </label>
                    <span className="add-tests-toggle-label-text flex items-center gap-1.5">
                      Enable auto verification
                      <Info size={14} className="text-blue-500 cursor-pointer" title="Automatically approves reports if parameters are in normal range" />
                    </span>
                  </div>
                </div>
              </div>
            </section>

          </div>

          {/* Right Side Panels */}
          <div className="add-tests-side-column">
            
            {/* Card 4: Test Classification */}
            <section className="add-tests-section-card">
              <div className="add-tests-section-header">
                <div className="add-tests-section-number">4</div>
                <h2 className="add-tests-section-title">Test Classification</h2>
              </div>

              <div className="add-tests-fields-grid">
                <div className="add-tests-input-group add-tests-input-group--full">
                  <label className="add-tests-input-label required">Test Type</label>
                  <div className="add-tests-radio-option-cards">
                    {(['Routine', 'Special', 'Reference'] as const).map((type) => (
                      <div
                        key={type}
                        className={`add-tests-radio-option-card ${testType === type ? 'is-selected' : ''}`}
                        onClick={() => setTestType(type)}
                      >
                        <div className="add-tests-radio-circle">
                          {testType === type && <div className="add-tests-radio-dot" />}
                        </div>
                        <span className="add-tests-radio-label">{type}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="add-tests-input-group add-tests-input-group--full">
                  <label className="add-tests-input-label required">Sample Type</label>
                  <SingleSelect
                    options={[
                      { value: 'EDTA Whole Blood', label: 'EDTA Whole Blood' },
                      { value: 'Serum', label: 'Serum' },
                      { value: 'Citrate Plasma', label: 'Citrate Plasma' },
                      { value: 'Capillary Blood', label: 'Capillary Blood' },
                      { value: 'Urine', label: 'Urine' },
                      { value: 'Stool', label: 'Stool' },
                      { value: 'Semen', label: 'Semen' },
                      { value: 'CSF', label: 'CSF' }
                    ]}
                    value={sampleType}
                    onChange={val => setSampleType(String(val))}
                    placeholder="Select sample type"
                    size="md"
                  />
                </div>

                <div className="add-tests-input-group add-tests-input-group--full">
                  <label className="add-tests-input-label">Container / Tube</label>
                  <SingleSelect
                    options={[
                      { value: 'Red Cap (Plain)', label: 'Red Cap (Plain Tube)' },
                      { value: 'Purple Cap (EDTA)', label: 'Purple Cap (EDTA Tube)' },
                      { value: 'Yellow Cap (SST)', label: 'Yellow Cap (SST Tube)' },
                      { value: 'Blue Cap (Citrate)', label: 'Blue Cap (Citrate Tube)' },
                      { value: 'Grey Cap (Fluoride)', label: 'Grey Cap (Fluoride Tube)' },
                      { value: 'Sterile Container', label: 'Sterile Urine Container' }
                    ]}
                    value={container}
                    onChange={val => setContainer(String(val))}
                    placeholder="Select container / tube"
                    size="md"
                  />
                </div>

                <div className="add-tests-input-group">
                  <label className="add-tests-input-label">Volume Required</label>
                  <input 
                    type="number" 
                    className="add-tests-input-field"
                    placeholder="e.g. 2" 
                    value={volumeRequired}
                    onChange={e => setVolumeRequired(e.target.value)}
                  />
                </div>

                <div className="add-tests-input-group">
                  <label className="add-tests-input-label">Unit</label>
                  <SingleSelect
                    options={[
                      { value: 'mL', label: 'mL' },
                      { value: 'µL', label: 'µL' },
                      { value: 'g', label: 'g' }
                    ]}
                    value={volumeUnit}
                    onChange={val => setVolumeUnit(String(val))}
                    placeholder="mL"
                    size="md"
                  />
                </div>

                <div className="add-tests-input-group add-tests-input-group--full">
                  <label className="add-tests-input-label">Transport Temperature</label>
                  <SingleSelect
                    options={[
                      { value: '2-8°C (Refrigerated)', label: '2-8°C (Refrigerated)' },
                      { value: 'Room Temperature (15-25°C)', label: 'Room Temperature (15-25°C)' },
                      { value: '-20°C (Frozen)', label: '-20°C (Frozen)' }
                    ]}
                    value={transportTemp}
                    onChange={val => setTransportTemp(String(val))}
                    placeholder="Select temperature"
                    size="md"
                  />
                </div>
              </div>
            </section>

            {/* Card 5: Pricing & Turnaround */}
            <section className="add-tests-section-card">
              <div className="add-tests-section-header">
                <div className="add-tests-section-number">5</div>
                <h2 className="add-tests-section-title">Pricing & Turnaround</h2>
              </div>

              <div className="add-tests-fields-grid">
                <div className="add-tests-input-group">
                  <label className="add-tests-input-label required">Price (₹)</label>
                  <input 
                    type="number" 
                    className="add-tests-input-field" 
                    placeholder="e.g. 500.00" 
                    value={price}
                    onChange={e => setPrice(e.target.value)}
                    required
                  />
                </div>

                <div className="add-tests-input-group">
                  <label className="add-tests-input-label required">Turnaround Time</label>
                  <div className="add-tests-turnaround-input-group">
                    <input 
                      type="number" 
                      placeholder="e.g. 24" 
                      value={turnaroundTime}
                      onChange={e => setTurnaroundTime(e.target.value)}
                      required
                    />
                    <select 
                      value={turnaroundUnit}
                      onChange={e => setTurnaroundUnit(e.target.value)}
                      className="add-tests-turnaround-unit-select"
                    >
                      <option value="Hours">Hours</option>
                      <option value="Days">Days</option>
                      <option value="Minutes">Minutes</option>
                    </select>
                  </div>
                </div>

                <div className="add-tests-input-group add-tests-input-group--full">
                  <label className="add-tests-input-label">Priority</label>
                  <div className="add-tests-priority-button-group">
                    {(['Normal', 'High', 'Stat'] as const).map((level) => (
                      <button
                        key={level}
                        type="button"
                        className={`add-tests-priority-btn priority-btn ${priority === level ? 'is-selected' : ''}`}
                        onClick={() => setPriority(level)}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Card 6: Settings */}
            <section className="add-tests-section-card">
              <div className="add-tests-section-header">
                <div className="add-tests-section-number">6</div>
                <h2 className="add-tests-section-title">Settings</h2>
              </div>

              <div className="add-tests-settings-grid-checkboxes">
                <label className="add-tests-checkbox-block-label">
                  <input 
                    type="checkbox" 
                    checked={isActive}
                    onChange={e => setIsActive(e.target.checked)}
                  />
                  <span className="add-tests-checkbox-custom"></span>
                  <span className="add-tests-checkbox-text-label">Active</span>
                </label>

                <label className="add-tests-checkbox-block-label">
                  <input 
                    type="checkbox" 
                    checked={requiresApproval}
                    onChange={e => setRequiresApproval(e.target.checked)}
                  />
                  <span className="add-tests-checkbox-custom"></span>
                  <span className="add-tests-checkbox-text-label">Requires Approval</span>
                </label>

                <label className="add-tests-checkbox-block-label">
                  <input 
                    type="checkbox" 
                    checked={visibleInTestList}
                    onChange={e => setVisibleInTestList(e.target.checked)}
                  />
                  <span className="add-tests-checkbox-custom"></span>
                  <span className="add-tests-checkbox-text-label">Visible in Test List</span>
                </label>

                <label className="add-tests-checkbox-block-label">
                  <input 
                    type="checkbox" 
                    checked={allowRepeat}
                    onChange={e => setAllowRepeat(e.target.checked)}
                  />
                  <span className="add-tests-checkbox-custom"></span>
                  <span className="add-tests-checkbox-text-label">Allow Repeat</span>
                </label>
              </div>
            </section>

          </div>

        </div>

        {/* Action buttons sitting cleanly under the grid container in form flow */}
        <div className="add-tests-bottom-actions">
          <button 
            type="button" 
            className="add-tests-action-btn add-tests-action-btn--cancel"
            onClick={() => navigate('/test-entry')}
          >
            Cancel
          </button>
          <button 
            type="submit" 
            className="add-tests-action-btn add-tests-action-btn--save"
            disabled={saving}
          >
            <Save size={16} />
            <span>{saving ? 'Saving...' : 'Save Test'}</span>
          </button>
        </div>

      </form>
    </div>
  );
}
