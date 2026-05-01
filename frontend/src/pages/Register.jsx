import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import ErrorBanner from '../components/ErrorBanner';
import { useAuth } from '../context/AuthContext';
import { messageOf } from '../services/api';

export default function Register() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', monthlyIncome: '', savingGoal: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) return <Navigate to="/" replace />;

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!form.name || !form.email || form.password.length < 6 || Number(form.monthlyIncome || 0) < 0 || Number(form.savingGoal || 0) < 0) {
      setError('Name, email, a 6 character password, and valid finance goals are required');
      return;
    }
    setLoading(true);
    try {
      await register({
        ...form,
        monthlyIncome: Number(form.monthlyIncome || 0),
        savingGoal: Number(form.savingGoal || 0),
      });
      navigate('/');
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-4 py-10">
      <section className="panel w-full max-w-md p-6">
        <h1 className="text-2xl font-bold">Create your account</h1>
        <p className="mt-2 text-sm text-slate-500">Start with secure access, then add accounts and transactions.</p>
        <form className="mt-6 space-y-4" onSubmit={submit}>
          <ErrorBanner message={error} />
          <div>
            <label>Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label>Email</label>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label>Password</label>
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label>Monthly income</label>
              <input type="number" min="0" step="0.01" value={form.monthlyIncome} onChange={(e) => setForm({ ...form, monthlyIncome: e.target.value })} />
            </div>
            <div>
              <label>Saving goal</label>
              <input type="number" min="0" step="0.01" value={form.savingGoal} onChange={(e) => setForm({ ...form, savingGoal: e.target.value })} />
            </div>
          </div>
          <button className="btn-primary w-full" disabled={loading}>
            {loading ? 'Creating...' : 'Register'}
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-500">
          Already registered? <Link className="font-semibold text-marine" to="/login">Login</Link>
        </p>
      </section>
    </main>
  );
}
