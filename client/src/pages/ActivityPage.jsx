const dateTime = (value) => new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export default function ActivityPage({ activity }) {
  return (
    <div className="page-stack">
      <section className="page-heading"><div><div className="eyebrow">WORKSPACE <span>·</span> AUDIT TRAIL</div><h1>Activity</h1><p>A clear view of recent stock changes.</p></div></section>
      <section className="panel activity-panel">
        <div className="panel-heading"><div><h2>Inventory movements <span className="heading-count">{activity?.length ?? '…'}</span></h2><p>Most recent stock adjustments across your products.</p></div></div>
        <div className="table-scroll"><table className="data-table">
          <thead><tr><th>PRODUCT</th><th>CHANGE</th><th>UPDATED</th></tr></thead>
          <tbody>
            {activity?.map((item) => <tr key={item._id}><td><div className="table-product"><span className="product-avatar">{item.productName.slice(0, 1).toUpperCase()}</span><strong>{item.productName}</strong></div></td><td><span className={`change-value ${item.change > 0 ? 'change-positive' : 'change-negative'}`}>{item.change > 0 ? '+' : ''}{item.change} units</span></td><td className="muted-cell">{dateTime(item.createdAt)}</td></tr>)}
            {activity?.length === 0 && <tr><td colSpan="3"><div className="empty-state">No stock movements to show.</div></td></tr>}
            {!activity && <tr><td colSpan="3"><div className="panel-loading">Loading activity…</div></td></tr>}
          </tbody>
        </table></div>
      </section>
    </div>
  );
}
