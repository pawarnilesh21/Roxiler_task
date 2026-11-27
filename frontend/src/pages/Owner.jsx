import { useEffect, useState } from 'react';
import { api } from '../api';
import DataTable from '../components/DataTable';
import { showRating } from './Stores';

export default function Owner() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api('/owner/dashboard').then(setData).catch(error => setError(error.message)); }, []);
  if (error) return <p role="alert">{error}</p>;
  if (!data) return <p>Loading dashboard…</p>;
  if (!data.store) return <p className="panel">No store assigned yet. Ask the administrator to assign your store.</p>;
  return <section className="panel">
    <h2>{data.store.name}</h2>
    <p className="mb-6">Average rating: <strong>{showRating(data.store.rating)}</strong></p>
    <h3 className="mb-3 font-semibold">Users who rated your store</h3>
    <DataTable rows={data.ratings} columns={[
      { key: 'name', label: 'Name' }, { key: 'email', label: 'Email' },
      { key: 'rating', label: 'Rating', render: row => `${row.rating} / 5` }
    ]} />
  </section>;
}
