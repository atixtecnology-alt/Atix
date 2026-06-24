import fs from 'fs';
import path from 'path';
import { Router } from 'express';
import { prisma } from '../prisma';

const router = Router();
const useDb = Boolean(process.env.DATABASE_URL);
const db = prisma as any;
const dataDirectory = path.resolve(process.cwd(), 'data');
const patientsFilePath = path.join(dataDirectory, 'patients.json');

function ensureDataDirectory() {
  if (!fs.existsSync(dataDirectory)) {
    fs.mkdirSync(dataDirectory, { recursive: true });
  }
}

function loadPatientsFromFile(): InMemoryPatient[] {
  try {
    if (!fs.existsSync(patientsFilePath)) {
      return [...inMemoryPatients];
    }
    const raw = fs.readFileSync(patientsFilePath, 'utf-8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [...inMemoryPatients];
    }
    return parsed;
  } catch {
    return [...inMemoryPatients];
  }
}

function savePatientsToFile(patients: InMemoryPatient[]) {
  try {
    ensureDataDirectory();
    fs.writeFileSync(patientsFilePath, JSON.stringify(patients, null, 2), 'utf-8');
  } catch (error) {
    console.error('Failed to save patient data:', error);
  }
}

type InMemoryTest = {
  id: string;
  resultData?: string;
  labTest: {
    id: string;
    name: string;
    code: string;
    price: number;
  };
};

type InMemoryOrder = {
  id: string;
  orderNumber: string;
  status: string;
  requestedAt: string;
  tests: InMemoryTest[];
};

type InMemoryInvoice = {
  id: string;
  invoiceNumber: string;
  amount: number;
  tax: number;
  totalAmount: number;
  status: string;
  dueDate: string;
  issuedAt: string;
  paidAt?: string;
};

type InMemoryPatient = {
  id: string;
  patientIdentifier: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  bloodGroup?: string;
  photo?: string;
  email?: string;
  phone?: string;
  address?: string;
  emergencyContact?: string;
  medicalHistory?: string;
  referralDoctor?: string;
  createdAt: string;
  updatedAt: string;
  orders?: InMemoryOrder[];
  invoices?: InMemoryInvoice[];
};

let inMemoryPatients: InMemoryPatient[] = [
  {
    id: 'PT-2025-0001',
    patientIdentifier: 'PT-2025-0001',
    firstName: 'Ramesh',
    lastName: 'Kumar',
    dateOfBirth: '1980-01-01T00:00:00.000Z',
    gender: 'Male',
    bloodGroup: 'B+',
    photo: undefined,
    email: 'ramesh.kumar@email.com',
    phone: '+91 98765 43210',
    address: 'New Delhi, India',
    medicalHistory: 'No known allergies',
    createdAt: '2025-05-27T09:20:00.000Z',
    updatedAt: '2025-05-27T09:20:00.000Z',
    orders: [
      {
        id: 'ORD-4001',
        orderNumber: 'ORD-0001',
        status: 'COMPLETED',
        requestedAt: '2025-05-27T08:45:00.000Z',
        tests: [
          {
            id: 'TEST-1001',
            labTest: {
              id: 'LT-01',
              name: 'Complete Blood Count',
              code: 'CBC',
              price: 420,
            },
          },
          {
            id: 'TEST-1002',
            labTest: {
              id: 'LT-02',
              name: 'Liver Function Test',
              code: 'LFT',
              price: 780,
            },
          },
        ],
      },
    ],
    invoices: [
      {
        id: 'INV-2025-0001',
        invoiceNumber: 'INV-0001',
        amount: 1200,
        tax: 120,
        totalAmount: 1320,
        status: 'Paid',
        dueDate: '2025-06-05T00:00:00.000Z',
        issuedAt: '2025-05-27T10:00:00.000Z',
        paidAt: '2025-05-27T12:30:00.000Z',
      },
    ],
  },
  {
    id: 'PT-2025-0002',
    patientIdentifier: 'PT-2025-0002',
    firstName: 'Anita',
    lastName: 'Singh',
    dateOfBirth: '1993-01-01T00:00:00.000Z',
    gender: 'Female',
    bloodGroup: 'O+',
    photo: undefined,
    email: 'anita.singh@email.com',
    phone: '+91 91234 56789',
    address: 'Gurgaon, India',
    medicalHistory: 'Thyroid history',
    createdAt: '2025-05-27T11:15:00.000Z',
    updatedAt: '2025-05-27T11:15:00.000Z',
    orders: [
      {
        id: 'ORD-4002',
        orderNumber: 'ORD-0002',
        status: 'COLLECTED',
        requestedAt: '2025-05-27T10:20:00.000Z',
        tests: [
          {
            id: 'TEST-1003',
            labTest: {
              id: 'LT-03',
              name: 'Thyroid Profile',
              code: 'THY',
              price: 650,
            },
          },
          {
            id: 'TEST-1004',
            labTest: {
              id: 'LT-04',
              name: 'Vitamin D',
              code: 'VD',
              price: 530,
            },
          },
        ],
      },
    ],
    invoices: [
      {
        id: 'INV-2025-0002',
        invoiceNumber: 'INV-0002',
        amount: 1180,
        tax: 118,
        totalAmount: 1298,
        status: 'Due',
        dueDate: '2025-06-06T00:00:00.000Z',
        issuedAt: '2025-05-27T11:35:00.000Z',
      },
    ],
  },
];

