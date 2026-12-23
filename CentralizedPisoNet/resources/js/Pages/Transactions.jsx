import { useEffect, useRef, useState } from 'react';
import { router, Link } from '@inertiajs/react';
import AdminLayout from '../Layouts/AdminLayout';

export default function Transactions({ transactions, filter, totalTransactions, totalCoins, totalMinutes, completedTransactions }) {
    const intervalRef = useRef(null);
    const [search, setSearch] = useState('');

    useEffect(() => {
        intervalRef.current = setInterval(() => {
            router.reload({ only: ['transactions', 'totalTransactions', 'totalCoins', 'totalMinutes', 'completedTransactions'] });
        }, 5000);
        return () => clearInterval(intervalRef.current);
    }, []);

    const q = search.toLowerCase();
    const filtered = transactions.filter(t =>
        String(t.transaction_id ?? '').toLowerCase().includes(q) ||
        String(t.pc_unit_id ?? '').toLowerCase().includes(q)
    );

    return (
        <AdminLayout title="Transactions">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Transactions</h1>
                    <p className="page-subtitle">Filter and audit coin payment records across stations.</p>
                </div>
                <div className="page-actions">
                    <div className="filter-bar">
                        {['daily', 'weekly', 'monthly'].map(f => (
                            <Link
                                key={f}
                                href={`?filter=${f}`}
                                className={`btn btn-outline btn-sm${filter === f ? ' active-filter' : ''}`}
                            >
                                {f.charAt(0).toUpperCase() + f.slice(1)}
                            </Link>
                        ))}
                    </div>
                </div>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-label">Total</div>
                    <div className="stat-value">{totalTransactions}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Total Coins</div>
                    <div className="stat-value">₱{Number(totalCoins).toFixed(2)}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Total Minutes</div>
                    <div className="stat-value">{totalMinutes}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Completed</div>
                    <div className="stat-value">{completedTransactions}</div>
                </div>
            </div>

            <div className="card">
                <div className="card-header">
                    <h3>Transaction Ledger</h3>
                    <div className="search-wrap">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="11" cy="11" r="8" />
                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                        </svg>
                        <input
                            type="text"
                            className="search-input"
                            placeholder="Search ID or PC..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                </div>
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>PC Unit</th>
                                <th>Coins</th>
                                <th>Minutes</th>
                                <th>Date</th>
                                <th className="text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.length === 0
                                ? <tr><td colSpan={6} className="td-empty">{transactions.length === 0 ? 'No transactions yet.' : 'No transactions match your search.'}</td></tr>
                                : filtered.map((txn, i) => (
                                    <tr key={i}>
                                        <td className="mono" style={{ fontSize: 12.5 }}>{txn.transaction_id}</td>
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
