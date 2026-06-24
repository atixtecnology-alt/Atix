import { FormEvent, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  BadgeCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  Droplets,
  Edit3,
  FlaskConical,
  HeartPulse,
  Microscope,
  Pill,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  TestTube2,
  X,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import './NewPatientPage.css';
import { createPatient, getPatient, updatePatient } from '../api/patients';
import { getDoctors, createDoctor, DoctorDto } from '../api/doctors';
import { BloodGroupSelect, DoctorSelect, SingleSelect } from '../components/SelectVariants';
import { getTestReference } from '../lib/testReferenceData';

export function NewPatientPage() {
  const navigate = useNavigate();
  const { patientId: editPatientId } = useParams<{ patientId: string }>();
  const fullNameRef = useRef<HTMLInputElement>(null);
  const guardianNameRef = useRef<HTMLInputElement>(null);
  const ageRef = useRef<HTMLInputElement>(null);
  const mobileRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const addressRef = useRef<HTMLTextAreaElement>(null);
  const genderRef = useRef<HTMLDivElement>(null);
  const [selectedTests, setSelectedTests] = useState<string[]>([]);
  const [testSearch, setTestSearch] = useState('');
  const [testFilter, setTestFilter] = useState('all');
  const [testSort, setTestSort] = useState('recommended');
  const [testPrices, setTestPrices] = useState<Record<string, number>>({});
  const [hasSearched, setHasSearched] = useState(false);
  const [editingTestId, setEditingTestId] = useState<string | null>(null);
  const [editingPrice, setEditingPrice] = useState<string>('');
  const [patientSaved, setPatientSaved] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [loadingPatient, setLoadingPatient] = useState(false);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [showAddDoctorModal, setShowAddDoctorModal] = useState(false);
  const [newDoctorName, setNewDoctorName] = useState('');
  const [addingDoctor, setAddingDoctor] = useState(false);
  const [doctorsList, setDoctorsList] = useState<{ value: string; label: string }[]>([
    { value: 'Self', label: 'Self' },
  ]);
  const generatePatientIdentifier = () => {
    const year = new Date().getFullYear();
    const suffix = Math.floor(1000 + Math.random() * 9000);
    return `PT-${year}-${suffix}`;
  };

  const [form, setForm] = useState({
    patientId: generatePatientIdentifier(),
    fullName: '',
    guardianName: '',
    ageYears: '',
    ageMonths: '',
    gender: 'Male',
    mobile: '',
    email: '',
    bloodGroup: 'N/A',
    address: '',
    referralDoctor: 'Self',
  });

  const doctorOptions = [
    { value: '__ADD_NEW_DOCTOR__', label: '+ Add New Doctor' },
    ...doctorsList,
  ];

  const handleDoctorChange = (value: string | number | (string | number)[]) => {
    const selectedValue = String(value);
    if (selectedValue === '__ADD_NEW_DOCTOR__') {
      setShowAddDoctorModal(true);
      setForm((prev) => ({ ...prev, referralDoctor: 'Self' }));
    } else {
      handleChange('referralDoctor', selectedValue);
    }
  };

  const handleAddDoctor = async () => {
    if (!newDoctorName.trim()) return;

    setAddingDoctor(true);
    try {
      const [firstName, ...lastNameParts] = newDoctorName.trim().split(' ');
      const lastName = lastNameParts.join(' ') || 'NA';

      const newDoctor = await createDoctor({
        firstName: firstName,
        lastName: lastName,
        specialty: 'General',
      });

      const fullName = `${newDoctor.firstName} ${newDoctor.lastName}`;
      const newDoctorOption = { 
        value: fullName, 
        label: `Dr. ${fullName}` 
      };
      
      setDoctorsList((prev) => [...prev, newDoctorOption]);
      handleChange('referralDoctor', fullName);
      setNewDoctorName('');
      setShowAddDoctorModal(false);
    } catch (err: any) {
      console.error('Failed to add doctor:', err);
      alert('Failed to add doctor. Please try again.');
    } finally {
      setAddingDoctor(false);
    }
  };

  const testGroups = [
    {
      id: 'hematology',
      title: 'CBC (Complete Blood Count)',
      icon: Droplets,
      tests: [
        { id: 'hemoglobin', name: 'Hemoglobin (Hb)', price: 150 },
        { id: 'rbc', name: 'Total RBC Count', price: 120 },
        { id: 'wbc', name: 'Total WBC Count', price: 120 },
        { id: 'platelet-count', name: 'Platelet Count', price: 100 },
        { id: 'hematocrit', name: 'Hematocrit (PCV)', price: 120 },
        { id: 'mcv', name: 'MCV', price: 100 },
        { id: 'mch', name: 'MCH', price: 100 },
        { id: 'mchc', name: 'MCHC', price: 100 },
        { id: 'esr', name: 'ESR', price: 120 },
        { id: 'reticulocyte', name: 'Reticulocyte Count', price: 180 },
        { id: 'peripheral-smear', name: 'Peripheral Smear', price: 200 },
        { id: 'bleeding-time', name: 'Bleeding Time (BT)', price: 150 },
        { id: 'clotting-time', name: 'Clotting Time (CT)', price: 150 },
      ],
    },
    {
      id: 'blood-sugar',
      title: 'Biochemistry',
      icon: Activity,
      tests: [
        { id: 'fbs', name: 'Blood Glucose Fasting', price: 150 },
        { id: 'ppbs', name: 'Blood Glucose PP', price: 150 },
        { id: 'rbs', name: 'Random Blood Sugar', price: 100 },
        { id: 'hba1c', name: 'HbA1c', price: 300 },
        { id: 'blood-urea', name: 'Blood Urea', price: 150 },
        { id: 'serum-creatinine', name: 'Serum Creatinine', price: 200 },
        { id: 'uric-acid', name: 'Uric Acid', price: 150 },
        { id: 'calcium', name: 'Calcium', price: 200 },
        { id: 'phosphorus', name: 'Phosphorus', price: 200 },
        { id: 'magnesium', name: 'Magnesium', price: 220 },
        { id: 'serum-electrolytes', name: 'Serum Electrolytes', price: 250 },
        { id: 'amylase', name: 'Amylase', price: 300 },
        { id: 'lipase', name: 'Lipase', price: 300 },
      ],
    },
    {
      id: 'electrolytes',
      title: 'Electrolyte Panel',
      icon: Droplets,
      tests: [
        { id: 'sodium', name: 'Sodium', price: 180 },
        { id: 'potassium', name: 'Potassium', price: 180 },
        { id: 'chloride', name: 'Chloride', price: 180 },
        { id: 'bicarbonate', name: 'Bicarbonate', price: 180 },
        { id: 'ionized-calcium', name: 'Ionized Calcium', price: 250 },
      ],
    },
    {
      id: 'serum-proteins',
      title: 'Serum Proteins',
      icon: BadgeCheck,
      tests: [
        { id: 'total-protein', name: 'Total Protein', price: 180 },
        { id: 'albumin', name: 'Albumin', price: 180 },
        { id: 'globulin', name: 'Globulin', price: 180 },
        { id: 'ag-ratio', name: 'A/G Ratio', price: 180 },
      ],
    },
    {
      id: 'lft',
      title: 'LFT (Liver Function Test)',
      icon: FlaskConical,
      tests: [
        { id: 'bilirubin-total', name: 'Total Bilirubin', price: 150 },
        { id: 'bilirubin-direct', name: 'Direct Bilirubin', price: 150 },
        { id: 'bilirubin-indirect', name: 'Indirect Bilirubin', price: 150 },
        { id: 'sgot', name: 'SGOT (AST)', price: 200 },
        { id: 'sgpt', name: 'SGPT (ALT)', price: 200 },
        { id: 'alp', name: 'Alkaline Phosphatase (ALP)', price: 200 },
        { id: 'ggt', name: 'GGT', price: 220 },
        { id: 'total-protein', name: 'Total Protein', price: 180 },
        { id: 'albumin', name: 'Albumin', price: 180 },
        { id: 'globulin', name: 'Globulin', price: 180 },
        { id: 'ag-ratio', name: 'A/G Ratio', price: 180 },
      ],
    },
    {
      id: 'kft',
      title: 'RFT / KFT',
      icon: Microscope,
      tests: [
        { id: 'blood-urea', name: 'Blood Urea', price: 150 },
        { id: 'serum-creatinine', name: 'Serum Creatinine', price: 200 },
        { id: 'uric-acid', name: 'Uric Acid', price: 150 },
        { id: 'bun', name: 'BUN', price: 150 },
        { id: 'egfr', name: 'eGFR', price: 200 },
        { id: 'sodium', name: 'Sodium', price: 180 },
        { id: 'potassium', name: 'Potassium', price: 180 },
        { id: 'chloride', name: 'Chloride', price: 180 },
      ],
    },
    {
      id: 'lipid-profile',
      title: 'Lipid Profile',
      icon: HeartPulse,
      tests: [
        { id: 'cholesterol', name: 'Total Cholesterol', price: 200 },
        { id: 'hdl', name: 'HDL Cholesterol', price: 200 },
        { id: 'ldl', name: 'LDL Cholesterol', price: 200 },
        { id: 'vldl', name: 'VLDL Cholesterol', price: 200 },
        { id: 'triglycerides', name: 'Triglycerides', price: 150 },
        { id: 'non-hdl', name: 'Non-HDL Cholesterol', price: 200 },
      ],
    },
    {
      id: 'thyroid-profile',
      title: 'Thyroid Profile',
      icon: ShieldCheck,
      tests: [
        { id: 't3', name: 'T3', price: 300 },
        { id: 't4', name: 'T4', price: 300 },
        { id: 'tsh', name: 'TSH', price: 300 },
        { id: 'free-t3', name: 'Free T3', price: 350 },
        { id: 'free-t4', name: 'Free T4', price: 350 },
      ],
    },
    {
      id: 'iron-profile',
      title: 'Iron Profile',
      icon: BadgeCheck,
      tests: [
        { id: 'serum-iron', name: 'Serum Iron', price: 300 },
        { id: 'tibc', name: 'TIBC', price: 300 },
        { id: 'uibc', name: 'UIBC', price: 300 },
        { id: 'transferrin', name: '% Transferrin Saturation', price: 300 },
        { id: 'ferritin', name: 'Serum Ferritin', price: 400 },
      ],
    },
    {
      id: 'diabetes-profile',
      title: 'Diabetes Profile',
      icon: Activity,
      tests: [
        { id: 'fbs', name: 'Fasting Blood Sugar', price: 150 },
        { id: 'ppbs', name: 'Post Prandial Blood Sugar', price: 150 },
        { id: 'hba1c', name: 'HbA1c', price: 300 },
        { id: 'insulin', name: 'Insulin', price: 400 },
      ],
    },
    {
      id: 'vitamins',
      title: 'Vitamins & Minerals',
      icon: Pill,
      tests: [
        { id: 'vitd', name: 'Vitamin D (25 OH)', price: 500 },
        { id: 'vitb12', name: 'Vitamin B12', price: 400 },
        { id: 'folate', name: 'Folate (Vitamin B9)', price: 400 },
        { id: 'calcium', name: 'Calcium', price: 200 },
        { id: 'phosphorus', name: 'Phosphorus', price: 200 },
      ],
    },
    {
      id: 'semen-analysis',
      title: 'Semen Analysis',
      icon: TestTube2,
      tests: [
        { id: 'semen-volume', name: 'Semen Volume', price: 300 },
        { id: 'sperm-count', name: 'Sperm Count', price: 350 },
        { id: 'sperm-motility', name: 'Sperm Motility', price: 350 },
        { id: 'sperm-morphology', name: 'Sperm Morphology', price: 400 },
        { id: 'semen-ph', name: 'Semen pH', price: 200 },
      ],
    },
    {
      id: 'csf-analysis',
      title: 'CSF Analysis',
      icon: Microscope,
      tests: [
        { id: 'csf-protein', name: 'CSF Protein', price: 350 },
        { id: 'csf-glucose', name: 'CSF Glucose', price: 350 },
        { id: 'csf-cell-count', name: 'CSF Cell Count', price: 350 },
        { id: 'csf-chloride', name: 'CSF Chloride', price: 350 },
      ],
    },
    {
      id: 'urine-analysis',
      title: 'Urine Analysis',
      icon: TestTube2,
      tests: [
        { id: 'urine-routine', name: 'Urine Routine', price: 200 },
        { id: 'urine-microscopy', name: 'Urine Microscopy', price: 250 },
        { id: 'urine-sugar', name: 'Urine Sugar', price: 150 },
        { id: 'urine-protein', name: 'Urine Protein', price: 150 },
        { id: 'urine-ketone', name: 'Urine Ketone', price: 150 },
        { id: 'urine-culture', name: 'Urine Culture', price: 400 },
      ],
    },
    {
      id: 'stool-analysis',
      title: 'Stool Analysis',
      icon: TestTube2,
      tests: [
        { id: 'stool-routine', name: 'Stool Routine', price: 250 },
        { id: 'stool-occult-blood', name: 'Stool Occult Blood', price: 200 },
        { id: 'stool-culture', name: 'Stool Culture', price: 500 },
        { id: 'stool-ova-cyst', name: 'Stool Ova & Cyst', price: 300 },
      ],
    },
    {
      id: 'infection-immunology',
      title: 'Serology & Immunology',
      icon: ShieldCheck,
      tests: [
        { id: 'widal', name: 'Widal Test', price: 350 },
        { id: 'crp', name: 'CRP', price: 300 },
        { id: 'aso', name: 'ASO Titre', price: 400 },
        { id: 'ra-factor', name: 'Rheumatoid Factor (RF)', price: 400 },
        { id: 'vdrl', name: 'VDRL', price: 400 },
        { id: 'ana', name: 'ANA', price: 700 },
        { id: 'anti-dsdna', name: 'Anti-dsDNA', price: 800 },
        { id: 'anti-ccp', name: 'Anti-CCP', price: 600 },
        { id: 'c3', name: 'C3', price: 450 },
        { id: 'c4', name: 'C4', price: 450 },
      ],
    },
    {
      id: 'hormone-profile',
      title: 'Hormone Profile',
      icon: ShieldCheck,
      tests: [
        { id: 'vitd', name: 'Vitamin D', price: 500 },
        { id: 'vitb12', name: 'Vitamin B12', price: 400 },
        { id: 'insulin', name: 'Insulin', price: 400 },
        { id: 'cortisol', name: 'Cortisol', price: 500 },
        { id: 'testosterone', name: 'Testosterone', price: 600 },
        { id: 'progesterone', name: 'Progesterone', price: 600 },
        { id: 'estrogen', name: 'Estrogen', price: 600 },
        { id: 'fsh', name: 'FSH', price: 550 },
        { id: 'lh', name: 'LH', price: 550 },
        { id: 'prolactin', name: 'Prolactin', price: 500 },
      ],
    },
    {
      id: 'cardiac-profile',
      title: 'Cardiac Markers',
      icon: HeartPulse,
      tests: [
        { id: 'troponin-i', name: 'Troponin-I', price: 600 },
        { id: 'troponin-t', name: 'Troponin-T', price: 600 },
        { id: 'ck-mb', name: 'CK-MB', price: 400 },
        { id: 'bnp', name: 'BNP', price: 800 },
        { id: 'ldh', name: 'LDH', price: 300 },
      ],
    },
    {
      id: 'coagulation-profile',
      title: 'Coagulation Profile',
      icon: BadgeCheck,
      tests: [
        { id: 'pt', name: 'PT', price: 300 },
        { id: 'inr', name: 'INR', price: 300 },
        { id: 'aptt', name: 'APTT', price: 300 },
        { id: 'd-dimer', name: 'D-Dimer', price: 700 },
        { id: 'fibrinogen', name: 'Fibrinogen', price: 400 },
      ],
    },
    {
      id: 'infectious-diseases',
      title: 'Infectious Disease',
      icon: TestTube2,
      tests: [
        { id: 'dengue-ns1', name: 'Dengue NS1', price: 500 },
        { id: 'dengue-igg', name: 'Dengue IgG', price: 600 },
        { id: 'dengue-igm', name: 'Dengue IgM', price: 600 },
        { id: 'malaria', name: 'Malaria Parasite', price: 300 },
        { id: 'hiv', name: 'HIV 1 & 2', price: 800 },
        { id: 'hbsag', name: 'HBsAg', price: 600 },
        { id: 'hcv', name: 'HCV', price: 600 },
        { id: 'typhoid-igm', name: 'Typhoid IgM', price: 450 },
        { id: 'covid-antigen', name: 'COVID-19 Antigen', price: 650 },
        { id: 'covid-antibody', name: 'COVID-19 Antibody', price: 650 },
      ],
    },
    {
      id: 'tumor-markers',
      title: 'Tumor Markers',
      icon: BadgeCheck,
      tests: [
        { id: 'psa', name: 'PSA', price: 700 },
        { id: 'cea', name: 'CEA', price: 800 },
        { id: 'ca-125', name: 'CA 125', price: 800 },
        { id: 'ca-19-9', name: 'CA 19-9', price: 800 },
        { id: 'afp', name: 'AFP', price: 800 },
        { id: 'beta-hcg', name: 'Beta HCG', price: 800 },
      ],
    },
    {
      id: 'microbiology',
      title: 'Microbiology',
      icon: Microscope,
      tests: [
        { id: 'blood-culture', name: 'Blood Culture', price: 700 },
        { id: 'urine-culture', name: 'Urine Culture', price: 400 },
        { id: 'stool-culture', name: 'Stool Culture', price: 500 },
        { id: 'sputum-culture', name: 'Sputum Culture', price: 600 },
        { id: 'throat-swab-culture', name: 'Throat Swab Culture', price: 600 },
      ],
    },
    {
      id: 'health-packages',
      title: 'Health Packages',
      icon: ShieldCheck,
      tests: [
        { id: 'cbc-profile', name: 'CBC Profile', price: 650 },
        { id: 'lft-profile', name: 'LFT Profile', price: 850 },
        { id: 'rft-profile', name: 'RFT Profile', price: 850 },
        { id: 'lipid-profile-package', name: 'Lipid Profile', price: 750 },
        { id: 'thyroid-profile-package', name: 'Thyroid Profile', price: 900 },
        { id: 'diabetic-profile', name: 'Diabetic Profile', price: 800 },
        { id: 'fever-profile', name: 'Fever Profile', price: 950 },
        { id: 'cardiac-profile-package', name: 'Cardiac Profile', price: 1100 },
        { id: 'anemia-profile', name: 'Anemia Profile', price: 900 },
        { id: 'antenatal-profile', name: 'Antenatal Profile', price: 1200 },
        { id: 'executive-health-checkup', name: 'Executive Health Checkup', price: 1800 },
        { id: 'full-body-checkup', name: 'Full Body Checkup', price: 2200 },
      ],
    },
  ];

  const featuredGroupIds = ['hematology', 'lft', 'kft', 'lipid-profile', 'thyroid-profile'];

  const packageDetails: Record<string, { title: string; subtitle: string; accent: string }> = {
    hematology: {
      title: 'CBC',
      subtitle: 'Complete Blood Count',
      accent: 'package-icon--teal',
    },
    lft: {
      title: 'LFT',
      subtitle: 'Liver Function Test',
      accent: 'package-icon--rose',
    },
    kft: {
      title: 'RFT',
      subtitle: 'Renal Function Test',
      accent: 'package-icon--blue',
    },
    'lipid-profile': {
      title: 'Lipid Profile',
      subtitle: 'Cardio Metabolic Panel',
      accent: 'package-icon--amber',
    },
    'thyroid-profile': {
      title: 'TSH',
      subtitle: 'Thyroid Screening',
      accent: 'package-icon--violet',
    },
  };

  const [categoryExpanded, setCategoryExpanded] = useState<Record<string, boolean>>(() =>
    testGroups.reduce((acc, group) => {
      acc[group.id] = false;
      return acc;
    }, {} as Record<string, boolean>)
  );

  const toggleCategory = (categoryId: string) => {
    setCategoryExpanded((prev) => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }));
  };

  const handleTestSearchChange = (value: string) => {
    setTestSearch(value);
    setHasSearched(value.trim().length > 0);
  };

  const handlePriceEdit = (testId: string, currentPrice: number) => {
    setEditingTestId(testId);
    setEditingPrice(String(currentPrice));
  };

  const handlePriceSave = (testId: string) => {
    const newPrice = parseInt(editingPrice, 10);
    if (!isNaN(newPrice) && newPrice > 0) {
      setTestPrices((prev) => ({
        ...prev,
        [testId]: newPrice,
      }));
    }
    setEditingTestId(null);
    setEditingPrice('');
  };

  const handlePriceKeyDown = (testId: string, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handlePriceSave(testId);
    } else if (e.key === 'Escape') {
      setEditingTestId(null);
      setEditingPrice('');
    }
  };

  const getTestPrice = (testId: string, defaultPrice: number): number => {
    return testPrices[testId] ?? defaultPrice;
  };

  const findTestDetails = (testId: string) => {
    for (const group of testGroups) {
      const test = group.tests.find((item) => item.id === testId);
      if (test) {
        return { test, category: group.title };
      }
    }
    return null;
  };

  const calculateTotalPrice = (): number => {
    return selectedTests.reduce((total, testId) => {
      const details = findTestDetails(testId);
      if (details) {
        return total + getTestPrice(testId, details.test.price);
      }
      return total;
    }, 0);
  };

  const getNormalRange = (testId: string) => {
    const ref = getTestReference(testId);
    if (ref.range && ref.range !== '—') {
      return ref.range;
    }

    const fallbackRanges: Record<string, string> = {
      hemoglobin: '13.0–17.0 g/dL',
      rbc: '4.5–5.9 million/µL',
      wbc: '4,000–11,000 /µL',
      'platelet-count': '150,000–450,000 /µL',
      hematocrit: '40–50%',
      mcv: '80–100 fL',
      mch: '27–33 pg',
      mchc: '32–36 g/dL',
      esr: '0–20 mm/hr',
      reticulocyte: '0.5–2.5%',
      'peripheral-smear': 'Normal morphology',
      'bleeding-time': '2–9 min',
      'clotting-time': '5–10 min',
      fbs: '70–100 mg/dL',
      ppbs: '<140 mg/dL',
      rbs: '70–140 mg/dL',
      hba1c: '4.0–5.6%',
      insulin: '2.6–24.9 µIU/mL',
      'bilirubin-total': '0.3–1.2 mg/dL',
      'bilirubin-direct': '0.0–0.3 mg/dL',
      'bilirubin-indirect': '0.2–0.8 mg/dL',
      sgot: '0–40 U/L',
      sgpt: '0–40 U/L',
      alp: '44–147 U/L',
      ggt: '5–60 U/L',
      'blood-urea': '15–40 mg/dL',
      'serum-creatinine': '0.6–1.2 mg/dL',
      'uric-acid': '3.5–7.2 mg/dL',
      bun: '7–20 mg/dL',
      egfr: '>90 mL/min/1.73m²',
      sodium: '135–145 mmol/L',
      potassium: '3.5–5.1 mmol/L',
      chloride: '96–106 mmol/L',
      bicarbonate: '22–26 mmol/L',
      'ionized-calcium': '1.12–1.32 mmol/L',
      'total-protein': '6.3–8.3 g/dL',
      albumin: '3.5–5.2 g/dL',
      globulin: '2.0–3.5 g/dL',
      'ag-ratio': '1.0–2.2',
      cholesterol: '<200 mg/dL',
      hdl: '>40 mg/dL',
      ldl: '<130 mg/dL',
      vldl: '2–30 mg/dL',
      triglycerides: '<150 mg/dL',
      'non-hdl': '<130 mg/dL',
      t3: '80–200 ng/dL',
      t4: '5.0–12.0 µg/dL',
      tsh: '0.40–4.00 µIU/mL',
      'free-t3': '2.0–4.4 pg/mL',
      'free-t4': '0.8–1.8 ng/dL',
      'serum-iron': '60–170 µg/dL',
      tibc: '240–450 µg/dL',
      uibc: '150–375 µg/dL',
      transferrin: '20–50%',
      ferritin: '15–200 ng/mL',
      vitd: '20–50 ng/mL',
      vitb12: '200–900 pg/mL',
      folate: '3–20 ng/mL',
      calcium: '8.5–10.5 mg/dL',
      phosphorus: '2.5–4.5 mg/dL',
      magnesium: '1.7–2.2 mg/dL',
      'serum-electrolytes': 'Normal',
      amylase: '30–110 U/L',
      lipase: '13–60 U/L',
      crp: '<3 mg/L',
      aso: '<200 IU/mL',
      'ra-factor': '<14 IU/mL',
      widal: 'Negative',
      malaria: 'Negative',
      'dengue-ns1': 'Negative',
      'dengue-igg': 'Negative',
      'dengue-igm': 'Negative',
      hiv: 'Non-reactive',
      hbsag: 'Non-reactive',
      hcv: 'Non-reactive',
      'typhoid-igm': 'Negative',
      'covid-antigen': 'Negative',
      'covid-antibody': 'Negative',
      'urine-routine': 'Normal',
      'urine-microscopy': 'Normal',
      'urine-culture': 'No growth',
      'urine-protein': 'Negative',
      'urine-sugar': 'Negative',
      'urine-ketone': 'Negative',
      microalbumin: '<30 mg/L',
      'stool-routine': 'Normal',
      'stool-culture': 'No growth',
      'stool-occult-blood': 'Negative',
      'stool-ova-cyst': 'Absent',
      'stool-fat': 'Normal',
      testosterone: '2.5–10.7 ng/mL',
      estrogen: '12.5–166 pg/mL',
      progesterone: '0.1–0.8 ng/mL',
      prolactin: '2.8–29.2 ng/mL',
      cortisol: '5–25 µg/dL',
      fsh: '3.5–12.5 mIU/mL',
      lh: '2.4–12.6 mIU/mL',
      'ck-mb': '0–24 U/L',
      ldh: '140–280 U/L',
      'troponin-i': '0–0.04 ng/mL',
      'troponin-t': '0–0.01 ng/mL',
      'd-dimer': '<500 ng/mL',
      bnp: '<100 pg/mL',
      psa: '0–4 ng/mL',
      'ca-125': '<35 U/mL',
      cea: '<3 ng/mL',
      'ca-19-9': '<37 U/mL',
      afp: '0–10 ng/mL',
      'beta-hcg': '<5 mIU/mL',
      pt: '11–13.5 sec',
      inr: '0.9–1.1',
      aptt: '25–35 sec',
      fibrinogen: '200–400 mg/dL',
      'total-ige': '2–300 IU/mL',
      'allergy-panel': 'Negative',
      'food-allergy': 'Negative',
      'pollen-allergy': 'Negative',
      'dust-allergy': 'Negative',
      vdrl: 'Non-reactive',
      torch: 'Negative',
      rubella: 'Negative',
      cmv: 'Negative',
      toxoplasma: 'Negative',
      ana: 'Negative',
      'anti-dsdna': 'Negative',
      'anti-ccp': 'Negative',
      rf: '<20 IU/mL',
      'hla-b27': 'Negative',
      'direct-coombs': 'Negative',
      'pregnancy-test': 'Negative',
      'blood-grouping': 'A/B/O/Rh typing',
      'cross-match': 'Compatible',
      'sputum-afb': 'Negative',
      covid: 'Negative',
      'semen-volume': '1.5–5.0 mL',
      'sperm-count': '15–200 million/mL',
      'sperm-motility': '40–80%',
      'sperm-morphology': '4–14% normal',
      'semen-ph': '7.2–8.0',
      'csf-protein': '15–45 mg/dL',
      'csf-glucose': '45–80 mg/dL',
      'csf-cell-count': '0–5 cells/µL',
      'csf-chloride': '118–132 mmol/L',
      'blood-culture': 'No growth',
      'sputum-culture': 'No growth',
      'throat-swab-culture': 'No growth',
      'cbc-profile': 'As per CBC panel',
      'lft-profile': 'As per LFT panel',
      'rft-profile': 'As per RFT panel',
      'lipid-profile-package': 'As per lipid panel',
      'thyroid-profile-package': 'As per thyroid panel',
      'diabetic-profile': 'As per diabetic panel',
      'fever-profile': 'As per fever panel',
      'cardiac-profile-package': 'As per cardiac panel',
      'anemia-profile': 'As per anemia panel',
      'antenatal-profile': 'As per antenatal panel',
      'executive-health-checkup': 'As per complete panel',
      'full-body-checkup': 'As per complete panel',
    };

    return fallbackRanges[testId] || 'Reference range';
  };

  const filteredTestGroups = testGroups
    .filter((group) => testFilter === 'all' || group.id === testFilter)
    .map((group) => ({
      ...group,
      tests: group.tests.filter((test) =>
        test.name.toLowerCase().includes(testSearch.trim().toLowerCase())
      ),
    }))
    .filter((group) => group.tests.length > 0);

  const featuredTestGroups = filteredTestGroups.filter((group) => featuredGroupIds.includes(group.id));
  const visibleTestGroups = featuredTestGroups.length > 0 ? featuredTestGroups : filteredTestGroups;

  useEffect(() => {
    if (!showSuccessModal) {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      return;
    }

    const lockScroll = () => {
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    requestAnimationFrame(lockScroll);

    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [showSuccessModal]);

  useEffect(() => {
    if (!editPatientId) return;

    setLoadingPatient(true);
    setServerError(null);
    getPatient(editPatientId)
      .then((patient) => {
        let ageYears = '';
        let ageMonths = '';
        if (patient.dateOfBirth) {
          const today = new Date();
          const birthDate = new Date(patient.dateOfBirth);
          const years = today.getFullYear() - birthDate.getFullYear();
          const monthDiff = today.getMonth() - birthDate.getMonth();
          ageYears = String(Math.max(0, years));
          ageMonths = String(Math.max(0, monthDiff >= 0 ? monthDiff : monthDiff + 12));
        }

        setForm({
          patientId: patient.patientIdentifier ?? patient.id,
          fullName: [patient.firstName, patient.lastName].filter(Boolean).join(' '),
          guardianName: patient.emergencyContact ?? patient.fatherName ?? '',
          ageYears: ageYears,
          ageMonths: ageMonths,
          gender: patient.gender ?? 'Male',
          mobile: patient.phone ?? '',
          email: patient.email ?? '',
          bloodGroup: patient.bloodGroup ?? 'N/A',
          address: patient.address ?? '',
          referralDoctor: 'Self',
        });
      })
      .catch((err: any) => {
        setServerError(err?.message || 'Unable to load patient details for editing.');
      })
      .finally(() => {
        setLoadingPatient(false);
      });
  }, [editPatientId]);

  // Load doctors from API
  useEffect(() => {
    setLoadingDoctors(true);
    getDoctors()
      .then((doctors) => {
        const doctorOptions = doctors.map((doctor) => ({
          value: `${doctor.firstName} ${doctor.lastName}`,
          label: `Dr. ${doctor.firstName} ${doctor.lastName}`,
        }));
        setDoctorsList([{ value: 'Self', label: 'Self' }, ...doctorOptions]);
      })
      .catch((err) => {
        console.error('Failed to load doctors:', err);
      })
      .finally(() => {
        setLoadingDoctors(false);
      });
  }, []);


  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: false }));
    }
  };

  const handleToggleTest = (testId: string) => {
    setSelectedTests((prev) =>
      prev.includes(testId)
        ? prev.filter((item) => item !== testId)
        : [...prev, testId]
    );
  };

  const fieldRefs: Record<string, React.RefObject<HTMLElement>> = {
    fullName: fullNameRef,
    guardianName: guardianNameRef,
    ageYears: ageRef,
    gender: genderRef,
    mobile: mobileRef,
    address: addressRef,
  };

  const getFieldError = (field: string): string => {
    if (field === 'ageYears') {
      const ageYears = form.ageYears.trim();
      if (!ageYears) {
        return 'Age (Years) is required';
      }
      if (isNaN(Number(ageYears))) {
        return 'Years must be a number';
      }
    }
    if (field === 'ageMonths') {
      const ageMonths = form.ageMonths.trim();
      if (ageMonths && isNaN(Number(ageMonths))) {
        return 'Months must be a number';
      }
    }
    return 'This field is required';
  };

  const validateFields = () => {
    const requiredFields = ['fullName', 'guardianName', 'ageYears', 'gender', 'mobile', 'address'];
    const newErrors: Record<string, boolean> = {};

    requiredFields.forEach((field) => {
      const value = (form as Record<string, string>)[field];
      newErrors[field] = !value.trim();
    });

    // Validate age years is numeric
    const ageYearsValue = form.ageYears.trim();
    if (ageYearsValue && isNaN(Number(ageYearsValue))) {
      newErrors.ageYears = true;
    }

    // Validate age months is numeric (if provided)
    const ageMonthsValue = form.ageMonths.trim();
    if (ageMonthsValue && isNaN(Number(ageMonthsValue))) {
      newErrors.ageMonths = true;
    }

    setErrors(newErrors);

    const firstError = requiredFields.find((field) => newErrors[field]);
    if (firstError) {
      const ref = fieldRefs[firstError];
      if (ref?.current) {
        ref.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        ref.current.focus();
      }
      return false;
    }

    return true;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validateFields()) {
      return;
    }

    setSaving(true);
    setServerError(null);

    const trimmedName = form.fullName.trim();
    const nameParts = trimmedName.split(/\s+/).filter(Boolean);
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || firstName;

    const computedDate = new Date();
    if (form.ageYears) {
      computedDate.setFullYear(computedDate.getFullYear() - Number(form.ageYears));
    }
    if (form.ageMonths) {
      computedDate.setMonth(computedDate.getMonth() - Number(form.ageMonths));
    }

    const selectedTestPayload = selectedTests
      .map((testId) => {
        const details = findTestDetails(testId);
        if (!details) {
          return null;
        }

        const { test, category } = details;
        const price = getTestPrice(testId, test.price);

        return {
          id: test.id,
          name: test.name,
          code: test.id,
          category,
          sample: 'Sample',
          price,
        };
      })
      .filter(Boolean) as Array<{
        id: string;
        name: string;
        code: string;
        category: string;
        sample: string;
        price: number;
      }>;

    const priceOverrides = selectedTests.reduce<Record<string, number>>((acc, testId) => {
      const details = findTestDetails(testId);
      if (details) {
        acc[testId] = getTestPrice(testId, details.test.price);
      }
      return acc;
    }, {});

    const payload = {
      ...form,
      firstName,
      lastName,
      patientIdentifier: form.patientId,
      fullName: trimmedName,
      emergencyContact: form.guardianName,
      phone: form.mobile,
      mobile: form.mobile,
      age: form.ageYears ? Number(form.ageYears) : undefined,
      dateOfBirth: computedDate.toISOString(),
      tests: selectedTestPayload,
      priceOverrides,
    };

    const action = editPatientId ? updatePatient(editPatientId, payload) : createPatient(payload);

    action
      .then((res) => {
        setPatientSaved(true);
        setShowSuccessModal(true);
        setCreatedId(res.patientIdentifier ?? res.id);
        const identifier = res.patientIdentifier ?? res.id;
        if (identifier) {
          setForm((prev) => ({ ...prev, patientId: identifier }));
          // Don't auto-navigate - let user click "Generate Bill" or "View Patient" instead
        }
      })
      .catch((err: any) => {
        setServerError(err?.message || 'Failed to save patient');
      })
      .finally(() => setSaving(false));
  };

  if (loadingPatient) {
    return (
      <div className="new-patient-shell">
        <section className="card-panel dashboard-header-card">
          <div className="text-center text-slate-700">Loading patient details...</div>
        </section>
      </div>
    );
  }

  return (
    <div className="new-patient-shell">
      <section className="card-panel dashboard-header-card">
        <div className="dashboard-header__top">
          <div>
            <p className="dashboard-header__label">{editPatientId ? 'Edit Record' : 'Patient Registration'}</p>
            <h1 className="dashboard-header__title page-title">{editPatientId ? 'Edit Patient Details' : 'New Patient'}</h1>
            <p className="page-description mt-3 text-sm text-slate-600">
              {editPatientId
                ? 'Update patient details, select or remove tests, and save the revised invoice.'
                : "Capture the patient's demographic and contact details before creating the record."}
            </p>
          </div>
          <div className="dashboard-header__right">
            <button
              className="patients-page-button"
              type="button"
              onClick={() => navigate(editPatientId ? `/patients/${encodeURIComponent(editPatientId)}` : '/patients')}
            >
              Cancel
            </button>
          </div>
        </div>

        <form className="new-patient-form" onSubmit={handleSubmit}>
          <section className="section-card">
            <div className="section-header">
              <div className="section-number">1</div>
              <div className="section-title">Patient Information</div>
            </div>

            <div className="form-grid patient-info-grid">
              <div className="form-group">
                <label className="form-label required">Patient Name</label>
                <input
                  ref={fullNameRef}
                  className={`form-control ${errors.fullName ? 'invalid' : ''}`}
                  placeholder="Enter patient name"
                  value={form.fullName}
                  onChange={(e) => handleChange('fullName', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label required">Guardian Name</label>
                <input
                  ref={guardianNameRef}
                  className={`form-control ${errors.guardianName ? 'invalid' : ''}`}
                  placeholder="Enter guardian name"
                  value={form.guardianName}
                  onChange={(e) => handleChange('guardianName', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label required">Mobile Number</label>
                <div className={`phone-field ${errors.mobile ? 'invalid' : ''}`}>
                  <span className="phone-prefix">+91</span>
                  <input
                    ref={mobileRef}
                    className="form-control phone-input"
                    placeholder="Enter mobile number"
                    value={form.mobile}
                    onChange={(e) => handleChange('mobile', e.target.value)}
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  ref={emailRef}
                  className="form-control"
                  placeholder="Enter email address"
                  type="email"
                  value={form.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label required">Age</label>
                <div className="age-inputs-container">
                  <div className="age-input-group">
                    <input
                      ref={ageRef}
                      className={`form-control ${errors.ageYears ? 'invalid' : ''}`}
                      placeholder="0"
                      type="number"
                      min="0"
                      max="150"
                      value={form.ageYears}
                      onChange={(e) => handleChange('ageYears', e.target.value)}
                    />
                    <span className="age-unit">Years</span>
                  </div>
                  <div className="age-input-group">
                    <input
                      className={`form-control ${errors.ageMonths ? 'invalid' : ''}`}
                      placeholder="0"
                      type="number"
                      min="0"
                      max="11"
                      value={form.ageMonths}
                      onChange={(e) => handleChange('ageMonths', e.target.value)}
                    />
                    <span className="age-unit">Months</span>
                  </div>
                </div>
                {(errors.ageYears || errors.ageMonths) && <div className="field-error">{errors.ageYears ? getFieldError('ageYears') : getFieldError('ageMonths')}</div>}
              </div>
              <div className="form-group">
                <label className="form-label required">Gender</label>
                <div className="gender-group" ref={genderRef}>
                  {['Male', 'Female', 'Other'].map((option) => (
                    <label className={`radio-option ${form.gender === option ? 'selected' : ''}`} key={option}>
                      <input
                        type="radio"
                        name="gender"
                        value={option}
                        checked={form.gender === option}
                        onChange={(e) => handleChange('gender', e.target.value)}
                      />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Blood Group</label>
                <BloodGroupSelect
                  value={form.bloodGroup}
                  onChange={(value) => handleChange('bloodGroup', String(value))}
                  size="md"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Referral Doctor</label>
                <DoctorSelect
                  options={doctorOptions}
                  value={form.referralDoctor}
                  onChange={handleDoctorChange}
                  size="md"
                />
              </div>
              <div className="form-group form-group--full">
                <label className="form-label required">Address</label>
                <textarea
                  ref={addressRef}
                  className={`form-control textarea ${errors.address ? 'invalid' : ''}`}
                  placeholder="Enter complete address"
                  value={form.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                />
              </div>
            </div>
          </section>

          <section className="section-card">
            <div className="test-container">
              <div className="select-tests-header">
                <div>
                  <p className="select-tests-kicker">Lab Packages</p>
                  <h2>Select Tests</h2>
                  <p className="select-tests-subtitle">Choose the tests you want to include</p>
                </div>

                <div className="select-tests-actions">
                  <div className="selected-count-pill">
                    <span>{selectedTests.length}</span>
                    Selected
                  </div>
                </div>
              </div>

              <div className="select-tests-toolbar">
                <div className="select-tests-search">
                  <Search size={18} color="#94a3b8" />
                  <input
                    type="text"
                    placeholder="Search tests or groups..."
                    value={testSearch}
                    onChange={(e) => handleTestSearchChange(e.target.value)}
                  />
                </div>
                <div className="select-tests-dropdown-wrap">
                  <SlidersHorizontal size={16} color="#64748b" style={{ flexShrink: 0 }} />
                  <SingleSelect
                    options={[
                      { value: 'all', label: 'All Categories' },
                      ...testGroups.map((group) => ({ value: group.id, label: group.title })),
                    ]}
                    value={testFilter}
                    onChange={(val) => setTestFilter(String(val))}
                    isClearable={false}
                    isSearchable={false}
                    size="sm"
                    className="transparent-select"
                  />
                </div>
                <div className="select-tests-dropdown-wrap">
                  <SingleSelect
                    options={[
                      { value: 'recommended', label: 'Recommended' },
                      { value: 'popular', label: 'Popular' },
                      { value: 'affordable', label: 'Affordable' },
                    ]}
                    value={testSort}
                    onChange={(val) => setTestSort(String(val))}
                    isClearable={false}
                    isSearchable={false}
                    size="sm"
                    className="transparent-select"
                  />
                </div>
              </div>

              {visibleTestGroups.map((group) => {
                const selectedGroupTests = group.tests.filter((test) => selectedTests.includes(test.id));
                const groupPrice = group.tests.reduce(
                  (total, test) => total + getTestPrice(test.id, test.price),
                  0
                );
                const allGroupSelected = group.tests.length > 0 && group.tests.every((test) => selectedTests.includes(test.id));
                const expanded = hasSearched
                  ? true
                  : (categoryExpanded[group.id] ?? false);
                const details = packageDetails[group.id];
                const iconColorClass = details?.accent || 'package-icon--blue';

                return (
                  <div className={`test-card ${expanded ? 'active' : ''}`} key={group.id}>
                    <div className="card-top" onClick={() => toggleCategory(group.id)} style={{ cursor: 'pointer' }}>
                      <div className="card-left">
                        <input
                          type="checkbox"
                          checked={allGroupSelected}
                          onClick={(e) => e.stopPropagation()}
                          onChange={() =>
                            setSelectedTests((prev) => {
                              const groupIds = group.tests.map((test) => test.id);
                              return allGroupSelected
                                ? prev.filter((id) => !groupIds.includes(id))
                                : [...new Set([...prev, ...groupIds])];
                            })
                          }
                        />
                        <div className={`package-icon ${iconColorClass}`}>
                          {group.id === 'hematology' ? (
                            <Droplets size={22} />
                          ) : group.id === 'lft' ? (
                            <FlaskConical size={22} />
                          ) : group.id === 'kft' ? (
                            <Microscope size={22} />
                          ) : group.id === 'lipid-profile' ? (
                            <HeartPulse size={22} />
                          ) : (
                            <ShieldCheck size={22} />
                          )}
                        </div>
                        <div className="card-meta">
                          <h3>{details?.title || group.title}</h3>
                          <p>{details?.subtitle || 'Diagnostic panel'}</p>
                        </div>
                      </div>

                      <div className="card-right">
                        {editingTestId === (group.tests[0]?.id || '') ? (
                          <div className="price-edit-row" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="number"
                              className="price-input"
                              value={editingPrice}
                              onChange={(e) => setEditingPrice(e.target.value)}
                              onKeyDown={(e) => handlePriceKeyDown(group.tests[0]?.id || '', e)}
                              autoFocus
                            />
                            <button
                              type="button"
                              className="price-action-btn price-action-btn--confirm"
                              onClick={() => handlePriceSave(group.tests[0]?.id || '')}
                            >
                              <Check size={16} />
                            </button>
                            <button
                              type="button"
                              className="price-action-btn price-action-btn--cancel"
                              onClick={() => {
                                setEditingTestId(null);
                                setEditingPrice('');
                              }}
                            >
                              <X size={16} />
                            </button>
                          </div>
                        ) : (
                          <div className="price-chip" onClick={(e) => e.stopPropagation()}>
                            <span>₹{groupPrice.toLocaleString('en-IN')}</span>
                            <button
                              className="price-edit-btn"
                              type="button"
                              onClick={() => handlePriceEdit(group.tests[0]?.id || '', getTestPrice(group.tests[0]?.id || '', group.tests[0]?.price || 0))}
                            >
                              <Edit3 size={16} />
                            </button>
                          </div>
                        )}
                        <button
                          type="button"
                          className={`package-toggle ${expanded ? 'active' : ''}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleCategory(group.id);
                          }}
                          aria-label="Toggle package details"
                        />
                      </div>
                    </div>

                    <AnimatePresence initial={false}>
                      {expanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ type: 'spring', stiffness: 220, damping: 22 }}
                          style={{ overflow: 'hidden' }}
                        >
                          <div className="expanded-panel">
                            <div className="expanded-table">
                              <div className="expanded-table-header">
                                <span></span>
                                <span>Test Name</span>
                                <span>Normal Range</span>
                              </div>
                              {group.tests.map((test) => (
                                <div
                                  className="expanded-table-row"
                                  key={test.id}
                                  onClick={() => handleToggleTest(test.id)}
                                >
                                  <label className="table-checkbox-label" onClick={(e) => e.stopPropagation()}>
                                    <input
                                      type="checkbox"
                                      checked={selectedTests.includes(test.id)}
                                      onChange={() => handleToggleTest(test.id)}
                                    />
                                  </label>
                                  <span className="table-test-name">{test.name}</span>
                                  <span className="table-range">{getNormalRange(test.id)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </section>

          {selectedTests.length > 0 && (
            <section className="test-summary-card">
              <div className="summary-content">
                <div className="summary-label">
                  <span className="summary-text">Total Tests Selected:</span>
                  <span className="summary-count">{selectedTests.length}</span>
                </div>
                <div className="summary-divider"></div>
                <div className="summary-total">
                  <span className="total-label">Total Price</span>
                  <span className="total-amount">₹ {calculateTotalPrice().toLocaleString('en-IN')}</span>
                </div>
              </div>
            </section>
          )}

          <div className="new-patient-actions">
            {!patientSaved ? (
              <>
                <button
                  className="patients-page-button"
                  type="button"
                  onClick={() => navigate(editPatientId ? `/patients/${encodeURIComponent(editPatientId)}` : '/patients')}
                >
                  Cancel
                </button>
                <button className="patients-page-button patients-page-button--primary" type="submit" disabled={saving || loadingPatient}>
                  {saving
                    ? 'Saving...'
                    : editPatientId
                    ? 'Update Patient'
                    : 'Save Patient'}
                </button>
              </>
            ) : (
              <>
                <button
                  className="patients-page-button"
                  type="button"
                  onClick={() => navigate(`/patients/${encodeURIComponent(createdId || form.patientId)}`)}
                >
                  View Patient
                </button>
                <button
                  className="patients-page-button patients-page-button--secondary"
                  type="button"
                  onClick={() => navigate(`/billing?patientId=${createdId || form.patientId}&action=pay`)}
                >
                  Pay Bill
                </button>
                <button
                  className="patients-page-button patients-page-button--primary"
                  type="button"
                  onClick={() => navigate(`/billing?patientId=${createdId || form.patientId}`)}
                >
                  Generate Bill
                </button>
              </>
            )}
            {serverError && <div style={{ color: '#ef4444', marginLeft: '1rem' }}>{serverError}</div>}
          </div>
        </form>

        {showSuccessModal && createPortal(
          <div className="success-modal-backdrop" onClick={() => setShowSuccessModal(false)}>
            <div className="success-modal" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                className="success-modal-close"
                aria-label="Close success modal"
                onClick={() => setShowSuccessModal(false)}
              >
                <X size={18} />
              </button>
              <div className="success-modal-icon-wrap">
                <CheckCircle2 size={56} className="success-modal-icon" />
              </div>
              <h3 className="success-modal-title">
                {editPatientId ? 'Patient Updated Successfully' : 'Patient Saved Successfully'}
              </h3>
              <p className="success-modal-text">
                {editPatientId
                  ? 'The patient details have been updated successfully.'
                  : 'The new patient record has been created successfully.'}
              </p>
              <div className="success-modal-actions">
                <button
                  type="button"
                  className="patients-page-button"
                  onClick={() => setShowSuccessModal(false)}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="patients-page-button patients-page-button--primary"
                  onClick={() => navigate(`/patients/${encodeURIComponent(createdId || form.patientId)}`)}
                >
                  View Patient
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

        {/* Add New Doctor Modal */}
        {showAddDoctorModal && createPortal(
          <div className="modal-backdrop" onClick={() => setShowAddDoctorModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2 className="modal-title">Add New Doctor</h2>
                <button
                  className="modal-close-btn"
                  onClick={() => setShowAddDoctorModal(false)}
                  type="button"
                >
                  ✕
                </button>
              </div>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label required">Doctor Name</label>
                  <input
                    className="form-control"
                    placeholder="Enter doctor's name (e.g., Rajesh Sharma)"
                    value={newDoctorName}
                    onChange={(e) => setNewDoctorName(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        handleAddDoctor();
                      }
                    }}
                    autoFocus
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  className="patients-page-button"
                  type="button"
                  onClick={() => setShowAddDoctorModal(false)}
                >
                  Cancel
                </button>
                <button
                  className="patients-page-button patients-page-button--primary"
                  type="button"
                  onClick={handleAddDoctor}
                  disabled={!newDoctorName.trim() || addingDoctor}
                >
                  {addingDoctor ? 'Adding...' : 'Add Doctor'}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
      </section>
    </div>
  );
}