if (!useDb) {
  inMemoryPatients = loadPatientsFromFile();
}

// Available tests mapping - matches frontend availableTests
const availableTests = [
  { id: 't1', name: 'Complete Blood Count (CBC)', code: 'CBC', category: 'Hematology', sample: 'EDTA Whole Blood', price: 350 },
  { id: 't2', name: 'ESR (Erythrocyte Sedimentation Rate)', code: 'ESR', category: 'Hematology', sample: 'EDTA Whole Blood', price: 200 },
  { id: 't3', name: 'Peripheral Smear', code: 'PS', category: 'Hematology', sample: 'EDTA Whole Blood', price: 250 },
  { id: 't4', name: 'Coagulation Profile (PT, APTT)', code: 'COAG', category: 'Hematology', sample: 'Citrate Plasma', price: 450 },
  { id: 't5', name: 'Bleeding Time & Clotting Time', code: 'BTCT', category: 'Hematology', sample: 'Capillary Blood', price: 300 },
  { id: 't6', name: 'Reticulocyte Count', code: 'RETIC', category: 'Hematology', sample: 'EDTA Whole Blood', price: 280 },
  { id: 't7', name: 'Hemoglobin A1c (HbA1c)', code: 'HBA1C', category: 'Hematology', sample: 'EDTA Whole Blood', price: 420 },
  { id: 't8', name: 'Sickling Test', code: 'SICK', category: 'Hematology', sample: 'EDTA Whole Blood', price: 320 },
  { id: 't9', name: 'Liver Function Test (LFT)', code: 'LFT', category: 'Biochemistry', sample: 'Serum', price: 650 },
  { id: 't10', name: 'Kidney Function Test (KFT)', code: 'KFT', category: 'Biochemistry', sample: 'Serum', price: 500 },
  { id: 't11', name: 'Lipid Profile', code: 'LIPID', category: 'Biochemistry', sample: 'Serum', price: 550 },
  { id: 't12', name: 'Fasting Blood Sugar', code: 'FBS', category: 'Biochemistry', sample: 'Blood', price: 180 },
  { id: 't13', name: 'Postprandial Blood Sugar', code: 'PPBS', category: 'Biochemistry', sample: 'Blood', price: 220 },
  { id: 't14', name: 'Oral Glucose Tolerance Test (OGTT)', code: 'OGTT', category: 'Biochemistry', sample: 'Blood', price: 450 },
  { id: 't15', name: 'Serum Electrolytes (Na, K, Cl)', code: 'ELEC', category: 'Biochemistry', sample: 'Serum', price: 320 },
  { id: 't16', name: 'Serum Uric Acid', code: 'UA', category: 'Biochemistry', sample: 'Serum', price: 280 },
  { id: 't17', name: 'Serum Amylase', code: 'AMY', category: 'Biochemistry', sample: 'Serum', price: 390 },
  { id: 't18', name: 'Serum Lipase', code: 'LIP', category: 'Biochemistry', sample: 'Serum', price: 420 },
  { id: 't19', name: 'Serum Calcium', code: 'CA', category: 'Biochemistry', sample: 'Serum', price: 260 },
  { id: 't20', name: 'Serum Phosphate', code: 'PHOS', category: 'Biochemistry', sample: 'Serum', price: 260 },
  { id: 't21', name: 'Total Protein & Albumin', code: 'PROT', category: 'Biochemistry', sample: 'Serum', price: 380 },
  { id: 't22', name: 'Thyroid Profile (T3, T4, TSH)', code: 'THYROID', category: 'Immunology', sample: 'Serum', price: 900 },
  { id: 't23', name: 'C-Reactive Protein (CRP)', code: 'CRP', category: 'Immunology', sample: 'Serum', price: 400 },
  { id: 't24', name: 'Rheumatoid Factor (RF)', code: 'RF', category: 'Immunology', sample: 'Serum', price: 450 },
  { id: 't25', name: 'Antinuclear Antibody (ANA)', code: 'ANA', category: 'Immunology', sample: 'Serum', price: 620 },
  { id: 't26', name: 'ASO Titre', code: 'ASO', category: 'Immunology', sample: 'Serum', price: 430 },
  { id: 't27', name: 'Complement C3 & C4', code: 'C3C4', category: 'Immunology', sample: 'Serum', price: 520 },
  { id: 't28', name: 'HIV Antibody', code: 'HIV', category: 'Serology', sample: 'Serum', price: 380 },
  { id: 't29', name: 'HBsAg', code: 'HBsAg', category: 'Serology', sample: 'Serum', price: 320 },
  { id: 't30', name: 'HCV Antibody', code: 'HCV', category: 'Serology', sample: 'Serum', price: 360 },
  { id: 't31', name: 'VDRL', code: 'VDRL', category: 'Serology', sample: 'Serum', price: 240 },
  { id: 't32', name: 'Dengue IgM/IgG', code: 'DENG', category: 'Serology', sample: 'Serum', price: 560 },
  { id: 't33', name: 'Malaria Parasite (MP) Test', code: 'MAL', category: 'Serology', sample: 'Blood', price: 320 },
  { id: 'widal', name: 'Widal Test', code: 'WIDAL', category: 'Serology', sample: 'Serum', price: 350 },
  { id: 't34', name: 'Urine Routine & Microscopy', code: 'URM', category: 'Clinical Pathology', sample: 'Urine', price: 200 },
  { id: 't35', name: 'Stool Routine', code: 'STOOL', category: 'Clinical Pathology', sample: 'Stool', price: 220 },
  { id: 't36', name: 'Semen Analysis', code: 'SEMEN', category: 'Clinical Pathology', sample: 'Semen', price: 680 },
  { id: 't37', name: 'Body Fluid Examination', code: 'BFE', category: 'Clinical Pathology', sample: 'CSF/Ascitic Fluid', price: 720 },
  { id: 't38', name: 'CSF Analysis', code: 'CSF', category: 'Clinical Pathology', sample: 'CSF', price: 820 },
  { id: 't39', name: 'Urine Culture & Sensitivity', code: 'UC&S', category: 'Microbiology', sample: 'Urine', price: 700 },
  { id: 't40', name: 'Blood Culture', code: 'BCULT', category: 'Microbiology', sample: 'Blood', price: 1200 },
  { id: 't41', name: 'Sputum Culture', code: 'SPCULT', category: 'Microbiology', sample: 'Sputum', price: 850 },
  { id: 't42', name: 'Throat Swab Culture', code: 'THCULT', category: 'Microbiology', sample: 'Throat Swab', price: 690 },
  { id: 't43', name: 'Wound Swab Culture', code: 'WWC', category: 'Microbiology', sample: 'Wound Swab', price: 740 },
  { id: 't44', name: 'Pap Smear', code: 'PAP', category: 'Cytology', sample: 'Cervical Smear', price: 550 },
  { id: 't45', name: 'Fine Needle Aspiration Cytology (FNAC)', code: 'FNAC', category: 'Cytology', sample: 'Fine Needle Aspirate', price: 950 },
  { id: 't46', name: 'Skin Biopsy', code: 'SKINB', category: 'Histopathology', sample: 'Skin Tissue', price: 1250 },
  { id: 't47', name: 'Endometrial Biopsy', code: 'ENDOB', category: 'Histopathology', sample: 'Endometrial Tissue', price: 1350 },
  { id: 't48', name: 'PSA (Prostate Specific Antigen)', code: 'PSA', category: 'Tumor Markers', sample: 'Blood', price: 620 },
  { id: 't49', name: 'CA-125', code: 'CA125', category: 'Tumor Markers', sample: 'Blood', price: 750 },
  { id: 't50', name: 'CEA (Carcinoembryonic Antigen)', code: 'CEA', category: 'Tumor Markers', sample: 'Blood', price: 680 },
];

