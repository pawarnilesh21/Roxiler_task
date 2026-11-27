import { useState } from 'react';
import { api } from '../api';
import { Field, PasswordField } from '../components/Fields';

export default function Password() {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    try {
      const result = await api('/auth/password', 'PUT', Object.fromEntries(new FormData(form)));
      setMessage(result.message);
      form.reset();
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }
  return <section className="panel max-w-md">
    <h2>Change password</h2>
    {message && <p role="status" className="mb-4 text-sm">{message}</p>}
    <form onSubmit={submit} className="space-y-4">
      <Field label="Current password" name="currentPassword" type="password" autoComplete="current-password" />
      <PasswordField name="newPassword" label="New password" />
      <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Update password'}</button>
    </form>
  </section>;
}
