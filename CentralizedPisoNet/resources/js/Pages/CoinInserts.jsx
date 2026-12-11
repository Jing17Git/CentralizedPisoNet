import { useEffect, useRef } from 'react';
import { router, Link } from '@inertiajs/react';
import AdminLayout from '../Layouts/AdminLayout';

export default function CoinInserts({ coinInserts, filter, totalInserts, totalCoinValue, totalMinutes }) {
    const intervalRef = useRef(null);

    useEffect(() => {
        intervalRef.current = setInterval(() => {
            router.reload({ only: ['coinInserts','totalInserts','totalCoinValue','totalMinutes'] });
        }, 5000);
        return () => clearInterval(intervalRef.current);
    }, []);

    return (
        <AdminLayout title="Coin Inserts">
            <div className="filter-bar">
                <span>Filter:</span>
                {['daily','weekly','monthly'].map(f => (
                    <Link key={f} href={`?filter=${f}`} className={`btn btn-outline${filter===f?' active-filter':''}`}>
                        {f.charAt(0).toUpperCase()+f.slice(1)}
                    </Link>
                ))}
            </div>

            <div className="stats-grid">
                <div className="stat-card"><div className="stat-value">{totalInserts}</div><div className="stat-label">Total Inserts</div></div>
                <div className="stat-card"><div className="stat-value">₱{Number(totalCoinValue).toFixed(2)}</div><div className="stat-label">Total Value</div></div>
                <div className="stat-card"><div className="stat-value">{totalMinutes}</div><div className="stat-label">Total Minutes</div></div>
            </div>

            <div className="card">
                <div className="card-header"><h3>⬡ Coin Inserts</h3></div>
                <table>
                    <thead><tr><th>Coin ID</th><th>PC Unit</th><th>Value</th><th>Minutes</th><th>Inserted At</th></tr></thead>
                    <tbody>
                        {coinInserts.length === 0
                            ? <tr><td colSpan={5} className="td-empty">No coin inserts yet.</td></tr>
                            : coinInserts.map((coin, i) => (
                                <tr key={i}>
                                    <td>{coin.coin_id}</td>
                                    <td>{coin.pc_unit_id}</td>
                                    <td>₱{Number(coin.coin_value).toFixed(2)}</td>
                                    <td>{coin.minutes_given}</td>
                                    <td>{coin.inserted_time}</td>
                                </tr>
                            ))
                        }
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
}