function generateOrderNumber(): string {
  const num = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, '0');
  return `ORD-${num}`;
}

function generateInvoiceNumber(): string {
  const num = Math.floor(Math.random() * 100000)
    .toString()
    .padStart(5, '0');
  return `INV-${num}`;
}

router.get('/:patientId', async (req, res) => {
  const { patientId } = req.params;
  if (!patientId) {
    return res.status(400).json({ message: 'Patient identifier is required.' });
  }

  if (useDb) {
    const patient = await db.patient.findUnique({
      where: { patientIdentifier: patientId },
      include: {
        doctor: true,
        orders: {
          orderBy: { requestedAt: 'desc' },
          include: {
            tests: {
              include: {
                labTest: true,
              },
            },
          },
        },
        invoices: {
          orderBy: { issuedAt: 'desc' },
        },
      },
    });

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found.' });
    }

    return res.json({ data: patient });
  }

  const patient = inMemoryPatients.find((item) => item.patientIdentifier === patientId);
  if (!patient) {
    return res.status(404).json({ message: 'Patient not found.' });
  }

  return res.json({ data: patient });
});

router.get('/', async (_req, res) => {
  if (useDb) {
    const patients = await db.patient.findMany({
      orderBy: { createdAt: 'desc' },
      take: 25,
      include: {
        orders: {
          orderBy: { requestedAt: 'desc' },
          include: {
            tests: {
              include: {
                labTest: true,
              },
            },
          },
        },
        invoices: {
          orderBy: { issuedAt: 'desc' },
        },
      },
    });
    return res.json({ data: patients });
  }

  return res.json({ data: [...inMemoryPatients].sort((a, b) => b.createdAt.localeCompare(a.createdAt)) });
});

