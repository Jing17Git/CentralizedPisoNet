import { useEffect, useRef, useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '../Layouts/AdminLayout';

function useCountdowns(machines) {
    const [timers, setTimers] = useState(() => {
        const map = {};
        machines.forEach(m => { map[m.id] = m.remainingSeconds ?? 0; });
        return map;
    });

    // Sync when server data changes (coins added)
    useEffect(() => {
        setTimers(prev => {
            const next = { ...prev };
            machines.forEach(m => {
                const incoming = m.remainingSeconds ?? 0;
                // Only update if time increased (coins added) or machine just became busy
                if (incoming > (next[m.id] ?? 0) + 60 || m.status !== 'busy') {
                    next[m.id] = incoming;
                }
            });
            return next;
        });
    }, [machines]);

    // Local countdown every second
    useEffect(() => {
        const id = setInterval(() => {
            setTimers(prev => {
                const next = { ...prev };
                Object.keys(next).forEach(k => { if (next[k] > 0) next[k]--; });
                return next;
            });
        }, 1000);
        return () => clearInterval(id);
    }, []);

    return timers;
}

function fmt(seconds) {
    if (!seconds || seconds <= 0) return '--:--:--';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

export default function Dashboard({ todayEarnings, todayTransactions, avgTransaction, machines, recentTransactions }) {
    const intervalRef = useRef(null);
    const timers = useCountdowns(machines);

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
                <div className="card-header"><h3>▣ Machine Status</h3></div>
                <table>
                    <thead>
                        <tr><th>Machine</th><th>Status</th><th>Time Remaining</th><th>Last Seen</th></tr>
                    </thead>
                    <tbody>
                        {machines.length === 0
                            ? <tr><td colSpan={4} className="td-empty">No machines registered yet.</td></tr>
                            : machines.map(m => (
                                <tr key={m.id}>
                                    <td><strong>{m.id}</strong></td>
                                    <td>
                                        <span className={`badge ${m.status === 'online' ? 'badge-success' : m.status === 'busy' ? 'badge-danger' : 'badge-info'}`}>
                                            {m.status === 'busy' ? '🔴 Busy' : m.status === 'online' ? '🟢 Online' : '⚫ Offline'}
                                        </span>
                                    </td>
                                    <td style={{ fontFamily: 'monospace', fontWeight: 700, color: m.status === 'busy' ? 'var(--danger)' : 'var(--text-muted)' }}>
                                        {m.status === 'busy' ? fmt(timers[m.id]) : m.status === 'online' ? 'Ready' : 'Disconnected'}
                                    </td>
                                    <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{m.last_heartbeat}</td>
                                </tr>
                            ))
                        }
                    </tbody>
                </table>
            </div>

            <div className="card">
                <div className="card-header"><h3>◈ Recent Transactions</h3></div>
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
