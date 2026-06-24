import { PatientDto, PatientInvoice, PatientOrder } from '../api/patients';
import { PatientRow, PatientStatus, PaymentStatus } from './types';

const paymentStatusFromInvoices = (invoices?: PatientInvoice[]): PaymentStatus => {
  if (!Array.isArray(invoices) || !invoices.length) return 'UNPAID';
  const latest = invoices[0];
  if (!latest) return 'UNPAID';
  const status = latest.status?.toUpperCase();
  if (status === 'PAID') return 'PAID';
  if (status === 'PARTIAL') return 'PARTIAL';
  return 'UNPAID';
};

const patientStatusFromOrders = (orders?: PatientOrder[]): PatientStatus => {
  if (!Array.isArray(orders) || !orders.length) return 'PENDING';
  const latest = orders[0];
  const status = latest.status?.toUpperCase();

  if (status === 'COMPLETED' || status === 'REPORT_READY') return 'REPORT_READY';
  if (status === 'COLLECTED' || status === 'SAMPLE_COLLECTED' || status === 'IN_TRANSIT') return 'SAMPLE_COLLECTED';
  if (status === 'CRITICAL') return 'CRITICAL';
  return 'PENDING';
};

const formatPatientName = (patient: PatientDto) => `${patient.firstName ?? ''} ${patient.lastName ?? ''}`.trim() || 'Unknown Patient';

const getInvoiceAmount = (invoice: PatientInvoice) => invoice.totalAmount ?? invoice.amount ?? 0;

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

const formatDailyLabel = (date: Date) =>
  date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

const getInvoiceDayKey = (date: Date) => startOfDay(date).toISOString();

const getLatestInvoiceDate = (invoices: Array<{ date: Date; amount: number }>) =>
  invoices.reduce((latest, invoice) => (invoice.date > latest ? invoice.date : latest), new Date());

const createRange = (start: Date, count: number) =>
  Array.from({ length: count }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return date;
  });

export type AIAssistantAlert = {
  title: string;
  detail: string;
  type: 'warning' | 'info' | 'danger' | 'critical';
};

export function buildPatientRow(patient: PatientDto): PatientRow {
  const age = patient.dateOfBirth
    ? Math.max(0, new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear())
    : 0;
  const latestInvoice = Array.isArray(patient.invoices) && patient.invoices.length ? patient.invoices[0] : undefined;
  const testsCount = Array.isArray(patient.orders)
    ? new Set(
        patient.orders.flatMap((order) =>
          Array.isArray(order.tests)
            ? order.tests.map((test) => test.labTest?.code || test.labTest?.name || 'Unknown Test')
            : []
        )
      ).size
    : 0;
  
  const latestOrder = Array.isArray(patient.orders) && patient.orders.length ? patient.orders[0] : undefined;
  const latestTest = latestOrder?.tests?.[0]?.labTest?.name || '';
  const lastTestDate = latestOrder?.requestedAt ? new Date(latestOrder.requestedAt).toLocaleDateString('en-IN', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric' 
  }) : '';

  return {
    id: patient.id,
    patientId: patient.patientIdentifier || patient.id,
    name: formatPatientName(patient),
    email: patient.email || '',
    address: patient.address || '',
    guardian: patient.emergencyContact || '',
    age,
    gender: patient.gender || 'N/A',
    mobile: patient.phone || '',
    tests: testsCount.toString(),
    status: patientStatusFromOrders(patient.orders),
    payment: paymentStatusFromInvoices(patient.invoices),
    amount: latestInvoice ? getInvoiceAmount(latestInvoice) : undefined,
    createdAt: patient.createdAt,
    dateRegistered: patient.createdAt,
    lastTest: latestTest,
    lastTestDate: lastTestDate,
    lastVisitDate: latestOrder?.requestedAt ? new Date(latestOrder.requestedAt).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }) : '',
    referringDoctor: patient.doctor ? `${patient.doctor.firstName} ${patient.doctor.lastName}`.trim() : 'N/A',
  };
}

function getReferenceDate(invoices: Array<{ date: Date; amount: number }>) {
  if (!invoices.length) {
    return new Date();
  }
  return invoices.reduce((latest, invoice) => (invoice.date > latest.date ? invoice : latest)).date;
}

function getNormalizedOrderStatus(order: PatientOrder) {
  return (order.status ?? '').toUpperCase();
}

