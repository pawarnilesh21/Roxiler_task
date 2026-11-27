import { useEffect, useState } from 'react';
import { api } from '../api';
import DataTable from '../components/DataTable';

export const showRating = value => value == null ? 'No ratings yet' : `${Number(value).toFixed(1)} / 5`;

export default function Stores({ admin = false }) {
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({ name: '', address: '', email: '' });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(null);

  async function load() { setStores(await api('/stores')); }
  useEffect(() => { load().catch(error => setMessage(error.message)).finally(() => setLoading(false)); }, []);

  async function saveRating(event, id) {
    event.preventDefault();
    const rating = Number(new FormData(event.currentTarget).get('rating'));
    setSaving(id);
    try {
      await api(`/stores/${id}/rating`, 'PUT', { rating });
      await load();
      setMessage('Rating saved.');
    } catch (error) { setMessage(error.message); }
    finally { setSaving(null); }
  }

  const rows = stores.filter(store => Object.entries(filters).every(([key, value]) => store[key].toLowerCase().includes(value.toLowerCase())));
  const columns = [
    { key: 'name', label: 'Name' },
    ...(admin ? [{ key: 'email', label: 'Email' }] : []),
    { key: 'address', label: 'Address' },
    { key: 'rating', label: 'Overall rating', render: row => showRating(row.rating) },
    ...(!admin ? [
      { key: 'my_rating', label: 'Your rating', render: row => row.my_rating ? `${row.my_rating} / 5` : 'Not rated' },
      { key: 'action', label: 'Rate store', sortable: false, render: row =>
        <form className="flex min-w-48 gap-2" onSubmit={event => saveRating(event, row.id)}>
          <select key={`${row.id}-${row.my_rating}`} name="rating" aria-label={`Rating for ${row.name}`} required defaultValue={row.my_rating || ''}>
            <option value="" disabled>Choose</option>
            {[1, 2, 3, 4, 5].map(value => <option key={value} value={value}>{value}</option>)}
          </select>
          <button className="btn" disabled={saving === row.id}>{row.my_rating ? 'Update' : 'Submit'}</button>
        </form> }
    ] : [])
  ];
  return <section className="panel">
    <h2>Stores</h2>
    <div className="mb-4 grid gap-3 sm:grid-cols-3">
      {(admin ? ['name', 'email', 'address'] : ['name', 'address']).map(key => <label key={key}>
        Search by {key}<input className="mt-1" value={filters[key]} onChange={event => setFilters({ ...filters, [key]: event.target.value })} />
      </label>)}
    </div>
    {message && <p role="status" className="mb-3 text-sm">{message}</p>}
    {loading ? <p>Loading stores…</p> : <DataTable columns={columns} rows={rows} />}
  </section>;
}
