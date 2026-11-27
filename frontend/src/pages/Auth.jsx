import { useState } from 'react';
import { api } from '../api';
import { DetailsFields, Field, PasswordField } from '../components/Fields';

export default function Auth({ onLogin }) {
  const [signup, setSignup] = useState(false);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    const body = Object.fromEntries(new FormData(event.currentTarget));
    try {
      if (signup) {
        const result = await api('/auth/signup', 'POST', body);
        setSignup(false);
        setMessage(result.message);
      } else {
        const result = await api('/auth/login', 'POST', body);
        localStorage.setItem('token', result.token);
        onLogin(result.user);
      }
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }

  return <main className="mx-auto max-w-md px-4 py-12">
    <h1 className="mb-2 text-center">Store Ratings</h1>
    <p className="mb-6 text-center text-gray-600">Find stores and share your rating.</p>
    <section className="panel">
      <h2>{signup ? 'Create an account' : 'Log in'}</h2>
      {message && <p role="status" className="mb-4 rounded bg-blue-50 p-3 text-sm">{message}</p>}
      <form key={signup ? 'signup' : 'login'} onSubmit={submit} className="space-y-4">
        {signup ? <><DetailsFields /><PasswordField /></> : <>
          <Field label="Email" name="email" type="email" autoComplete="email" />
          <Field label="Password" name="password" type="password" autoComplete="current-password" />
        </>}
        <button className="btn w-full" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Sign up' : 'Log in'}</button>
      </form>
      <button className="mt-4 text-sm text-blue-700 underline" onClick={() => { setSignup(!signup); setMessage(''); }}>
        {signup ? 'Already registered? Log in' : 'New user? Create an account'}
      </button>
    </section>
  </main>;
}