function hasOrderStatus(patient: PatientDto, statuses: string[]) {
  return Array.isArray(patient.orders)
    ? patient.orders.some((order) => statuses.includes(getNormalizedOrderStatus(order)))
    : false;
}

export function getAIAssistantAlerts(patients: PatientDto[]): AIAssistantAlert[] {
  const now = new Date();
  const criticalCount = patients.filter((patient) => hasOrderStatus(patient, ['CRITICAL'])).length;
  const pendingApprovals = patients.filter((patient) =>
    hasOrderStatus(patient, ['PENDING', 'SAMPLE_COLLECTED', 'IN_TRANSIT']) || !Array.isArray(patient.orders) || patient.orders.length === 0
  ).length;
  const overdueInvoices = patients.flatMap((patient) => (Array.isArray(patient.invoices) ? patient.invoices : [])).filter((invoice) => {
    const status = (invoice.status ?? '').toLowerCase();
    const dueDate = invoice.dueDate ? new Date(invoice.dueDate) : undefined;
    return status === 'due' || (dueDate instanceof Date && dueDate < now);
  }).length;
  const readyReports = patients.filter((patient) => hasOrderStatus(patient, ['COMPLETED', 'REPORT_READY'])).length;

  const alerts: AIAssistantAlert[] = [];

  if (criticalCount > 0) {
    alerts.push({
      title: `${criticalCount} critical cases flagged`,
      detail: 'Review patients with urgent lab findings immediately.',
      type: 'critical',
    });
  }

  if (pendingApprovals > 0) {
    alerts.push({
      title: `${pendingApprovals} pending approvals`,
      detail: 'Approve pending sample orders and report sign-offs.',
      type: 'warning',
    });
  }

  if (overdueInvoices > 0) {
    alerts.push({
      title: `${overdueInvoices} overdue invoices`,
      detail: 'Follow up on outstanding patient billing items.',
      type: 'danger',
    });
  }

  if (readyReports > 0) {
    alerts.push({
      title: `${readyReports} reports ready`,
      detail: 'Dispatch completed lab reports to patients.',
      type: 'info',
    });
  }

  if (alerts.length === 0) {
    alerts.push({
      title: 'No urgent lab alerts',
      detail: 'All current patient workflows are up to date.',
      type: 'info',
    });
  }

  return alerts.slice(0, 4);
}

export function getAIAssistantRecommendations(patients: PatientDto[]) {
  const criticalCount = patients.filter((patient) => hasOrderStatus(patient, ['CRITICAL'])).length;
  const pendingApprovals = patients.filter((patient) =>
    hasOrderStatus(patient, ['PENDING', 'SAMPLE_COLLECTED', 'IN_TRANSIT']) || !Array.isArray(patient.orders) || patient.orders.length === 0
  ).length;
  const overdueInvoices = patients.flatMap((patient) => (Array.isArray(patient.invoices) ? patient.invoices : [])).filter((invoice) => {
    const status = (invoice.status ?? '').toLowerCase();
    const dueDate = invoice.dueDate ? new Date(invoice.dueDate) : undefined;
    return status === 'due' || (dueDate instanceof Date && dueDate < new Date());
  }).length;

  const actions: string[] = [];
  if (criticalCount > 0) {
    actions.push(`Review ${criticalCount} critical case${criticalCount > 1 ? 's' : ''}`);
  }
  if (pendingApprovals > 0) {
    actions.push(`Approve ${pendingApprovals} pending approval${pendingApprovals > 1 ? 's' : ''}`);
  }
  if (overdueInvoices > 0) {
    actions.push(`Resolve ${overdueInvoices} overdue invoice${overdueInvoices > 1 ? 's' : ''}`);
  }
  if (actions.length === 0) {
    actions.push('No immediate actions required');
  }

  return actions;
}

