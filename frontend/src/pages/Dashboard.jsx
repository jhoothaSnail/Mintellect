import { ArrowDownCircle, Landmark, PieChart as PieIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import ErrorBanner from '../components/ErrorBanner';
import Loading from '../components/Loading';
import StatCard from '../components/StatCard';
import { messageOf } from '../services/api';
import { financeService } from '../services/financeService';
import { currency } from '../utils/format';

const COLORS = ['#2563eb', '#10b981', '#f9735b', '#7c3aed', '#14b8a6', '#f59e0b'];
const monthName = (month) => new Date(2026, Number(month || 1) - 1, 1).toLocaleString('en-IN', { month: 'short' });

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    financeService.dashboard()
      .then(setData)
      .catch((err) => setError(messageOf(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading label="Loading dashboard" />;

  const spending = data?.categorySpending || [];
  const monthlySpending = (data?.monthlySpending || []).map((item) => ({
    ...item,
    label: `${monthName(item.month)} ${item.year}`,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">Balances, expenses, and category trends at a glance.</p>
      </div>
      <ErrorBanner message={error} />

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Total balance" value={currency(data?.totalBalance)} subtitle="Across all accounts" icon={Landmark} tone="mint" />
        <StatCard title="Total expenses" value={currency(data?.totalExpenses)} subtitle="Recorded debit transactions" icon={ArrowDownCircle} tone="coral" />
        <StatCard title="Categories tracked" value={spending.length} subtitle="With spending activity" icon={PieIcon} tone="marine" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="panel p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold">Category spending</h2>
            <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-500">Bar</span>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={spending}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="categoryName" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={(value) => `₹${value}`} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => currency(value)} />
                <Bar dataKey="total" radius={[6, 6, 0, 0]} fill="#2563eb" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel p-5">
          <h2 className="mb-4 text-lg font-bold">Spending mix</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={spending} dataKey="total" nameKey="categoryName" innerRadius={62} outerRadius={105} paddingAngle={2}>
                  {spending.map((entry, index) => (
                    <Cell key={entry.categoryId} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => currency(value)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section className="panel p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">Monthly spending trend</h2>
          <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-500">Trend</span>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthlySpending}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis tickFormatter={(value) => `₹${value}`} tick={{ fontSize: 12 }} />
              <Tooltip formatter={(value) => currency(value)} />
              <Line type="monotone" dataKey="total" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
