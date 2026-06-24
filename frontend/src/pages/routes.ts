export const appRoutes = [
  { name: 'Dashboard', path: '/dashboard' },
  { name: 'Patients', path: '/patients' },
  { name: 'Test Entry', path: '/test-entry' },
  { name: 'Reports', path: '/reports' },
  { name: 'Billing', path: '/billing' },
  { name: 'Generate Bill', path: '/generate-bill' },
  { name: 'Doctors', path: '/doctors' },
  { name: 'Sample Tracking', path: '/sample-tracking' },
  { name: 'Analytics', path: '/analytics' },
  { name: 'AI Assistant', path: '/ai-assistant' },
  { name: 'Inventory', path: '/inventory' },
  { name: 'Settings', path: '/settings' },
  { name: 'Users & Roles', path: '/users-and-roles' },
  { name: 'System Logs', path: '/system-logs' },
];

export function getRoutePath(name: string) {
  return appRoutes.find((route) => route.name === name)?.path ?? '/dashboard';
}