export function getRevenueSeries(patients: PatientDto[], period: 'This Week' | 'This Month' | 'This Year') {
  const invoices: Array<{ date: Date; amount: number }> = patients.flatMap((patient) =>
    (Array.isArray(patient.invoices) ? patient.invoices : []).map((invoice) => ({
      date: invoice.issuedAt ? new Date(invoice.issuedAt) : new Date(),
      amount: getInvoiceAmount(invoice),
    }))
  );

  const invoiceGroups = invoices.reduce((map, invoice) => {
    const key = getInvoiceDayKey(invoice.date);
    map.set(key, (map.get(key) ?? 0) + invoice.amount);
    return map;
  }, new Map<string, number>());

  const referenceDate = invoices.length ? getReferenceDate(invoices) : new Date();
  const endDate = startOfDay(referenceDate);

  if (period === 'This Week') {
    const startDate = new Date(endDate);
    startDate.setDate(endDate.getDate() - 6);

    return createRange(startDate, 7).map((date) => ({
      day: formatDailyLabel(date),
      value: invoiceGroups.get(getInvoiceDayKey(date)) ?? 0,
    }));
  }

  if (period === 'This Month') {
    const startDate = new Date(endDate);
    startDate.setDate(endDate.getDate() - 27);
    const allDays = createRange(startDate, 28);

    return Array.from({ length: 4 }, (_, index) => {
      const sliceStart = index * 7;
      const sliceEnd = sliceStart + 7;
      const bucketDays = allDays.slice(sliceStart, sliceEnd);
      const bucketStart = bucketDays[0];
      const bucketEnd = bucketDays[bucketDays.length - 1];
      return {
        day: `${formatDailyLabel(bucketStart)} - ${formatDailyLabel(bucketEnd)}`,
        value: bucketDays.reduce(
          (sum, day) => sum + (invoiceGroups.get(getInvoiceDayKey(day)) ?? 0),
          0
        ),
      };
    });
  }

  // This Year: return 12 months aggregation
  if (period === 'This Year') {
    return Array.from({ length: 12 }, (_, index) => {
      const monthDate = new Date(endDate.getFullYear(), index, 1);
      const monthLabel = monthDate.toLocaleDateString('en-IN', { month: 'short' });
      const monthValue = invoices.reduce(
        (sum, invoice) =>
          invoice.date.getFullYear() === monthDate.getFullYear() && invoice.date.getMonth() === monthDate.getMonth()
            ? sum + invoice.amount
            : sum,
        0
      );
      return { day: monthLabel, value: monthValue };
    });
  }

  // Fallback (shouldn't happen with current allowed periods)
  return [];
}

export type AnalyticsPeriod = 'This Week' | 'This Month' | 'This Quarter';

function getPeriodStartDate(period: AnalyticsPeriod) {
  const now = new Date();
  const start = new Date(now);

  if (period === 'This Week') {
    start.setDate(now.getDate() - 6);
    return start;
  }

  if (period === 'This Month') {
    return new Date(now.getFullYear(), now.getMonth(), 1);
  }
  // This Quarter
  const quarter = Math.floor(now.getMonth() / 3);
  return new Date(now.getFullYear(), quarter * 3, 1);
}

export function getTestAnalytics(patients: PatientDto[], period: AnalyticsPeriod = 'This Month') {
  const startDate = getPeriodStartDate(period);
  const endDate = new Date();

  const counts = new Map<string, number>();
  const tests = patients.flatMap((patient) =>
    Array.isArray(patient.orders)
      ? patient.orders.flatMap((order) => {
          const requestedAt = order.requestedAt ? new Date(order.requestedAt) : undefined;
          if (!requestedAt || requestedAt < startDate || requestedAt > endDate) {
            return [];
          }
          return Array.isArray(order.tests)
            ? order.tests.map((test) => test.labTest?.name || test.labTest?.code || 'Other')
            : [];
        })
      : []
  );

  tests.forEach((value) => {
    const key = String(value).split(' ')[0] || 'Other';
    counts.set(key, (counts.get(key) ?? 0) + 1);
  });

  const total = Array.from(counts.values()).reduce((sum, value) => sum + value, 0);
  if (total === 0) {
    return [
      { name: 'General', value: 100, label: '0', color: '#3B82F6' },
    ];
  }

  const colors = ['#3B82F6', '#10B981', '#8B5CF6', '#F97316', '#EF4444', '#0369A1'];
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([name, count], index) => ({
      name,
      value: Math.round((count / total) * 100),
      label: String(count),
      color: colors[index] ?? '#94A3B8',
    }));
}

export function getTodayRevenue(patients: PatientDto[]) {
  const today = new Date();
  const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

  return patients
    .flatMap((patient) => (Array.isArray(patient.invoices) ? patient.invoices : []))
    .filter((invoice) => {
      if (!invoice.issuedAt) return false;
      const invoiceDate = new Date(invoice.issuedAt);
      return invoiceDate >= startOfDay && invoiceDate < endOfDay;
    })
    .reduce((sum, invoice) => sum + getInvoiceAmount(invoice), 0);
}
