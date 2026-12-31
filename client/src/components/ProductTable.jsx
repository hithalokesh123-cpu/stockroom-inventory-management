import { useState } from 'react';

export default function ProductTable({ products, request, isAdmin }) {
  const [amounts, setAmounts] = useState({});
  const move = async (id, sign) => {
    try {
      await request(`/products/${id}/stock`, {
        method: 'PATCH',
        body: { change: sign * Number(amounts[id] ?? 1) },
      });
    } catch { /* the shared app alert displays the request error */ }
  };
  const remove = async (product) => {
    if (!window.confirm(`Delete ${product.name}?`)) return;
    try { await request(`/products/${product._id}`, { method: 'DELETE' }); }
    catch { /* the shared app alert displays the request error */ }
  };

  if (!products.length) return <div className="empty-state">No products match your search.</div>;

  return (
    <div className="table-scroll">
      <table className="data-table products-table">
        <thead><tr><th>PRODUCT</th><th>SKU</th><th>IN STOCK</th><th>STOCK LEVEL</th><th>ADJUST STOCK</th>{isAdmin && <th />}</tr></thead>
        <tbody>
          {products.map((product) => {
            const low = product.quantity <= product.lowStock;
            const width = product.lowStock > 0
              ? Math.min(100, Math.round((product.quantity / (product.lowStock * 2)) * 100))
              : 100;
            return (
              <tr key={product._id}>
                <td><div className="table-product"><span className="product-avatar">{product.name.slice(0, 1).toUpperCase()}</span><strong>{product.name}</strong></div></td>
                <td className="muted-cell sku-cell">{product.sku}</td>
                <td><strong>{product.quantity}</strong> <span className="muted-cell">units</span>{low && <span className="low-inline">Low</span>}</td>
                <td><div className="stock-level"><span><i className={low ? 'stock-meter-low' : ''} style={{ width: `${width}%` }} /></span><small>Alert at {product.lowStock}</small></div></td>
                <td><div className="stock-actions"><input type="number" min="1" step="1" aria-label={`Amount for ${product.name}`} value={amounts[product._id] ?? 1} onChange={(event) => setAmounts({ ...amounts, [product._id]: event.target.value })} /><button className="stock-add" onClick={() => move(product._id, 1)} aria-label={`Add stock to ${product.name}`}>＋</button><button className="stock-remove" onClick={() => move(product._id, -1)} aria-label={`Remove stock from ${product.name}`}>−</button></div></td>
                {isAdmin && <td><button className="row-delete" onClick={() => remove(product)} aria-label={`Delete ${product.name}`}>Delete</button></td>}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
