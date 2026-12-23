import { useEffect, useRef, useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import AdminLayout from '../Layouts/AdminLayout';

function EndSessionForm({ session }) {
    const { delete: destroy, processing } = useForm();
    function submit(e) {
        e.preventDefault();
        destroy(route('sessions.destroy', session.id));
    }
    return (
        <form onSubmit={submit} style={{ display: 'inline' }}>
            <button type="submit" className="btn btn-danger btn-sm" disabled={processing}>End</button>
        </form>
    );
}

export default function Sessions({ sessions, activeSessions, stats }) {
    const intervalRef = useRef(null);
    const [search, setSearch] = useState('');

    useEffect(() => {
        intervalRef.current = setInterval(() => {
            router.reload({ only: ['sessions', 'activeSessions', 'stats'] });
        }, 5000);
        return () => clearInterval(intervalRef.current);
    }, []);

    const q = search.toLowerCase();
    const filteredSessions = sessions.filter(s =>
        String(s.session_id ?? '').toLowerCase().includes(q) ||
        String(s.pc_unit_number ?? '').toLowerCase().includes(q) ||
        String(s.user_session_name ?? '').toLowerCase().includes(q)
    );

    return (
        <AdminLayout title="Sessions">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Sessions</h1>
                    <p className="page-subtitle">Monitor active sessions and review completed session history.</p>
                </div>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-label">Total Sessions</div>
                    <div className="stat-value">{stats.total}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Active Now</div>
                    <div className="stat-value">{stats.active}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Ended</div>
                    <div className="stat-value">{stats.ended}</div>
                </div>
            </div>

            <div className="card">
                <div className="card-header">
                    <h3>Active Sessions</h3>
                </div>
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Session ID</th>
                                <th>PC Unit</th>
                                <th>User</th>
                                <th>Start Time</th>
                                <th>Remaining</th>
                                <th className="text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {activeSessions.length === 0
                                ? <tr><td colSpan={6} className="td-empty">No active sessions.</td></tr>
                                : activeSessions.map((s, i) => (
                                    <tr key={i}>
                                        <td className="mono" style={{ fontSize: 12.5 }}>{s.session_id}</td>
                                        <td className="mono font-medium">{s.pc_unit_number}</td>
                                        <td className="text-muted">{s.user_session_name}</td>
                                        <td className="mono text-muted" style={{ fontSize: 12.5 }}>{s.start_time}</td>
                                        <td className="mono font-medium">{s.current_remaining ?? s.remaining_time} min</td>
                                        <td className="text-right"><EndSessionForm session={s} /></td>
                                    </tr>
                                ))
                            }
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="card">
                <div className="card-header">
                    <h3>Session History</h3>
                    <div className="search-wrap">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="11" cy="11" r="8" />
                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                        </svg>
                        <input
                            type="text"
                            className="search-input"
                            placeholder="Search session or PC..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                </div>
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Session ID</th>
                                <th>PC Unit</th>
                                <th>User</th>
                                <th>Start</th>
                                <th>End</th>
                                <th className="text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredSessions.length === 0
                                ? <tr><td colSpan={6} className="td-empty">{sessions.length === 0 ? 'No sessions yet.' : 'No sessions match your search.'}</td></tr>
                                : filteredSessions.map((s, i) => (
                                    <tr key={i}>
                                        <td className="mono" style={{ fontSize: 12.5 }}>{s.session_id}</td>
                                        <td className="mono font-medium">{s.pc_unit_number}</td>
                                        <td className="text-muted">{s.user_session_name}</td>
                                        <td className="mono text-muted" style={{ fontSize: 12.5 }}>{s.start_time}</td>
                                        <td className="mono text-muted" style={{ fontSize: 12.5 }}>{s.end_time ?? '—'}</td>
                                        <td className="text-right">
                                            <span className={`badge ${s.status === 'Active' ? 'badge-success' : 'badge-info'}`}>{s.status}</span>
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