router.post('/', async (req, res) => {
  try {
    const {
      patientIdentifier,
      patientId,
      fullName,
      age,
      dateOfBirth,
      gender,
      bloodGroup,
      phone,
      mobile,
      emergencyContact,
      email,
      address,
      medicalHistory,
      referralDoctor,
      tests = [],
      priceOverrides = {},
    } = req.body;

    const identifier = patientIdentifier || patientId;
    const nameValue = fullName?.trim() || '';
    const nameParts = nameValue.split(/\s+/).filter(Boolean);
    const firstName = nameParts.shift() || '';
    const lastName = nameParts.join(' ') || firstName;

    const normalizedAge = Number(age);
    const birthDate = dateOfBirth
      ? new Date(dateOfBirth)
      : Number.isFinite(normalizedAge) && normalizedAge >= 0
      ? new Date(new Date().setFullYear(new Date().getFullYear() - normalizedAge))
      : undefined;

    const phoneValue = phone || mobile || '';
    const normalizedGender = gender?.trim() || '';
    const normalizedAddress = address?.trim() || '';

    if (!identifier || !firstName || !normalizedGender || !birthDate) {
      return res.status(400).json({ message: 'Missing or invalid patient creation fields.' });
    }

    if (isNaN(birthDate.getTime())) {
      return res.status(400).json({ message: 'Invalid date of birth. Please provide a valid age or date.' });
    }

    if (useDb) {
      const patient = await db.patient.create({
        data: {
          patientIdentifier: identifier,
          firstName,
          lastName,
          dateOfBirth: birthDate,
          gender,
          bloodGroup,
          email,
          phone: phoneValue,
          emergencyContact,
          address: normalizedAddress,
          medicalHistory,
        },
      });

      if (Array.isArray(tests) && tests.length > 0) {
        const selectedTestData = tests
          .map((entry: any) => {
            if (typeof entry === 'string') {
              const matched = availableTests.find((t) => t.id === entry || t.code === entry || t.name === entry);
              if (!matched) return null;
              return {
                ...matched,
                price: priceOverrides[entry] ?? matched.price,
              };
            }

            if (entry && typeof entry === 'object') {
              const matched = availableTests.find(
                (t) =>
                  t.id === entry.id ||
                  t.code === entry.code ||
                  t.name === entry.name
              );

              if (matched) {
                return {
                  ...matched,
                  price: priceOverrides[matched.id] ?? entry.price ?? matched.price,
                };
              }

              return {
                id: entry.id || entry.code || entry.name,
                name: entry.name || entry.id || entry.code,
                code: entry.code || entry.id || entry.name,
                category: entry.category || 'General',
                sample: entry.sample || 'Sample',
                price: Number(entry.price || 0),
              };
            }

            return null;
          })
          .filter(Boolean) as any[];

        if (selectedTestData.length > 0) {
          let totalAmount = 0;
          const orderTests = selectedTestData.map((test: any) => {
            const price = Number(test.price || 0);
            totalAmount += price;
            return {
              labTest: {
                connectOrCreate: {
                  where: { code: test.code },
                  create: {
                    name: test.name,
                    code: test.code,
                    description: test.name,
                    sampleType: test.sample,
                    durationMinutes: 0,
                    price,
                    isPanel: false,
                    isActive: true,
                    category: {
                      connectOrCreate: {
                        where: { name: test.category },
                        create: { name: test.category },
                      },
                    },
                  },
                },
              },
              price,
            };
          });

          const tax = Math.round(totalAmount * 0.1);
          const grandTotal = totalAmount + tax;

          const order = await db.patientOrder.create({
            data: {
              orderNumber: generateOrderNumber(),
              patient: { connect: { id: patient.id } },
              status: 'OPEN',
              requestedAt: new Date(),
              tests: {
                create: orderTests,
              },
            },
          });

          await db.invoice.create({
            data: {
              invoiceNumber: generateInvoiceNumber(),
              patient: { connect: { id: patient.id } },
              order: { connect: { id: order.id } },
              amount: totalAmount,
              tax,
              totalAmount: grandTotal,
              status: 'DRAFT',
              dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            },
          });
        }
      }

      const responsePatient = await db.patient.findUnique({
        where: { id: patient.id },
        include: {
          doctor: true,
          orders: {
            orderBy: { requestedAt: 'desc' },
            include: {
              tests: {
                include: { labTest: true },
              },
            },
          },
          invoices: {
            orderBy: { issuedAt: 'desc' },
          },
        },
      });

      return res.status(201).json({ data: responsePatient ?? patient });
    }

    const createdAt = new Date().toISOString();
    
    // Build orders and invoices from selected tests
    const orders: InMemoryOrder[] = [];
    const invoices: InMemoryInvoice[] = [];
    
    if (Array.isArray(tests) && tests.length > 0) {
      const selectedTestData = tests
        .map((entry: any) => {
          if (typeof entry === 'string') {
            const matched = availableTests.find((t) => t.id === entry || t.code === entry || t.name === entry);
            if (!matched) return null;
            return {
              ...matched,
              price: priceOverrides[entry] ?? matched.price,
            };
          }

          if (entry && typeof entry === 'object') {
            const matched = availableTests.find(
              (t) =>
                t.id === entry.id ||
                t.code === entry.code ||
                t.name === entry.name
            );

            if (matched) {
              return {
                ...matched,
                price: priceOverrides[matched.id] ?? entry.price ?? matched.price,
              };
            }

            return {
              id: entry.id || entry.code || entry.name,
              name: entry.name || entry.id || entry.code,
              code: entry.code || entry.id || entry.name,
              category: entry.category || 'General',
              sample: entry.sample || 'Sample',
              price: Number(entry.price || 0),
            };
          }

          return null;
        })
        .filter(Boolean);
      
      if (selectedTestData.length > 0) {
        let totalAmount = 0;
        const orderTests: InMemoryTest[] = selectedTestData.map((test: any, index: number) => {
          const price = Number(test.price || 0);
          totalAmount += price;
          return {
            id: `TEST-${Date.now()}-${index}`,
            labTest: {
              id: test.code,
              name: test.name,
              code: test.code,
              price: price,
            },
          };
        });
        
        // Create order
        const tax = Math.round(totalAmount * 0.1); // 10% tax
        const grandTotal = totalAmount + tax;
        
        const order: InMemoryOrder = {
          id: `ORD-${Date.now()}`,
          orderNumber: generateOrderNumber(),
          status: 'OPEN',
          requestedAt: createdAt,
          tests: orderTests,
        };
        
        const invoice: InMemoryInvoice = {
          id: `INV-${Date.now()}`,
          invoiceNumber: generateInvoiceNumber(),
          amount: totalAmount,
          tax: tax,
          totalAmount: grandTotal,
          status: 'DRAFT',
          dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          issuedAt: createdAt,
        };
        
        orders.push(order);
        invoices.push(invoice);
      }
    }
    
    const patient: InMemoryPatient = {
      id: identifier,
      patientIdentifier: identifier,
      firstName,
      lastName,
      dateOfBirth: birthDate.toISOString(),
      gender,
      bloodGroup,
      email,
      phone: phone || mobile,
      emergencyContact,
      address,
      medicalHistory,
      referralDoctor,
      createdAt,
      updatedAt: createdAt,
      orders: orders.length > 0 ? orders : [],
      invoices: invoices.length > 0 ? invoices : [],
    };

    inMemoryPatients.unshift(patient);
    savePatientsToFile(inMemoryPatients);
    return res.status(201).json({ data: patient });
  } catch (error: any) {
    console.error('Error creating patient:', error);
    
    // Handle unique constraint violations (e.g., duplicate patientIdentifier)
    if (error.code === 'P2002') {
      const field = error.meta?.target?.[0] || 'identifier';
      return res.status(409).json({ message: `Patient with this ${field} already exists.` });
    }
    
    return res.status(400).json({ message: error.message || 'Failed to create patient.' });
  }
});

