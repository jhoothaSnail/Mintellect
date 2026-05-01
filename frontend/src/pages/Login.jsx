import { BadgeDollarSign } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import ErrorBanner from '../components/ErrorBanner';
import { useAuth } from '../context/AuthContext';
import { messageOf } from '../services/api';

export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) return <Navigate to="/" replace />;

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!form.email || !form.password) {
      setError('Email and password are required');
      return;
    }
    setLoading(true);
    try {
      await login(form);
      navigate('/');
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to review balances, spending, budgets, and tags.">
      <form className="space-y-4" onSubmit={submit}>
        <ErrorBanner message={error} />
        <div>
          <label>Email</label>
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div>
          <label>Password</label>
          <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>
        <button className="btn-primary w-full" disabled={loading}>
          {loading ? 'Signing in...' : 'Login'}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-500">
        New to Mintellect? <Link className="font-semibold text-marine" to="/register">Create an account</Link>
      </p>
    </AuthShell>
  );
}

function AuthShell({ title, subtitle, children }) {
  return (
    <main className="grid min-h-screen bg-paper lg:grid-cols-[1fr_440px]">
      <section className="hidden items-center justify-center bg-ink px-12 text-white lg:flex">
        <div className="max-w-xl">
          <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-lg bg-white text-ink">
            <BadgeDollarSign className="h-8 w-8" />
          </div>
          <h1 className="text-5xl font-bold leading-tight">Mintellect</h1>
          <p className="mt-5 text-lg text-slate-300">A clear cockpit for accounts, spending categories, budgets, and tagged transactions.</p>
          <div className="mt-10 grid grid-cols-3 gap-3">
            {['Balance', 'Budgets', 'Tags'].map((item) => (
              <div key={item} className="rounded-lg bg-white/10 p-4">
                <p className="text-sm font-semibold">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="flex items-center justify-center px-4 py-10">
        <div className="panel w-full max-w-md p-6">
          <div className="mb-6">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-md bg-ink text-white lg:hidden">
              <BadgeDollarSign className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-bold">{title}</h2>
            <p className="mt-2 text-sm text-slate-500">{subtitle}</p>
          </div>
          {children}
        </div>
      </section>
    </main>
  );
}
