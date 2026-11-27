import { useEffect, useState } from 'react';
import { api } from './api';
import Auth from './pages/Auth';
import Admin, { roleNames } from './pages/Admin';
import Stores from './pages/Stores';
import Owner from './pages/Owner';
import Password from './pages/Password';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState('dashboard');

  useEffect(() => {
    if (!localStorage.getItem('token')) { setLoading(false); return; }
    api('/auth/me').then(setUser).catch(() => localStorage.removeItem('token')).finally(() => setLoading(false));
  }, []);

  function logout() {
    localStorage.removeItem('token');
    setUser(null);
    setPage('dashboard');
  }

  if (loading) return <p className="p-8">Loading…</p>;
  if (!user) return <Auth onLogin={setUser} />;

  return <>
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <div><h1>Store Ratings</h1><p className="mt-1 text-sm text-gray-600">{user.name} · {roleNames[user.role]}</p></div>
        <nav className="flex flex-wrap gap-2" aria-label="Main navigation">
          <button className={page === 'dashboard' ? 'btn' : 'btn-secondary'} onClick={() => setPage('dashboard')}>{user.role === 'user' ? 'Stores' : 'Dashboard'}</button>
          <button className={page === 'password' ? 'btn' : 'btn-secondary'} onClick={() => setPage('password')}>Change password</button>
          <button className="btn-secondary" onClick={logout}>Log out</button>
        </nav>
      </div>
    </header>
    <main className="mx-auto max-w-6xl px-4 py-6">
      {page === 'password' ? <Password /> : user.role === 'admin' ? <Admin /> : user.role === 'owner' ? <Owner /> : <Stores />}
    </main>
  </>;
}