router.put('/:patientId/orders/:orderId/results', async (req, res) => {
  const { patientId, orderId } = req.params;

  if (!patientId || !orderId) {
    return res.status(400).json({ message: 'Patient ID and Order ID are required.' });
  }

  const { results = [] } = req.body;

  if (!Array.isArray(results)) {
    return res.status(400).json({ message: 'Results must be an array.' });
  }

  if (useDb) {
    try {
      for (const entry of results) {
        if (!entry?.testId) {
          continue;
        }

        await db.orderTest.updateMany({
          where: {
            id: entry.testId,
            orderId,
          },
          data: {
            resultData: String(entry.value ?? ''),
            performedAt: new Date(),
            status: 'COMPLETED',
          },
        });
      }

      await db.patientOrder.update({
        where: { id: orderId },
        data: { status: 'COMPLETED' },
      });

      return res.json({ data: { orderId } });
    } catch (error) {
      console.error('Unable to save test results:', error);
      return res.status(500).json({ message: 'Unable to save test results.' });
    }
  }

  const patientIndex = inMemoryPatients.findIndex(
    (item) => item.patientIdentifier === patientId || item.id === patientId
  );

  if (patientIndex === -1) {
    return res.status(404).json({ message: 'Patient not found.' });
  }

  const patient = inMemoryPatients[patientIndex];
  const order = patient.orders?.find((item) => item.id === orderId || item.orderNumber === orderId);

  if (!order) {
    return res.status(404).json({ message: 'Order not found.' });
  }

  results.forEach((entry: { testId?: string; value?: string }) => {
    if (!entry?.testId) {
      return;
    }

    const test = order.tests.find((item) => item.id === entry.testId);
    if (test) {
      test.resultData = entry.value ?? '';
    }
  });

  order.status = 'COMPLETED';
  patient.updatedAt = new Date().toISOString();
  savePatientsToFile(inMemoryPatients);

  return res.json({ data: { orderId } });
});

