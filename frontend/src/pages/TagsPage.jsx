import { Link2, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import ErrorBanner from '../components/ErrorBanner';
import Loading from '../components/Loading';
import { messageOf } from '../services/api';
import { financeService } from '../services/financeService';

export default function TagsPage() {
  const [tags, setTags] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [tagName, setTagName] = useState('');
  const [mapForm, setMapForm] = useState({ txnId: '', tagId: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([financeService.tags(), financeService.transactions()])
      .then(([tagData, txnData]) => {
        setTags(tagData);
        setTransactions(txnData);
        setMapForm({
          txnId: txnData[0]?.txnId || '',
          tagId: tagData[0]?.tagId || '',
        });
      })
      .catch((err) => setError(messageOf(err)))
      .finally(() => setLoading(false));
  }, []);

  const addTag = async (event) => {
    event.preventDefault();
    setError('');
    if (!tagName.trim()) {
      setError('Tag name is required');
      return;
    }
    setSaving(true);
    try {
      const created = await financeService.createTag({ tagName });
      setTags((current) => [created, ...current.filter((tag) => tag.tagId !== created.tagId)]);
      setMapForm((current) => ({ ...current, tagId: current.tagId || created.tagId }));
      setTagName('');
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setSaving(false);
    }
  };

  const assignTag = async (event) => {
    event.preventDefault();
    setError('');
    if (!mapForm.txnId || !mapForm.tagId) {
      setError('Choose a transaction and a tag');
      return;
    }
    setSaving(true);
    try {
      await financeService.mapTag({ txnId: Number(mapForm.txnId), tagId: Number(mapForm.tagId) });
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading label="Loading tags" />;

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
      <section className="space-y-4">
        <div>
          <h1 className="text-3xl font-bold">Tags</h1>
          <p className="mt-1 text-sm text-slate-500">Create labels and attach them to transaction records.</p>
        </div>
        <ErrorBanner message={error} />
        <div className="panel p-5">
          <h2 className="text-lg font-bold">Available tags</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span key={tag.tagId} className="rounded-md bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-600">
                {tag.tagName}
              </span>
            ))}
          </div>
        </div>
      </section>

      <aside className="space-y-4">
        <section className="panel p-5">
          <h2 className="text-lg font-bold">Add tag</h2>
          <form className="mt-4 space-y-4" onSubmit={addTag}>
            <div>
              <label>Tag name</label>
              <input value={tagName} onChange={(e) => setTagName(e.target.value)} />
            </div>
            <button className="btn-primary w-full" disabled={saving}>
              <Plus className="h-4 w-4" />
              Add tag
            </button>
          </form>
        </section>

        <section className="panel p-5">
          <h2 className="text-lg font-bold">Assign tag</h2>
          <form className="mt-4 space-y-4" onSubmit={assignTag}>
            <div>
              <label>Transaction</label>
              <select value={mapForm.txnId} onChange={(e) => setMapForm({ ...mapForm, txnId: e.target.value })}>
                {transactions.map((txn) => (
                  <option key={txn.txnId} value={txn.txnId}>{txn.merchant} - {txn.amount}</option>
                ))}
              </select>
            </div>
            <div>
              <label>Tag</label>
              <select value={mapForm.tagId} onChange={(e) => setMapForm({ ...mapForm, tagId: e.target.value })}>
                {tags.map((tag) => (
                  <option key={tag.tagId} value={tag.tagId}>{tag.tagName}</option>
                ))}
              </select>
            </div>
            <button className="btn-secondary w-full" disabled={saving}>
              <Link2 className="h-4 w-4" />
              Assign tag
            </button>
          </form>
        </section>
      </aside>
    </div>
  );
}
