export type LabTestReference = {
  unit: string;
  range: string;
};

export const LAB_TEST_REFERENCE_DATA: Record<string, LabTestReference> = {
  cbc: { unit: 'cells/cumm', range: '4,000 - 11,000' },
  'complete blood count': { unit: 'cells/cumm', range: '4,000 - 11,000' },
  'complete blood count (cbc)': { unit: 'cells/cumm', range: '4,000 - 11,000' },

  esr: { unit: 'mm/hr', range: '0 - 20' },
  'erythrocyte sedimentation rate': { unit: 'mm/hr', range: '0 - 20' },

  ps: { unit: '', range: '—' },
  'peripheral smear': { unit: '', range: '—' },

  coag: { unit: '', range: '—' },
  'coagulation profile (pt, aptt)': { unit: '', range: '—' },

  btct: { unit: '', range: '—' },
  'bleeding time & clotting time': { unit: '', range: '—' },

  retic: { unit: '%', range: '0.5 - 1.5' },
  'reticulocyte count': { unit: '%', range: '0.5 - 1.5' },

  hba1c: { unit: '%', range: '4.0 - 5.6' },
  'hemoglobin a1c': { unit: '%', range: '4.0 - 5.6' },
  'hemoglobin a1c (hba1c)': { unit: '%', range: '4.0 - 5.6' },

  sick: { unit: '', range: '—' },
  'sickling test': { unit: '', range: '—' },

  lft: { unit: 'U/L', range: '0 - 40' },
  'liver function test': { unit: 'U/L', range: '0 - 40' },
  'liver function test (lft)': { unit: 'U/L', range: '0 - 40' },

  kft: { unit: 'mg/dL', range: '0.7 - 1.3' },
  'kidney function test': { unit: 'mg/dL', range: '0.7 - 1.3' },
  'kidney function test (kft)': { unit: 'mg/dL', range: '0.7 - 1.3' },

  lipid: { unit: 'mg/dL', range: '0 - 200' },
  'lipid profile': { unit: 'mg/dL', range: '0 - 200' },

  fbs: { unit: 'mg/dL', range: '70 - 110' },
  'fasting blood sugar': { unit: 'mg/dL', range: '70 - 110' },

  ppbs: { unit: 'mg/dL', range: '100 - 140' },
  'postprandial blood sugar': { unit: 'mg/dL', range: '100 - 140' },

  ogtt: { unit: 'mg/dL', range: '70 - 140' },
  'oral glucose tolerance test': { unit: 'mg/dL', range: '70 - 140' },
  'oral glucose tolerance test (ogtt)': { unit: 'mg/dL', range: '70 - 140' },

  elec: { unit: 'mEq/L', range: '—' },
  'serum electrolytes (na, k, cl)': { unit: 'mEq/L', range: '—' },
  'serum electrolytes': { unit: 'mEq/L', range: '—' },

  ua: { unit: 'mg/dL', range: '0 - 1.5' },
  'serum uric acid': { unit: 'mg/dL', range: '0 - 1.5' },
  'uric acid': { unit: 'mg/dL', range: '0 - 1.5' },

  amy: { unit: 'U/L', range: '30 - 110' },
  'serum amylase': { unit: 'U/L', range: '30 - 110' },

  lip: { unit: 'U/L', range: '0 - 160' },
  'serum lipase': { unit: 'U/L', range: '0 - 160' },

  ca: { unit: 'mg/dL', range: '8.6 - 10.2' },
  'serum calcium': { unit: 'mg/dL', range: '8.6 - 10.2' },

  phos: { unit: 'mg/dL', range: '2.5 - 4.5' },
  'serum phosphate': { unit: 'mg/dL', range: '2.5 - 4.5' },

  prot: { unit: 'g/dL', range: '6.0 - 8.3' },
  'total protein & albumin': { unit: 'g/dL', range: '6.0 - 8.3' },
  'total protein': { unit: 'g/dL', range: '6.0 - 8.3' },

  tp: { unit: 'µIU/mL', range: '0.4 - 4.0' },
  thyroid: { unit: 'µIU/mL', range: '0.4 - 4.0' },
  'thyroid profile': { unit: 'µIU/mL', range: '0.4 - 4.0' },
  'thyroid profile (t3, t4, tsh)': { unit: 'µIU/mL', range: '0.4 - 4.0' },

  crp: { unit: 'mg/L', range: '0 - 5' },
  'c-reactive protein (crp)': { unit: 'mg/L', range: '0 - 5' },

  rf: { unit: 'IU/mL', range: '0 - 20' },
  'rheumatoid factor': { unit: 'IU/mL', range: '0 - 20' },

  ana: { unit: '', range: 'Negative' },
  'antinuclear antibody': { unit: '', range: 'Negative' },

  aso: { unit: 'IU/mL', range: '0 - 200' },
  'aso titre': { unit: 'IU/mL', range: '0 - 200' },

  c3c4: { unit: 'mg/dL', range: '90 - 180' },
  'complement c3 & c4': { unit: 'mg/dL', range: '90 - 180' },

  hiv: { unit: '', range: 'Non-reactive' },
  'hiv antibody': { unit: '', range: 'Non-reactive' },

  hbsag: { unit: '', range: 'Non-reactive' },

  hcv: { unit: '', range: 'Non-reactive' },
  'hcv antibody': { unit: '', range: 'Non-reactive' },

  vdrl: { unit: '', range: 'Non-reactive' },

  deng: { unit: '', range: 'Non-reactive' },
  'dengue igm/igg': { unit: '', range: 'Non-reactive' },

  mal: { unit: '', range: 'Negative' },
  'malaria parasite (mp) test': { unit: '', range: 'Negative' },

  urm: { unit: '', range: 'Normal' },
  'urine routine & microscopy': { unit: '', range: 'Normal' },

  stool: { unit: '', range: 'Normal' },
  'stool routine': { unit: '', range: 'Normal' },

  semen: { unit: '', range: 'Normal' },
  'semen analysis': { unit: '', range: 'Normal' },

  bfe: { unit: '', range: 'Normal' },
  'body fluid examination': { unit: '', range: 'Normal' },

  csf: { unit: '', range: 'Normal' },
  'csf analysis': { unit: '', range: 'Normal' },

  'uc&s': { unit: '', range: 'Normal' },
  'urine culture & sensitivity': { unit: '', range: 'Normal' },

  bcult: { unit: '', range: 'No growth' },
  'blood culture': { unit: '', range: 'No growth' },

  spcult: { unit: '', range: 'No growth' },
  'sputum culture': { unit: '', range: 'No growth' },

  thcult: { unit: '', range: 'No growth' },
  'throat swab culture': { unit: '', range: 'No growth' },

  wwc: { unit: '', range: 'No growth' },
  'wound swab culture': { unit: '', range: 'No growth' },

  pap: { unit: '', range: 'Negative' },
  'pap smear': { unit: '', range: 'Negative' },

  fnac: { unit: '', range: 'N/A' },
  'fine needle aspiration cytology': { unit: '', range: 'N/A' },

  skinb: { unit: '', range: 'N/A' },
  'skin biopsy': { unit: '', range: 'N/A' },

  endob: { unit: '', range: 'N/A' },
  'endometrial biopsy': { unit: '', range: 'N/A' },

  psa: { unit: 'ng/mL', range: '0 - 4' },
  'psa (prostate specific antigen)': { unit: 'ng/mL', range: '0 - 4' },

  ca125: { unit: 'U/mL', range: '0 - 35' },
  'ca-125': { unit: 'U/mL', range: '0 - 35' },

  cea: { unit: 'ng/mL', range: '0 - 5' },
  'cea (carcinoembryonic antigen)': { unit: 'ng/mL', range: '0 - 5' },

  rtpcr: { unit: '', range: '—' },
  'covid-19 rt-pcr': { unit: '', range: '—' },
  widal: { unit: '', range: 'Slide Agglutination' },
};

