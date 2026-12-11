import { useEffect, useRef } from 'react';
import { router, Link } from '@inertiajs/react';
import AdminLayout from '../Layouts/AdminLayout';

export default function Transactions({ transactions, filter, totalTransactions, totalCoins, totalMinutes, completedTransactions }) {
    const intervalRef = useRef(null);

    useEffect(() => {
        intervalRef.current = setInterval(() => {
            router.reload({ only: ['transactions','totalTransactions','totalCoins','totalMinutes','completedTransactions'] });
        }, 5000);
        return () => clearInterval(intervalRef.current);
    }, []);

    return (
        <AdminLayout title="Transactions">
            <div className="filter-bar">
                <span>Filter:</span>
                {['daily','weekly','monthly'].map(f => (
                    <Link key={f} href={`?filter=${f}`} className={`btn btn-outline${filter===f?' active-filter':''}`}>
                        {f.charAt(0).toUpperCase()+f.slice(1)}
                    </Link>
                ))}
            </div>

            <div className="stats-grid">
                <div className="stat-card"><div className="stat-value">{totalTransactions}</div><div className="stat-label">Total</div></div>
                <div className="stat-card"><div className="stat-value">₱{Number(totalCoins).toFixed(2)}</div><div className="stat-label">Total Coins</div></div>
                <div className="stat-card"><div className="stat-value">{totalMinutes}</div><div className="stat-label">Total Minutes</div></div>
                <div className="stat-card"><div className="stat-value">{completedTransactions}</div><div className="stat-label">Completed</div></div>
            </div>

            <div className="card">
                <div className="card-header"><h3>◈ Transactions</h3></div>
                <table>
                    <thead><tr><th>ID</th><th>PC Unit</th><th>Coins</th><th>Minutes</th><th>Date</th><th>Status</th></tr></thead>
                    <tbody>
                        {transactions.length === 0
                            ? <tr><td colSpan={6} className="td-empty">No transactions yet.</td></tr>
                            : transactions.map((txn, i) => (
                                <tr key={i}>
                                    <td>{txn.transaction_id}</td>
                                    <td>{txn.pc_unit_id}</td>
                                    <td>₱{Number(txn.total_coins).toFixed(2)}</td>
                                    <td>{txn.total_minutes}</td>
                                    <td>{txn.transaction_date}</td>
                                    <td><span className={`badge ${txn.status==='completed'?'badge-success':'badge-warning'}`}>{txn.status.charAt(0).toUpperCase()+txn.status.slice(1)}</span></td>
                                </tr>
                            ))
                        }
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
}
