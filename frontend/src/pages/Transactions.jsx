import { Filter, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import ErrorBanner from '../components/ErrorBanner';
import Loading from '../components/Loading';
import { useAuth } from '../context/AuthContext';
import { messageOf } from '../services/api';
import { financeService } from '../services/financeService';
import { currency, dateText } from '../utils/format';

const today = () => new Date().toISOString().slice(0, 10);
const emptyForm = () => ({
  accountId: '',
  amount: '',
  txnType: 'debit',
  merchant: '',
  categoryId: '',
  date: today(),
  location: '',
  tagIds: [],
});

export default function Transactions() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ categoryId: '', fromDate: '', toDate: '' });
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [newTagName, setNewTagName] = useState('');

  useEffect(() => {
    loadAll();
  }, [user.userId]);

  const loadAll = () => {
    setLoading(true);
    Promise.all([
      financeService.transactions(),
      financeService.accountsByUser(user.userId),
      financeService.categories(),
      financeService.tags(),
    ])
      .then(([txnData, accountData, categoryData, tagData]) => {
        setTransactions(txnData);
        setAccounts(accountData);
        setCategories(categoryData);
        setTags(tagData);
        setForm((current) => ({
          ...current,
          accountId: current.accountId || accountData[0]?.accountId || '',
          categoryId: current.categoryId || categoryData[0]?.categoryId || '',
        }));
      })
      .catch((err) => setError(messageOf(err)))
      .finally(() => setLoading(false));
  };

  const filteredTotal = useMemo(
    () => transactions.filter((txn) => txn.txnType === 'debit').reduce((sum, txn) => sum + Number(txn.amount), 0),
    [transactions],
  );

  const resetForm = () => {
    setEditingId(null);
    setForm({
      ...emptyForm(),
      accountId: accounts[0]?.accountId || '',
      categoryId: categories[0]?.categoryId || '',
    });
  };

  const payloadFromForm = () => ({
    ...form,
    accountId: Number(form.accountId),
    categoryId: Number(form.categoryId),
    amount: Number(form.amount),
    location: form.location || 'UNKNOWN',
    tagIds: form.tagIds.map(Number),
  });

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!form.accountId || !form.categoryId || !form.amount || !form.merchant || !form.date) {
      setError('Account, amount, merchant, category, and date are required');
      return;
    }
    setSaving(true);
    try {
      const payload = payloadFromForm();
      if (editingId) {
        const updated = await financeService.updateTransaction(editingId, payload);
        setTransactions((current) => current.map((txn) => (txn.txnId === editingId ? updated : txn)));
      } else {
        const created = await financeService.createTransaction(payload);
        setTransactions((current) => [created, ...current]);
      }
      resetForm();
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setSaving(false);
    }
  };

  const applyFilters = async () => {
    setLoading(true);
    setError('');
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
      setTransactions(await financeService.filterTransactions(params));
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (txn) => {
    setEditingId(txn.txnId);
    setForm({
      accountId: String(txn.accountId),
      amount: String(txn.amount),
      txnType: txn.txnType,
      merchant: txn.merchant,
      categoryId: String(txn.category?.categoryId || ''),
      date: txn.date,
      location: txn.location || '',
      tagIds: (txn.tags || []).map((tag) => String(tag.tagId)),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteTxn = async (txn) => {
    if (!window.confirm(`Delete transaction for ${txn.merchant}?`)) {
      return;
    }
    setSaving(true);
    setError('');
    try {
      await financeService.deleteTransaction(txn.txnId);
      setTransactions((current) => current.filter((item) => item.txnId !== txn.txnId));
      if (editingId === txn.txnId) {
        resetForm();
      }
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setSaving(false);
    }
  };

  const addTag = async (event) => {
    event.preventDefault();
    setError('');
    if (!newTagName.trim()) {
      setError('Tag name is required');
      return;
    }
    setSaving(true);
    try {
      const created = await financeService.createTag({ tagName: newTagName.trim() });
      setTags((current) => [created, ...current.filter((tag) => tag.tagId !== created.tagId)]);
      setNewTagName('');
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setSaving(false);
    }
  };

  const setSelectedTags = (event) => {
    setForm({
      ...form,
      tagIds: Array.from(event.target.selectedOptions, (option) => option.value),
    });
  };

  const accountName = (txn) =>
    txn.account?.providerName || accounts.find((account) => account.accountId === txn.accountId)?.providerName || 'Account';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Transactions</h1>
          <p className="mt-1 text-sm text-slate-500">Add, edit, delete, filter, and tag every money movement.</p>
        </div>
        <div className="panel px-4 py-3">
          <p className="text-xs font-semibold uppercase text-slate-400">Visible expenses</p>
          <p className="text-xl font-bold text-coral">{currency(filteredTotal)}</p>
        </div>
      </div>
      <ErrorBanner message={error} />

      <div className="grid gap-6 xl:grid-cols-[1fr_400px]">
        <section className="space-y-4">
          <div className="panel grid gap-3 p-4 md:grid-cols-[1fr_1fr_1fr_auto]">
            <select value={filters.categoryId} onChange={(e) => setFilters({ ...filters, categoryId: e.target.value })}>
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category.categoryId} value={category.categoryId}>{category.categoryName}</option>
              ))}
            </select>
            <input type="date" value={filters.fromDate} onChange={(e) => setFilters({ ...filters, fromDate: e.target.value })} />
            <input type="date" value={filters.toDate} onChange={(e) => setFilters({ ...filters, toDate: e.target.value })} />
            <button className="btn-secondary" onClick={applyFilters}>
              <Filter className="h-4 w-4" />
              Filter
            </button>
          </div>

          {loading ? <Loading label="Loading transactions" /> : (
            <div className="panel overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100 text-sm">
                  <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3 text-right">Amount</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Merchant</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Location</th>
                      <th className="px-4 py-3">Account</th>
                      <th className="px-4 py-3">Tags</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {transactions.map((txn) => (
                      <tr key={txn.txnId} className={editingId === txn.txnId ? 'bg-blue-50/50' : ''}>
                        <td className={`px-4 py-3 text-right font-bold ${txn.txnType === 'credit' ? 'text-mint' : 'text-coral'}`}>
                          {txn.txnType === 'credit' ? '+' : '-'}{currency(txn.amount)}
                        </td>
                        <td className="px-4 py-3 capitalize text-slate-600">{txn.txnType}</td>
                        <td className="px-4 py-3 font-semibold">{txn.merchant}</td>
                        <td className="px-4 py-3 text-slate-500">{txn.category?.categoryName}</td>
                        <td className="px-4 py-3 text-slate-500">{dateText(txn.date)}</td>
                        <td className="px-4 py-3 text-slate-500">{txn.location || 'UNKNOWN'}</td>
                        <td className="px-4 py-3 text-slate-500">{accountName(txn)}</td>
                        <td className="px-4 py-3">
                          <div className="flex min-w-32 flex-wrap gap-1">
                            {txn.tags?.map((tag) => (
                              <span key={tag.tagId} className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-500">{tag.tagName}</span>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-2">
                            <button className="btn-secondary px-2" onClick={() => startEdit(txn)} aria-label="Edit transaction">
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button className="btn-secondary px-2 text-coral" onClick={() => deleteTxn(txn)} aria-label="Delete transaction">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>

        <aside className="space-y-4">
          <section className="panel h-fit p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold">{editingId ? 'Edit transaction' : 'Add transaction'}</h2>
              {editingId && (
                <button className="btn-secondary px-2" type="button" onClick={resetForm} aria-label="Cancel edit">
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <form className="mt-4 space-y-4" onSubmit={submit}>
              <div>
                <label>Account</label>
                <select value={form.accountId} onChange={(e) => setForm({ ...form, accountId: e.target.value })}>
                  {accounts.map((account) => (
                    <option key={account.accountId} value={account.accountId}>{account.providerName}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label>Amount</label>
                  <input type="number" min="0.01" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
                </div>
                <div>
                  <label>Type</label>
                  <select value={form.txnType} onChange={(e) => setForm({ ...form, txnType: e.target.value })}>
                    <option value="debit">Debit</option>
                    <option value="credit">Credit</option>
                  </select>
                </div>
              </div>
              <div>
                <label>Merchant</label>
                <input value={form.merchant} onChange={(e) => setForm({ ...form, merchant: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label>Category</label>
                  <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                    {categories.map((category) => (
                      <option key={category.categoryId} value={category.categoryId}>{category.categoryName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label>Date</label>
                  <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                </div>
              </div>
              <div>
                <label>Location</label>
                <input placeholder="UNKNOWN" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
              </div>
              <div>
                <label>Tags</label>
                <select multiple size={Math.min(5, Math.max(3, tags.length))} value={form.tagIds} onChange={setSelectedTags}>
                  {tags.map((tag) => (
                    <option key={tag.tagId} value={tag.tagId}>{tag.tagName}</option>
                  ))}
                </select>
              </div>
              <button className="btn-primary w-full" disabled={saving || !accounts.length || !categories.length}>
                {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                {saving ? 'Saving...' : editingId ? 'Update transaction' : 'Add transaction'}
              </button>
            </form>
          </section>

          <section className="panel p-5">
            <h2 className="text-lg font-bold">Tags</h2>
            <form className="mt-4 flex gap-2" onSubmit={addTag}>
              <input value={newTagName} onChange={(e) => setNewTagName(e.target.value)} placeholder="New tag" />
              <button className="btn-secondary px-3" disabled={saving} aria-label="Add tag">
                <Plus className="h-4 w-4" />
              </button>
            </form>
            <div className="mt-4 flex flex-wrap gap-2">
              {tags.map((tag) => (
                <span key={tag.tagId} className="rounded-md bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                  {tag.tagName}
                </span>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
