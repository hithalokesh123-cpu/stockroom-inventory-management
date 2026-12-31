import { useRef, useState } from 'react';

const money = new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' });
const dateTime = (value) => new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export default function SalesPage({ sales, products, request }) {
  const pendingRequest = useRef(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const body = { productId: data.productId, quantity: Number(data.quantity), unitPrice: Number(data.unitPrice) };
    const serialized = JSON.stringify(body);
    if (pendingRequest.current?.body !== serialized) {
      pendingRequest.current = { body: serialized, key: crypto.randomUUID() };
    }
    setSaving(true);
    try {
      await request('/sales', {
        method: 'POST',
        body,
        headers: { 'Idempotency-Key': pendingRequest.current.key },
      });
      pendingRequest.current = null;
      form.reset();
    } catch (err) {
      setError(`${err.message} If you retry the same sale, it will not be recorded twice.`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page-stack">
      <section className="page-heading"><div><div className="eyebrow">REVENUE <span>·</span> TRANSACTIONS</div><h1>Sales</h1><p>Record a sale and keep your inventory counts in sync.</p></div></section>
      <section className="panel sale-entry-panel">
        <div className="panel-heading"><div><h2>Record a sale</h2><p>Stock is deducted as soon as the sale is saved.</p></div><span className="secure-label"><i /> Stock synced</span></div>
        <form className="sale-form" onSubmit={submit}>
          <label>Product<select name="productId" required defaultValue=""><option value="" disabled>Select a product</option>{products?.map((product) => <option key={product._id} value={product._id} disabled={product.quantity < 1}>{product.name} — {product.quantity} in stock</option>)}</select></label>
          <label>Quantity<input name="quantity" type="number" min="1" step="1" placeholder="1" required /></label>
          <label>Unit price<input name="unitPrice" type="number" min="0.01" step="0.01" placeholder="0.00" required /></label>
          <button className="button button-primary sale-submit" disabled={saving || !products?.some((product) => product.quantity > 0)}>{saving ? 'Saving…' : 'Record sale'}</button>
        </form>
        {error && <p className="form-error" role="alert">{error}</p>}
      </section>
      <section className="panel sales-history-panel">
        <div className="panel-heading"><div><h2>Recent sales <span className="heading-count">{sales?.length ?? '…'}</span></h2><p>Your last 20 recorded transactions.</p></div><span className="history-total">{sales ? money.format(sales.reduce((sum, sale) => sum + sale.totalAmount, 0)) : '—'} <small>recent sales</small></span></div>
        <div className="table-scroll"><table className="data-table">
          <thead><tr><th>PRODUCT</th><th>QUANTITY</th><th>UNIT PRICE</th><th>TOTAL</th><th>DATE</th></tr></thead>
          <tbody>
            {sales?.map((sale) => <tr key={sale._id}><td><div className="table-product"><span className="product-avatar">{sale.productName.slice(0, 1).toUpperCase()}</span><div><strong>{sale.productName}</strong><small>{sale.sku}</small></div></div></td><td>{sale.quantity} units</td><td>{money.format(sale.unitPrice)}</td><td><strong>{money.format(sale.totalAmount)}</strong></td><td className="muted-cell">{dateTime(sale.createdAt)}</td></tr>)}
            {sales?.length === 0 && <tr><td colSpan="5"><div className="empty-state">No sales recorded yet. Your first sale will show up here.</div></td></tr>}
            {!sales && <tr><td colSpan="5"><div className="panel-loading">Loading sales…</div></td></tr>}
          </tbody>
        </table></div>
      </section>
    </div>
  );
}
