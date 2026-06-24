import fs from 'fs';
import path from 'path';
import { Router } from 'express';
import { prisma } from '../prisma';

const router = Router();
const useDb = Boolean(process.env.DATABASE_URL);
const db = prisma as any;
const dataDirectory = path.resolve(process.cwd(), 'data');
const doctorsFilePath = path.join(dataDirectory, 'doctors.json');

function ensureDataDirectory() {
  if (!fs.existsSync(dataDirectory)) {
    fs.mkdirSync(dataDirectory, { recursive: true });
  }
}

interface InMemoryDoctor {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  specialty?: string;
  licenseNumber?: string;
  address?: string;
  incentive?: number;
  createdAt: string;
  updatedAt: string;
}

function loadDoctorsFromFile(): InMemoryDoctor[] {
  try {
    if (!fs.existsSync(doctorsFilePath)) {
      return [...inMemoryDoctors];
    }
    const raw = fs.readFileSync(doctorsFilePath, 'utf-8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [...inMemoryDoctors];
    }
    return parsed;
  } catch {
    return [...inMemoryDoctors];
  }
}

function saveDoctorsToFile(doctors: InMemoryDoctor[]) {
  try {
    ensureDataDirectory();
    fs.writeFileSync(doctorsFilePath, JSON.stringify(doctors, null, 2), 'utf-8');
  } catch (error) {
    console.error('Failed to save doctors data:', error);
  }
}

let inMemoryDoctors: InMemoryDoctor[] = [
  {
    id: 'DR-001',
    firstName: 'Neha',
    lastName: 'Verma',
    specialty: 'General Medicine',
    email: 'neha.verma@clinic.com',
    phone: '+91 98765 43210',
    licenseNumber: 'MCI-2015-001',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 'DR-002',
    firstName: 'Rajesh',
    lastName: 'Gupta',
    specialty: 'Cardiology',
    email: 'rajesh.gupta@clinic.com',
    phone: '+91 99876 54321',
    licenseNumber: 'MCI-2010-002',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 'DR-003',
    firstName: 'Priya',
    lastName: 'Sharma',
    specialty: 'Pediatrics',
    email: 'priya.sharma@clinic.com',
    phone: '+91 98765 12345',
    licenseNumber: 'MCI-2018-003',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 'DR-004',
    firstName: 'Amit',
    lastName: 'Patel',
    specialty: 'Orthopedics',
    email: 'amit.patel@clinic.com',
    phone: '+91 99123 45678',
    licenseNumber: 'MCI-2012-004',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 'DR-005',
    firstName: 'Kavya',
    lastName: 'Nair',
    specialty: 'Dermatology',
    email: 'kavya.nair@clinic.com',
    phone: '+91 98765 67890',
    licenseNumber: 'MCI-2016-005',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 'DR-006',
    firstName: 'Vikram',
    lastName: 'Singh',
    specialty: 'Neurology',
    email: 'vikram.singh@clinic.com',
    phone: '+91 99876 11111',
    licenseNumber: 'MCI-2013-006',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 'DR-007',
    firstName: 'Suresh',
    lastName: 'Kumar',
    specialty: 'Ophthalmology',
    email: 'suresh.kumar@clinic.com',
    phone: '+91 98765 22222',
    licenseNumber: 'MCI-2014-007',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 'DR-008',
    firstName: 'Anjali',
    lastName: 'Reddy',
    specialty: 'Gynecology',
    email: 'anjali.reddy@clinic.com',
    phone: '+91 99876 33333',
    licenseNumber: 'MCI-2017-008',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 'DR-009',
    firstName: 'Arjun',
    lastName: 'Malhotra',
    specialty: 'ENT',
    email: 'arjun.malhotra@clinic.com',
    phone: '+91 98765 44444',
    licenseNumber: 'MCI-2019-009',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 'DR-010',
    firstName: 'Divya',
    lastName: 'Mishra',
    specialty: 'Psychiatry',
    email: 'divya.mishra@clinic.com',
    phone: '+91 99876 55555',
    licenseNumber: 'MCI-2020-010',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
];

// Get all doctors
router.get('/', async (req, res) => {
  try {
    if (useDb) {
      const doctors = await db.doctor.findMany({
        orderBy: { createdAt: 'desc' },
      });
      return res.json({ data: doctors });
    }

    const doctors = loadDoctorsFromFile();
    return res.json({ data: doctors });
  } catch (error) {
    console.error('Error fetching doctors:', error);
    res.status(500).json({ error: 'Failed to fetch doctors' });
  }
});

// Get doctor by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (useDb) {
      const doctor = await db.doctor.findUnique({
        where: { id },
      });

      if (!doctor) {
        return res.status(404).json({ error: 'Doctor not found' });
      }

      return res.json({ data: doctor });
    }

    const doctors = loadDoctorsFromFile();
    const doctor = doctors.find((d) => d.id === id);

    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    return res.json({ data: doctor });
  } catch (error) {
    console.error('Error fetching doctor:', error);
    res.status(500).json({ error: 'Failed to fetch doctor' });
  }
});

