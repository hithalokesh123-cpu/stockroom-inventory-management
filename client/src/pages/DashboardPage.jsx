import { useMemo } from 'react';
import { Link } from 'react-router-dom';

const money = new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const compactMoney = new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 });
const dateTime = (value) => new Date(value).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

function StatCard({ title, value, caption, icon, tone }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${tone}`}>{icon}</div>
      <span className="stat-title">{title}</span>
      <strong className="stat-value">{value}</strong>
      <span className="stat-caption">{caption}</span>
    </article>
  );
}

function SalesChart({ rows }) {
  const points = useMemo(() => {
    const values = rows.map(({ totalSales }) => totalSales);
    const max = Math.max(...values, 1);
    return values.map((value, index) => ({
      x: 24 + index * (552 / Math.max(values.length - 1, 1)),
      y: 148 - (value / max) * 112,
      value,
      month: rows[index]?.month,
    }));
  }, [rows]);
  const line = points.map(({ x, y }) => `${x},${y}`).join(' ');
  const area = points.length ? `24,160 ${line} 576,160` : '';
  const labels = rows.filter((_, index) => index % 2 === 0);

  return (
    <div className="chart-wrap">
      <div className="chart-legend"><span><i />Sales revenue</span><span className="chart-unit">USD</span></div>
      <div className="chart-canvas">
        <div className="chart-y-labels"><span>{compactMoney.format(Math.max(...rows.map((row) => row.totalSales), 1))}</span><span>{compactMoney.format(Math.max(...rows.map((row) => row.totalSales), 1) / 2)}</span><span>$0</span></div>
        <svg className="sales-chart" viewBox="0 0 600 170" role="img" aria-label="Monthly sales over the last twelve months">
          <defs><linearGradient id="sales-area" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#5c63e8" stopOpacity=".19" /><stop offset="100%" stopColor="#5c63e8" stopOpacity="0" /></linearGradient></defs>
          {[36, 92, 148].map((y) => <line key={y} x1="24" x2="576" y1={y} y2={y} className="chart-grid" />)}
          {points.length > 1 && <><polygon points={area} fill="url(#sales-area)" /><polyline points={line} className="chart-line" /></>}
          {points.map(({ x, y, month }, index) => <circle key={month} cx={x} cy={y} r={index === points.length - 1 ? 4 : 2.5} className={index === points.length - 1 ? 'chart-dot chart-dot-current' : 'chart-dot'} />)}
        </svg>
      </div>
      <div className="chart-x-labels">{labels.map(({ month }) => <span key={month}>{new Date(`${month}-01T00:00:00`).toLocaleDateString(undefined, { month: 'short' })}</span>)}</div>
    </div>
  );
}

export default function DashboardPage({ dashboard, activity }) {
  const rows = dashboard?.monthlySales || [];
  const currentMonth = rows[rows.length - 1];
  const monthLabel = new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  return (
    <div className="page-stack">
      <section className="page-heading">
        <div><div className="eyebrow">OVERVIEW <span>·</span> {monthLabel.toUpperCase()}</div><h1>Good to see you.</h1><p>Here’s what’s happening with your inventory today.</p></div>
        <Link className="button button-primary" to="/products?add=1"><span>＋</span> Add product</Link>
      </section>

      <section className="stats-grid" aria-label="Inventory statistics">
        <StatCard title="Sales this month" value={currentMonth ? money.format(currentMonth.totalSales) : '—'} caption={currentMonth ? `${monthLabel} revenue` : 'Sales data loading'} icon="↗" tone="violet" />
        <StatCard title="Total products" value={dashboard ? dashboard.totalProducts.toLocaleString() : '—'} caption="Active product listings" icon="▦" tone="blue" />
        <StatCard title="Units in stock" value={dashboard ? dashboard.totalQuantity.toLocaleString() : '—'} caption="Across all products" icon="□" tone="green" />
        <StatCard title="Low stock items" value={dashboard ? dashboard.lowStockCount.toLocaleString() : '—'} caption={dashboard?.lowStockCount ? 'Need your attention' : 'Everything looks good'} icon="!" tone="amber" />
      </section>

      <section className="dashboard-grid">
        <article className="panel sales-panel">
          <div className="panel-heading"><div><h2>Sales overview</h2><p>Revenue across the last 12 months</p></div><Link className="text-link" to="/sales">View sales <span>→</span></Link></div>
          {dashboard ? <SalesChart rows={rows} /> : <div className="panel-loading">Loading sales data…</div>}
        </article>
        <article className="panel low-stock-panel">
          <div className="panel-heading"><div><h2>Low stock</h2><p>Products that need restocking</p></div><Link className="text-link" to="/products">See all <span>→</span></Link></div>
          <div className="low-stock-list">
            {!dashboard && <div className="panel-loading">Loading products…</div>}
            {dashboard?.lowStockProducts.length === 0 && <div className="empty-state compact">All items are well stocked.</div>}
            {dashboard?.lowStockProducts.map((product) => (
              <div className="low-stock-item" key={product._id}><div className="product-avatar">{product.name.slice(0, 1).toUpperCase()}</div><div className="low-product-copy"><strong>{product.name}</strong><span>{product.sku}</span></div><span className="stock-pill">{product.quantity} left</span></div>
            ))}
          </div>
        </article>
      </section>

      <article className="panel activity-panel">
        <div className="panel-heading"><div><h2>Recent activity</h2><p>The latest changes across your inventory</p></div><Link className="text-link" to="/activity">View activity <span>→</span></Link></div>
        <div className="table-scroll">
          <table className="data-table">
            <thead><tr><th>PRODUCT</th><th>CHANGE</th><th>UPDATED</th><th>STATUS</th></tr></thead>
            <tbody>
              {activity?.slice(0, 5).map((item) => (
                <tr key={item._id}><td><div className="table-product"><span className="product-avatar">{item.productName.slice(0, 1).toUpperCase()}</span><strong>{item.productName}</strong></div></td><td><span className={`change-value ${item.change > 0 ? 'change-positive' : 'change-negative'}`}>{item.change > 0 ? '+' : ''}{item.change} units</span></td><td className="muted-cell">{dateTime(item.createdAt)}</td><td><span className={`status-tag ${item.change > 0 ? 'status-stocked' : 'status-out'}`}><i />{item.change > 0 ? 'Stock added' : 'Stock removed'}</span></td></tr>
              ))}
              {activity?.length === 0 && <tr><td colSpan="4"><div className="empty-state">No inventory activity yet.</div></td></tr>}
              {!activity && <tr><td colSpan="4"><div className="panel-loading">Loading recent activity…</div></td></tr>}
            </tbody>
          </table>
        </div>
      </article>
    </div>
  );
}
