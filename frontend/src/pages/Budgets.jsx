import { Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import ErrorBanner from '../components/ErrorBanner';
import Loading from '../components/Loading';
import { useAuth } from '../context/AuthContext';
import { messageOf } from '../services/api';
import { financeService } from '../services/financeService';
import { currency, pct } from '../utils/format';

export default function Budgets() {
  const { user } = useAuth();
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ categoryId: '', amount: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([financeService.budgetsByUser(user.userId), financeService.categories()])
      .then(([budgetData, categoryData]) => {
        setBudgets(budgetData);
        setCategories(categoryData);
        setForm((current) => ({ ...current, categoryId: current.categoryId || categoryData[0]?.categoryId || '' }));
      })
      .catch((err) => setError(messageOf(err)))
      .finally(() => setLoading(false));
  }, [user.userId]);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!form.categoryId || Number(form.amount) <= 0) {
      setError('Choose a category and enter a positive budget amount');
      return;
    }
    setSaving(true);
    try {
      const saved = await financeService.saveBudget({
        userId: user.userId,
        categoryId: Number(form.categoryId),
        amount: Number(form.amount),
      });
      setBudgets((current) => [saved, ...current.filter((item) => item.category.categoryId !== saved.category.categoryId)]);
      setForm({ ...form, amount: '' });
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <section className="space-y-4">
        <div>
          <h1 className="text-3xl font-bold">Budgets</h1>
          <p className="mt-1 text-sm text-slate-500">Compare planned category limits against actual spending.</p>
        </div>
        <ErrorBanner message={error} />
        {loading ? <Loading label="Loading budgets" /> : (
          <div className="grid gap-4">
            {budgets.map((budget) => {
              const percent = pct(budget.spent, budget.amount);
              return (
                <article key={budget.category.categoryId} className="panel p-5">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <h2 className="text-lg font-bold">{budget.category.categoryName}</h2>
                      <p className="mt-1 text-sm text-slate-500">{currency(budget.spent)} spent of {currency(budget.amount)}</p>
                    </div>
                    <p className={`text-xl font-bold ${percent > 85 ? 'text-coral' : 'text-mint'}`}>{percent}%</p>
                  </div>
                  <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full rounded-full ${percent > 85 ? 'bg-coral' : 'bg-mint'}`} style={{ width: `${percent}%` }} />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="panel h-fit p-5">
        <h2 className="text-lg font-bold">Set budget</h2>
        <form className="mt-4 space-y-4" onSubmit={submit}>
          <div>
            <label>Category</label>
            <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
              {categories.map((category) => (
                <option key={category.categoryId} value={category.categoryId}>{category.categoryName}</option>
              ))}
            </select>
          </div>
          <div>
            <label>Amount</label>
            <input type="number" min="0.01" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          </div>
          <button className="btn-primary w-full" disabled={saving}>
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save budget'}
          </button>
        </form>
      </section>
    </div>
  );
}