const EXTRA_TEST_REFERENCE_DATA: Record<string, LabTestReference> = {
  hemoglobin: { unit: 'g/dL', range: '13.0 - 17.0' },
  'hemoglobin (hb)': { unit: 'g/dL', range: '13.0 - 17.0' },
  hb: { unit: 'g/dL', range: '13.0 - 17.0' },

  rbc: { unit: 'million/µL', range: '4.5 - 5.9' },
  'total rbc count': { unit: 'million/µL', range: '4.5 - 5.9' },
  'red blood cell count': { unit: 'million/µL', range: '4.5 - 5.9' },

  wbc: { unit: 'cells/cumm', range: '4,000 - 11,000' },
  'total wbc count': { unit: 'cells/cumm', range: '4,000 - 11,000' },
  'white blood cell count': { unit: 'cells/cumm', range: '4,000 - 11,000' },

  'platelet-count': { unit: 'lakhs/cumm', range: '1.50 - 4.50' },
  platelets: { unit: 'lakhs/cumm', range: '1.50 - 4.50' },
  'platelet count': { unit: 'lakhs/cumm', range: '1.50 - 4.50' },

  hematocrit: { unit: '%', range: '40 - 50' },
  'hematocrit (pcv)': { unit: '%', range: '40 - 50' },
  pcv: { unit: '%', range: '40 - 50' },

  mcv: { unit: 'fL', range: '80 - 100' },
  mch: { unit: 'pg', range: '27 - 33' },
  mchc: { unit: 'g/dL', range: '32 - 36' },

  'blood-urea': { unit: 'mg/dL', range: '15 - 40' },
  bun: { unit: 'mg/dL', range: '7 - 20' },
  'serum-creatinine': { unit: 'mg/dL', range: '0.6 - 1.2' },
  'uric-acid': { unit: 'mg/dL', range: '3.5 - 7.2' },
  egfr: { unit: 'mL/min/1.73m²', range: '> 90' },
  sodium: { unit: 'mmol/L', range: '135 - 145' },
  potassium: { unit: 'mmol/L', range: '3.5 - 5.1' },
  chloride: { unit: 'mmol/L', range: '96 - 106' },
  bicarbonate: { unit: 'mmol/L', range: '22 - 26' },

  'fasting-blood-sugar': { unit: 'mg/dL', range: '70 - 110' },
  fbs: { unit: 'mg/dL', range: '70 - 110' },
  ppbs: { unit: 'mg/dL', range: '100 - 140' },
  ogtt: { unit: 'mg/dL', range: '70 - 140' },

  'blood sugar test': { unit: 'mg/dL', range: '70 - 110' },
  'kidney function test': { unit: 'mg/dL', range: '0.7 - 1.3' },
  'lipid profile': { unit: 'mg/dL', range: '0 - 200' },
  'thyroid profile': { unit: 'µIU/mL', range: '0.4 - 4.0' },
  'viral serology': { unit: '', range: '—' },
  'covid-19 rt-pcr': { unit: '', range: '—' },
};

