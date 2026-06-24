import { API_BASE, fetcher } from '.';

export type InvoiceDto = {
  id: string;
  patient: string;
  date: string;
  due: string;
  amount: number;
  status: 'Paid' | 'Unpaid' | 'Overdue';
  patientId?: string;
  invoiceNumber?: string;
  paidAt?: string;
  notes?: string;
};

export type BillingStats = {
  total: number;
  paid: number;
  outstanding: number;
  overdue: number;
};

// Fetch all invoices
export async function getInvoices() {
  try {
    const response = await fetch(`${API_BASE}/invoices`, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      return [];
    }

    return (payload.data as InvoiceDto[]) || [];
  } catch (err) {
    console.error('Error fetching invoices:', err);
    return [];
  }
}

// Update invoice status
export async function updateInvoiceStatus(invoiceId: string, status: 'Paid' | 'Unpaid' | 'Overdue') {
  try {
    const res = await fetcher<InvoiceDto>(`invoices/${encodeURIComponent(invoiceId)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    return res.data;
  } catch (err) {
    throw err;
  }
}

// Mark invoice as paid
export async function markInvoiceAsPaid(invoiceId: string) {
  try {
    const res = await fetcher<InvoiceDto>(`invoices/${encodeURIComponent(invoiceId)}/mark-paid`, {
      method: 'PATCH',
      body: JSON.stringify({ paidAt: new Date().toISOString() }),
    });
    return res.data;
  } catch (err) {
    throw err;
  }
}

// Create new invoice
export async function createInvoice(invoice: any) {
  try {
    const res = await fetcher<InvoiceDto>(`invoices`, {
      method: 'POST',
      body: JSON.stringify(invoice),
    });
    return res.data;
  } catch (err) {
    throw err;
  }
}

// Delete invoice
export async function deleteInvoice(invoiceId: string) {
  try {
    const res = await fetcher<null>(`invoices/${encodeURIComponent(invoiceId)}`, {
      method: 'DELETE',
    });
    return res.data;
  } catch (err) {
    throw err;
  }
}

// Calculate billing stats from invoices
export function calculateBillingStats(invoices: InvoiceDto[]): BillingStats {
  const stats: BillingStats = {
    total: 0,
    paid: 0,
    outstanding: 0,
    overdue: 0,
  };

  invoices.forEach((invoice) => {
    stats.total += invoice.amount;
    if (invoice.status === 'Paid') {
      stats.paid += invoice.amount;
    } else if (invoice.status === 'Overdue') {
      stats.overdue += invoice.amount;
    } else {
      stats.outstanding += invoice.amount;
    }
  });

  return stats;
}

export async function getRevenueSeries() {
  try {
    const res = await fetcher<{ date: string; value: number }[]>('billing/revenue');
    return res.data;
  } catch (err) {
    throw err;
  }
}
