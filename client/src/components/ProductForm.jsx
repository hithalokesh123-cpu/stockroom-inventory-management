export default function ProductForm({ request, onCreated }) {
  async function submit(event) {
    event.preventDefault();
    const form = event.target;
    const data = Object.fromEntries(new FormData(form));
    const body = { ...data, quantity: Number(data.quantity), lowStock: Number(data.lowStock) };
    try {
      await request('/products', { method: 'POST', body });
      form.reset();
      onCreated?.();
    } catch { /* message is shown by App */ }
  }

  return (
    <form className="product-form" onSubmit={submit}>
      <label>Product name<input name="name" placeholder="e.g. Cotton tote bag" required /></label>
      <label>SKU<input name="sku" placeholder="e.g. TOTE-001" required /></label>
      <label>Starting stock<input name="quantity" type="number" min="0" placeholder="0" required /></label>
      <label>Low-stock alert<input name="lowStock" type="number" min="0" placeholder="5" required /></label>
      <button className="button button-primary">Add product</button>
    </form>
  );
}