// Create new doctor
router.post('/', async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      specialty,
      licenseNumber,
      address,
      incentive,
    } = req.body;

    if (!firstName || !lastName) {
      return res.status(400).json({ error: 'First name and last name are required' });
    }

    const doctorId = `DR-${Date.now()}`;
    const now = new Date().toISOString();
    const incentiveNum = incentive !== undefined && incentive !== null && incentive !== '' ? parseFloat(String(incentive)) : undefined;

    if (useDb) {
      const doctor = await db.doctor.create({
        data: {
          firstName,
          lastName,
          email,
          phone,
          specialty,
          licenseNumber,
          address,
          incentive: incentiveNum,
        },
      });

      return res.status(201).json({ data: doctor });
    }

    const newDoctor: InMemoryDoctor = {
      id: doctorId,
      firstName,
      lastName,
      email,
      phone,
      specialty,
      licenseNumber,
      address,
      incentive: incentiveNum,
      createdAt: now,
      updatedAt: now,
    };

    const doctors = loadDoctorsFromFile();
    doctors.push(newDoctor);
    saveDoctorsToFile(doctors);

    res.status(201).json({ data: newDoctor });
  } catch (error) {
    console.error('Error creating doctor:', error);
    res.status(500).json({ error: 'Failed to create doctor' });
  }
});

// Update doctor
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { firstName, lastName, email, phone, specialty, licenseNumber, address, incentive } = req.body;

    if (useDb) {
      const doctor = await db.doctor.update({
        where: { id },
        data: {
          firstName,
          lastName,
          email,
          phone,
          specialty,
          licenseNumber,
          address,
          incentive: incentive !== undefined ? (incentive === null || incentive === '' ? null : parseFloat(String(incentive))) : undefined,
          updatedAt: new Date(),
        },
      });

      return res.json({ data: doctor });
    }

    const doctors = loadDoctorsFromFile();
    const doctorIndex = doctors.findIndex((d) => d.id === id);

    if (doctorIndex === -1) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    const incentiveNum = incentive !== undefined ? (incentive === null || incentive === '' ? undefined : parseFloat(String(incentive))) : doctors[doctorIndex].incentive;
    const updated = {
      ...doctors[doctorIndex],
      firstName: firstName ?? doctors[doctorIndex].firstName,
      lastName: lastName ?? doctors[doctorIndex].lastName,
      email: email ?? doctors[doctorIndex].email,
      phone: phone ?? doctors[doctorIndex].phone,
      specialty: specialty ?? doctors[doctorIndex].specialty,
      licenseNumber: licenseNumber ?? doctors[doctorIndex].licenseNumber,
      address: address ?? doctors[doctorIndex].address,
      incentive: incentiveNum,
      updatedAt: new Date().toISOString(),
    };

    doctors[doctorIndex] = updated;
    saveDoctorsToFile(doctors);

    res.json({ data: updated });
  } catch (error) {
    console.error('Error updating doctor:', error);
    res.status(500).json({ error: 'Failed to update doctor' });
  }
});

// Delete doctor
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (useDb) {
      const doctor = await db.doctor.delete({
        where: { id },
      });

      return res.json({ data: doctor });
    }

    const doctors = loadDoctorsFromFile();
    const filteredDoctors = doctors.filter((d) => d.id !== id);

    if (filteredDoctors.length === doctors.length) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    saveDoctorsToFile(filteredDoctors);

    res.json({ message: 'Doctor deleted successfully' });
  } catch (error) {
    console.error('Error deleting doctor:', error);
    res.status(500).json({ error: 'Failed to delete doctor' });
  }
});

export default router;
