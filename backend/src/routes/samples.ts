import fs from 'fs';
import path from 'path';
import { Router } from 'express';
import { prisma } from '../prisma';

const router = Router();
const useDb = Boolean(process.env.DATABASE_URL);
const db = prisma as any;
const dataDirectory = path.resolve(process.cwd(), 'data');
const samplesFilePath = path.join(dataDirectory, 'samples.json');

function ensureDataDirectory() {
  if (!fs.existsSync(dataDirectory)) {
    fs.mkdirSync(dataDirectory, { recursive: true });
  }
}

function loadSamplesFromFile(): InMemorySample[] {
  try {
    if (!fs.existsSync(samplesFilePath)) {
      return [...inMemorySamples];
    }
    const raw = fs.readFileSync(samplesFilePath, 'utf-8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [...inMemorySamples];
    }
    return parsed;
  } catch {
    return [...inMemorySamples];
  }
}

function saveSamplesToFile(samples: InMemorySample[]) {
  try {
    ensureDataDirectory();
    fs.writeFileSync(samplesFilePath, JSON.stringify(samples, null, 2), 'utf-8');
  } catch (error) {
    console.error('Failed to save sample data:', error);
  }
}

type InMemorySample = {
  id: string;
  accessionNo: string;
  patientName: string;
  patientInfo: string;
  sampleType: string;
  collectionDate: string;
  collectionTime: string;
  status: 'In Progress' | 'Under Review' | 'Completed' | 'On Hold';
  priority: 'High' | 'Medium' | 'Low';
  lastUpdated: string;
  lastUpdatedTime: string;
  createdAt: string;
  updatedAt: string;
};

let inMemorySamples: InMemorySample[] = [
  {
    id: 'SMP-2024-0001',
    accessionNo: 'ACC-24-0001',
    patientName: 'John Doe',
    patientInfo: 'Male, 45Y',
    sampleType: 'Biopsy',
    collectionDate: 'May 15, 2024',
    collectionTime: '09:30 AM',
    status: 'In Progress',
    priority: 'High',
    lastUpdated: 'May 15, 2024',
    lastUpdatedTime: '11:45 AM',
    createdAt: '2024-05-15T09:30:00.000Z',
    updatedAt: '2024-05-15T11:45:00.000Z',
  },
  {
    id: 'SMP-2024-0002',
    accessionNo: 'ACC-24-0002',
    patientName: 'Jane Smith',
    patientInfo: 'Female, 38Y',
    sampleType: 'Cytology',
    collectionDate: 'May 15, 2024',
    collectionTime: '10:15 AM',
    status: 'Under Review',
    priority: 'Medium',
    lastUpdated: 'May 15, 2024',
    lastUpdatedTime: '12:20 PM',
    createdAt: '2024-05-15T10:15:00.000Z',
    updatedAt: '2024-05-15T12:20:00.000Z',
  },
  {
    id: 'SMP-2024-0003',
    accessionNo: 'ACC-24-0003',
    patientName: 'Robert Brown',
    patientInfo: 'Male, 62Y',
    sampleType: 'Resection',
    collectionDate: 'May 14, 2024',
    collectionTime: '02:45 PM',
    status: 'Completed',
    priority: 'Low',
    lastUpdated: 'May 15, 2024',
    lastUpdatedTime: '09:10 AM',
    createdAt: '2024-05-14T14:45:00.000Z',
    updatedAt: '2024-05-15T09:10:00.000Z',
  },
  {
    id: 'SMP-2024-0004',
    accessionNo: 'ACC-24-0004',
    patientName: 'Emily Davis',
    patientInfo: 'Female, 29Y',
    sampleType: 'Fluid',
    collectionDate: 'May 14, 2024',
    collectionTime: '11:20 AM',
    status: 'On Hold',
    priority: 'High',
    lastUpdated: 'May 14, 2024',
    lastUpdatedTime: '04:30 PM',
    createdAt: '2024-05-14T11:20:00.000Z',
    updatedAt: '2024-05-14T16:30:00.000Z',
  },
  {
    id: 'SMP-2024-0005',
    accessionNo: 'ACC-24-0005',
    patientName: 'Michael Wilson',
    patientInfo: 'Male, 54Y',
    sampleType: 'Biopsy',
    collectionDate: 'May 13, 2024',
    collectionTime: '09:05 AM',
    status: 'In Progress',
    priority: 'Medium',
    lastUpdated: 'May 13, 2024',
    lastUpdatedTime: '03:15 PM',
    createdAt: '2024-05-13T09:05:00.000Z',
    updatedAt: '2024-05-13T15:15:00.000Z',
  },
  {
    id: 'SMP-2024-0006',
    accessionNo: 'ACC-24-0006',
    patientName: 'Sarah Johnson',
    patientInfo: 'Female, 41Y',
    sampleType: 'Cytology',
    collectionDate: 'May 13, 2024',
    collectionTime: '01:10 PM',
    status: 'Completed',
    priority: 'Low',
    lastUpdated: 'May 13, 2024',
    lastUpdatedTime: '05:25 PM',
    createdAt: '2024-05-13T13:10:00.000Z',
    updatedAt: '2024-05-13T17:25:00.000Z',
  },
  {
    id: 'SMP-2024-0007',
    accessionNo: 'ACC-24-0007',
    patientName: 'William Taylor',
    patientInfo: 'Male, 67Y',
    sampleType: 'Biopsy',
    collectionDate: 'May 12, 2024',
    collectionTime: '10:30 AM',
    status: 'Under Review',
    priority: 'High',
    lastUpdated: 'May 12, 2024',
    lastUpdatedTime: '02:40 PM',
    createdAt: '2024-05-12T10:30:00.000Z',
    updatedAt: '2024-05-12T14:40:00.000Z',
  },
  {
    id: 'SMP-2024-0008',
    accessionNo: 'ACC-24-0008',
    patientName: 'Lisa Anderson',
    patientInfo: 'Female, 33Y',
    sampleType: 'Fluid',
    collectionDate: 'May 12, 2024',
    collectionTime: '08:50 AM',
    status: 'On Hold',
    priority: 'Medium',
    lastUpdated: 'May 12, 2024',
    lastUpdatedTime: '11:05 AM',
    createdAt: '2024-05-12T08:50:00.000Z',
    updatedAt: '2024-05-12T11:05:00.000Z',
  },
];

