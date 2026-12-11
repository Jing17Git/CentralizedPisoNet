import { useEffect, useRef } from 'react';
import { router, useForm } from '@inertiajs/react';
import AdminLayout from '../Layouts/AdminLayout';

function EndSessionForm({ session }) {
    const { delete: destroy, processing } = useForm();
    function submit(e) {
        e.preventDefault();
        destroy(route('sessions.destroy', session.id));
    }
    return (
        <form onSubmit={submit} style={{display:'inline'}}>
            <button type="submit" className="btn btn-danger" style={{padding:'4px 10px',fontSize:11}} disabled={processing}>End</button>
        </form>
    );
}

export default function Sessions({ sessions, activeSessions, stats }) {
    const intervalRef = useRef(null);

    useEffect(() => {
        intervalRef.current = setInterval(() => {
            router.reload({ only: ['sessions','activeSessions','stats'] });
        }, 5000);
        return () => clearInterval(intervalRef.current);
    }, []);

    return (
        <AdminLayout title="Sessions">
            <div className="stats-grid">
                <div className="stat-card"><div className="stat-value">{stats.total}</div><div className="stat-label">Total Sessions</div></div>
                <div className="stat-card"><div className="stat-value">{stats.active}</div><div className="stat-label">Active Now</div></div>
                <div className="stat-card"><div className="stat-value">{stats.ended}</div><div className="stat-label">Ended</div></div>
            </div>

            <div className="card">
                <div className="card-header"><h3>◷ Active Sessions</h3></div>
                <table>
                    <thead><tr><th>Session ID</th><th>PC Unit</th><th>User</th><th>Start Time</th><th>Remaining</th><th>Action</th></tr></thead>
                    <tbody>
                        {activeSessions.length === 0
                            ? <tr><td colSpan={6} className="td-empty">No active sessions.</td></tr>
                            : activeSessions.map((s, i) => (
                                <tr key={i}>
                                    <td>{s.session_id}</td>
                                    <td>{s.pc_unit_number}</td>
                                    <td>{s.user_session_name}</td>
                                    <td>{s.start_time}</td>
                                    <td>{s.current_remaining ?? s.remaining_time} min</td>
                                    <td><EndSessionForm session={s} /></td>
                                </tr>
                            ))
                        }
                    </tbody>
                </table>
            </div>

            <div className="card">
                <div className="card-header"><h3>◈ Session History</h3></div>
                <table>
                    <thead><tr><th>Session ID</th><th>PC Unit</th><th>User</th><th>Start</th><th>End</th><th>Status</th></tr></thead>
                    <tbody>
                        {sessions.length === 0
                            ? <tr><td colSpan={6} className="td-empty">No sessions yet.</td></tr>
                            : sessions.map((s, i) => (
                                <tr key={i}>
                                    <td>{s.session_id}</td>
                                    <td>{s.pc_unit_number}</td>
                                    <td>{s.user_session_name}</td>
                                    <td>{s.start_time}</td>
                                    <td>{s.end_time ?? '—'}</td>
                                    <td><span className={`badge ${s.status==='Active'?'badge-success':'badge-info'}`}>{s.status}</span></td>
                                </tr>
                            ))
                        }
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
}
