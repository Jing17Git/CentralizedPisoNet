import AdminLayout from '../Layouts/AdminLayout';

export default function Reports({ totalEarningsToday, totalCoinsToday, activeMachines, totalSessionsToday, dailyEarnings, machineUsage }) {
    return (
        <AdminLayout title="Reports">
            <div className="stats-grid">
                <div className="stat-card"><div className="stat-value">₱{Number(totalEarningsToday).toFixed(2)}</div><div className="stat-label">Earnings Today</div></div>
                <div className="stat-card"><div className="stat-value">{totalCoinsToday}</div><div className="stat-label">Coins Today</div></div>
                <div className="stat-card"><div className="stat-value">{activeMachines}</div><div className="stat-label">Active Machines</div></div>
                <div className="stat-card"><div className="stat-value">{totalSessionsToday}</div><div className="stat-label">Sessions Today</div></div>
            </div>

            <div className="card">
                <div className="card-header"><h3>◈ Daily Earnings (Last 7 Days)</h3></div>
                <table>
                    <thead><tr><th>Date</th><th>Total Earnings</th></tr></thead>
                    <tbody>
                        {dailyEarnings.length === 0
                            ? <tr><td colSpan={2} className="td-empty">No data yet.</td></tr>
                            : dailyEarnings.map((d, i) => (
                                <tr key={i}>
                                    <td>{d.date}</td>
                                    <td>₱{Number(d.total).toFixed(2)}</td>
                                </tr>
                            ))
                        }
                    </tbody>
                </table>
            </div>

            <div className="card">
                <div className="card-header"><h3>▨ Machine Usage</h3></div>
                <table>
                    <thead><tr><th>Machine</th><th>Status</th><th>Sessions</th></tr></thead>
                    <tbody>
                        {machineUsage.length === 0
                            ? <tr><td colSpan={3} className="td-empty">No machines found.</td></tr>
                            : machineUsage.map((m, i) => (
                                <tr key={i}>
                                    <td>{m.machine_code}</td>
                                    <td><span className={`badge ${m.status==='online'?'badge-success':'badge-danger'}`}>{m.status}</span></td>
                                    <td>{m.sessions_count ?? 0}</td>
                                </tr>
                            ))
                        }
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
}
