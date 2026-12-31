export default function ProductForm({ request }) {
  async function submit(event) {
    event.preventDefault();
    const form = event.target;
    const data = Object.fromEntries(new FormData(form));
    const body = { ...data, quantity: Number(data.quantity), lowStock: Number(data.lowStock) };
    try {
      await request('/products', { method: 'POST', body });
      form.reset();
    } catch { /* message is shown by App */ }
  }

  return (
    <form onSubmit={submit}>
      <input name="name" placeholder="Product name" required />
      <input name="sku" placeholder="SKU" required />
      <input name="quantity" type="number" min="0" placeholder="Quantity" required />
      <input name="lowStock" type="number" min="0" placeholder="Low-stock limit" required />
      <button>Add product</button>
    </form>
  );
}
