import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductForm from '../components/ProductForm.jsx';
import ProductTable from '../components/ProductTable.jsx';

export default function ProductsPage({ products, request, isAdmin }) {
  const [params, setParams] = useSearchParams();
  const search = params.get('q') || '';
  const [showForm, setShowForm] = useState(params.get('add') === '1');
  const shown = products?.filter((product) =>
    `${product.name} ${product.sku}`.toLowerCase().includes(search.toLowerCase()));

  function updateSearch(value) {
    const next = new URLSearchParams(params);
    if (value) next.set('q', value);
    else next.delete('q');
    setParams(next, { replace: true });
  }

  return (
    <div className="page-stack">
      <section className="page-heading"><div><div className="eyebrow">CATALOG <span>·</span> INVENTORY</div><h1>Products & stock</h1><p>Manage your catalog and keep stock levels in check.</p></div><button className="button button-primary" onClick={() => setShowForm(!showForm)}><span>＋</span> Add product</button></section>
      {showForm && <section className="panel add-product-panel"><div className="panel-heading"><div><h2>New product</h2><p>Add an item to your inventory.</p></div><button className="quiet-button" onClick={() => setShowForm(false)}>Cancel</button></div><ProductForm request={request} onCreated={() => setShowForm(false)} /></section>}
      <section className="panel inventory-panel">
        <div className="panel-heading inventory-heading"><div><h2>All products <span className="heading-count">{products?.length ?? '…'}</span></h2><p>Search, adjust stock, or remove an item.</p></div><label className="table-search"><span>⌕</span><input aria-label="Filter products" placeholder="Filter products..." value={search} onChange={(event) => updateSearch(event.target.value)} /></label></div>
        {shown ? <ProductTable products={shown} request={request} isAdmin={isAdmin} /> : <div className="panel-loading">Loading products…</div>}
      </section>
    </div>
  );
}