router.put('/:patientId', async (req, res) => {
  const { patientId } = req.params;
  if (!patientId) {
    return res.status(400).json({ message: 'Patient identifier is required.' });
  }

  const {
    firstName,
    lastName,
    dateOfBirth,
    gender,
    bloodGroup,
    photo,
    email,
    phone,
    emergencyContact,
    address,
    medicalHistory,
    tests = [],
    priceOverrides = {},
  } = req.body;

  if (useDb) {
    try {
      const updatedPatient = await db.patient.update({
        where: { patientIdentifier: patientId },
        data: {
          firstName,
          lastName,
          dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
          gender,
          bloodGroup,
          photo,
          email,
            phone,
            emergencyContact,
            address,
            medicalHistory,
        },
      });

      if (Array.isArray(tests) && tests.length > 0) {
        const selectedTestData = tests
          .map((entry: any) => {
            if (typeof entry === 'string') {
              const matched = availableTests.find((t) => t.id === entry || t.code === entry || t.name === entry);
              if (!matched) return null;
              return {
                ...matched,
                price: priceOverrides[entry] ?? matched.price,
              };
            }

            if (entry && typeof entry === 'object') {
              const matched = availableTests.find(
                (t) =>
                  t.id === entry.id ||
                  t.code === entry.code ||
                  t.name === entry.name
              );

              if (matched) {
                return {
                  ...matched,
                  price: priceOverrides[matched.id] ?? entry.price ?? matched.price,
                };
              }

              return {
                id: entry.id || entry.code || entry.name,
                name: entry.name || entry.id || entry.code,
                code: entry.code || entry.id || entry.name,
                category: entry.category || 'General',
                sample: entry.sample || 'Sample',
                price: Number(entry.price || 0),
              };
            }

            return null;
          })
          .filter(Boolean) as any[];

        if (selectedTestData.length > 0) {
          let totalAmount = 0;
          const orderTests = selectedTestData.map((test: any) => {
            const price = Number(test.price || 0);
            totalAmount += price;
            return {
              labTest: {
                connectOrCreate: {
                  where: { code: test.code },
                  create: {
                    name: test.name,
                    code: test.code,
                    description: test.name,
                    sampleType: test.sample,
                    durationMinutes: 0,
                    price,
                    isPanel: false,
                    isActive: true,
                    category: {
                      connectOrCreate: {
                        where: { name: test.category },
                        create: { name: test.category },
                      },
                    },
                  },
                },
              },
              price,
            };
          });

          const tax = Math.round(totalAmount * 0.1);
          const grandTotal = totalAmount + tax;

          const order = await db.patientOrder.create({
            data: {
              orderNumber: generateOrderNumber(),
              patient: { connect: { id: updatedPatient.id } },
              status: 'OPEN',
              requestedAt: new Date(),
              tests: {
                create: orderTests,
              },
            },
          });

          await db.invoice.create({
            data: {
              invoiceNumber: generateInvoiceNumber(),
              patient: { connect: { id: updatedPatient.id } },
              order: { connect: { id: order.id } },
              amount: totalAmount,
              tax,
              totalAmount: grandTotal,
              status: 'DRAFT',
              dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            },
          });
        }
      }

      const responsePatient = await db.patient.findUnique({
        where: { id: updatedPatient.id },
        include: {
          doctor: true,
          orders: {
            orderBy: { requestedAt: 'desc' },
            include: {
              tests: {
                include: { labTest: true },
              },
            },
          },
          invoices: {
            orderBy: { issuedAt: 'desc' },
          },
        },
      });

      return res.json({ data: responsePatient ?? updatedPatient });
    } catch (err) {
      console.error('Unable to update patient:', err);
      return res.status(400).json({ message: 'Unable to update patient.' });
    }
  }

  const index = inMemoryPatients.findIndex((p) => p.patientIdentifier === patientId || p.id === patientId);
  if (index === -1) {
    return res.status(404).json({ message: 'Patient not found.' });
  }

  const existing = inMemoryPatients[index];

  // Build orders and invoices from selected tests if provided
  const orders = [...(existing.orders || [])];
  const invoices = [...(existing.invoices || [])];
  
  if (Array.isArray(tests) && tests.length > 0) {
    const selectedTestData = tests
      .map((entry: any) => {
        if (typeof entry === 'string') {
          const matched = availableTests.find((t) => t.id === entry || t.code === entry || t.name === entry);
          if (!matched) return null;
          return {
            ...matched,
            price: priceOverrides[entry] ?? matched.price,
          };
        }

        if (entry && typeof entry === 'object') {
          const matched = availableTests.find(
            (t) =>
              t.id === entry.id ||
              t.code === entry.code ||
              t.name === entry.name
          );

          if (matched) {
            return {
              ...matched,
              price: priceOverrides[matched.id] ?? entry.price ?? matched.price,
            };
          }

          return {
            id: entry.id || entry.code || entry.name,
            name: entry.name || entry.id || entry.code,
            code: entry.code || entry.id || entry.name,
            category: entry.category || 'General',
            sample: entry.sample || 'Sample',
            price: Number(entry.price || 0),
          };
        }

        return null;
      })
      .filter(Boolean);

    if (selectedTestData.length > 0) {
      let totalAmount = 0;
      const orderTests = selectedTestData.map((test: any, idx: number) => {
        const price = Number(test.price || 0);
        totalAmount += price;
        return {
          id: `TEST-${Date.now()}-${idx}`,
          labTest: {
            id: test.code || test.id,
            name: test.name,
            code: test.code || test.id,
            price,
          },
        };
      });

      const tax = Math.round(totalAmount * 0.1);
      const grandTotal = totalAmount + tax;

      const order = {
        id: `ORD-${Date.now()}`,
        orderNumber: generateOrderNumber(),
        status: 'OPEN',
        requestedAt: new Date().toISOString(),
        tests: orderTests,
      };

      const invoice = {
        id: `INV-${Date.now()}`,
        invoiceNumber: generateInvoiceNumber(),
        amount: totalAmount,
        tax,
        totalAmount: grandTotal,
        status: 'DRAFT',
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        issuedAt: new Date().toISOString(),
      };

      orders.push(order);
      invoices.push(invoice);
    }
  }

  const updated = {
    ...existing,
    firstName: firstName ?? existing.firstName,
    lastName: lastName ?? existing.lastName,
    dateOfBirth: dateOfBirth ? new Date(dateOfBirth).toISOString() : existing.dateOfBirth,
    gender: gender ?? existing.gender,
    bloodGroup: bloodGroup ?? existing.bloodGroup,
    photo: photo ?? existing.photo,
    email: email ?? existing.email,
    phone: phone ?? existing.phone,
    emergencyContact: emergencyContact ?? existing.emergencyContact,
    address: address ?? existing.address,
    medicalHistory: medicalHistory ?? existing.medicalHistory,
    orders,
    invoices,
    updatedAt: new Date().toISOString(),
  };

  inMemoryPatients[index] = updated;
  savePatientsToFile(inMemoryPatients);
  return res.json({ data: updated });
});

router.delete('/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;
    if (!patientId) {
      return res.status(400).json({ message: 'Patient identifier is required.' });
    }

    if (useDb) {
      const patient = await db.patient.delete({
        where: { patientIdentifier: patientId },
      });
      return res.json({ data: null });
    }

    const index = inMemoryPatients.findIndex((item) => item.patientIdentifier === patientId);
    if (index === -1) {
      return res.status(404).json({ message: 'Patient not found.' });
    }

    inMemoryPatients.splice(index, 1);
    savePatientsToFile(inMemoryPatients);
    return res.json({ data: null });
  } catch (error: any) {
    console.error('Error deleting patient:', error);
    
    // Handle record not found
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Patient not found.' });
    }
    
    return res.status(400).json({ message: error.message || 'Failed to delete patient.' });
  }
});

export default router;

export { loadPatientsFromFile, savePatientsToFile }; 
