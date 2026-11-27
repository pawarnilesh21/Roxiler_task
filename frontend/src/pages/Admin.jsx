import { useEffect, useState } from 'react';
import { api } from '../api';
import { DetailsFields, PasswordField } from '../components/Fields';
import DataTable from '../components/DataTable';
import Stores, { showRating } from './Stores';

export const roleNames = { admin: 'System Administrator', user: 'Normal User', owner: 'Store Owner' };

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [tab, setTab] = useState('users');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState(null);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });

  async function load() {
    const [counts, people] = await Promise.all([api('/admin/stats'), api('/admin/users')]);
    setStats(counts);
    setUsers(people);
  }
  useEffect(() => { load().catch(error => setMessage(error.message)); }, []);

  async function create(event, type) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    if (type === 'stores') body.owner_id = Number(body.owner_id);
    setBusy(true);
    setMessage('');
    try {
      await api(`/admin/${type}`, 'POST', body);
      form.reset();
      await load();
      setMessage(type === 'stores' ? 'Store added.' : 'User added.');
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }

  const rows = users.filter(user => Object.entries(filters).every(([key, value]) =>
    key === 'role' ? !value || user.role === value : user[key].toLowerCase().includes(value.toLowerCase())
  ));

  return <div className="space-y-5">
    <h2>Admin dashboard</h2>
    <div className="grid gap-4 sm:grid-cols-3">
      {['users', 'stores', 'ratings'].map(key => <div className="panel" key={key}>
        <p className="text-sm text-gray-600">Total {key}</p><p className="mt-2 text-2xl font-bold">{stats ? stats[key] : '…'}</p>
      </div>)}
    </div>
    <nav className="flex flex-wrap gap-2" aria-label="Admin sections">
      {[['users', 'Users'], ['stores', 'Stores'], ['add-user', 'Add user'], ['add-store', 'Add store']].map(([key, label]) =>
        <button key={key} className={tab === key ? 'btn' : 'btn-secondary'} onClick={() => { setTab(key); setMessage(''); setSelected(null); }}>{label}</button>
      )}
    </nav>
    {message && <p role="status" className="rounded bg-blue-50 p-3 text-sm">{message}</p>}
    {tab === 'stores' && <Stores admin />}
    {tab === 'users' && <section className="panel">
      <h2>Users</h2>
      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {['name', 'email', 'address'].map(key => <label key={key}>Filter by {key}
          <input className="mt-1" value={filters[key]} onChange={event => setFilters({ ...filters, [key]: event.target.value })} />
        </label>)}
        <label>Role<select className="mt-1" value={filters.role} onChange={event => setFilters({ ...filters, role: event.target.value })}>
          <option value="">All roles</option>{Object.entries(roleNames).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select></label>
      </div>
      <DataTable rows={rows} columns={[
        { key: 'name', label: 'Name' }, { key: 'email', label: 'Email' }, { key: 'address', label: 'Address' },
        { key: 'role', label: 'Role', render: row => roleNames[row.role] },
        { key: 'details', label: 'Details', sortable: false, render: row => <button className="text-blue-700 underline" onClick={() => setSelected(row)}>View details</button> }
      ]} />
      {selected && <div className="mt-4 rounded border border-gray-200 p-4">
        <h3 className="mb-2 font-semibold">User details</h3>
        <p>Name: {selected.name}</p><p>Email: {selected.email}</p><p>Address: {selected.address}</p><p>Role: {roleNames[selected.role]}</p>
        {selected.role === 'owner' && <><p>Store: {selected.store_name || 'Not assigned'}</p><p>Rating: {showRating(selected.rating)}</p></>}
        <button className="btn-secondary mt-3" onClick={() => setSelected(null)}>Close</button>
      </div>}
    </section>}
    {tab === 'add-user' && <section className="panel max-w-lg">
      <h2>Add user</h2>
      <form onSubmit={event => create(event, 'users')} className="space-y-4">
        <DetailsFields /><PasswordField />
        <label>Role<select className="mt-1" name="role" defaultValue="user">
          {Object.entries(roleNames).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select></label>
        <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Add user'}</button>
      </form>
    </section>}
    {tab === 'add-store' && <section className="panel max-w-lg">
      <h2>Add store</h2>
      <p className="mb-4 text-sm text-gray-600">Create a Store Owner account in “Add user” first. Each owner can have one store.</p>
      <form onSubmit={event => create(event, 'stores')} className="space-y-4">
        <DetailsFields />
        <label>Store owner<select className="mt-1" name="owner_id" required defaultValue="">
          <option value="" disabled>Select an owner</option>
          {users.filter(user => user.role === 'owner' && !user.store_name).map(user => <option key={user.id} value={user.id}>{user.name} ({user.email})</option>)}
        </select></label>
        <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Add store'}</button>
      </form>
    </section>}
  </div>;
}
