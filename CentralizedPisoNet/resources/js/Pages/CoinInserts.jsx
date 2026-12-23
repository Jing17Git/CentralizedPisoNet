import { useEffect, useRef, useState } from 'react';
import { router, Link } from '@inertiajs/react';
import AdminLayout from '../Layouts/AdminLayout';

export default function CoinInserts({ coinInserts, filter, totalInserts, totalCoinValue, totalMinutes }) {
    const intervalRef = useRef(null);
    const [search, setSearch] = useState('');

    useEffect(() => {
        intervalRef.current = setInterval(() => {
            router.reload({ only: ['coinInserts', 'totalInserts', 'totalCoinValue', 'totalMinutes'] });
        }, 5000);
        return () => clearInterval(intervalRef.current);
    }, []);

    const q = search.toLowerCase();
    const filtered = coinInserts.filter(c =>
        String(c.coin_id ?? '').toLowerCase().includes(q) ||
        String(c.pc_unit_id ?? '').toLowerCase().includes(q)
    );

    return (
        <AdminLayout title="Coin Inserts">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Coin Inserts</h1>
                    <p className="page-subtitle">Raw hardware coin pulse logs recorded by the centralized listener.</p>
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
                    <div className="stat-label">Total Inserts</div>
                    <div className="stat-value">{totalInserts}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Total Value</div>
                    <div className="stat-value">₱{Number(totalCoinValue).toFixed(2)}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Total Minutes</div>
                    <div className="stat-value">{totalMinutes}</div>
                </div>
            </div>

            <div className="card">
                <div className="card-header">
                    <h3>Insert Log</h3>
                    <div className="search-wrap">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="11" cy="11" r="8" />
                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                        </svg>
                        <input
                            type="text"
                            className="search-input"
                            placeholder="Search coin ID or PC..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                </div>
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Coin ID</th>
                                <th>PC Unit</th>
                                <th>Value</th>
                                <th>Minutes</th>
                                <th className="text-right">Inserted At</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.length === 0
                                ? <tr><td colSpan={5} className="td-empty">{coinInserts.length === 0 ? 'No coin inserts yet.' : 'No coin inserts match your search.'}</td></tr>
                                : filtered.map((coin, i) => (
                                    <tr key={i}>
                                        <td className="mono" style={{ fontSize: 12.5 }}>{coin.coin_id}</td>
                                        <td className="mono font-medium">{coin.pc_unit_id}</td>
                                        <td className="mono font-medium">₱{Number(coin.coin_value).toFixed(2)}</td>
                                        <td className="tabular text-muted">{coin.minutes_given} min</td>
                                        <td className="text-right mono text-muted" style={{ fontSize: 12.5 }}>{coin.inserted_time}</td>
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
