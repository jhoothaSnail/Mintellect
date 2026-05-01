import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import ErrorBanner from '../components/ErrorBanner';
import Loading from '../components/Loading';
import { useAuth } from '../context/AuthContext';
import { messageOf } from '../services/api';
import { financeService } from '../services/financeService';
import { currency } from '../utils/format';

export default function Accounts() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState({ sourceType: 'BANK', providerName: '', balance: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    financeService.accountsByUser(user.userId)
      .then(setAccounts)
      .catch((err) => setError(messageOf(err)))
      .finally(() => setLoading(false));
  };

  useEffect(load, [user.userId]);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!form.providerName || Number(form.balance) < 0) {
      setError('Provider name and a valid balance are required');
      return;
    }
    setSaving(true);
    try {
      const created = await financeService.createAccount({ ...form, userId: user.userId, balance: Number(form.balance) });
      setAccounts((current) => [created, ...current]);
      setForm({ sourceType: 'BANK', providerName: '', balance: '' });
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
          <h1 className="text-3xl font-bold">Accounts</h1>
          <p className="mt-1 text-sm text-slate-500">Track balances by provider and source.</p>
        </div>
        <ErrorBanner message={error} />
        {loading ? <Loading label="Loading accounts" /> : (
          <div className="grid gap-4 md:grid-cols-2">
            {accounts.map((account) => (
              <article key={account.accountId} className="panel p-5">
                <p className="text-sm font-semibold uppercase text-slate-400">{account.sourceType}</p>
                <h2 className="mt-2 text-xl font-bold">{account.providerName}</h2>
                <p className="mt-4 text-3xl font-bold text-mint">{currency(account.balance)}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="panel h-fit p-5">
        <h2 className="text-lg font-bold">Add account</h2>
        <form className="mt-4 space-y-4" onSubmit={submit}>
          <div>
            <label>Source type</label>
            <select value={form.sourceType} onChange={(e) => setForm({ ...form, sourceType: e.target.value })}>
              <option value="BANK">Bank</option>
              <option value="CASH">Cash</option>
              <option value="UPI">UPI</option>
              <option value="CARD">Card</option>
            </select>
          </div>
          <div>
            <label>Provider name</label>
            <input value={form.providerName} onChange={(e) => setForm({ ...form, providerName: e.target.value })} />
          </div>
          <div>
            <label>Balance</label>
            <input type="number" min="0" step="0.01" value={form.balance} onChange={(e) => setForm({ ...form, balance: e.target.value })} />
          </div>
          <button className="btn-primary w-full" disabled={saving}>
            <Plus className="h-4 w-4" />
            {saving ? 'Saving...' : 'Add account'}
          </button>
        </form>
      </section>
    </div>
  );
}
