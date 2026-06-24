import { StatCard } from '../components/StatCard';
import './UsersRolesPage.css';

const users = [
  { name: 'Rekha Sharma', email: 'rekha@lab.com', role: 'Receptionist', status: 'Active' },
  { name: 'Dr. Neha Verma', email: 'neha@lab.com', role: 'Pathologist', status: 'Active' },
  { name: 'Karan Joshi', email: 'karan@lab.com', role: 'Lab Admin', status: 'Active' },
  { name: 'Pooja Singh', email: 'pooja@lab.com', role: 'Technician', status: 'On Leave' },
];

const roles = [
  { name: 'SUPER_ADMIN', users: 2 },
  { name: 'LAB_ADMIN', users: 1 },
  { name: 'PATHOLOGIST', users: 5 },
  { name: 'TECHNICIAN', users: 8 },
  { name: 'RECEPTIONIST', users: 3 },
];

export function UsersRolesPage() {
  const statCards = [
    {
      title: 'Total Users',
      value: String(users.length),
      change: '+1',
      compare: 'this month',
      icon: 'users',
      accent: 'from-blue-500 to-indigo-500',
    },
    {
      title: 'Active',
      value: String(users.filter(u => u.status === 'Active').length),
      change: '+2',
      compare: 'online now',
      icon: 'users',
      accent: 'from-emerald-500 to-cyan-500',
    },
    {
      title: 'Total Roles',
      value: String(roles.length),
      change: '+0',
      compare: 'well managed',
      icon: 'file-text',
      accent: 'from-violet-500 to-fuchsia-500',
    },
    {
      title: 'On Leave',
      value: String(users.filter(u => u.status !== 'Active').length),
      change: '-1',
      compare: 'returning',
      icon: 'alert-triangle',
      accent: 'from-orange-500 to-red-500',
    },
  ];

  return (
    <div className="users-roles-shell">
      <section className="card-panel dashboard-header-card">
        <div className="dashboard-header__top">
          <div>
            <p className="dashboard-header__label">Users & Roles</p>
            <h1 className="dashboard-header__title page-title">
              Manage team access and permissions
            </h1>
          </div>
        </div>

        <div className="dashboard-stats-grid">
          {statCards.map((card, index) => (
            <StatCard key={card.title} index={index} card={card} />
          ))}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <section className="card-panel rounded-[28px] border border-white/20 bg-white/80 p-6 shadow-glass">
          <h2 className="text-xl font-semibold text-slate-950">Role Overview</h2>
          <p className="text-sm text-slate-600 mt-2">Review how many users are assigned to each role.</p>
          <div className="mt-6 space-y-4">
            {roles.map((role) => (
              <div key={role.name} className="rounded-3xl border border-slate-200 bg-slate-50 p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-950">{role.name}</p>
                  <p className="text-sm text-slate-600">{role.users} assigned users</p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{role.users}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="card-panel rounded-[28px] border border-white/20 bg-white/80 p-6 shadow-glass">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-950">Active Users</h2>
              <p className="text-sm text-slate-600 mt-2">Control access and quickly review current accounts.</p>
            </div>
            <button className="patients-page-button" type="button">Manage Roles</button>
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="min-w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600">
                  <th className="py-3 pr-6">Name</th>
                  <th className="py-3 pr-6">Email</th>
                  <th className="py-3 pr-6">Role</th>
                  <th className="py-3 pr-6">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {users.map((user) => (
                  <tr key={user.email}>
                    <td className="py-4 pr-6 font-medium text-slate-900">{user.name}</td>
                    <td className="py-4 pr-6 text-slate-600">{user.email}</td>
                    <td className="py-4 pr-6 text-slate-900">{user.role}</td>
                    <td className="py-4 pr-6 text-slate-600">{user.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