export function getTestReference(lookupKey: string): LabTestReference {
  if (!lookupKey) return { unit: '', range: '—' };
  const normalized = lookupKey.trim().toLowerCase();

  try {
    const overrides = localStorage.getItem('axis_lis_range_overrides');
    if (overrides) {
      const parsed = JSON.parse(overrides);
      if (parsed[normalized]) {
        return {
          unit: parsed[normalized].unit ?? '',
          range: parsed[normalized].range ?? '—'
        };
      }
    }
  } catch (e) {
    console.error('Failed to read range overrides:', e);
  }

  return LAB_TEST_REFERENCE_DATA[normalized] || EXTRA_TEST_REFERENCE_DATA[normalized] || { unit: '', range: '—' };
}

export function saveTestReferenceOverride(lookupKey: string, newRange: string) {
  if (!lookupKey) return;
  const normalized = lookupKey.trim().toLowerCase();
  try {
    const overrides = localStorage.getItem('axis_lis_range_overrides');
    const parsed = overrides ? JSON.parse(overrides) : {};
    
    const defaultRef = LAB_TEST_REFERENCE_DATA[normalized] || EXTRA_TEST_REFERENCE_DATA[normalized] || { unit: '', range: '—' };
    
    parsed[normalized] = {
      unit: defaultRef.unit,
      range: newRange
    };
    
    localStorage.setItem('axis_lis_range_overrides', JSON.stringify(parsed));
  } catch (e) {
    console.error('Failed to save range override:', e);
  }
}
