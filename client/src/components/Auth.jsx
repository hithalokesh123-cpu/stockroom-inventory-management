import { useState } from 'react';
import { api } from '../api.js';

export default function Auth({ onSignIn }) {
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.target));
    try {
      onSignIn(await api(`/auth/${isNew ? 'register' : 'login'}`, { method: 'POST', body }));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="auth">
      <h1>Stockroom</h1>
      <form onSubmit={submit}>
        <input name="email" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Password" minLength="6" required />
        <button>{isNew ? 'Create account' : 'Log in'}</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      <button onClick={() => { setIsNew(!isNew); setError(''); }}>
        {isNew ? 'I already have an account' : 'Create a new account'}
      </button>
    </main>
  );
}
