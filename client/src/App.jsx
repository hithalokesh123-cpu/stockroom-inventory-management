import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { io } from 'socket.io-client';
import { api } from './api.js';
import Auth from './components/Auth.jsx';
import Layout from './components/Layout.jsx';
import ActivityPage from './pages/ActivityPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import ProductsPage from './pages/ProductsPage.jsx';
import SalesPage from './pages/SalesPage.jsx';

function readSession() {
  try { return JSON.parse(localStorage.getItem('session')); }
  catch { return null; }
}

export default function App() {
  const [session, setSession] = useState(readSession);
  const [dashboard, setDashboard] = useState(null);
  const [products, setProducts] = useState(null);
  const [sales, setSales] = useState(null);
  const [activity, setActivity] = useState(null);
  const [error, setError] = useState('');

  const signIn = (next) => {
    localStorage.setItem('session', JSON.stringify(next));
    setSession(next);
  };
  const signOut = useCallback(() => {
    localStorage.removeItem('session');
    setSession(null);
    setDashboard(null);
    setProducts(null);
    setSales(null);
    setActivity(null);
  }, []);

  const request = useCallback(async (path, options) => {
    try {
      const response = await api(path, { ...options, token: session.token });
      setError('');
      return response;
    } catch (err) {
      if (err.status === 401) signOut();
      else setError(err.message);
      throw err;
    }
  }, [session, signOut]);

  const refresh = useCallback(async () => {
    const [summary, items, recentSales, history] = await Promise.all([
      request('/dashboard'),
      request('/products'),
      request('/sales'),
      request('/products/movements'),
    ]);
    setDashboard(summary);
    setProducts(items);
    setSales(recentSales);
    setActivity(history);
  }, [request]);

  useEffect(() => {
    if (!session) return undefined;
    const load = () => refresh().catch(() => {});
    const socket = io({ auth: { token: session.token } });
    socket.on('connect', load);
    socket.on('inventory:changed', load);
    load();
    return () => {
      socket.disconnect();
    };
  }, [session, refresh]);

  if (!session) return <Auth onSignIn={signIn} />;

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout session={session} onSignOut={signOut} error={error} />}>
          <Route index element={<DashboardPage dashboard={dashboard} activity={activity} />} />
          <Route path="sales" element={<SalesPage sales={sales} products={products} request={request} />} />
          <Route path="products" element={<ProductsPage products={products} request={request} isAdmin={session.user.role === 'admin'} />} />
          <Route path="activity" element={<ActivityPage activity={activity} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
