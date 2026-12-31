import { useCallback, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { api } from './api.js';
import Auth from './components/Auth.jsx';
import ProductForm from './components/ProductForm.jsx';
import ProductTable from './components/ProductTable.jsx';

export default function App() {
  const [session, setSession] = useState(() => JSON.parse(localStorage.getItem('session')));
  const [products, setProducts] = useState(null);
  const [movements, setMovements] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  const signIn = (next) => { localStorage.setItem('session', JSON.stringify(next)); setSession(next); };
  const signOut = () => { localStorage.removeItem('session'); setSession(null); setProducts(null); };

  // Every request goes through here, so errors are handled in one place.
  const request = useCallback(async (path, options) => {
    try {
      setError('');
      return await api(path, { ...options, token: session.token });
    } catch (err) {
      if (err.status === 401) signOut(); else setError(err.message);
      throw err;
    }
  }, [session]);

  const load = useCallback(async () => {
    const [items, history] = await Promise.all([request('/products'), request('/products/movements')]);
    setProducts(items);
    setMovements(history);
  }, [request]);

  useEffect(() => {
    if (!session) return;
    const socket = io({ auth: { token: session.token } });
    const refresh = () => load().catch(() => {});
    socket.on('connect', refresh);
    socket.on('inventory:changed', refresh);
    refresh();
    return () => socket.disconnect();
  }, [session, load]);

  if (!session) return <Auth onSignIn={signIn} />;

  const shown = products?.filter((p) => `${p.name} ${p.sku}`.toLowerCase().includes(search.toLowerCase()));
  const low = products?.filter((p) => p.quantity <= p.lowStock).length || 0;

  return (
    <main>
      <header>
        <h1>Stockroom</h1>
        <span>{session.user.email} ({session.user.role}) <button onClick={signOut}>Log out</button></span>
      </header>
      {error && <p className="error" role="alert">{error}</p>}
      <p>{low ? `${low} item(s) need restocking` : 'No items are low on stock'}</p>
      <ProductForm request={request} />
      <input aria-label="Search" placeholder="Search name or SKU" value={search} onChange={(e) => setSearch(e.target.value)} />
      {shown ? <ProductTable products={shown} request={request} isAdmin={session.user.role === 'admin'} /> : <p>Loading…</p>}
      <h2>Recent activity</h2>
      <ul>
        {movements.map((m) => (
          <li key={m._id}>{m.productName}: {m.change > 0 && '+'}{m.change} by {m.user}, {new Date(m.createdAt).toLocaleString()}</li>
        ))}
      </ul>
    </main>
  );
}