if (!useDb) {
  inMemorySamples = loadSamplesFromFile();
}

// GET /api/samples - List all samples with optional filtering
router.get('/', async (req, res) => {
  try {
    const {
      search,
      status,
      priority,
      sampleType,
      page = '1',
      limit = '8',
    } = req.query;

    if (useDb) {
      // TODO: Implement database query with filtering
      const samples = await db.sampleCollection.findMany({
        orderBy: { createdAt: 'desc' },
        take: 25,
      });
      return res.json({ data: samples, total: samples.length });
    }

    let filteredSamples = [...inMemorySamples];

    // Apply filters
    if (search && typeof search === 'string') {
      const term = search.toLowerCase();
      filteredSamples = filteredSamples.filter(s =>
        s.id.toLowerCase().includes(term) ||
        s.patientName.toLowerCase().includes(term) ||
        s.accessionNo.toLowerCase().includes(term)
      );
    }

    if (status && typeof status === 'string') {
      filteredSamples = filteredSamples.filter(s => s.status === status);
    }

    if (priority && typeof priority === 'string') {
      filteredSamples = filteredSamples.filter(s => s.priority === priority);
    }

    if (sampleType && typeof sampleType === 'string') {
      filteredSamples = filteredSamples.filter(s => s.sampleType === sampleType);
    }

    // Sort by date (newest first)
    filteredSamples.sort((a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    // Pagination
    const pageNum = Math.max(1, parseInt(String(page)) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(String(limit)) || 8));
    const start = (pageNum - 1) * pageSize;
    const paginatedSamples = filteredSamples.slice(start, start + pageSize);

    res.json({
      data: paginatedSamples,
      total: filteredSamples.length,
      page: pageNum,
      limit: pageSize,
      pages: Math.ceil(filteredSamples.length / pageSize),
    });
  } catch (error) {
    console.error('Error fetching samples:', error);
    res.status(500).json({ message: 'Failed to fetch samples' });
  }
});

// POST /api/samples - Create a new sample
router.post('/', async (req, res) => {
  try {
    const {
      accessionNo,
      patientName,
      patientInfo,
      sampleType,
      collectionDate,
      collectionTime,
      status = 'In Progress',
      priority = 'Medium'
    } = req.body;

    if (!patientName || !sampleType) {
      return res.status(400).json({ message: 'Patient name and sample type are required.' });
    }

    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
    const formattedTime = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    if (useDb) {
      let orderTest = await db.orderTest.findFirst();
      if (!orderTest) {
        let patient = await db.patient.findFirst();
        if (!patient) {
          patient = await db.patient.create({
            data: {
              patientIdentifier: `PAT-${Date.now()}`,
              firstName: 'Walk-in',
              lastName: 'Patient',
              dateOfBirth: new Date('1990-01-01'),
              gender: 'Male',
            }
          });
        }
        let labTest = await db.labTest.findFirst();
        if (!labTest) {
          let category = await db.testCategory.findFirst();
          if (!category) {
            category = await db.testCategory.create({
              data: { name: 'General' }
            });
          }
          labTest = await db.labTest.create({
            data: {
              name: 'Routine Blood Check',
              code: `RBC-${Date.now()}`,
              categoryId: category.id,
              sampleType: sampleType || 'Blood',
              durationMinutes: 30,
              price: 150.0,
            }
          });
        }
        const order = await db.patientOrder.create({
          data: {
            orderNumber: `ORD-${Date.now()}`,
            patientId: patient.id,
          }
        });
        orderTest = await db.orderTest.create({
          data: {
            orderId: order.id,
            labTestId: labTest.id,
            price: labTest.price,
          }
        });
      }

      const generatedId = `SMP-${now.getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const generatedAcc = accessionNo || `ACC-${String(now.getFullYear()).slice(-2)}-${Math.floor(1000 + Math.random() * 9000)}`;

      const newSample = await db.sampleCollection.create({
        data: {
          sampleNumber: generatedId,
          orderTestId: orderTest.id,
          status: 'COLLECTED',
          notes: `${patientName} (${patientInfo}) - Type: ${sampleType}`,
        }
      });
      
      const mappedSample = {
        id: newSample.sampleNumber,
        accessionNo: generatedAcc,
        patientName: patientName,
        patientInfo: patientInfo || 'N/A',
        sampleType: sampleType,
        collectionDate: collectionDate || formattedDate,
        collectionTime: collectionTime || formattedTime,
        status: status,
        priority: priority,
        lastUpdated: formattedDate,
        lastUpdatedTime: formattedTime,
        createdAt: newSample.createdAt.toISOString(),
        updatedAt: newSample.updatedAt.toISOString(),
      };
      
      return res.status(201).json({ data: mappedSample });
    }

    // In-memory mode (JSON file fallback)
    const generatedId = `SMP-${now.getFullYear()}-${String(inMemorySamples.length + 1).padStart(4, '0')}`;
    const generatedAcc = accessionNo || `ACC-${String(now.getFullYear()).slice(-2)}-${String(inMemorySamples.length + 1).padStart(4, '0')}`;

    const newSample = {
      id: generatedId,
      accessionNo: generatedAcc,
      patientName,
      patientInfo: patientInfo || 'N/A',
      sampleType,
      collectionDate: collectionDate || formattedDate,
      collectionTime: collectionTime || formattedTime,
      status,
      priority,
      lastUpdated: formattedDate,
      lastUpdatedTime: formattedTime,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };

    inMemorySamples.push(newSample);
    saveSamplesToFile(inMemorySamples);

    return res.status(201).json({ data: newSample });
  } catch (error) {
    console.error('Error creating sample:', error);
    res.status(500).json({ message: 'Failed to create sample' });
  }
});

// GET /api/samples/:id - Get a specific sample
router.get('/:sampleId', async (req, res) => {
  try {
    const { sampleId } = req.params;

    if (!sampleId) {
      return res.status(400).json({ message: 'Sample ID is required.' });
    }

    if (useDb) {
      // TODO: Implement database query
      const sample = await db.sampleCollection.findUnique({
        where: { sampleNumber: sampleId },
      });

      if (!sample) {
        return res.status(404).json({ message: 'Sample not found.' });
      }

      return res.json({ data: sample });
    }

    const sample = inMemorySamples.find(s => s.id === sampleId);

    if (!sample) {
      return res.status(404).json({ message: 'Sample not found.' });
    }

    return res.json({ data: sample });
  } catch (error) {
    console.error('Error fetching sample:', error);
    res.status(500).json({ message: 'Failed to fetch sample' });
  }
});

// PUT /api/samples/:id - Update sample status
router.put('/:sampleId', async (req, res) => {
  try {
    const { sampleId } = req.params;
    const { status, priority, notes } = req.body;

    if (!sampleId) {
      return res.status(400).json({ message: 'Sample ID is required.' });
    }

    const validStatuses = ['In Progress', 'Under Review', 'Completed', 'On Hold'];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }

    if (useDb) {
      // TODO: Implement database update
      const updated = await db.sampleCollection.update({
        where: { sampleNumber: sampleId },
        data: {
          status: status || undefined,
          notes: notes || undefined,
        },
      });

      return res.json({ data: updated });
    }

    const sampleIndex = inMemorySamples.findIndex(s => s.id === sampleId);

    if (sampleIndex === -1) {
      return res.status(404).json({ message: 'Sample not found.' });
    }

    const sample = inMemorySamples[sampleIndex];
    const now = new Date();

    inMemorySamples[sampleIndex] = {
      ...sample,
      status: status || sample.status,
      priority: priority || sample.priority,
      lastUpdated: now.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
      lastUpdatedTime: now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }),
      updatedAt: now.toISOString(),
    };

    saveSamplesToFile(inMemorySamples);

    return res.json({ data: inMemorySamples[sampleIndex] });
  } catch (error) {
    console.error('Error updating sample:', error);
    res.status(500).json({ message: 'Failed to update sample' });
  }
});

// DELETE /api/samples/:id - Delete a sample
router.delete('/:sampleId', async (req, res) => {
  try {
    const { sampleId } = req.params;

    if (!sampleId) {
      return res.status(400).json({ message: 'Sample ID is required.' });
    }

    if (useDb) {
      // TODO: Implement database delete
      const deleted = await db.sampleCollection.delete({
        where: { sampleNumber: sampleId },
      });

      return res.json({ data: deleted, message: 'Sample deleted successfully' });
    }

    const sampleIndex = inMemorySamples.findIndex(s => s.id === sampleId);

    if (sampleIndex === -1) {
      return res.status(404).json({ message: 'Sample not found.' });
    }

    const deleted = inMemorySamples.splice(sampleIndex, 1)[0];
    saveSamplesToFile(inMemorySamples);

    return res.json({ data: deleted, message: 'Sample deleted successfully' });
  } catch (error) {
    console.error('Error deleting sample:', error);
    res.status(500).json({ message: 'Failed to delete sample' });
  }
});

export default router;
