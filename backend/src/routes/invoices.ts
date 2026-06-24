import { Router } from 'express';
import { prisma } from '../prisma';
import { loadPatientsFromFile, savePatientsToFile } from './patients';

const router = Router();
const useDb = Boolean(process.env.DATABASE_URL);
const db = prisma as any;

const sampleInvoices = [
  {
    id: 'INV-2025-0001',
    invoiceNumber: 'INV-0001',
    patient: 'Ramesh Kumar',
    patientId: 'PT-2025-0001',
    date: '2025-05-27T10:00:00.000Z',
    due: '2025-06-05T00:00:00.000Z',
    amount: 1320,
    status: 'Paid',
    paidAt: '2025-05-27T12:30:00.000Z',
  },
  {
    id: 'INV-2025-0002',
    invoiceNumber: 'INV-0002',
    patient: 'Anita Singh',
    patientId: 'PT-2025-0002',
    date: '2025-05-27T11:35:00.000Z',
    due: '2025-06-06T00:00:00.000Z',
    amount: 1298,
    status: 'Unpaid',
  },
];

// Create a new invoice
router.post('/', async (req, res) => {
  try {
    const invoice = req.body;
    if (!invoice.id) {
      invoice.id = `INV-${Date.now()}`;
    }
    if (!invoice.invoiceNumber) {
      invoice.invoiceNumber = `INV-${Math.floor(Math.random() * 100000).toString().padStart(5, '0')}`;
    }
    if (!invoice.date) {
      invoice.date = new Date().toISOString();
    }
    if (!invoice.due) {
      invoice.due = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    }
    if (!invoice.status) {
      invoice.status = 'Unpaid';
    }

    if (useDb) {
      sampleInvoices.push(invoice);
    } else {
      const patients = loadPatientsFromFile();
      const patient = patients.find(
        (p: any) => p.patientIdentifier === invoice.patientId || p.id === invoice.patientId
      );
      if (patient) {
        patient.invoices = [
          ...(patient.invoices ?? []),
          {
            id: invoice.id,
            invoiceNumber: invoice.invoiceNumber,
            amount: invoice.amount,
            tax: invoice.tax,
            totalAmount: invoice.totalAmount ?? invoice.amount,
            status: invoice.status,
            dueDate: invoice.due,
            issuedAt: invoice.date,
            paidAt: invoice.paidAt,
          },
        ];
        savePatientsToFile(patients);
      } else {
        sampleInvoices.push(invoice);
      }
    }

    return res.json({ data: invoice, message: 'Invoice created successfully' });
  } catch (err) {
    console.error('Error creating invoice:', err);
    return res.status(500).json({ message: 'Failed to create invoice' });
  }
});

// Fetch all invoices across all patients
router.get('/', async (_req, res) => {
  try {
    if (useDb) {
      const invoices = await db.invoice.findMany({
        orderBy: { issuedAt: 'desc' },
        include: {
          patient: {
            select: { patientIdentifier: true, firstName: true, lastName: true },
          },
        },
      });

      const formatted = invoices.map((inv: any) => ({
        id: inv.id,
        invoiceNumber: inv.invoiceNumber,
        patient: `${inv.patient.firstName} ${inv.patient.lastName}`,
        patientId: inv.patientId,
        date: inv.issuedAt,
        due: inv.dueDate,
        amount: inv.totalAmount || (inv.amount + inv.tax),
        status: inv.status === 'Paid' ? 'Paid' : inv.status === 'Due' ? 'Unpaid' : 'Overdue',
        paidAt: inv.paidAt,
        notes: inv.notes,
      }));

      return res.json({ data: formatted });
    }

    const patients = loadPatientsFromFile();
    const invoices = patients.flatMap((patient: any) =>
      (patient.invoices ?? []).map((inv: any) => ({
        id: inv.id,
        invoiceNumber: inv.invoiceNumber,
        patient: `${patient.firstName} ${patient.lastName}`,
        patientId: patient.patientIdentifier,
        date: inv.issuedAt,
        due: inv.dueDate,
        amount: inv.totalAmount ?? inv.amount,
        status: inv.status === 'Paid' ? 'Paid' : inv.status === 'Due' ? 'Unpaid' : 'Overdue',
        paidAt: inv.paidAt,
        notes: inv.notes,
      }))
    );

    return res.json({ data: invoices });
  } catch (err) {
    console.error('Error fetching invoices:', err);
    return res.status(500).json({ message: 'Failed to fetch invoices' });
  }
});

// Mark invoice as paid
router.patch('/:invoiceId/mark-paid', async (req, res) => {
  try {
    const { invoiceId } = req.params;

    if (useDb) {
      const invoice = await db.invoice.update({
        where: { id: invoiceId },
        data: { status: 'Paid', paidAt: new Date() },
        include: {
          patient: {
            select: { patientIdentifier: true, firstName: true, lastName: true },
          },
        },
      });

      return res.json({
        data: {
          id: invoice.id,
          invoiceNumber: invoice.invoiceNumber,
          patient: `${invoice.patient.firstName} ${invoice.patient.lastName}`,
          date: invoice.issuedAt,
          due: invoice.dueDate,
          amount: invoice.totalAmount,
          status: 'Paid',
          paidAt: invoice.paidAt,
        },
      });
    }

    const patients = loadPatientsFromFile();
    let updatedInvoice: any = null;
    for (const patient of patients) {
      const inv = (patient.invoices ?? []).find((i: any) => i.id === invoiceId);
      if (inv) {
        inv.status = 'Paid';
        inv.paidAt = new Date().toISOString();
        updatedInvoice = {
          ...inv,
          patient: `${patient.firstName} ${patient.lastName}`,
          patientId: patient.patientIdentifier,
          date: inv.issuedAt,
          due: inv.dueDate,
        };
        savePatientsToFile(patients);
        break;
      }
    }

    if (updatedInvoice) {
      return res.json({ data: updatedInvoice });
    }

    const sampleInv = sampleInvoices.find((inv) => inv.id === invoiceId);
    if (sampleInv) {
      sampleInv.status = 'Paid';
      sampleInv.paidAt = new Date().toISOString();
      return res.json({ data: sampleInv });
    }

    return res.status(404).json({ message: 'Invoice not found' });
  } catch (err: any) {
    console.error('Error marking invoice as paid:', err);
    return res.status(500).json({ message: 'Failed to update invoice' });
  }
});

// Delete invoice
router.delete('/:invoiceId', async (req, res) => {
  try {
    const { invoiceId } = req.params;

    if (useDb) {
      await db.invoice.delete({
        where: { id: invoiceId },
      });

      return res.json({ message: 'Invoice deleted successfully' });
    }

    const patients = loadPatientsFromFile();
    let deleted = false;
    for (const patient of patients) {
      const index = (patient.invoices ?? []).findIndex((inv: any) => inv.id === invoiceId);
      if (index > -1) {
        patient.invoices!.splice(index, 1);
        deleted = true;
        savePatientsToFile(patients);
        break;
      }
    }

    if (deleted) {
      return res.json({ message: 'Invoice deleted successfully' });
    }

    const sampleIndex = sampleInvoices.findIndex((inv) => inv.id === invoiceId);
    if (sampleIndex > -1) {
      sampleInvoices.splice(sampleIndex, 1);
      return res.json({ message: 'Invoice deleted successfully' });
    }

    return res.status(404).json({ message: 'Invoice not found' });
  } catch (err: any) {
    console.error('Error deleting invoice:', err);
    return res.status(500).json({ message: 'Failed to delete invoice' });
  }
});

export default router;

