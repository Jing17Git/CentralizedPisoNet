import { useEffect, useRef } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '../Layouts/AdminLayout';

export default function Dashboard({ todayEarnings, todayTransactions, avgTransaction, machines, recentTransactions }) {
    const intervalRef = useRef(null);

    useEffect(() => {
        intervalRef.current = setInterval(() => {
            router.reload({ only: ['todayEarnings','todayTransactions','avgTransaction','machines','recentTransactions'] });
        }, 5000);
        return () => clearInterval(intervalRef.current);
    }, []);

    return (
        <AdminLayout title="Dashboard">
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-value">₱{Number(todayEarnings).toFixed(2)}</div>
                    <div className="stat-label">Today's Earnings</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">{todayTransactions}</div>
                    <div className="stat-label">Transactions Today</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">₱{Number(avgTransaction).toFixed(2)}</div>
                    <div className="stat-label">Avg Transaction</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">{machines.length}</div>
                    <div className="stat-label">Total Machines</div>
                </div>
            </div>

            <div className="card">
                <div className="card-header">
                    <h3>▣ Machine Status</h3>
                </div>
                <table>
                    <thead><tr><th>Machine</th><th>Status</th><th>Last Seen</th></tr></thead>
                    <tbody>
                        {machines.length === 0
                            ? <tr><td colSpan={3} className="td-empty">No machines registered yet.</td></tr>
                            : machines.map(m => (
                                <tr key={m.id}>
                                    <td>{m.id}</td>
                                    <td>
                                        <span className={`badge ${m.status === 'online' ? 'badge-success' : m.status === 'busy' ? 'badge-warning' : 'badge-danger'}`}>
                                            {m.status.charAt(0).toUpperCase() + m.status.slice(1)}
                                        </span>
                                    </td>
                                    <td>{m.time}</td>
                                </tr>
                            ))
                        }
                    </tbody>
                </table>
            </div>

            <div className="card">
                <div className="card-header">
                    <h3>◈ Recent Transactions</h3>
                </div>
                <table>
                    <thead><tr><th>PC Unit</th><th>Coins</th><th>Minutes</th><th>Date</th><th>Status</th></tr></thead>
                    <tbody>
                        {recentTransactions.length === 0
                            ? <tr><td colSpan={5} className="td-empty">No transactions yet.</td></tr>
                            : recentTransactions.map((txn, i) => (
                                <tr key={i}>
                                    <td>{txn.pc_unit_id}</td>
                                    <td>₱{Number(txn.total_coins).toFixed(2)}</td>
                                    <td>{txn.total_minutes} min</td>
                                    <td>{txn.transaction_date}</td>
                                    <td>
                                        <span className={`badge ${txn.status === 'completed' ? 'badge-success' : 'badge-warning'}`}>
                                            {txn.status.charAt(0).toUpperCase() + txn.status.slice(1)}
                                        </span>
                                    </td>
                                </tr>
                            ))
                        }
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
}
