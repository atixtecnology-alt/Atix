import { PatientRow } from '../lib/types';

export const sidebarLinks = [
  'Dashboard',
  'Patients',
  'Test Entry',
  'Reports',
  'Billing',
  'Doctors',
  'Sample Tracking',
  'Analytics',
  'Inventory',
  'Settings',
  'Users & Roles',
  'System Logs',
];

export const statCards = [
  {
    title: "Today's Patients",
    value: '142',
    change: '+12.5%',
    compare: 'vs yesterday 126',
    icon: 'users',
    accent: 'from-sky-500 to-indigo-500',
  },
  {
    title: 'Pending Reports',
    value: '28',
    change: '-5.6%',
    compare: 'vs yesterday 21',
    icon: 'file-text',
    accent: 'from-violet-500 to-fuchsia-500',
  },
  {
    title: "Today's Revenue",
    value: '₹ 48,650',
    change: '+18.7%',
    compare: 'vs yesterday ₹ 41,020',
    icon: 'dollar-sign',
    accent: 'from-emerald-500 to-cyan-500',
  },
  {
    title: 'Critical Alerts',
    value: '7',
    change: '+2',
    compare: 'Requires attention',
    icon: 'alert-triangle',
    accent: 'from-rose-500 to-orange-400',
  },
];

export const revenueSeriesWeekly = [
  { day: 'Sat', value: 14000 },
  { day: 'Sun', value: 17000 },
  { day: 'Mon', value: 22000 },
  { day: 'Tue', value: 26000 },
  { day: 'Wed', value: 31000 },
  { day: 'Thu', value: 35000 },
  { day: 'Fri', value: 48650 },
];

export const revenueSeriesMonthly = [
  { day: 'Week 1', value: 94000 },
  { day: 'Week 2', value: 110000 },
  { day: 'Week 3', value: 127000 },
  { day: 'Week 4', value: 139000 },
];

export const revenueSeriesQuarterly = [
  { day: 'Q1', value: 420000 },
  { day: 'Q2', value: 465000 },
  { day: 'Q3', value: 520000 },
  { day: 'Q4', value: 545000 },
];

export const revenueSeries = revenueSeriesWeekly;

export const testAnalytics = [
  { name: 'Hematology', value: 35, label: '420', color: '#3B82F6' },
  { name: 'Biochemistry', value: 25, label: '300', color: '#8B5CF6' },
  { name: 'Microbiology', value: 15, label: '180', color: '#10B981' },
  { name: 'Serology', value: 15, label: '150', color: '#F59E0B' },
  { name: 'Others', value: 10, label: '120', color: '#94A3B8' },
];

export interface QuickAction {
  title: string;
  icon: string;
  width?: string;
  height?: string;
}

export const quickActions: QuickAction[] = [
  { title: 'New Patient', icon: 'New Patient', width: '100%', height: '4.5rem' },
  { title: 'Test Entry', icon: 'Test Entry', width: '100%', height: '4.5rem' },
  { title: 'Billing', icon: 'Billing', width: '100%', height: '4.5rem' },
  { title: 'Add Doctor', icon: 'Add Doctor', width: '100%', height: '4.5rem' },
];

export const aiAlerts = [
  {
    title: '3 abnormal CBC reports detected',
    subtitle: 'Require pathologist review',
    severity: 'warning',
  },
  {
    title: '5 pending approvals',
    subtitle: 'Reports waiting for sign off',
    severity: 'info',
  },
  {
    title: 'Low stock alert',
    subtitle: 'Some reagents are running low',
    severity: 'success',
  },
  {
    title: 'High critical cases',
    subtitle: '2 critical reports in last 1 hour',
    severity: 'danger',
  },
];

export const patientRows: PatientRow[] = [
  {
    id: 'PT-2025-0001',
    patientId: 'PT-2025-0001',
    name: 'Ramesh Kumar',
    age: 45,
    gender: 'Male',
    mobile: '+91 98765 43210',
    tests: 'CBC, LFT, KFT',
    status: 'REPORT_READY',
    payment: 'PAID',
    amount: 1290,
    createdAt: '2025-05-27T09:20:00Z',
  },
  {
    id: 'PT-2025-0002',
    patientId: 'PT-2025-0002',
    name: 'Anita Singh',
    age: 32,
    gender: 'Female',
    mobile: '+91 91234 56789',
    tests: 'Thyroid Profile',
    status: 'PENDING',
    payment: 'UNPAID',
    amount: 880,
    createdAt: '2025-05-27T11:15:00Z',
  },
  {
    id: 'PT-2025-0003',
    patientId: 'PT-2025-0003',
    name: 'Mohd. Javed',
    age: 52,
    gender: 'Male',
    mobile: '+91 99887 66554',
    tests: 'Lipid Profile',
    status: 'SAMPLE_COLLECTED',
    payment: 'PAID',
    amount: 1340,
    createdAt: '2025-05-26T14:05:00Z',
  },
  {
    id: 'PT-2025-0004',
    patientId: 'PT-2025-0004',
    name: 'Priya Sharma',
    age: 28,
    gender: 'Female',
    mobile: '+91 90123 45678',
    tests: 'Vitamin D, B12',
    status: 'PENDING',
    payment: 'UNPAID',
    amount: 1130,
    createdAt: '2025-05-26T16:40:00Z',
  },
  {
    id: 'PT-2025-0005',
    patientId: 'PT-2025-0005',
    name: 'Ayesha Khan',
    age: 38,
    gender: 'Female',
    mobile: '+91 93456 77123',
    tests: 'Urine Routine, Blood Culture',
    status: 'CRITICAL',
    payment: 'UNPAID',
    amount: 1620,
    createdAt: '2025-05-25T08:10:00Z',
  },
  {
    id: 'PT-2025-0006',
    patientId: 'PT-2025-0006',
    name: 'Vikram Patel',
    age: 50,
    gender: 'Male',
    mobile: '+91 94567 88211',
    tests: 'COVID-19 PCR',
    status: 'SAMPLE_COLLECTED',
    payment: 'PARTIAL',
    amount: 1180,
    createdAt: '2025-05-24T17:30:00Z',
  },
];
