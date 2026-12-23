import { useEffect, useRef, useState } from 'react';
import { Link, router } from '@inertiajs/react';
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
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function Dashboard({ todayEarnings, todayTransactions, avgTransaction, machines, recentTransactions }) {
    const intervalRef = useRef(null);
    const timers = useCountdowns(machines);
    const [machineSearch, setMachineSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    useEffect(() => {
        intervalRef.current = setInterval(() => {
            router.reload({ only: ['todayEarnings', 'todayTransactions', 'avgTransaction', 'machines', 'recentTransactions'] });
        }, 5000);
        return () => clearInterval(intervalRef.current);
    }, []);

    const busyCount = machines.filter(m => m.status === 'busy').length;
    const onlineCount = machines.filter(m => m.status === 'online').length;

    const filteredMachines = machines.filter(m => {
        const matchesStatus = statusFilter === 'all' || m.status === statusFilter;
        const matchesSearch = String(m.id ?? '').toLowerCase().includes(machineSearch.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    return (
        <AdminLayout title="Dashboard">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Dashboard</h1>
                    <p className="page-subtitle">Real-time overview of station status, earnings, and recent activity.</p>
                </div>
                <div className="page-actions">
                    <Link href="/pc-units" className="btn btn-secondary">View Monitor</Link>
                    <Link href="/reports" className="btn btn-primary">Open Reports</Link>
                </div>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-label">Today's Earnings</div>
                    <div className="stat-value">₱{Number(todayEarnings).toFixed(2)}</div>
                    <div className="stat-meta">Daily total across all stations</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Transactions Today</div>
                    <div className="stat-value">{todayTransactions}</div>
                    <div className="stat-meta">Recorded coin sessions</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Avg Transaction</div>
                    <div className="stat-value">₱{Number(avgTransaction).toFixed(2)}</div>
                    <div className="stat-meta">Per completed transaction</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Total Machines</div>
                    <div className="stat-value">{machines.length}</div>
                    <div className="stat-meta">{busyCount} busy · {onlineCount} online</div>
                </div>
            </div>

            <div className="card">
                <div className="card-header">
                    <div>
                        <h3>Machine Status</h3>
                        <p className="card-desc">Live session timers and heartbeat connectivity</p>
                    </div>
                    <div className="toolbar-controls">
                        <div className="search-wrap">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="11" cy="11" r="8" />
                                <line x1="21" y1="21" x2="16.65" y2="16.65" />
                            </svg>
                            <input
                                type="text"
                                className="search-input"
                                placeholder="Search machine..."
                                value={machineSearch}
                                onChange={e => setMachineSearch(e.target.value)}
                            />
                        </div>
                        <div className="filter-bar">
                            {['all', 'busy', 'online', 'offline'].map(f => (
                                <button
                                    key={f}
                                    type="button"
                                    className={`btn btn-outline btn-sm${statusFilter === f ? ' active-filter' : ''}`}
                                    onClick={() => setStatusFilter(f)}
                                >
                                    {f.charAt(0).toUpperCase() + f.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Machine</th>
                                <th>Status</th>
                                <th>Time Remaining</th>
                                <th className="text-right">Last Seen</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredMachines.length === 0
                                ? <tr><td colSpan={4} className="td-empty">{machines.length === 0 ? 'No machines registered yet.' : 'No machines match the current filter.'}</td></tr>
                                : filteredMachines.map(m => (
                                    <tr key={m.id}>
                                        <td className="mono font-medium">{m.id}</td>
                                        <td>
                                            <span className={`badge ${m.status === 'online' ? 'badge-success' : m.status === 'busy' ? 'badge-danger' : 'badge-info'}`}>
                                                {m.status === 'busy' ? 'Busy' : m.status === 'online' ? 'Online' : 'Offline'}
                                            </span>
                                        </td>
                                        <td className={`mono ${m.status === 'busy' ? 'font-semibold' : 'text-muted'}`}>
                                            {m.status === 'busy' ? fmt(timers[m.id]) : m.status === 'online' ? 'Ready' : 'Disconnected'}
                                        </td>
                                        <td className="text-right text-muted" style={{ fontSize: 12.5 }}>{m.last_heartbeat}</td>
                                    </tr>
                                ))
                            }
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="card">
                <div className="card-header">
                    <div>
                        <h3>Recent Transactions</h3>
                        <p className="card-desc">Latest completed and pending coin sessions</p>
                    </div>
                    <Link href="/transactions" className="btn btn-outline btn-sm">View all</Link>
                </div>
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>PC Unit</th>
                                <th>Coins</th>
                                <th>Minutes</th>
                                <th>Date</th>
                                <th className="text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentTransactions.length === 0
                                ? <tr><td colSpan={5} className="td-empty">No transactions yet.</td></tr>
                                : recentTransactions.map((txn, i) => (
                                    <tr key={i}>
                                        <td className="mono font-medium">{txn.pc_unit_id}</td>
                                        <td className="mono font-medium">₱{Number(txn.total_coins).toFixed(2)}</td>
                                        <td className="tabular text-muted">{txn.total_minutes} min</td>
                                        <td className="mono text-muted" style={{ fontSize: 12.5 }}>{txn.transaction_date}</td>
                                        <td className="text-right">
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
            </div>
        </AdminLayout>
    );
}
