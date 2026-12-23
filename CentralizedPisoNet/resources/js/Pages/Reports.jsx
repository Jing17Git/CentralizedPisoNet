import AdminLayout from '../Layouts/AdminLayout';

export default function Reports({ totalEarningsToday, totalCoinsToday, activeMachines, totalSessionsToday, dailyEarnings, machineUsage }) {
    const maxEarnings = Math.max(...dailyEarnings.map(d => Number(d.total) || 0), 1);

    return (
        <AdminLayout title="Reports">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Reports</h1>
                    <p className="page-subtitle">Daily earnings summary and per-station session usage.</p>
                </div>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-label">Earnings Today</div>
                    <div className="stat-value">₱{Number(totalEarningsToday).toFixed(2)}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Coins Today</div>
                    <div className="stat-value">{totalCoinsToday}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Active Machines</div>
                    <div className="stat-value">{activeMachines}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Sessions Today</div>
                    <div className="stat-value">{totalSessionsToday}</div>
                </div>
            </div>

            <div className="split-grid">
                <div className="card">
                    <div className="card-header">
                        <h3>Daily Earnings (Last 7 Days)</h3>
                    </div>
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Distribution</th>
                                    <th className="text-right">Total Earnings</th>
                                </tr>
                            </thead>
                            <tbody>
                                {dailyEarnings.length === 0
                                    ? <tr><td colSpan={3} className="td-empty">No data yet.</td></tr>
                                    : dailyEarnings.map((d, i) => {
                                        const pct = Math.round(((Number(d.total) || 0) / maxEarnings) * 100);
                                        return (
                                            <tr key={i}>
                                                <td className="mono text-muted" style={{ fontSize: 12.5 }}>{d.date}</td>
                                                <td style={{ width: 140 }}>
                                                    <div className="bar-track">
                                                        <div className="bar-fill" style={{ width: `${pct}%` }} />
                                                    </div>
                                                </td>
                                                <td className="text-right mono font-medium">₱{Number(d.total).toFixed(2)}</td>
                                            </tr>
                                        );
                                    })
                                }
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="card">
                    <div className="card-header">
                        <h3>Machine Usage</h3>
                    </div>
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Machine</th>
                                    <th>Status</th>
                                    <th className="text-right">Sessions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {machineUsage.length === 0
                                    ? <tr><td colSpan={3} className="td-empty">No machines found.</td></tr>
                                    : machineUsage.map((m, i) => (
                                        <tr key={i}>
                                            <td className="mono font-medium">{m.machine_code}</td>
                                            <td>
                                                <span className={`badge ${m.status === 'online' ? 'badge-success' : m.status === 'busy' ? 'badge-danger' : 'badge-info'}`}>
                                                    {m.status ? m.status.charAt(0).toUpperCase() + m.status.slice(1) : 'Offline'}
                                                </span>
                                            </td>
                                            <td className="text-right mono">{m.sessions_count ?? 0}</td>
                                        </tr>
                                    ))
                                }
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
