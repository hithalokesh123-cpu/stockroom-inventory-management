import { useState } from 'react';

export default function ProductTable({ products, request, isAdmin }) {
  const [amounts, setAmounts] = useState({});
  const send = (path, options) => request(path, options).catch(() => {});
  const move = (id, sign) =>
    send(`/products/${id}/stock`, { method: 'PATCH', body: { change: sign * Number(amounts[id] ?? 1) } });

  if (!products.length) return <p>No products found. Add one above.</p>;

  return (
    <div className="scroll">
      <table>
        <thead><tr><th>Name</th><th>SKU</th><th>In stock</th><th>Change stock</th></tr></thead>
        <tbody>
          {products.map((p) => (
            <tr key={p._id} className={p.quantity <= p.lowStock ? 'low' : ''}>
              <td>{p.name}</td>
              <td>{p.sku}</td>
              <td>{p.quantity}{p.quantity <= p.lowStock && ' (low)'}</td>
              <td>
                <input type="number" min="1" aria-label={`Amount for ${p.name}`} value={amounts[p._id] ?? 1}
                  onChange={(e) => setAmounts({ ...amounts, [p._id]: e.target.value })} />
                <button onClick={() => move(p._id, 1)}>Add</button>
                <button onClick={() => move(p._id, -1)}>Remove</button>
                {isAdmin && (
                  <button onClick={() => window.confirm(`Delete ${p.name}?`) && send(`/products/${p._id}`, { method: 'DELETE' })}>
                    Delete
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
