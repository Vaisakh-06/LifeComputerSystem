import { useState, useEffect } from 'react';
import api from '../../api/axios';
import useAuthStore from '../../store/authStore';
import { Users, FolderKanban, ClipboardList, Package, AlertTriangle, DollarSign, TrendingUp, BarChart3 } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuthStore();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const endpoint = user?.role === 'WORKER'
          ? `/dashboard/worker/${user.userId}`
          : '/dashboard/admin';
        const res = await api.get(endpoint);
        if (res.data.success) setData(res.data.data);
      } catch (err) {
        console.error('Failed to load dashboard', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [user]);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '16rem' }}>
        <div style={{ width: '2rem', height: '2rem', border: '2px solid var(--color-primary)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  if (user?.role === 'WORKER') {
    return <WorkerDashboard data={data} user={user} />;
  }

  return <AdminDashboard data={data} user={user} />;
}

function StatCard({ label, value, icon: Icon, glowClass, colorClass, delay }) {
  return (
    <div className={`glass-card ${glowClass} animate-fade-in`} style={{ padding: '1.25rem', animationDelay: `${delay}s` }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <p style={{ color: 'var(--color-dark-400)', fontSize: '0.875rem', fontWeight: 500 }}>{label}</p>
          <p style={{ fontSize: '1.875rem', fontWeight: 700, color: 'white', marginTop: '0.25rem' }}>{value}</p>
        </div>
        <div className={colorClass} style={{ padding: '0.75rem', borderRadius: '0.75rem', background: 'rgba(30,41,59,0.5)' }}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  );
}

function AdminDashboard({ data, user }) {
  const stats = [
    { label: 'Total Employees', value: data?.totalEmployees || 0, icon: Users, glow: 'stat-glow-blue', color: 'text-primary-light' },
    { label: 'Active Projects', value: data?.activeProjects || 0, icon: FolderKanban, glow: 'stat-glow-green', color: 'text-success' },
    { label: 'Pending Tasks', value: data?.pendingTasks || 0, icon: ClipboardList, glow: 'stat-glow-amber', color: 'text-warning' },
    { label: 'Low Stock Items', value: data?.lowStockItems || 0, icon: AlertTriangle, glow: 'stat-glow-red', color: 'text-danger' },
  ];

  const financials = [
    { label: 'Total Revenue', value: `BHD ${Number(data?.totalRevenue || 0).toLocaleString()}`, icon: TrendingUp, glow: 'stat-glow-green', color: 'text-success' },
    { label: 'Monthly Revenue', value: `BHD ${Number(data?.monthlyRevenue || 0).toLocaleString()}`, icon: DollarSign, glow: 'stat-glow-blue', color: 'text-primary-light' },
    { label: 'Monthly Expenses', value: `BHD ${Number(data?.monthlyExpenses || 0).toLocaleString()}`, icon: BarChart3, glow: 'stat-glow-amber', color: 'text-warning' },
    { label: 'Pending Invoices', value: `BHD ${Number(data?.pendingInvoices || 0).toLocaleString()}`, icon: AlertTriangle, glow: 'stat-glow-purple', color: 'text-accent' },
  ];

  const netProfit = Number(data?.totalRevenue || 0) - Number(data?.totalExpenses || 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'white' }}>Dashboard</h1>
        <p style={{ color: 'var(--color-dark-400)', marginTop: '0.25rem' }}>Welcome back, {user?.fullName}. Here&apos;s your business overview.</p>
      </div>

      {/* Business KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
        {stats.map((stat, i) => (
          <StatCard key={i} label={stat.label} value={stat.value} icon={stat.icon} glowClass={stat.glow} colorClass={stat.color} delay={i * 0.1} />
        ))}
      </div>

      {/* Financial KPIs */}
      <div>
        <h2 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'white', marginBottom: '0.75rem' }}>Financial Overview</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          {financials.map((stat, i) => (
            <StatCard key={i} label={stat.label} value={stat.value} icon={stat.icon} glowClass={stat.glow} colorClass={stat.color} delay={(i + 4) * 0.1} />
          ))}
        </div>
      </div>

      {/* Bottom section */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
        <div className="glass-card animate-fade-in" style={{ padding: '1.5rem', animationDelay: '0.8s' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'white', marginBottom: '1rem' }}>Quick Stats</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="glass-card-light" style={{ padding: '1rem' }}>
              <p style={{ color: 'var(--color-dark-400)', fontSize: '0.875rem' }}>Total Customers</p>
              <p style={{ fontSize: '1.5rem', fontWeight: 700, color: 'white' }}>{data?.totalCustomers || 0}</p>
            </div>
            <div className="glass-card-light" style={{ padding: '1rem' }}>
              <p style={{ color: 'var(--color-dark-400)', fontSize: '0.875rem' }}>Completed Projects</p>
              <p style={{ fontSize: '1.5rem', fontWeight: 700, color: 'white' }}>{data?.completedProjects || 0}</p>
            </div>
            <div className="glass-card-light" style={{ padding: '1rem' }}>
              <p style={{ color: 'var(--color-dark-400)', fontSize: '0.875rem' }}>Inventory Items</p>
              <p style={{ fontSize: '1.5rem', fontWeight: 700, color: 'white' }}>{data?.totalInventoryItems || 0}</p>
            </div>
            <div className="glass-card-light" style={{ padding: '1rem' }}>
              <p style={{ color: 'var(--color-dark-400)', fontSize: '0.875rem' }}>Pending Leaves</p>
              <p style={{ fontSize: '1.5rem', fontWeight: 700, color: 'white' }}>{data?.pendingLeaveRequests || 0}</p>
            </div>
          </div>
        </div>

        <div className="glass-card animate-fade-in" style={{ padding: '1.5rem', animationDelay: '0.9s' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'white', marginBottom: '1rem' }}>Net Profit</h3>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '12rem' }}>
            <p style={{ color: 'var(--color-dark-400)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Revenue − Expenses</p>
            <p style={{ fontSize: '1.875rem', fontWeight: 700, color: netProfit >= 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>
              BHD {netProfit.toLocaleString()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function WorkerDashboard({ data, user }) {
  const stats = [
    { label: 'To Do', value: data?.myTasks || 0, glow: 'stat-glow-amber', color: 'text-warning' },
    { label: 'In Progress', value: data?.myInProgress || 0, glow: 'stat-glow-blue', color: 'text-primary-light' },
    { label: 'Completed', value: data?.myCompleted || 0, glow: 'stat-glow-green', color: 'text-success' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'white' }}>My Dashboard</h1>
        <p style={{ color: 'var(--color-dark-400)', marginTop: '0.25rem' }}>Welcome, {user?.fullName}.</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
        {stats.map((stat, i) => (
          <div key={i} className={`glass-card ${stat.glow} animate-fade-in`} style={{ padding: '1.5rem', animationDelay: `${i * 0.1}s` }}>
            <p style={{ color: 'var(--color-dark-400)', fontSize: '0.875rem', fontWeight: 500 }}>{stat.label}</p>
            <p className={stat.color} style={{ fontSize: '2.25rem', fontWeight: 700, marginTop: '0.5rem' }}>{stat.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
