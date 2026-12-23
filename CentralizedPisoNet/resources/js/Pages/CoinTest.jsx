import { useState } from 'react';
import AdminLayout from '../Layouts/AdminLayout';

export default function CoinTest({ machines }) {
    const [logs, setLogs] = useState([]);

    function log(msg) {
        setLogs(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 19)]);
    }

    async function openSlot(code) {
        const r = await fetch(route('coin-test.open-slot', code), {
            method: 'POST',
            headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name=csrf-token]').content },
        });
        const d = await r.json();
        log(d.success ? `Slot opened for ${code}` : `Failed for ${code}: ${d.message}`);
    }

    async function closeSlot(code) {
        const r = await fetch(route('coin-test.close-slot', code), {
            method: 'POST',
            headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name=csrf-token]').content },
        });
        const d = await r.json();
        log(d.success ? `Slot closed for ${code}` : `Failed for ${code}: ${d.message}`);
    }

    return (
        <AdminLayout title="Coin Test">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Coin Test</h1>
                    <p className="page-subtitle">Manually toggle coin acceptor slots and inspect diagnostic logs.</p>
                </div>
            </div>

            <div className="split-grid" style={{ maxWidth: 960 }}>
                <div className="card">
                    <div className="card-header" style={{ borderBottom: '1px solid var(--border)' }}>
                        <h3>Coin Slot Control</h3>
                    </div>
                    {machines.length === 0
                        ? <div className="td-empty">No machines found.</div>
                        : machines.map((m, i) => (
                            <div
                                key={m.id}
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: '14px 20px',
                                    borderBottom: i === machines.length - 1 ? 'none' : '1px solid var(--border)',
                                    gap: 12,
                                }}
                            >
                                <div>
                                    <div className="mono font-medium" style={{ fontSize: 13.5 }}>{m.machine_code}</div>
                                    <div className="text-muted" style={{ fontSize: 12, marginTop: 2 }}>
                                        Slot: <span style={{ color: 'var(--black)', fontWeight: 500 }}>{m.slot_enabled ? 'Open' : 'Closed'}</span>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    <button type="button" className="btn btn-primary btn-sm" onClick={() => openSlot(m.machine_code)}>Open</button>
                                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => closeSlot(m.machine_code)}>Close</button>
                                </div>
                            </div>
                        ))
                    }
                </div>

                <div className="card">
                    <div className="card-header" style={{ borderBottom: '1px solid var(--border)' }}>
                        <h3>Activity Log</h3>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => setLogs([])}>Clear</button>
                    </div>
                    <div
                        className="mono"
                        style={{
                            fontSize: 12,
                            background: 'var(--offwhite)',
                            padding: 16,
                            minHeight: 160,
                            maxHeight: 360,
                            overflowY: 'auto',
                        }}
                    >
                        {logs.length === 0
                            ? <div className="text-muted">No activity yet.</div>
                            : logs.map((l, i) => (
                                <div
                                    key={i}
                                    style={{
                                        padding: '6px 0',
                                        borderBottom: i === logs.length - 1 ? 'none' : '1px solid var(--border)',
                                        color: 'var(--black)',
                                    }}
                                >
                                    {l}
                                </div>
                            ))
                        }
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
